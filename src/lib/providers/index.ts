import axios from 'axios';
import jwt from 'jsonwebtoken';

export interface RechargeRequest {
  provider: string;
  opCode: string;
  customerNumber: string;
  amount: number;
  orderId: string;
}

export interface RechargeResponse {
  status: 'SUCCESS' | 'FAILED' | 'PENDING';
  providerTxnId?: string;
  operatorRefId?: string;
  message?: string;
  raw: any;
}

export async function executeProviderRecharge(req: RechargeRequest): Promise<RechargeResponse> {
  if (process.env.RECHARGE_SANDBOX === 'true') {
    await new Promise((r) => setTimeout(r, 600));
    return {
      status: 'SUCCESS',
      providerTxnId: `SBX_${Date.now()}`,
      operatorRefId: `OPR${Math.floor(10000000 + Math.random() * 90000000)}`,
      message: 'Sandbox Recharge Successful',
      raw: { sandbox: true, ...req },
    };
  }

  switch (req.provider.toUpperCase()) {
    case 'PAYSPRINT':
      return callPaysprint(req);
    case 'CYRUS':
      return callCyrus(req);
    case 'INSTANTPAY':
      return callInstantPay(req);
    default:
      throw new Error(`Unsupported provider: ${req.provider}`);
  }
}

async function callPaysprint(req: RechargeRequest): Promise<RechargeResponse> {
  const token = jwt.sign(
    {
      timestamp: Math.floor(Date.now() / 1000),
      partnerId: process.env.PAYSPRINT_PARTNER_ID,
      reqid: Date.now(),
    },
    process.env.PAYSPRINT_JWT_KEY!
  );

  const { data } = await axios.post(
    `${process.env.PAYSPRINT_BASE_URL}/service/recharge/recharge/dorecharge`,
    {
      operator: Number(req.opCode),
      canumber: req.customerNumber,
      amount: req.amount,
      referenceid: req.orderId,
    },
    {
      headers: {
        Token: token,
        Authorisedkey: process.env.PAYSPRINT_AUTH_KEY!,
        'Content-Type': 'application/json',
      },
      timeout: 25000,
    }
  );

  const status =
    data.response_code === 1 ? 'SUCCESS' : data.response_code === 2 ? 'PENDING' : 'FAILED';

  return {
    status,
    providerTxnId: String(data.ackno || ''),
    operatorRefId: String(data.operatorid || ''),
    message: data.message,
    raw: data,
  };
}

async function callCyrus(req: RechargeRequest): Promise<RechargeResponse> {
  const { data } = await axios.get('https://cyrusrecharge.in/api/recharge.aspx', {
    params: {
      memberid: process.env.CYRUS_MEMBER_ID,
      pin: process.env.CYRUS_API_PIN,
      number: req.customerNumber,
      operator: req.opCode,
      circle: '1',
      amount: req.amount,
      usertx: req.orderId,
      format: 'json',
    },
    timeout: 25000,
  });

  const apiStatus = String(data.Status || '').toUpperCase();
  const status =
    apiStatus === 'SUCCESS' ? 'SUCCESS' : apiStatus === 'PENDING' ? 'PENDING' : 'FAILED';

  return {
    status,
    providerTxnId: data.ApiTransID,
    operatorRefId: data.OperatorRef,
    message: data.ErrorMessage || data.Status,
    raw: data,
  };
}

async function callInstantPay(req: RechargeRequest): Promise<RechargeResponse> {
  const { data } = await axios.post(
    'https://api.instantpay.in/fi/recharge/v1/doRecharge',
    {
      spKey: req.opCode,
      account: req.customerNumber,
      amount: req.amount,
      externalRef: req.orderId,
    },
    {
      headers: {
        'X-Ipay-Auth-Code': '1',
        'X-Ipay-Client-Id': process.env.INSTANTPAY_CLIENT_ID!,
        'X-Ipay-Client-Secret': process.env.INSTANTPAY_CLIENT_SECRET!,
        'Content-Type': 'application/json',
      },
      timeout: 25000,
    }
  );

  const status =
    data.statuscode === 'TXN' ? 'SUCCESS' : data.statuscode === 'TUP' ? 'PENDING' : 'FAILED';

  return {
    status,
    providerTxnId: data.data?.ipayId,
    operatorRefId: data.data?.oprId,
    message: data.status,
    raw: data,
  };
}
