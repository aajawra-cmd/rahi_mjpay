import crypto from 'node:crypto';
import { ProxyAgent, fetch as undiciFetch } from 'undici';

export type PaysprintEnv = 'LIVE' | 'SANDBOX';
export type NormalizedTxnStatus = 'SUCCESS' | 'PENDING' | 'FAILED';

export interface PaysprintConfig {
  env: PaysprintEnv;
  baseUrl: string;
  partnerId: string;
  jwtSecret: string;
  authorisedKey: string;
  aesKey: string;
  aesIv: string;
  proxyUrl?: string;
}

export interface PaysprintApiResponse<T = Record<string, any>> {
  ok: boolean;
  httpStatus: number;
  status: NormalizedTxnStatus;
  responseCode?: number;
  message: string;
  operatorRefId?: string;
  providerTxnId?: string;
  raw: T;
}

let cachedProxyUrl: string | undefined;
let cachedProxyAgent: ProxyAgent | undefined;

export function isPaysprintLive(): boolean {
  return (process.env.PAYSPRINT_ENV || 'SANDBOX').toUpperCase() === 'LIVE';
}

export function getPaysprintConfig(): PaysprintConfig {
  const env: PaysprintEnv = isPaysprintLive() ? 'LIVE' : 'SANDBOX';
  const baseUrl = (
    process.env.PAYSPRINT_BASE_URL ||
    (env === 'LIVE'
      ? 'https://api.paysprint.in/api/v1/service'
      : 'https://sit.paysprint.in/service-api/api/v1/service')
  ).replace(/\/+$/, '');

  const partnerId = (process.env.PAYSPRINT_PARTNER_ID || '').trim();
  const jwtSecret = (process.env.PAYSPRINT_JWT_SECRET || '').trim();
  const authorisedKey = (process.env.PAYSPRINT_AUTHORISED_KEY || '').trim();
  const aesKey = (process.env.PAYSPRINT_AES_KEY || '').trim();
  const aesIv = (process.env.PAYSPRINT_AES_IV || '').trim();
  const proxyUrl = (process.env.PAYSPRINT_PROXY_URL || '').trim() || undefined;

  if (!partnerId || !jwtSecret) {
    throw new Error('Missing PAYSPRINT_PARTNER_ID or PAYSPRINT_JWT_SECRET in environment variables');
  }

  return { env, baseUrl, partnerId, jwtSecret, authorisedKey, aesKey, aesIv, proxyUrl };
}

function getProxyDispatcher(proxyUrl?: string): ProxyAgent | undefined {
  if (!proxyUrl) return undefined;
  if (cachedProxyAgent && cachedProxyUrl === proxyUrl) {
    return cachedProxyAgent;
  }
  cachedProxyUrl = proxyUrl;
  cachedProxyAgent = new ProxyAgent({
    uri: proxyUrl,
    connectTimeout: 15_000,
  });
  return cachedProxyAgent;
}

function base64UrlEncode(input: string | Buffer): string {
  return Buffer.from(input)
    .toString('base64')
    .replace(/=/g, '')
    .replace(/\+/g, '-')
    .replace(/\//g, '_');
}

/**
 * Generates a Paysprint HS256 JWT token valid for <= 5 minutes.
 * Payload: { timestamp (Unix seconds), partnerId, reqid (unique integer) }
 */
export function generatePaysprintJwt(partnerId: string, jwtSecret: string): { token: string; reqid: number } {
  const timestamp = Math.floor(Date.now() / 1000);
  const reqid = Number(`${timestamp.toString().slice(-6)}${crypto.randomInt(100, 999)}`);

  const header = base64UrlEncode(JSON.stringify({ alg: 'HS256', typ: 'JWT' }));
  const payload = base64UrlEncode(JSON.stringify({ timestamp, partnerId, reqid }));
  const signingInput = `${header}.${payload}`;
  const signature = base64UrlEncode(
    crypto.createHmac('sha256', jwtSecret).update(signingInput).digest()
  );

  return { token: `${signingInput}.${signature}`, reqid };
}

/**
 * Encrypts a JSON payload using AES-128-CBC (PKCS7 padding) -> Base64 string.
 * Matches Paysprint's openssl_encrypt(..., 'AES-128-CBC', key, OPENSSL_RAW_DATA, iv) + base64_encode.
 */
export function encryptPaysprintBody(payload: Record<string, unknown> | string, aesKey: string, aesIv: string): string {
  const keyBuf = Buffer.from(aesKey, 'utf8');
  const ivBuf = Buffer.from(aesIv, 'utf8');

  if (keyBuf.length !== 16) {
    throw new Error(`PAYSPRINT_AES_KEY must be exactly 16 bytes for AES-128-CBC (received ${keyBuf.length})`);
  }
  if (ivBuf.length !== 16) {
    throw new Error(`PAYSPRINT_AES_IV must be exactly 16 bytes for AES-128-CBC (received ${ivBuf.length})`);
  }

  const plaintext = typeof payload === 'string' ? payload : JSON.stringify(payload);
  const cipher = crypto.createCipheriv('aes-128-cbc', keyBuf, ivBuf);
  const encrypted = Buffer.concat([cipher.update(plaintext, 'utf8'), cipher.final()]);
  return encrypted.toString('base64');
}

/**
 * Decrypts a Base64 AES-128-CBC ciphertext returned by Paysprint endpoints or callbacks.
 */
export function decryptPaysprintBody<T = Record<string, unknown>>(
  base64Ciphertext: string,
  aesKey: string,
  aesIv: string
): T {
  const keyBuf = Buffer.from(aesKey, 'utf8');
  const ivBuf = Buffer.from(aesIv, 'utf8');

  if (keyBuf.length !== 16 || ivBuf.length !== 16) {
    throw new Error('PAYSPRINT_AES_KEY and PAYSPRINT_AES_IV must each be 16 bytes');
  }

  const decipher = crypto.createDecipheriv('aes-128-cbc', keyBuf, ivBuf);
  const decrypted = Buffer.concat([
    decipher.update(Buffer.from(base64Ciphertext, 'base64')),
    decipher.final(),
  ]).toString('utf8');

  return JSON.parse(decrypted) as T;
}

/**
 * Maps Paysprint response_code & status flags into portal TxnStatus.
 * Note: Network timeouts or ambiguous codes MUST map to PENDING (never FAILED) to avoid false refunds.
 */
function normalizePaysprintStatus(data: Record<string, any>): NormalizedTxnStatus {
  const rc = Number(data?.response_code);
  const statusFlag = data?.status;
  const txnStatus = String(data?.txn_status ?? data?.data?.status ?? '').toUpperCase();

  if (txnStatus === 'SUCCESS' || (statusFlag === true && rc === 1)) {
    return 'SUCCESS';
  }
  if (txnStatus === 'FAILED' || txnStatus === 'REFUNDED' || rc === 0 || rc === 3) {
    return 'FAILED';
  }
  if (txnStatus === 'PENDING' || rc === 2) {
    return 'PENDING';
  }
  return statusFlag === false ? 'FAILED' : 'PENDING';
}

/**
 * Low-level authenticated HTTP client with Indian proxy routing and optional AES-128 body encryption.
 */
export async function paysprintRequest<T = Record<string, any>>(
  endpointPath: string,
  body: Record<string, unknown>,
  options?: { encryptBody?: boolean; timeoutMs?: number }
): Promise<PaysprintApiResponse<T>> {
  const cfg = getPaysprintConfig();
  const { token } = generatePaysprintJwt(cfg.partnerId, cfg.jwtSecret);
  const cleanPath = endpointPath.startsWith('/') ? endpointPath : `/${endpointPath}`;
  const url = `${cfg.baseUrl}${cleanPath}`;

  const wirePayload = options?.encryptBody
    ? { body: encryptPaysprintBody(body, cfg.aesKey, cfg.aesIv) }
    : body;

  const headers: Record<string, string> = {
    Accept: 'application/json',
    'Content-Type': 'application/json',
    Token: token,
  };
  if (cfg.authorisedKey) {
    headers.Authorisedkey = cfg.authorisedKey;
  }

  const dispatcher = getProxyDispatcher(cfg.proxyUrl);
  const timeoutMs = options?.timeoutMs ?? 30_000;

  try {
    const res = await undiciFetch(url, {
      method: 'POST',
      headers,
      body: JSON.stringify(wirePayload),
      dispatcher,
      signal: AbortSignal.timeout(timeoutMs),
    });

    const rawText = await res.text();
    let parsed: any = {};
    try {
      parsed = rawText ? JSON.parse(rawText) : {};
    } catch {
      parsed = { message: rawText.slice(0, 300) };
    }

    const normalizedStatus = res.ok ? normalizePaysprintStatus(parsed) : 'PENDING';

    return {
      ok: res.ok && normalizedStatus === 'SUCCESS',
      httpStatus: res.status,
      status: normalizedStatus,
      responseCode: typeof parsed.response_code === 'number' ? parsed.response_code : undefined,
      message: String(parsed.message || (res.ok ? 'Processed' : `Provider HTTP ${res.status}`)),
      operatorRefId: parsed.operatorid || parsed.utr || parsed.bankrrn || parsed.ackno || undefined,
      providerTxnId: parsed.ackno ? String(parsed.ackno) : parsed.refid ? String(parsed.refid) : undefined,
      raw: parsed as T,
    };
  } catch (err: any) {
    // Timeouts / socket resets MUST stay PENDING until reconciled via status check or callback
    return {
      ok: false,
      httpStatus: 0,
      status: 'PENDING',
      message: err?.name === 'TimeoutError' ? 'Provider timeout — marked PENDING for reconciliation' : 'Provider network error — marked PENDING',
      raw: { error: err?.message || 'Network failure' } as unknown as T,
    };
  }
}

/* ============================================================================
 * High-Level Service Adapters
 * ============================================================================ */

/** 1. Prepaid / DTH Recharge */
export async function paysprintDoRecharge(params: {
  operatorId: number;
  customerNumber: string;
  amount: number;
  referenceId: string;
}) {
  return paysprintRequest('/recharge/recharge/dorecharge', {
    operator: params.operatorId,
    canumber: params.customerNumber,
    amount: String(params.amount),
    referenceid: params.referenceId,
  });
}

/** 2. Recharge Status Check (Reconcile PENDING transactions) */
export async function paysprintCheckRechargeStatus(referenceId: string) {
  return paysprintRequest('/recharge/recharge/status', {
    referenceid: referenceId,
  });
}

/** 3. AEPS Cash Withdrawal (AES-128-CBC Encrypted Body) */
export async function paysprintAepsCashWithdrawal(params: {
  latitude: number;
  longitude: number;
  mobileNumber: string;
  referenceNo: string;
  ipAddress: string;
  nationalBankIdentification: string;
  customerIdentity: string; // Customer 12-digit ID from RD capture; encrypted immediately, never logged
  amount: number;
  pidData: string; // XML string returned by Mantra / Morpho RD Service
  subMerchantId: string;
}) {
  return paysprintRequest(
    '/aeps/cashwithdraw/index',
    {
      latitude: params.latitude,
      longitude: params.longitude,
      mobilenumber: params.mobileNumber,
      referenceno: params.referenceNo,
      ipaddress: params.ipAddress,
      adhaarnumber: params.customerIdentity,
      accessmodetype: 'SITE',
      nationalbankidentification: params.nationalBankIdentification,
      requestremarks: 'MJPay AEPS Cash Withdrawal',
      data: params.pidData,
      pipe: 'bank1',
      timestamp: new Date().toISOString().replace('T', ' ').slice(0, 19),
      transactiontype: 'CW',
      submerchantid: params.subMerchantId,
      amount: params.amount,
      is_iris: false,
    },
    { encryptBody: true, timeoutMs: 45_000 }
  );
}

/** 4. DMT IMPS / NEFT Money Transfer */
export async function paysprintDmtTransfer(params: {
  mobile: string;
  referenceId: string;
  beneId: string;
  txnType: 'IMPS' | 'NEFT';
  amount: number;
  pincode: string;
  address: string;
  dob: string;
  gstState: string;
}) {
  return paysprintRequest(
    '/dmt/transact/transact',
    {
      mobile: params.mobile,
      referenceid: params.referenceId,
      pipe: 'bank1',
      pincode: params.pincode,
      address: params.address,
      dob: params.dob,
      gst_state: params.gstState,
      bene_id: params.beneId,
      txntype: params.txnType,
      amount: params.amount,
    },
    { timeoutMs: 45_000 }
  );
}

/** 5. Verify Outbound Indian Static IPv4 Through Configured Proxy */
export async function verifyPaysprintOutboundIp(): Promise<{ ip: string; viaProxy: boolean }> {
  const proxyUrl = (process.env.PAYSPRINT_PROXY_URL || '').trim() || undefined;
  const dispatcher = getProxyDispatcher(proxyUrl);
  const res = await undiciFetch('https://api4.ipify.org?format=json', {
    dispatcher,
    signal: AbortSignal.timeout(10_000),
  });
  const data = (await res.json()) as { ip?: string };
  return { ip: data.ip || 'unknown', viaProxy: Boolean(proxyUrl) };
}