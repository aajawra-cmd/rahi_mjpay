"use client";
import AdminSupportContactsManager from '@/components/AdminSupportContactsManager';
import PartnerSupportContacts from '@/components/PartnerSupportContacts';
import SessionGuard from '@/components/SessionGuard';
import React, { useState, useEffect, useRef } from 'react';
import {
  Home, Smartphone, Tv, Zap, Car, CreditCard, Fingerprint, Send, Plane,
  Wallet, BookOpen, Users, HelpCircle, Sun, Moon, Clock, RefreshCw,
  ShieldCheck, CheckCircle2, AlertTriangle, Printer, Plus, ArrowUpRight,
  ArrowDownLeft, Sliders, PhoneCall, X, ChevronDown, ChevronLeft,
  ChevronRight, User, Lock, LogOut, Mail, Bell, Headphones, BadgeCheck,
  KeyRound, Wrench, UserPlus, ArrowLeft, BarChart3, Download, Search, TrendingUp, Calendar, Trophy, Eye, EyeOff, FileText, Award, MapPin, Edit3, Check, XCircle, PanelLeft
} from 'lucide-react';

type RoleKey = 'RETAILER' | 'DISTRIBUTOR' | 'MASTER_DISTRIBUTOR' | 'SUPER_ADMIN';
type NavKey =
  | 'HOME'
  | 'DASHBOARD'
  | 'RECHARGE'
  | 'AEPS'
  | 'DMT'
  | 'TRAVEL'
  | 'WALLET'
  | 'PASSBOOK'
  | 'NETWORK'
  | 'ADMIN'
  | 'HELPDESK'
  | 'PROFILE';

interface OperatorRow {
  code: string;
  name: string;
  category: string;
  provider: 'PAYSPRINT' | 'CYRUS' | 'INSTANTPAY';
  retComm: number;
  distComm: number;
  mdComm: number;
  active: boolean;
}

interface TxnRow {
  id: string;
  date: string;
  service: string;
  operator: string;
  number: string;
  amount: number;
  commission: number;
  status: 'SUCCESS' | 'PENDING' | 'FAILED';
  provider: string;
}

interface LedgerRow {
  id: string;
  time: string;
  type: 'DEBIT' | 'CREDIT';
  amount: number;
  opening: number;
  closing: number;
  remark: string;
}

interface FundRequestRow {
  id: string;
  userCode: string;
  userName: string;
  role: string;
  amount: number;
  utrNumber: string;
  status: 'PENDING' | 'APPROVED' | 'REJECTED';
  createdAt: string;
  remark?: string;
}

const ROLE_PROFILES: Record<
  RoleKey,
  { name: string; code: string; label: string; phone: string; email: string }
> = {
  RETAILER: {
    name: 'Jawrawala Mohsin Yasinbhai',
    code: 'POS01955',
    label: 'Retailer / Agent',
    phone: '9377772797',
    email: 'mohsin2797@gmail.com',
  },
  DISTRIBUTOR: {
    name: 'Raj Vinodbhai Alagiya',
    code: 'DST00412',
    label: 'Distributor',
    phone: '8141381767',
    email: 'distributor@mjpay.in',
  },
  MASTER_DISTRIBUTOR: {
    name: 'Aishwarya Kumar',
    code: 'MD00089',
    label: 'Master Distributor',
    phone: '9828077005',
    email: 'md@mjpay.in',
  },
  SUPER_ADMIN: {
    name: 'MJ Pay HQ Admin',
    code: 'ADM001',
    label: 'Super Admin',
    phone: '8071511507',
    email: 'admin@mjpay.in',
  },
};

const INITIAL_OPERATORS: OperatorRow[] = [
  { code: 'JIO_PRE', name: 'Jio Prepaid', category: 'MOBILE', provider: 'PAYSPRINT', retComm: 2.0, distComm: 0.4, mdComm: 0.2, active: true },
  { code: 'AIRTEL_PRE', name: 'Airtel Prepaid', category: 'MOBILE', provider: 'PAYSPRINT', retComm: 1.8, distComm: 0.35, mdComm: 0.15, active: true },
  { code: 'TATAPLAY_DTH', name: 'Tata Play DTH', category: 'DTH', provider: 'CYRUS', retComm: 2.5, distComm: 0.5, mdComm: 0.2, active: true },
  { code: 'TORRENT_ELEC', name: 'Torrent Power', category: 'BBPS', provider: 'PAYSPRINT', retComm: 0.5, distComm: 0.15, mdComm: 0.1, active: true },
  { code: 'NHAI_FASTAG', name: 'NHAI FASTag', category: 'FASTAG', provider: 'INSTANTPAY', retComm: 0.4, distComm: 0.1, mdComm: 0.05, active: true },
  { code: 'HDFC_CC', name: 'HDFC Credit Card', category: 'CC', provider: 'PAYSPRINT', retComm: 0.3, distComm: 0.1, mdComm: 0.05, active: true },
];

const PROMO_SLIDES = [
  {
    badge: 'MEGA COMMISSION OFFER',
    title: 'Earn up to 2.50% Instant Commission on Recharge & DTH',
    subtitle: 'Automatic 3-tier payout across Retailer, Distributor & Master Distributor wallets with live TDS passbook.',
    gradient: 'from-sky-600 via-indigo-600 to-violet-700',
    cta: 'Start Recharge',
    target: 'RECHARGE' as NavKey,
  },
  {
    badge: 'ZERO DOWNTIME AEPS',
    title: 'Mantra & Morpho Biometric AEPS — Instant Settlement',
    subtitle: 'Withdraw cash via Aadhaar authentication and move AEPS balance to Main Wallet or Bank 24x7.',
    gradient: 'from-emerald-600 via-teal-600 to-cyan-700',
    cta: 'Open AEPS Desk',
    target: 'AEPS' as NavKey,
  },
  {
    badge: 'AUTHORIZED TRAVEL HUB',
    title: 'IRCTC Rail, Flight & Bus Bookings in One Portal',
    subtitle: 'Instant PNR generation, GST-ready customer receipts, and dedicated agent support.',
    gradient: 'from-blue-600 via-indigo-700 to-slate-800',
    cta: 'Explore Travel',
    target: 'TRAVEL' as NavKey,
  },
];

export default function MJPayPortal() {
  const [dark, setDark] = useState(true);
  const [brandName, setBrandName] = useState('MJ Pay');
  const [tagline, setTagline] = useState('One Click for Every Pay');
  const [supportPhone, setSupportPhone] = useState('8071511507');
  const [supportEmail, setSupportEmail] = useState('support@mjpay.store');
  const [savingBranding, setSavingBranding] = useState(false);

  interface NoticeItem {
    id: string;
    badge: string;
    title: string;
    content: string;
    isActive: boolean;
    createdAt?: string;
  }

  const [notices, setNotices] = useState<NoticeItem[]>([
    {
      id: 'default-1',
      badge: 'NEW',
      title: 'Pending Transaction Resolution Policy (T+3 Days)',
      content:
        'For any queries regarding pending transactions, please raise a ticket in Helpdesk or WhatsApp on +91 8071511507. Pending transactions automatically settle or refund within T+3 working days.',
      isActive: true,
    },
    {
      id: 'default-2',
      badge: 'ALERT',
      title: 'Compliance Notice for All Merchants',
      content:
        'Always verify beneficiary details before DMT transfer and never reuse bank UTR numbers for manual wallet top-up requests. Support hours: 10:00 AM to 9:30 PM (Mon–Sun).',
      isActive: true,
    },
  ]);
  const [noticeForm, setNoticeForm] = useState({ badge: 'NEW', title: '', content: '' });
  const [savingNotice, setSavingNotice] = useState(false);

  const loadPortalSettings = async () => {
    try {
      const res = await fetch('/api/portal-settings?all=1');
      if (res.ok) {
        const data = await res.json();
        if (data.branding) {
          setBrandName(data.branding.brandName || 'MJ Pay');
          setTagline(data.branding.tagline || 'One Click for Every Pay');
          setSupportPhone(data.branding.supportPhone || '8071511507');
          setSupportEmail(data.branding.supportEmail || 'support@mjpay.store');
        }
        if (Array.isArray(data.notices)) {
          setNotices(data.notices);
        }
      }
    } catch {
      // keep default state if offline
    }
  };
  const [role, setRole] = useState<RoleKey>('RETAILER');
  const [nav, setNav] = useState<NavKey>('HOME');
  const [serviceTab, setServiceTab] = useState<'MOBILE' | 'DTH' | 'BBPS' | 'FASTAG' | 'CC'>('MOBILE');

  // Header dropdowns
  const [walletDropdownOpen, setWalletDropdownOpen] = useState(false);
  const [profileDropdownOpen, setProfileDropdownOpen] = useState(false);
  const [refreshingWallet, setRefreshingWallet] = useState(false);

  // Promo carousel
  const [slideIdx, setSlideIdx] = useState(0);

  // Analytics Dashboard states
  const [perfTab, setPerfTab] = useState<'TRANSACTIONS' | 'COMMISSIONS' | 'TOPUP'>('TRANSACTIONS');
  const [pgSearch, setPgSearch] = useState('');

  // Live PostgreSQL Analytics State
  const [liveMetrics, setLiveMetrics] = useState({
    TRANSACTIONS: { today: '₹0.00', mtd: '₹0.00', ytd: '₹0.00' },
    COMMISSIONS: { today: '₹0.00', mtd: '₹0.00', ytd: '₹0.00' },
    TOPUP: { today: '₹0.00', mtd: '₹0.00', ytd: '₹0.00' },
  });
  const [livePgWise, setLivePgWise] = useState<Array<{ name: string; today: number; mtd: number; ytd: number }>>([]);
  const [liveServiceWise, setLiveServiceWise] = useState<
    Array<{ name: string; today: number; mtd: number; ytd: number; color: string }>
  >([]);
  const [loadingAnalytics, setLoadingAnalytics] = useState(false);

  // Partner Network Pro States
  const [partnerSearch, setPartnerSearch] = useState('');
  const [partnerRoleFilter, setPartnerRoleFilter] = useState('ALL');
  const [partnerStatusFilter, setPartnerStatusFilter] = useState('ALL');
  const [partnerWallets, setPartnerWallets] = useState<
    Record<string, { mainBalance: number; settlementBalance: number }>
  >({});
  const [walletModal, setWalletModal] = useState<{
    open: boolean;
    partner: any | null;
    action: 'CREDIT' | 'DEBIT';
    amount: string;
    remark: string;
    saving: boolean;
  }>({ open: false, partner: null, action: 'CREDIT', amount: '1000', remark: '', saving: false });

  const [editPartnerModal, setEditPartnerModal] = useState<{
    open: boolean;
    id: string;
    code: string;
    fullName: string;
    phone: string;
    email: string;
    role: string;
    saving: boolean;
  }>({ open: false, id: '', code: '', fullName: '', phone: '', email: '', role: 'RETAILER', saving: false });

  // Printable Certificate / ID Card Modal State
  const [docModal, setDocModal] = useState<'AGENT_CERT' | 'ID_CARD' | 'BC_CERT' | null>(null);
  const [savingProfile, setSavingProfile] = useState(false);

  const loadAnalytics = async () => {
    setLoadingAnalytics(true);
    try {
      const res = await fetch('/api/analytics');
      if (res.ok) {
        const data = await res.json();
        if (data.metrics) setLiveMetrics(data.metrics);
        if (Array.isArray(data.pgWise)) setLivePgWise(data.pgWise);
        if (Array.isArray(data.serviceWise)) setLiveServiceWise(data.serviceWise);
      }
    } catch {
      // keep existing state
    } finally {
      setLoadingAnalytics(false);
    }
  };

  const loadPartnerWallets = async () => {
    try {
      const res = await fetch('/api/network/manage');
      if (res.ok) {
        const data = await res.json();
        if (data.walletMap) setPartnerWallets(data.walletMap);
      }
    } catch {
      // ignore for retailer role
    }
  };

  const loadShopProfile = async () => {
    try {
      const res = await fetch('/api/user/profile');
      if (res.ok) {
        const data = await res.json();
        if (data.profile) {
          setShopProfile((prev) => ({
            ...prev,
            ...data.profile,
          }));
        }
      }
    } catch {
      // ignore if offline
    }
  };

  // Profile & Editable Shop Details
  const [editingProfile, setEditingProfile] = useState(false);
  const [shopProfile, setShopProfile] = useState({
    shopName: 'M J Digital / Universal Point',
    contactPerson: 'Jawrawala Mohsin Yasinbhai',
    dob: '1992-05-15',
    address: 'Danilimda, Ahmedabad',
    state: 'Gujarat',
    city: 'Ahmedabad',
    zipcode: '380028',
    whatsapp: '9377772797',
    aadhaarMasked: '8074-XXXX-9971',
    panNumber: 'ANHPJ5462F',
    gstNumber: '—',
    parentUser: 'Raj Vinodbhai Alagiya (DST00412)',
  });

  // Change Password & T-PIN Modal states
  const [pwdModalOpen, setPwdModalOpen] = useState(false);
  const [pwdModalTab, setPwdModalTab] = useState<'PASSWORD' | 'TPIN'>('PASSWORD');
  const [currentPwd, setCurrentPwd] = useState('');
  const [newPwd, setNewPwd] = useState('');
  const [confirmPwd, setConfirmPwd] = useState('');
  const [showPwdFields, setShowPwdFields] = useState(false);
  const [eyeVisible, setEyeVisible] = useState({
    curPwd: false,
    newPwd: false,
    confPwd: false,
    oldTpin: false,
    newTpin: false,
    confTpin: false,
  });
  const [oldTpin, setOldTpin] = useState('');
  const [newTpin, setNewTpin] = useState('');
  const [confirmNewTpin, setConfirmNewTpin] = useState('');

  // Database + Wallet States
  const [dbUserId, setDbUserId] = useState<string>('');
  const [liveProfile, setLiveProfile] = useState<{
    name: string;
    code: string;
    label: string;
    phone: string;
    email: string;
  } | null>(null);

  const [pwdAlert, setPwdAlert] = useState<{ mustChange: boolean; expiresAt: string | null }>({
    mustChange: false,
    expiresAt: null,
  });

  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [mainBalance, setMainBalance] = useState(24850.5);
  const [settlementBalance, setSettlementBalance] = useState(6420.0);
  const [sessionSecs, setSessionSecs] = useState(15 * 60);

  // Recharge & Services
  const [operators, setOperators] = useState<OperatorRow[]>(INITIAL_OPERATORS);
  const [selectedOp, setSelectedOp] = useState('JIO_PRE');
  const [custNumber, setCustNumber] = useState('');
  const [amount, setAmount] = useState('');

  // AEPS & DMT
  const [aadhaar, setAadhaar] = useState('');
  const [aepsBank, setAepsBank] = useState('State Bank of India');
  const [aepsAmt, setAepsAmt] = useState('2000');
  const [biometricScanning, setBiometricScanning] = useState(false);

  const [dmtBeneficiary, setDmtBeneficiary] = useState('Sanofar Jawrawala • HDFC0001245');
  const [dmtAmt, setDmtAmt] = useState('5000');
  // Travel Hub Booking State
  const [travelForm, setTravelForm] = useState({
    mode: 'IRCTC' as 'IRCTC' | 'FLIGHT' | 'BUS',
    origin: 'Ahmedabad (ADI)',
    destination: 'Mumbai Central (MMCT)',
    journeyDate: new Date(Date.now() + 86400000).toISOString().slice(0, 10),
    passengerName: '',
    passengerPhone: '',
    travelClass: '3A • AC 3 Tier',
    amount: '1250',
  });

  // Wallet Manual UTR
  const [usedUtrs, setUsedUtrs] = useState<string[]>(['433519820112']);
  const [utrInput, setUtrInput] = useState('');
  const [utrAmt, setUtrAmt] = useState('');
  const [fundRequests, setFundRequests] = useState<FundRequestRow[]>([
    {
      id: 'FR-DEMO-1',
      userCode: 'POS01955',
      userName: 'Jawrawala Mohsin Yasinbhai',
      role: 'RETAILER',
      amount: 15000,
      utrNumber: '433598210445',
      status: 'PENDING',
      createdAt: '01 Dec, 08:20 PM',
      remark: 'IMPS to MJ Pay HDFC Current A/C',
    },
    {
      id: 'FR-DEMO-2',
      userCode: 'DST00412',
      userName: 'Raj Vinodbhai Alagiya',
      role: 'DISTRIBUTOR',
      amount: 50000,
      utrNumber: '433519820112',
      status: 'APPROVED',
      createdAt: '01 Dec, 03:10 PM',
      remark: 'Approved by ADM001',
    },
  ]);
  const [processingReqId, setProcessingReqId] = useState<string | null>(null);

  // Network Partners
  const [partners, setPartners] = useState<
    Array<{
      id?: string;
      code: string;
      name: string;
      role: string;
      city?: string;
      phone?: string;
      email?: string;
      balance: number;
      isLocked?: boolean;
      mustChangePassword?: boolean;
      passwordExpiresAt?: string | null;
    }>
  >([]);
  const [newPartnerName, setNewPartnerName] = useState('');
  const [newPartnerPhone, setNewPartnerPhone] = useState('');
  const [newPartnerEmail, setNewPartnerEmail] = useState('');
  const [newPartnerRole, setNewPartnerRole] = useState('RETAILER');
  const [transferAmt, setTransferAmt] = useState('1000');
  const [resettingId, setResettingId] = useState<string | null>(null);

  const loadPartners = async () => {
    try {
      const res = await fetch('/api/network/partners');
      if (res.ok) {
        const data = await res.json();
        if (Array.isArray(data.partners)) setPartners(data.partners);
      }
    } catch {
      // ignore for retailer role
    }
  };

  // KYC States (Agent Upload + Admin Review Queue)
  const [kycModalOpen, setKycModalOpen] = useState(false);
  const [myKyc, setMyKyc] = useState<any>(null);
  const [kycSubmitting, setKycSubmitting] = useState(false);
  const [kycForm, setKycForm] = useState({
    panNumber: '',
    aadhaarNumber: '',
    shopName: '',
    shopAddress: '',
    panImage: '',
    aadhaarFront: '',
    aadhaarBack: '',
    shopPhoto: '',
    accountHolderName: '',
    bankName: '',
    accountNumber: '',
    ifscCode: '',
    cancelledCheque: '',
  });
  const [adminKycQueue, setAdminKycQueue] = useState<any[]>([]);
  const [previewImg, setPreviewImg] = useState<{ title: string; src: string } | null>(null);

  const compressImageFile = (file: File): Promise<string> =>
    new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = (ev) => {
        const img = new Image();
        img.onload = () => {
          const maxW = 900;
          const scale = img.width > maxW ? maxW / img.width : 1;
          const canvas = document.createElement('canvas');
          canvas.width = Math.round(img.width * scale);
          canvas.height = Math.round(img.height * scale);
          const ctx = canvas.getContext('2d');
          if (!ctx) return reject(new Error('Canvas error'));
          ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
          resolve(canvas.toDataURL('image/jpeg', 0.72));
        };
        img.onerror = reject;
        img.src = String(ev.target?.result || '');
      };
      reader.onerror = reject;
      reader.readAsDataURL(file);
    });

  const handleKycFile = async (
    field: 'panImage' | 'aadhaarFront' | 'aadhaarBack' | 'shopPhoto' | 'cancelledCheque',
    file?: File
  ) => {
    if (!file) return;
    try {
      const compressed = await compressImageFile(file);
      setKycForm((prev) => ({ ...prev, [field]: compressed }));
      showToast('Document attached & compressed!');
    } catch {
      showToast('Failed to read image file', 'error');
    }
  };

  const loadMyKyc = async () => {
    try {
      const res = await fetch('/api/user/kyc');
      if (res.ok) {
        const data = await res.json();
        if (data.kyc) {
          setMyKyc(data.kyc);
          setKycForm({
            panNumber: data.kyc.panNumber || '',
            aadhaarNumber: data.kyc.aadhaarNumber || '',
            shopName: data.kyc.shopName || '',
            shopAddress: data.kyc.shopAddress || '',
            panImage: data.kyc.panImage || '',
            aadhaarFront: data.kyc.aadhaarFront || '',
            aadhaarBack: data.kyc.aadhaarBack || '',
            shopPhoto: data.kyc.shopPhoto || '',
            accountHolderName: data.kyc.accountHolderName || '',
            bankName: data.kyc.bankName || '',
            accountNumber: data.kyc.accountNumber || '',
            ifscCode: data.kyc.ifscCode || '',
            cancelledCheque: data.kyc.cancelledCheque || '',
          });
        }
      }
    } catch {
      // ignore
    }
  };

  const loadAdminKycQueue = async () => {
    try {
      const res = await fetch('/api/admin/kyc');
      if (res.ok) {
        const data = await res.json();
        if (Array.isArray(data.submissions)) setAdminKycQueue(data.submissions);
      }
    } catch {
      // ignore for non-admin roles
    }
  };

  const [savingSlabCode, setSavingSlabCode] = useState<string | null>(null);

  const loadOperatorsAndSlabs = async () => {
    try {
      const res = await fetch('/api/admin/slabs');
      if (res.ok) {
        const data = await res.json();
        if (Array.isArray(data.operators) && data.operators.length > 0) {
          setOperators(data.operators);
        }
      }
    } catch {
      // fallback to INITIAL_OPERATORS
    }
  };

  // Helpdesk Ticket States
  const [tickets, setTickets] = useState<any[]>([]);
  const [ticketForm, setTicketForm] = useState({
    subject: 'Pending Recharge / BBPS Dispute',
    transactionOrderId: '',
    description: '',
  });
  const [submittingTicket, setSubmittingTicket] = useState(false);
  const [ticketReplies, setTicketReplies] = useState<Record<string, string>>({});
  const [ticketStatuses, setTicketStatuses] = useState<Record<string, string>>({});
  const [updatingTicketId, setUpdatingTicketId] = useState<string | null>(null);

  const loadTickets = async () => {
    try {
      const res = await fetch('/api/tickets');
      if (res.ok) {
        const data = await res.json();
        if (Array.isArray(data.tickets)) {
          setTickets(data.tickets);
          const repliesMap: Record<string, string> = {};
          const statusMap: Record<string, string> = {};
          data.tickets.forEach((t: any) => {
            repliesMap[t.id] = t.adminReply || '';
            statusMap[t.id] = t.status || 'OPEN';
          });
          setTicketReplies(repliesMap);
          setTicketStatuses(statusMap);
        }
      }
    } catch {
      // ignore if offline
    }
  };

  // Expandable Report Menu & Filter States
  type ReportTabKey = 'ACCOUNT' | 'RECHARGE' | 'BBPS' | 'FASTAG' | 'EPOS' | 'PG' | 'CARD' | 'MOVE_TO_BANK';
  const [reportMenuOpen, setReportMenuOpen] = useState(false);
  const [reportTab, setReportTab] = useState<ReportTabKey>('ACCOUNT');
  const [reportFromDate, setReportFromDate] = useState('');
  const [reportToDate, setReportToDate] = useState('');
  const [reportStatusFilter, setReportStatusFilter] = useState('ALL');
  const [reportSearchQuery, setReportSearchQuery] = useState('');
  const [reportPageSize, setReportPageSize] = useState(10);
  const [reportRows, setReportRows] = useState<any[]>([]);
  const [reportSummary, setReportSummary] = useState({ successCount: 0, pendingCount: 0, failedCount: 0 });
  const [loadingReport, setLoadingReport] = useState(false);

  const REPORT_TITLES: Record<ReportTabKey, string> = {
    ACCOUNT: 'Account Report (Wallet Ledger)',
    RECHARGE: 'Recharge Report',
    BBPS: 'Bill Payment Report',
    FASTAG: 'Fastag Report',
    EPOS: 'EPOS Transaction Report',
    PG: 'Payment Gateway Report',
    CARD: 'Card Payment Report',
    MOVE_TO_BANK: 'Move to Bank Report',
  };

  const loadReportData = async (
    targetType: ReportTabKey = reportTab,
    overrideDates?: { from?: string; to?: string; status?: string; q?: string }
  ) => {
    setLoadingReport(true);
    const activeFrom = overrideDates?.from !== undefined ? overrideDates.from : reportFromDate;
    const activeTo = overrideDates?.to !== undefined ? overrideDates.to : reportToDate;
    const activeStatus = overrideDates?.status !== undefined ? overrideDates.status : reportStatusFilter;
    const activeQuery = overrideDates?.q !== undefined ? overrideDates.q : reportSearchQuery;

    try {
      const params = new URLSearchParams({
        type: targetType,
        fromDate: activeFrom,
        toDate: activeTo,
        status: activeStatus,
        q: activeQuery,
      });
      const res = await fetch(`/api/reports?${params.toString()}`);
      if (res.ok) {
        const data = await res.json();
        setReportRows(Array.isArray(data.rows) ? data.rows : []);
        if (data.summary) setReportSummary(data.summary);
      }
    } catch {
      // keep existing rows
    } finally {
      setLoadingReport(false);
    }
  };

  const exportActiveReport = () => {
    if (reportRows.length === 0) {
      showToast('No records available to download', 'error');
      return;
    }

    const dateStamp = new Date().toISOString().slice(0, 10);

    if (reportTab === 'ACCOUNT') {
      const formatted = reportRows.map((r, idx) => ({
        'Sr No': idx + 1,
        'Payment Date': new Date(r.date).toLocaleString('en-IN'),
        'Payment ID': r.paymentId,
        'Account ID': r.accountCode || '—',
        'Account Holder': r.accountName || '—',
        'Account Role': r.accountRole || '—',
        'Transaction Type': r.txnType,
        Description: r.description,
        'Credit Amount (INR)': r.credit > 0 ? r.credit.toFixed(2) : '0.00',
        'Debit Amount (INR)': r.debit > 0 ? r.debit.toFixed(2) : '0.00',
        'Closing Balance (INR)': Number(r.balance || 0).toFixed(2),
        'Payment From': r.paymentFrom || '—',
        'Payment To': r.paymentTo || '—',
        Status: r.status || 'SUCCESS',
      }));
      downloadCsv(`MJPay-Account-Report-${dateStamp}.csv`, formatted);
      return;
    }

    const formatted = reportRows.map((r, idx) => ({
      'Sr No': idx + 1,
      'Order / Recharge ID': r.orderId,
      ...(role === 'SUPER_ADMIN'
        ? {
            'Account ID': r.accountCode || '—',
            'Account Holder': r.accountName || '—',
            'Account Role': r.accountRole || '—',
          }
        : {}),
      'Ref / UTR ID': r.refId,
      'Date & Time': new Date(r.date).toLocaleString('en-IN'),
      'Operator / Mode': r.operator,
      'Number / Details': r.number,
      'Amount (INR)': Number(r.amount || 0).toFixed(2),
      'Debit Amount (INR)': Number(r.debitAmount ?? r.amount ?? 0).toFixed(2),
      'Commission (INR)': Number(r.commission || 0).toFixed(2),
      Status: r.status,
    }));
    downloadCsv(`MJPay-${reportTab}-Report-${dateStamp}.csv`, formatted);
  };

  // Transactions & Passbook
  const [txns, setTxns] = useState<TxnRow[]>([
    { id: 'TXN982341', date: '01 Dec, 02:15 PM', service: 'MOBILE', operator: 'Jio Prepaid', number: '9825012345', amount: 299, commission: 5.68, status: 'SUCCESS', provider: 'PAYSPRINT' },
    { id: 'TXN982310', date: '01 Dec, 11:40 AM', service: 'BBPS', operator: 'Torrent Power', number: '100458921', amount: 1840, commission: 8.74, status: 'SUCCESS', provider: 'PAYSPRINT' },
  ]);
  const [ledger, setLedger] = useState<LedgerRow[]>([
    { id: 'LDG-102', time: '01 Dec, 02:15 PM', type: 'DEBIT', amount: 299, opening: 25149.5, closing: 24850.5, remark: 'Jio Prepaid - 9825012345' },
  ]);

  // Modals & Toast
  const [tpinModal, setTpinModal] = useState<{ open: boolean; action: (tpin: string) => void; summary: string }>({
    open: false,
    action: () => {},
    summary: '',
  });
  const [tpinInput, setTpinInput] = useState('');
  const [receiptTxn, setReceiptTxn] = useState<TxnRow | null>(null);
  const [toast, setToast] = useState<{ text: string; type: 'success' | 'error' } | null>(null);

  const dropdownRef = useRef<HTMLDivElement>(null);

  // Idle session timer: resets to 15:00 on any click/keypress/scroll, auto-logouts at 00:00
  useEffect(() => {
    const resetIdleTimer = () => setSessionSecs(15 * 60);
    const events = ['mousedown', 'keydown', 'touchstart', 'scroll'];
    events.forEach((ev) => window.addEventListener(ev, resetIdleTimer, { passive: true }));

    const t = setInterval(() => {
      setSessionSecs((s) => {
        if (s <= 1) {
          fetch('/api/auth/logout', { method: 'POST' }).finally(() => {
            window.location.href = '/login';
          });
          return 0;
        }
        return s - 1;
      });
    }, 1000);

    return () => {
      clearInterval(t);
      events.forEach((ev) => window.removeEventListener(ev, resetIdleTimer));
    };
  }, []);

  useEffect(() => {
    const c = setInterval(() => setSlideIdx((i) => (i + 1) % PROMO_SLIDES.length), 6000);
    return () => clearInterval(c);
  }, []);

  // Close dropdowns on outside click
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setWalletDropdownOpen(false);
        setProfileDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Load live data from /api/dashboard (falls back smoothly to demo state if DB not configured)
  const loadDashboardData = async () => {
    setRefreshingWallet(true);
    try {
      const res = await fetch('/api/dashboard');
      if (res.status === 401) {
        window.location.href = '/login';
        return;
      }
      if (res.ok) {
        const data = await res.json();
        if (data.user) {
          setDbUserId(data.user.id);
          if (data.user.role) setRole(data.user.role as RoleKey);
          setLiveProfile({
            name: data.user.fullName || 'MJ Pay Partner',
            code: data.user.userCode || 'USER',
            label: String(data.user.role || 'RETAILER').replace('_', ' '),
            phone: data.user.phone || '—',
            email: data.user.email || '—',
          });
          setPwdAlert({
            mustChange: Boolean(data.user.mustChangePassword),
            expiresAt: data.user.passwordExpiresAt || null,
          });
          if (data.user.wallet) {
            setMainBalance(Number(data.user.wallet.mainBalance));
            setSettlementBalance(Number(data.user.wallet.settlementBalance));
          }
          if (Array.isArray(data.user.transactions) && data.user.transactions.length > 0) {
            setTxns(
              data.user.transactions.map((t: any) => ({
                id: t.orderId,
                date: new Date(t.createdAt).toLocaleString('en-IN', {
                  day: '2-digit',
                  month: 'short',
                  hour: '2-digit',
                  minute: '2-digit',
                }),
                service: t.category,
                operator: t.operator?.name || t.category,
                number: t.customerNumber,
                amount: Number(t.amount),
                commission: Number(t.commission || 0),
                status: t.status,
                provider: t.providerName,
              }))
            );
          }
          if (Array.isArray(data.user.ledgers) && data.user.ledgers.length > 0) {
            setLedger(
              data.user.ledgers.map((l: any) => ({
                id: l.id.slice(-6).toUpperCase(),
                time: new Date(l.createdAt).toLocaleString('en-IN', {
                  day: '2-digit',
                  month: 'short',
                  hour: '2-digit',
                  minute: '2-digit',
                }),
                type: l.type,
                amount: Number(l.amount),
                opening: Number(l.openingBalance),
                closing: Number(l.closingBalance),
                remark: l.remark,
              }))
            );
          }
        }
      }
    } catch {
      // Demo fallback remains active
    } finally {
      setTimeout(() => setRefreshingWallet(false), 400);
    }
  };

  const loadFundRequests = async () => {
    try {
      const res = await fetch('/api/admin/fund-requests');
      if (res.ok) {
        const data = await res.json();
        if (Array.isArray(data.requests)) {
          setFundRequests(
            data.requests.map((r: any) => ({
              id: r.id,
              userCode: r.user?.userCode || 'USER',
              userName: r.user?.fullName || 'Partner',
              role: r.user?.role || 'RETAILER',
              amount: Number(r.amount),
              utrNumber: r.utrNumber || '—',
              status: r.status,
              createdAt: new Date(r.createdAt).toLocaleString('en-IN', { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' }),
              remark: r.remark,
            }))
          );
        }
      }
    } catch {
      // Keep local demo requests if DB/session not active
    }
  };

  useEffect(() => {
    loadDashboardData();
    loadFundRequests();
    loadPartners();
    loadMyKyc();
    loadAdminKycQueue();
    loadOperatorsAndSlabs();
    loadTickets();
    loadPortalSettings();
    loadAnalytics();
    loadPartnerWallets();
    loadShopProfile();
  }, []);

  const showToast = (text: string, type: 'success' | 'error' = 'success') => {
    setToast({ text, type });
    setTimeout(() => setToast(null), 4000);
  };

  const formatTimer = (s: number) =>
    `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;

  const requestTpin = (summary: string, action: (tpin: string) => void) => {
    setTpinInput('');
    setTpinModal({ open: true, summary, action });
  };

  const confirmTpin = () => {
    if (tpinInput.length < 4) {
      showToast('Enter 4-digit T-PIN (Demo: 1234)', 'error');
      return;
    }
    const enteredPin = tpinInput;
    const fn = tpinModal.action;
    setTpinModal({ open: false, action: () => {}, summary: '' });
    fn(enteredPin);
  };

  // Recharge: calls live /api/recharge if DB connected, else runs atomic local simulation
  const callLiveRechargeApi = async (tpin: string) => {
    const amt = parseFloat(amount);
    const op = operators.find((o) => o.code === selectedOp) || operators[0];

    if (dbUserId) {
      try {
        const res = await fetch('/api/recharge', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            userId: dbUserId,
            operatorCode: selectedOp,
            customerNumber: custNumber,
            amount: amt,
            tpin,
          }),
        });
        const data = await res.json();
        if (!res.ok) {
          showToast(data.error || data.message || 'Recharge failed', 'error');
          return;
        }
        showToast(`Success! Order: ${data.orderId} | Ref: ${data.operatorRefId}`);
        setCustNumber('');
        setAmount('');
        await loadDashboardData();
        return;
      } catch {
        showToast('Network error calling /api/recharge', 'error');
        return;
      }
    }

    // Local Demo Fallback (when PostgreSQL is not connected yet)
    if (tpin !== '1234') {
      showToast('Invalid T-PIN! Use demo T-PIN: 1234', 'error');
      return;
    }
    if (amt > mainBalance) {
      showToast('Insufficient Main Wallet balance', 'error');
      return;
    }

    const retNet = +(amt * (op.retComm / 100) * 0.95).toFixed(2);
    const distNet = +(amt * (op.distComm / 100) * 0.95).toFixed(2);
    const mdNet = +(amt * (op.mdComm / 100) * 0.95).toFixed(2);

    const opening = mainBalance;
    const afterDebit = +(opening - amt).toFixed(2);
    const afterComm = +(afterDebit + retNet).toFixed(2);
    setMainBalance(afterComm);

    const newTxn: TxnRow = {
      id: `TXN${Math.floor(100000 + Math.random() * 900000)}`,
      date: 'Just now',
      service: op.category,
      operator: op.name,
      number: custNumber,
      amount: amt,
      commission: retNet,
      status: 'SUCCESS',
      provider: op.provider,
    };
    setTxns((prev) => [newTxn, ...prev]);
    setLedger((prev) => [
      { id: `LDG-${Date.now().toString().slice(-4)}`, time: 'Just now', type: 'CREDIT', amount: retNet, opening: afterDebit, closing: afterComm, remark: `Commission (${op.name}, 5% TDS)` },
      { id: `LDG-${(Date.now() - 1).toString().slice(-4)}`, time: 'Just now', type: 'DEBIT', amount: amt, opening, closing: afterDebit, remark: `${op.name} - ${custNumber}` },
      ...prev,
    ]);
    setCustNumber('');
    setAmount('');
    showToast(`Success! Split: Retailer +₹${retNet} | Dist +₹${distNet} | MD +₹${mdNet}`);
  };

  const executeRecharge = () => {
    const amt = parseFloat(amount);
    if (!custNumber || isNaN(amt) || amt <= 0) {
      showToast('Enter valid customer number and amount', 'error');
      return;
    }
    const op = operators.find((o) => o.code === selectedOp) || operators[0];
    requestTpin(`${op.name} • ${custNumber} • ₹${amt.toFixed(2)}`, (pin) => {
      callLiveRechargeApi(pin);
    });
  };

  const executeAeps = () => {
    const cleanAadhaar = aadhaar.replace(/\D/g, '');
    const amt = parseFloat(aepsAmt);
    if (cleanAadhaar.length !== 12 || isNaN(amt) || amt < 100 || amt > 10000) {
      showToast('Enter valid 12-digit Aadhaar and amount (₹100 – ₹10,000)', 'error');
      return;
    }

    setBiometricScanning(true);
    setTimeout(async () => {
      try {
        if (dbUserId) {
          const res = await fetch('/api/aeps', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              aadhaarLast4: cleanAadhaar.slice(-4),
              bankName: aepsBank,
              amount: amt,
            }),
          });
          const data = await res.json();
          if (!res.ok) {
            showToast(data.error || 'AEPS withdrawal failed', 'error');
            return;
          }
          setAadhaar('');
          showToast(`AEPS ₹${amt} withdrawn! RRN: ${data.rrn} (+₹${data.commission} comm credited to Settlement)`);
          await loadDashboardData();
          return;
        }

        // Demo fallback
        const comm = Math.min(10, +(amt * 0.0025 * 0.95).toFixed(2));
        setSettlementBalance((b) => +(b + amt + comm).toFixed(2));
        showToast(`AEPS ₹${amt} withdrawn via Mantra RD! (+₹${comm} comm)`);
        setAadhaar('');
      } catch {
        showToast('Network error calling /api/aeps', 'error');
      } finally {
        setBiometricScanning(false);
      }
    }, 900);
  };

  const executeDmt = () => {
    const amt = parseFloat(dmtAmt);
    const fee = Math.max(10, +(amt * 0.01).toFixed(2));
    if (isNaN(amt) || amt < 100 || amt > 25000) {
      showToast('Enter valid DMT amount (₹100 – ₹25,000)', 'error');
      return;
    }
    if (amt + fee > mainBalance) {
      showToast(`Insufficient Main Wallet balance (Need ₹${(amt + fee).toFixed(2)})`, 'error');
      return;
    }

    requestTpin(`IMPS Transfer ₹${amt} (+₹${fee} fee) to ${dmtBeneficiary}`, async (pin) => {
      if (dbUserId) {
        try {
          const res = await fetch('/api/dmt', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              beneficiary: dmtBeneficiary,
              amount: amt,
              tpin: pin,
            }),
          });
          const data = await res.json();
          if (!res.ok) {
            showToast(data.error || 'DMT transfer failed', 'error');
            return;
          }
          showToast(`IMPS ₹${amt} sent! Order: ${data.orderId} | UTR: ${data.utr}`);
          await loadDashboardData();
          return;
        } catch {
          showToast('Network error calling /api/dmt', 'error');
          return;
        }
      }

      // Demo fallback
      if (pin !== '1234') {
        showToast('Invalid T-PIN! Use demo T-PIN: 1234', 'error');
        return;
      }
      const opening = mainBalance;
      const closing = +(opening - amt - fee).toFixed(2);
      setMainBalance(closing);
      setLedger((prev) => [
        { id: `LDG-${Date.now().toString().slice(-4)}`, time: 'Just now', type: 'DEBIT', amount: amt + fee, opening, closing, remark: `DMT IMPS: ${dmtBeneficiary}` },
        ...prev,
      ]);
      showToast(`IMPS ₹${amt} sent successfully! UTR: IMPS${Math.floor(10000000 + Math.random() * 90000000)}`);
    });
  };

  const executeTravelBooking = () => {
    const amt = parseFloat(travelForm.amount);
    const cleanPhone = travelForm.passengerPhone.replace(/\D/g, '');
    if (!travelForm.origin.trim() || !travelForm.destination.trim() || !travelForm.passengerName.trim()) {
      showToast('Enter origin, destination, and passenger name', 'error');
      return;
    }
    if (cleanPhone.length !== 10) {
      showToast('Enter valid 10-digit passenger mobile number', 'error');
      return;
    }
    if (isNaN(amt) || amt < 50) {
      showToast('Enter valid ticket fare (minimum ₹50)', 'error');
      return;
    }
    if (amt > mainBalance) {
      showToast('Insufficient Main Wallet balance for ticket fare', 'error');
      return;
    }

    const modeLabel =
      travelForm.mode === 'IRCTC'
        ? 'IRCTC Rail'
        : travelForm.mode === 'FLIGHT'
        ? 'Flight Booking'
        : 'Bus Ticket';

    requestTpin(
      `${modeLabel}: ${travelForm.origin} → ${travelForm.destination} • ₹${amt.toFixed(2)}`,
      async (pin) => {
        if (dbUserId) {
          try {
            const res = await fetch('/api/travel', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({
                ...travelForm,
                passengerPhone: cleanPhone,
                amount: amt,
                tpin: pin,
              }),
            });
            const data = await res.json();
            if (!res.ok) {
              showToast(data.error || 'Travel booking failed', 'error');
              return;
            }
            showToast(`Booked! PNR: ${data.pnr} | Order: ${data.orderId} (+₹${data.commission} comm)`);
            setTravelForm((prev) => ({ ...prev, passengerName: '', passengerPhone: '' }));
            await loadDashboardData();
            return;
          } catch {
            showToast('Network error calling /api/travel', 'error');
            return;
          }
        }

        if (pin !== '1234') {
          showToast('Invalid T-PIN! Use demo T-PIN: 1234', 'error');
          return;
        }
        const rate = travelForm.mode === 'IRCTC' ? 0.015 : travelForm.mode === 'FLIGHT' ? 0.02 : 0.03;
        const cap = travelForm.mode === 'IRCTC' ? 40 : travelForm.mode === 'FLIGHT' ? 350 : 120;
        const netComm = +(Math.min(cap, amt * rate) * 0.95).toFixed(2);
        const opening = mainBalance;
        const afterDebit = +(opening - amt).toFixed(2);
        const closing = +(afterDebit + netComm).toFixed(2);
        const pnr = `${travelForm.mode === 'IRCTC' ? 'PNR' : travelForm.mode === 'FLIGHT' ? 'FLT' : 'BUS'}${Math.floor(1000000 + Math.random() * 9000000)}`;

        setMainBalance(closing);
        const newTxn: TxnRow = {
          id: `TRV${Math.floor(100000 + Math.random() * 900000)}`,
          date: 'Just now',
          service: 'TRAVEL',
          operator: `${modeLabel} (${pnr})`,
          number: `${travelForm.origin} → ${travelForm.destination} • ${travelForm.passengerName}`,
          amount: amt,
          commission: netComm,
          status: 'SUCCESS',
          provider: `TRAVEL_${travelForm.mode}`,
        };
        setTxns((prev) => [newTxn, ...prev]);
        setLedger((prev) => [
          { id: `LDG-${Date.now().toString().slice(-4)}`, time: 'Just now', type: 'CREDIT', amount: netComm, opening: afterDebit, closing, remark: `Travel Commission: ${modeLabel} (${pnr})` },
          { id: `LDG-${(Date.now() - 1).toString().slice(-4)}`, time: 'Just now', type: 'DEBIT', amount: amt, opening, closing: afterDebit, remark: `${modeLabel}: ${travelForm.origin} → ${travelForm.destination}` },
          ...prev,
        ]);
        setTravelForm((prev) => ({ ...prev, passengerName: '', passengerPhone: '' }));
        showToast(`Booked! PNR: ${pnr} (+₹${netComm} comm)`);
      }
    );
  };

  const submitManualUtr = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleanUtr = utrInput.trim();
    const amt = parseFloat(utrAmt);
    if (!cleanUtr || isNaN(amt) || amt <= 0) return;

    if (dbUserId) {
      try {
        const res = await fetch('/api/wallet/fund-request', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            userId: dbUserId,
            amount: amt,
            utrNumber: cleanUtr,
            mode: 'BANK_UTR_MANUAL',
          }),
        });
        const data = await res.json();
        if (!res.ok) {
          showToast(data.error || 'UTR submission failed', 'error');
          return;
        }
        setUtrInput('');
        setUtrAmt('');
        showToast(`UTR ${cleanUtr} submitted for Super Admin approval! Telegram alert sent.`);
        await loadFundRequests();
        return;
      } catch {
        showToast('Network error submitting UTR', 'error');
        return;
      }
    }

    // Local Demo Fallback: duplicate check + add to Pending Admin Queue
    if (usedUtrs.includes(cleanUtr) || fundRequests.some((r) => r.utrNumber === cleanUtr)) {
      showToast(`Duplicate UTR Blocked! ${cleanUtr} has already been submitted.`, 'error');
      return;
    }
    setUsedUtrs((prev) => [...prev, cleanUtr]);
    const newReq: FundRequestRow = {
      id: `FR-${Date.now().toString().slice(-5)}`,
      userCode: ROLE_PROFILES[role].code,
      userName: ROLE_PROFILES[role].name,
      role,
      amount: amt,
      utrNumber: cleanUtr,
      status: 'PENDING',
      createdAt: 'Just now',
      remark: `Manual Load Request (${cleanUtr})`,
    };
    setFundRequests((prev) => [newReq, ...prev]);
    setUtrInput('');
    setUtrAmt('');
    showToast(`UTR ${cleanUtr} (₹${amt}) submitted! Switch to Super Admin → Admin Control Hub to approve.`);
  };

  const handleFundAction = async (requestId: string, action: 'APPROVE' | 'REJECT') => {
    setProcessingReqId(requestId);
    const targetReq = fundRequests.find((r) => r.id === requestId);

    if (dbUserId && !requestId.startsWith('FR-')) {
      try {
        const res = await fetch('/api/admin/fund-requests', {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ requestId, action, adminCode: 'ADM001' }),
        });
        const data = await res.json();
        if (!res.ok) {
          showToast(data.error || 'Action failed', 'error');
          setProcessingReqId(null);
          return;
        }
        showToast(`Fund Request ${action === 'APPROVE' ? 'Approved & Credited' : 'Rejected'}!`);
        await Promise.all([loadFundRequests(), loadDashboardData()]);
        setProcessingReqId(null);
        return;
      } catch {
        showToast('Network error updating fund request', 'error');
        setProcessingReqId(null);
        return;
      }
    }

    // Local Demo Fallback
    setFundRequests((prev) =>
      prev.map((r) => (r.id === requestId ? { ...r, status: action === 'APPROVE' ? 'APPROVED' : 'REJECTED' } : r))
    );
    if (action === 'APPROVE' && targetReq) {
      const opening = mainBalance;
      const closing = +(opening + targetReq.amount).toFixed(2);
      setMainBalance(closing);
      setLedger((prev) => [
        {
          id: `LDG-${Date.now().toString().slice(-4)}`,
          time: 'Just now',
          type: 'CREDIT',
          amount: targetReq.amount,
          opening,
          closing,
          remark: `Wallet Load Approved (UTR: ${targetReq.utrNumber})`,
        },
        ...prev,
      ]);
      showToast(`Approved! ₹${targetReq.amount.toLocaleString('en-IN')} credited (UTR: ${targetReq.utrNumber})`);
    } else {
      showToast(`Fund request rejected.`, 'error');
    }
    setProcessingReqId(null);
  };

  const openQuickService = (targetNav: NavKey, subTab?: 'MOBILE' | 'DTH' | 'BBPS' | 'FASTAG' | 'CC') => {
    setNav(targetNav);
    if (subTab) {
      setServiceTab(subTab);
      const first = operators.find((o) => o.category === subTab);
      if (first) setSelectedOp(first.code);
    }
  };

  const PG_WISE_DATA = [
    { name: 'Razorpay PG (UPI)', today: 14500, mtd: 482000, ytd: 6612875 },
    { name: 'MJ Pay Direct PG', today: 8200, mtd: 315400, ytd: 5956256 },
    { name: 'Premium PG 5C', today: 5000, mtd: 198000, ytd: 4132799 },
    { name: 'Manual Bank UTR', today: 12000, mtd: 142500, ytd: 1823068 },
  ];

  const SERVICE_WISE_DATA = [
    { name: 'BBPS Utility Bills', today: 1840, mtd: 245000, ytd: 6627117.66, color: 'bg-blue-600' },
    { name: 'AEPS Cash Withdrawal', today: 6000, mtd: 390000, ytd: 10845200.0, color: 'bg-orange-500' },
    { name: 'DMT IMPS Transfer', today: 5000, mtd: 185000, ytd: 2760995.78, color: 'bg-amber-500' },
    { name: 'Mobile & DTH Recharge', today: 299, mtd: 94200, ytd: 2410500.0, color: 'bg-emerald-500' },
    { name: 'Credit Card Payment', today: 0, mtd: 62000, ytd: 2150400.0, color: 'bg-violet-500' },
  ];

  const PERF_METRICS = {
    TRANSACTIONS: { today: '₹13,139.00', mtd: '₹9,76,200.00', ytd: '₹2,76,16,379.44' },
    COMMISSIONS: { today: '₹284.50', mtd: '₹18,420.00', ytd: '₹4,92,180.25' },
    TOPUP: { today: '₹25,000.00', mtd: '₹8,40,000.00', ytd: '₹2,41,10,000.00' },
  };

  const downloadCsv = (filename: string, rows: Array<Record<string, any>>) => {
    if (!rows || rows.length === 0) {
      showToast('No records available to export', 'error');
      return;
    }
    const headers = Object.keys(rows[0]);
    const escapeCell = (val: any) => `"${String(val ?? '').replace(/"/g, '""')}"`;
    const csvBody = [
      headers.map(escapeCell).join(','),
      ...rows.map((r) => headers.map((h) => escapeCell(r[h])).join(',')),
    ].join('\n');

    const blob = new Blob(['\uFEFF' + csvBody], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(url);
    showToast(`Downloaded ${filename} (${rows.length} rows)`);
  };

  const NAV_LABELS: Record<NavKey, string> = {
    HOME: 'Home',
    DASHBOARD: 'Transaction Summary & Analytics',
    RECHARGE: 'Recharge & BBPS',
    AEPS: 'AEPS Cash Withdrawal',
    DMT: 'DMT Money Transfer',
    TRAVEL: 'Travel Hub',
    WALLET: 'Wallet & Add Fund',
    PASSBOOK: 'Passbook & Reports',
    NETWORK: 'Partner Network',
    ADMIN: 'Admin Control Hub',
    HELPDESK: 'Complaint & Helpdesk',
    PROFILE: 'My Profile & KYC',
  };

  const handlePasswordChange = async (e: React.FormEvent) => {
    e.preventDefault();
    if (newPwd.length < 12) {
      showToast('Password must be at least 12 characters long', 'error');
      return;
    }
    if (!/[A-Z]/.test(newPwd) || !/[a-z]/.test(newPwd) || !/[0-9]/.test(newPwd) || !/[^A-Za-z0-9]/.test(newPwd)) {
      showToast('Include uppercase, lowercase, number, and special character', 'error');
      return;
    }
    if (newPwd !== confirmPwd) {
      showToast('New Password and Confirm Password do not match', 'error');
      return;
    }

    try {
      const res = await fetch('/api/user/security', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ type: 'PASSWORD', currentValue: currentPwd, newValue: newPwd }),
      });
      const data = await res.json();
      if (!res.ok) {
        showToast(data.error || 'Failed to update password', 'error');
        return;
      }
      setCurrentPwd('');
      setNewPwd('');
      setConfirmPwd('');
      setPwdModalOpen(false);
      setPwdAlert({ mustChange: false, expiresAt: null });
      showToast('Password updated in database successfully!');
    } catch {
      showToast('Network error updating password', 'error');
    }
  };

  const handleTpinChange = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleanOld = oldTpin.trim();
    const cleanNew = newTpin.trim();
    const cleanConf = confirmNewTpin.trim();

    if (!/^\d{4}$/.test(cleanOld)) {
      showToast('Current T-PIN must be 4 digits', 'error');
      return;
    }
    if (!/^\d{4}$/.test(cleanNew)) {
      showToast('New T-PIN must be exactly 4 digits', 'error');
      return;
    }
    if (cleanNew !== cleanConf) {
      showToast('New T-PIN and Confirm T-PIN do not match', 'error');
      return;
    }

    try {
      const res = await fetch('/api/user/security', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ type: 'TPIN', currentValue: cleanOld, newValue: cleanNew }),
      });
      const data = await res.json();
      if (!res.ok) {
        showToast(data.error || 'Failed to update T-PIN', 'error');
        return;
      }
      setOldTpin('');
      setNewTpin('');
      setConfirmNewTpin('');
      setPwdModalOpen(false);
      showToast('4-Digit T-PIN updated in database successfully!');
    } catch {
      showToast('Network error updating T-PIN', 'error');
    }
  };

  const cardBg = dark
    ? 'bg-slate-900/75 border-white/10 text-slate-100 backdrop-blur-xl'
    : 'bg-white border-slate-200 text-slate-900 shadow-sm';
  const inputBg = dark
    ? 'bg-slate-950/70 border-white/10 text-white placeholder:text-slate-500'
    : 'bg-slate-50 border-slate-300 text-slate-900 placeholder:text-slate-400';
  const filteredOps = operators.filter((o) => o.category === serviceTab);
  const activeProfile = liveProfile || ROLE_PROFILES[role];
  const currentSlide = PROMO_SLIDES[slideIdx];

  return (
    <div className={`h-screen overflow-hidden flex transition-colors ${dark ? 'bg-slate-950 text-slate-100' : 'bg-slate-100 text-slate-900'}`}>
      <SessionGuard />
      {/* DigiSeva-inspired Deep Navy Sidebar */}
      <aside
        className={`shrink-0 flex flex-col justify-between overflow-hidden transition-all duration-300 ${
          sidebarOpen ? 'w-64 border-r p-4' : 'w-0 border-0 p-0'
        } ${
          dark ? 'bg-[#071024] border-white/10 text-slate-200' : 'bg-[#0a1d4e] border-slate-800 text-slate-100'
        }`}
      >
        <div>
          <div className="flex items-center gap-3 px-2 py-2.5 mb-5 border-b border-white/10 pb-4">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-sky-400 to-indigo-600 flex items-center justify-center font-black text-white shadow-lg shadow-sky-500/25">
              {brandName.slice(0, 2).toUpperCase()}
            </div>
            <div>
              <div className="font-extrabold text-base tracking-tight text-white leading-tight">{brandName}</div>
              <div className="text-[11px] text-sky-300/80">{tagline}</div>
            </div>
          </div>

          <nav className="space-y-1 text-sm overflow-y-auto max-h-[calc(100vh-175px)] pr-1">
            {[
              { id: 'HOME', label: 'Home', icon: Home },
              { id: 'DASHBOARD', label: 'Dashboard', icon: BarChart3 },
              { id: 'RECHARGE', label: 'Recharge & BBPS', icon: Smartphone },
              { id: 'AEPS', label: 'AEPS Service', icon: Fingerprint },
              { id: 'DMT', label: 'DMT Transfer', icon: Send },
              { id: 'TRAVEL', label: 'Travel Hub', icon: Plane },
              { id: 'WALLET', label: 'Wallet & Add Fund', icon: Wallet },
            ].map((item: any) => {
              const Icon = item.icon;
              const active = nav === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => setNav(item.id)}
                  className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl font-medium transition ${
                    active
                      ? 'bg-gradient-to-r from-sky-500/25 to-indigo-500/20 text-sky-300 border border-sky-400/30 shadow-sm'
                      : 'text-slate-300/80 hover:bg-white/10 hover:text-white'
                  }`}
                >
                  <Icon className="w-4 h-4 shrink-0" />
                  <span className="truncate">{item.label}</span>
                </button>
              );
            })}

            {/* Expandable Report Dropdown (9 Sub-Reports) */}
            <div className="space-y-1">
              <button
                type="button"
                onClick={() => setReportMenuOpen((o) => !o)}
                className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl font-medium transition ${
                  nav === 'PASSBOOK'
                    ? 'bg-gradient-to-r from-sky-500/25 to-indigo-500/20 text-sky-300 border border-sky-400/30 shadow-sm'
                    : 'text-slate-300/80 hover:bg-white/10 hover:text-white'
                }`}
              >
                <span className="flex items-center gap-3 min-w-0">
                  <BookOpen className="w-4 h-4 shrink-0" />
                  <span className="truncate">Report</span>
                </span>
                <ChevronDown
                  className={`w-4 h-4 shrink-0 transition-transform duration-200 ${
                    reportMenuOpen ? 'rotate-180' : ''
                  }`}
                />
              </button>

              {reportMenuOpen && (
                <div className="pl-3 space-y-1 pt-0.5">
                  {[
                    { key: 'ACCOUNT', label: 'Account Report' },
                    { key: 'RECHARGE', label: 'Recharge Report' },
                    { key: 'BBPS', label: 'Bill Payment Report' },
                    { key: 'FASTAG', label: 'Fastag Report' },
                    { key: 'COMPLAIN', label: 'Complain' },
                    { key: 'EPOS', label: 'EPOS Transaction Report' },
                    { key: 'PG', label: 'Payment Gateway Report' },
                    { key: 'CARD', label: 'Card Payment Report' },
                    { key: 'MOVE_TO_BANK', label: 'Move to Bank Report' },
                  ].map((sub) => {
                    const isSubActive =
                      (sub.key === 'COMPLAIN' && nav === 'HELPDESK') ||
                      (nav === 'PASSBOOK' && reportTab === sub.key);
                    return (
                      <button
                        key={sub.key}
                        type="button"
                        onClick={() => {
                          if (sub.key === 'COMPLAIN') {
                            setNav('HELPDESK');
                            loadTickets();
                            return;
                          }
                          const chosen = sub.key as ReportTabKey;
                          setReportTab(chosen);
                          setReportFromDate('');
                          setReportToDate('');
                          setReportStatusFilter('ALL');
                          setReportSearchQuery('');
                          setNav('PASSBOOK');
                          loadReportData(chosen, { from: '', to: '', status: 'ALL', q: '' });
                        }}
                        className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-medium transition ${
                          isSubActive
                            ? 'bg-sky-500/20 text-sky-300 border border-sky-400/30'
                            : 'text-slate-300/75 hover:bg-white/10 hover:text-white'
                        }`}
                      >
                        <span
                          className={`w-2 h-2 rounded-full border shrink-0 ${
                            isSubActive ? 'border-sky-300 bg-sky-400' : 'border-slate-400'
                          }`}
                        />
                        <span className="truncate">{sub.label}</span>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>

            {[
              ...(role !== 'RETAILER' ? [{ id: 'NETWORK', label: 'Partner Network', icon: Users }] : []),
              ...(role === 'SUPER_ADMIN' ? [{ id: 'ADMIN', label: 'Admin Control Hub', icon: Sliders }] : []),
              { id: 'HELPDESK', label: 'Complaint & Helpdesk', icon: HelpCircle },
            ].map((item: any) => {
              const Icon = item.icon;
              const active = nav === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => setNav(item.id)}
                  className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl font-medium transition ${
                    active
                      ? 'bg-gradient-to-r from-sky-500/25 to-indigo-500/20 text-sky-300 border border-sky-400/30 shadow-sm'
                      : 'text-slate-300/80 hover:bg-white/10 hover:text-white'
                  }`}
                >
                  <Icon className="w-4 h-4 shrink-0" />
                  <span className="truncate">{item.label}</span>
                </button>
              );
            })}
          </nav>
        </div>

        <div className="p-3 rounded-xl bg-white/5 border border-white/10 text-xs">
          <div className="flex items-center justify-between mb-1">
            <span className="font-semibold text-sky-300 flex items-center gap-1.5">
              <ShieldCheck className="w-3.5 h-3.5" /> Portal Status
            </span>
            <span className="px-1.5 py-0.5 rounded bg-emerald-500/20 text-emerald-300 text-[10px] font-semibold">
              {dbUserId ? 'LIVE DB' : 'DEMO'}
            </span>
          </div>
          <div className="text-slate-400 text-[11px]">NPCI BBPS & AEPS Active</div>
        </div>
      </aside>

      {/* Main Column */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top Header Bar (Hybrid: DigiSeva + KliqPay Timer + Rich Profile Card) */}
        <header
          ref={dropdownRef}
          className={`h-16 border-b px-5 flex items-center justify-between gap-3 sticky top-0 z-30 backdrop-blur-md ${
            dark ? 'bg-slate-950/85 border-white/10' : 'bg-white/95 border-slate-200 shadow-sm'
          }`}
        >
          {/* Left: Session Timer + Helpdesk Quick Pill + Role Switcher */}
          <div className="flex items-center gap-2.5 flex-wrap">
            <button
              type="button"
              onClick={() => setSidebarOpen((o) => !o)}
              title={sidebarOpen ? 'Hide Sidebar' : 'Show Sidebar'}
              className={`p-2 rounded-xl border transition ${
                dark
                  ? 'bg-slate-900/80 border-white/10 text-slate-200 hover:bg-slate-800'
                  : 'bg-slate-100 border-slate-200 text-slate-700 hover:bg-slate-200'
              }`}
            >
              <PanelLeft className="w-4 h-4 text-sky-500" />
            </button>

            <span
              title="Resets to 15:00 on any click or activity"
              className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-emerald-500/15 text-emerald-500 text-xs font-mono border border-emerald-500/30"
            >
              <Clock className="w-3.5 h-3.5" /> {formatTimer(sessionSecs)}
            </span>

            <div className="hidden xl:flex items-center gap-3 text-xs text-slate-400 pl-2 border-l border-white/10">
              <span className="flex items-center gap-1.5">
                <PhoneCall className="w-3.5 h-3.5 text-sky-400" />
                <strong className={dark ? 'text-slate-200' : 'text-slate-800'}>Helpdesk:</strong> {supportPhone}
              </span>
              <span className="flex items-center gap-1.5">
                <Mail className="w-3.5 h-3.5 text-sky-400" /> {supportEmail}
              </span>
            </div>

            <span className="px-2.5 py-1 rounded-lg bg-sky-500/15 text-sky-400 border border-sky-500/30 text-xs font-semibold">
              {activeProfile.label} ({activeProfile.code})
            </span>
          </div>

          {/* Right: Multi-Wallet Dropdown + Theme Toggle + Rich Profile Dropdown */}
          <div className="flex items-center gap-2.5 relative">
            {/* Multi-Wallet Pill */}
            <div className="relative">
              <button
                onClick={() => {
                  setWalletDropdownOpen((o) => !o);
                  setProfileDropdownOpen(false);
                }}
                className="flex items-center gap-2.5 px-3.5 py-1.5 rounded-xl bg-gradient-to-r from-[#17367d] to-[#234ba6] text-white shadow-md hover:opacity-95 transition"
              >
                <Wallet className="w-4 h-4 text-sky-300" />
                <div className="text-left leading-tight">
                  <div className="text-[9px] uppercase tracking-wider text-sky-200 font-semibold">Wallets</div>
                  <div className="text-xs font-bold font-mono">
                    ₹{mainBalance.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                  </div>
                </div>
                <RefreshCw
                  onClick={(e) => {
                    e.stopPropagation();
                    loadDashboardData();
                    showToast('Wallet balances synced!');
                  }}
                  className={`w-3.5 h-3.5 text-sky-200 hover:text-white ${refreshingWallet ? 'animate-spin' : ''}`}
                />
                <ChevronDown className="w-3.5 h-3.5 text-sky-200" />
              </button>

              {walletDropdownOpen && (
                <div className={`absolute right-0 mt-2 w-64 rounded-2xl border p-4 shadow-2xl z-40 ${dark ? 'bg-slate-900 border-white/15' : 'bg-white border-slate-200'}`}>
                  <div className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-3">Wallet Summary</div>
                  <div className="space-y-2.5 text-xs">
                    <div className="flex justify-between items-center p-2.5 rounded-xl bg-sky-500/10 border border-sky-500/20">
                      <span className="text-slate-400">Main Wallet</span>
                      <span className="font-mono font-bold text-sky-400">₹{mainBalance.toLocaleString('en-IN', { minimumFractionDigits: 2 })}</span>
                    </div>
                    <div className="flex justify-between items-center p-2.5 rounded-xl bg-emerald-500/10 border border-emerald-500/20">
                      <span className="text-slate-400">AEPS Settlement</span>
                      <span className="font-mono font-bold text-emerald-400">₹{settlementBalance.toLocaleString('en-IN', { minimumFractionDigits: 2 })}</span>
                    </div>
                  </div>
                  <button
                    onClick={() => {
                      setWalletDropdownOpen(false);
                      setNav('WALLET');
                    }}
                    className="mt-3 w-full py-2 rounded-xl bg-sky-500 text-white text-xs font-semibold hover:bg-sky-400"
                  >
                    + Add Money / Settlement
                  </button>
                </div>
              )}
            </div>

            {/* Theme Toggle */}
            <button onClick={() => setDark(!dark)} className={`p-2 rounded-xl border ${cardBg}`} title="Toggle Theme">
              {dark ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4 text-slate-600" />}
            </button>

            {/* Rich Profile Trigger (DigiSeva Style) */}
            <div className="relative">
              <button
                onClick={() => {
                  setProfileDropdownOpen((o) => !o);
                  setWalletDropdownOpen(false);
                }}
                className={`flex items-center gap-2.5 px-2.5 py-1 rounded-xl border transition ${cardBg}`}
              >
                <div className="w-8 h-8 rounded-full bg-gradient-to-br from-sky-500 to-indigo-600 text-white font-bold text-xs flex items-center justify-center">
                  {activeProfile.name.slice(0, 2).toUpperCase()}
                </div>
                <div className="hidden md:block text-left leading-tight">
                  <div className="text-xs font-bold">{activeProfile.code}</div>
                  <div className="text-[11px] text-slate-400 max-w-[120px] truncate">{activeProfile.name}</div>
                </div>
                <ChevronDown className="w-3.5 h-3.5 text-slate-400" />
              </button>

              {profileDropdownOpen && (
                <div className={`absolute right-0 mt-2 w-72 rounded-2xl border overflow-hidden shadow-2xl z-40 ${dark ? 'bg-slate-900 border-white/15' : 'bg-white border-slate-200'}`}>
                  <div className="bg-gradient-to-br from-indigo-600 to-blue-700 p-5 text-center text-white">
                    <div className="w-12 h-12 rounded-full bg-white/20 mx-auto flex items-center justify-center mb-2">
                      <User className="w-6 h-6" />
                    </div>
                    <div className="font-bold text-sm">{activeProfile.name}</div>
                    <div className="text-xs text-sky-200 font-mono mt-0.5">{activeProfile.code} • {activeProfile.label}</div>
                  </div>
                  <div className="p-4 space-y-2.5 text-xs border-b border-white/10">
                    <div className="flex justify-between items-center">
                      <span className="text-slate-400 flex items-center gap-1.5"><PhoneCall className="w-3.5 h-3.5 text-sky-400" /> Mobile No.</span>
                      <span className="font-mono font-medium">{activeProfile.phone}</span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-slate-400 flex items-center gap-1.5"><BadgeCheck className="w-3.5 h-3.5 text-emerald-400" /> E-KYC Status</span>
                      <span className="inline-flex items-center gap-1 text-emerald-400 font-semibold">
                        <span className="w-2 h-2 rounded-full bg-emerald-400" /> Active
                      </span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-slate-400 flex items-center gap-1.5"><Mail className="w-3.5 h-3.5 text-rose-400" /> Email</span>
                      <span className="truncate max-w-[160px]">{activeProfile.email}</span>
                    </div>
                  </div>
                  <div className="p-2 space-y-1 text-xs">
                    <button onClick={() => { setProfileDropdownOpen(false); setNav('PROFILE'); }} className="w-full flex items-center justify-between px-3 py-2 rounded-lg hover:bg-white/5">
                      <span className="flex items-center gap-2"><User className="w-3.5 h-3.5 text-sky-400" /> My Profile</span>
                      <ChevronRight className="w-3.5 h-3.5 text-slate-500" />
                    </button>
                    <button onClick={() => { setProfileDropdownOpen(false); setPwdModalTab('PASSWORD'); setPwdModalOpen(true); }} className="w-full flex items-center justify-between px-3 py-2 rounded-lg hover:bg-white/5">
                      <span className="flex items-center gap-2"><KeyRound className="w-3.5 h-3.5 text-amber-400" /> Change Password / T-PIN</span>
                      <ChevronRight className="w-3.5 h-3.5 text-slate-500" />
                    </button>
                    <button
                      onClick={async () => {
                        await fetch('/api/auth/logout', { method: 'POST' }).catch(() => {});
                        window.location.href = '/login';
                      }}
                      className="mt-1 w-full py-2.5 rounded-xl bg-rose-600 hover:bg-rose-500 text-white font-semibold flex items-center justify-center gap-2"
                    >
                      <LogOut className="w-3.5 h-3.5" /> Logout
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </header>

        {/* Toast */}
        {toast && (
          <div className={`fixed bottom-5 right-5 z-50 px-4 py-3 rounded-xl shadow-2xl border text-sm font-medium flex items-center gap-2 ${
            toast.type === 'success' ? 'bg-emerald-950/95 border-emerald-500/40 text-emerald-200' : 'bg-rose-950/95 border-rose-500/40 text-rose-200'
          }`}>
            {toast.type === 'success' ? <CheckCircle2 className="w-4 h-4 text-emerald-400" /> : <AlertTriangle className="w-4 h-4 text-rose-400" />}
            {toast.text}
          </div>
        )}

        {/* Main Workspace */}
        <main className="p-6 flex-1 overflow-y-auto space-y-6">
          {/* Universal Back Button & Breadcrumb on all sub-pages */}
          {nav !== 'HOME' && (
            <div className="flex items-center justify-between flex-wrap gap-3">
              <div className="flex items-center gap-3">
                <button
                  onClick={() => setNav('HOME')}
                  className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border text-xs font-semibold transition hover:border-sky-400/50 ${
                    dark
                      ? 'bg-slate-900/80 border-white/10 text-slate-200 hover:bg-slate-800'
                      : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50 shadow-sm'
                  }`}
                >
                  <ArrowLeft className="w-4 h-4 text-sky-500" /> Back to Home
                </button>
                <div className="text-xs text-slate-400 flex items-center gap-1.5">
                  <button onClick={() => setNav('HOME')} className="hover:text-sky-400">Home</button>
                  <span>/</span>
                  <span className={`font-semibold ${dark ? 'text-slate-100' : 'text-slate-800'}`}>{NAV_LABELS[nav]}</span>
                </div>
              </div>
            </div>
          )}

          {/* ==================== HYBRID HOME PAGE (V3) ==================== */}
          {pwdAlert.mustChange && (
            <div className="mb-6 rounded-2xl border border-amber-500/40 bg-amber-500/10 p-4 flex flex-wrap items-center justify-between gap-3">
              <div className="text-sm">
                <span className="font-bold text-amber-400">Action Required:</span>{' '}
                <span className="text-slate-200">
                  You are using a temporary password. Change it within{' '}
                  <strong className="text-amber-300">
                    {pwdAlert.expiresAt
                      ? `${Math.max(
                          1,
                          Math.ceil((new Date(pwdAlert.expiresAt).getTime() - Date.now()) / (1000 * 60 * 60))
                        )} hours`
                      : '72 hours'}
                  </strong>{' '}
                  or your account will automatically lock.
                </span>
              </div>
              <button
                onClick={() => setPwdModalOpen(true)}
                className="px-4 py-1.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 text-xs font-bold"
              >
                Change Password Now
              </button>
            </div>
          )}
          
          {role !== 'SUPER_ADMIN' && myKyc?.status !== 'VERIFIED' && (
            <div
              className={`mb-6 rounded-2xl border p-4 flex flex-wrap items-center justify-between gap-3 ${
                myKyc?.status === 'REJECTED'
                  ? dark
                    ? 'border-rose-500/40 bg-rose-500/10'
                    : 'border-rose-300 bg-rose-50'
                  : myKyc?.status === 'SUBMITTED'
                  ? dark
                    ? 'border-sky-500/40 bg-sky-500/10'
                    : 'border-sky-300 bg-sky-50'
                  : dark
                  ? 'border-indigo-500/40 bg-indigo-500/10'
                  : 'border-indigo-300 bg-indigo-50'
              }`}
            >
              <div className="text-sm">
                {myKyc?.status === 'REJECTED' ? (
                  <>
                    <span className={`font-bold ${dark ? 'text-rose-400' : 'text-rose-700'}`}>KYC Rejected:</span>{' '}
                    <span className={dark ? 'text-slate-200' : 'text-slate-700'}>
                      {myKyc.rejectionReason || 'Documents unclear'}. Please re-upload clear documents.
                    </span>
                  </>
                ) : myKyc?.status === 'SUBMITTED' ? (
                  <>
                    <span className={`font-bold ${dark ? 'text-sky-400' : 'text-sky-700'}`}>KYC Under Review:</span>{' '}
                    <span className={dark ? 'text-slate-200' : 'text-slate-700'}>
                      Your PAN ({myKyc.panNumber}) & KYC documents are pending Super Admin approval.
                    </span>
                  </>
                ) : (
                  <>
                    <span className={`font-bold ${dark ? 'text-indigo-300' : 'text-indigo-700'}`}>
                      Complete Your Partner KYC:
                    </span>{' '}
                    <span className={dark ? 'text-slate-200' : 'text-slate-700'}>
                      Submit PAN Card, e-KYC documents & Shop details to activate full AEPS/DMT services.
                    </span>
                  </>
                )}
              </div>
              <button
                onClick={() => setKycModalOpen(true)}
                className="px-4 py-1.5 rounded-xl bg-sky-600 hover:bg-sky-500 text-white text-xs font-bold shadow-sm"
              >
                {myKyc?.status === 'SUBMITTED' ? 'View / Update KYC' : 'Submit KYC Documents'}
              </button>
            </div>
          )}

          {nav === 'HOME' && (
            <>
              {/* Top Row: Quick Service Tiles (DigiSeva Style) */}
              <div className={`rounded-2xl border p-5 ${cardBg}`}>
                <div className="flex items-center justify-between mb-4">
                  <div>
                    <h2 className="text-base font-bold">Quick Services</h2>
                    <p className="text-xs text-slate-400">Select a service to launch instant checkout</p>
                  </div>
                  <span className="text-[11px] px-2.5 py-1 rounded-full bg-sky-500/15 text-sky-400 font-semibold border border-sky-500/20">
                    B2B Live Desk
                  </span>
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3.5">
                  {[
                    { label: 'AEPS Service', sub: 'Cash Withdrawal', icon: Fingerprint, color: 'from-blue-500 to-indigo-600', onClick: () => openQuickService('AEPS') },
                    { label: 'DMT Transfer', sub: 'IMPS / NEFT', icon: Send, color: 'from-rose-500 to-pink-600', onClick: () => openQuickService('DMT') },
                    { label: 'Mobile & DTH', sub: 'Up to 2.5% Comm', icon: Smartphone, color: 'from-sky-500 to-cyan-600', onClick: () => openQuickService('RECHARGE', 'MOBILE') },
                    { label: 'BBPS Bills', sub: 'Elec, Gas, Water', icon: Zap, color: 'from-amber-500 to-orange-600', onClick: () => openQuickService('RECHARGE', 'BBPS') },
                    { label: 'CC Payment', sub: 'Credit Card Bill', icon: CreditCard, color: 'from-violet-500 to-purple-600', onClick: () => openQuickService('RECHARGE', 'CC') },
                    { label: 'Travel Hub', sub: 'IRCTC / Flights', icon: Plane, color: 'from-emerald-500 to-teal-600', onClick: () => openQuickService('TRAVEL') },
                  ].map((s) => {
                    const Icon = s.icon;
                    return (
                      <button
                        key={s.label}
                        onClick={s.onClick}
                        className={`group p-4 rounded-2xl border text-center transition hover:-translate-y-0.5 hover:border-sky-400/50 ${
                          dark ? 'bg-slate-950/60 border-white/10' : 'bg-slate-50/70 border-slate-200 hover:bg-white hover:shadow-md'
                        }`}
                      >
                        <div className={`w-12 h-12 mx-auto rounded-2xl bg-gradient-to-br ${s.color} text-white flex items-center justify-center shadow-lg mb-3 group-hover:scale-105 transition`}>
                          <Icon className="w-6 h-6" />
                        </div>
                        <div className="font-bold text-xs">{s.label}</div>
                        <div className="text-[10px] text-slate-400 mt-0.5">{s.sub}</div>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Middle Grid: Left (Promo Banner + Latest Updates) & Right (Need Help Support Desk) */}
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* Left 2 Columns */}
                <div className="lg:col-span-2 space-y-6">
                  {/* Promo Banner Carousel */}
                  <div className={`relative rounded-2xl overflow-hidden bg-gradient-to-r ${currentSlide.gradient} text-white p-7 shadow-xl`}>
                    <div className="max-w-xl">
                      <span className="inline-block px-2.5 py-1 rounded-full bg-white/20 text-[10px] font-bold tracking-wider uppercase mb-3">
                        {currentSlide.badge}
                      </span>
                      <h3 className="text-xl md:text-2xl font-extrabold leading-snug">{currentSlide.title}</h3>
                      <p className="text-xs md:text-sm text-white/85 mt-2 leading-relaxed">{currentSlide.subtitle}</p>
                      <button
                        onClick={() => openQuickService(currentSlide.target)}
                        className="mt-5 px-5 py-2.5 rounded-xl bg-white text-slate-900 font-bold text-xs hover:bg-slate-100 transition shadow-md"
                      >
                        {currentSlide.cta} →
                      </button>
                    </div>
                    <div className="absolute bottom-5 right-5 flex items-center gap-2">
                      <button
                        onClick={() => setSlideIdx((i) => (i - 1 + PROMO_SLIDES.length) % PROMO_SLIDES.length)}
                        className="p-1.5 rounded-lg bg-black/25 hover:bg-black/40"
                      >
                        <ChevronLeft className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => setSlideIdx((i) => (i + 1) % PROMO_SLIDES.length)}
                        className="p-1.5 rounded-lg bg-black/25 hover:bg-black/40"
                      >
                        <ChevronRight className="w-4 h-4" />
                      </button>
                    </div>
                  </div>

                  {/* Latest Updates Card (Live PostgreSQL Notice Board) */}
                  <div className={`rounded-2xl border overflow-hidden ${cardBg}`}>
                    <div className="bg-gradient-to-r from-sky-600 via-blue-600 to-rose-500 px-5 py-3 text-white flex items-center justify-between">
                      <span className="font-bold text-sm flex items-center gap-2">
                        <Bell className="w-4 h-4" /> Latest Updates & Important Notices
                      </span>
                      <span className="text-[11px] bg-white/20 px-2 py-0.5 rounded-full">Live Feed</span>
                    </div>
                    <div className="p-5 space-y-4 text-xs leading-relaxed">
                      {notices.filter((n) => n.isActive).length === 0 ? (
                        <p className="text-slate-400">No active announcements at this time.</p>
                      ) : (
                        notices
                          .filter((n) => n.isActive)
                          .map((n, idx, arr) => {
                            const badgeStyle =
                              n.badge === 'ALERT'
                                ? 'bg-rose-500/20 text-rose-400'
                                : n.badge === 'OFFER'
                                ? 'bg-emerald-500/20 text-emerald-400'
                                : n.badge === 'MAINTENANCE'
                                ? 'bg-amber-500/20 text-amber-400'
                                : 'bg-sky-500/20 text-sky-400';
                            return (
                              <div
                                key={n.id}
                                className={`flex items-start gap-3 ${
                                  idx < arr.length - 1 ? 'pb-3 border-b border-white/10' : ''
                                }`}
                              >
                                <span
                                  className={`px-2 py-0.5 rounded font-bold text-[10px] shrink-0 mt-0.5 ${badgeStyle}`}
                                >
                                  {n.badge}
                                </span>
                                <div className="min-w-0 flex-1">
                                  <div className="font-bold text-sm mb-0.5">{n.title}</div>
                                  <p className="text-slate-400 whitespace-pre-line">{n.content}</p>
                                </div>
                              </div>
                            );
                          })
                      )}
                    </div>
                  </div>
                </div>

                {/* Right 1 Column: "Need Help?" Hierarchy Support Card */}
                <div className={`rounded-2xl border overflow-hidden h-fit ${cardBg}`}>
                  <div className="bg-gradient-to-br from-[#0f172a] via-[#172554] to-[#1d4ed8] p-5 text-white flex items-center gap-3.5">
                    <div className="w-11 h-11 rounded-xl bg-white/15 flex items-center justify-center shrink-0">
                      <Headphones className="w-6 h-6 text-sky-300" />
                    </div>
                    <div>
                      <h3 className="font-extrabold text-base">Need Help?</h3>
                      <p className="text-xs text-sky-200/90">We&apos;re here to assist your network</p>
                    </div>
                  </div>

                  <div className="p-4 space-y-2.5 text-xs">
                    {[
                      { label: 'ASM Name / Mobile', value: 'Aishwarya Kumar • 9828077005', icon: User, badge: 'bg-sky-500/15 text-sky-400' },
                      { label: 'Distributor', value: 'Raj Alagiya • 8141381767', icon: Users, badge: 'bg-emerald-500/15 text-emerald-400' },
                      { label: 'Help Desk', value: '8071511507', icon: Headphones, badge: 'bg-indigo-500/15 text-indigo-400' },
                      { label: 'Onboarding Query', value: '9211332686', icon: UserPlus, badge: 'bg-rose-500/15 text-rose-400' },
                      { label: 'Technical Support', value: '8796633642', icon: Wrench, badge: 'bg-amber-500/15 text-amber-400' },
                      { label: 'Email Support', value: 'support@mjpay.store', icon: Mail, badge: 'bg-violet-500/15 text-violet-400' },
                    ].map((row) => {
                      const Icon = row.icon;
                      return (
                        <div
                          key={row.label}
                          className={`flex items-center justify-between gap-2 p-3 rounded-xl border ${
                            dark ? 'bg-slate-950/50 border-white/5' : 'bg-slate-50 border-slate-200/80'
                          }`}
                        >
                          <div className="flex items-center gap-2.5 min-w-0">
                            <div className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 ${row.badge}`}>
                              <Icon className="w-4 h-4" />
                            </div>
                            <span className="font-semibold truncate">{row.label}</span>
                          </div>
                          <span className="px-2.5 py-1 rounded-lg bg-sky-500/10 text-sky-400 font-mono text-[11px] font-semibold shrink-0">
                            {row.value}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            </>
          )}

          {/* ==================== PARTNER DASHBOARD / TRANSACTION SUMMARY ==================== */}
          {nav === 'DASHBOARD' && (
            <div className="space-y-6">
              {/* Performance Summary Card (Live PostgreSQL) */}
              <div className={`rounded-2xl border p-5 ${cardBg}`}>
                <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
                  <div className="flex items-center gap-2 font-bold text-base">
                    <TrendingUp className="w-5 h-5 text-sky-500" /> Performance Summary
                    <span className="text-[10px] px-2 py-0.5 rounded-full bg-emerald-500/15 text-emerald-500 font-bold">
                      LIVE DB
                    </span>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <div
                      className={`inline-flex p-1 rounded-xl border text-xs font-semibold ${
                        dark ? 'bg-slate-950/70 border-white/10' : 'bg-slate-100 border-slate-200'
                      }`}
                    >
                      {[
                        { id: 'TRANSACTIONS', label: 'Transactions' },
                        { id: 'COMMISSIONS', label: 'Commissions' },
                        { id: 'TOPUP', label: 'Wallet Top-up' },
                      ].map((t) => (
                        <button
                          key={t.id}
                          onClick={() => setPerfTab(t.id as any)}
                          className={`px-3.5 py-1.5 rounded-lg transition ${
                            perfTab === t.id
                              ? 'bg-sky-600 text-white shadow-sm'
                              : dark
                              ? 'text-slate-400 hover:text-white'
                              : 'text-slate-600 hover:text-slate-900'
                          }`}
                        >
                          {t.label}
                        </button>
                      ))}
                    </div>
                    <button
                      type="button"
                      onClick={loadAnalytics}
                      disabled={loadingAnalytics}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-sky-500/15 hover:bg-sky-500/25 text-sky-500 text-xs font-semibold border border-sky-500/30"
                    >
                      <RefreshCw className={`w-3.5 h-3.5 ${loadingAnalytics ? 'animate-spin' : ''}`} /> Sync
                    </button>
                  </div>
                </div>

                {/* 3 Live KPI Volume Cards (Today, MTD, YTD) */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div
                    className={`rounded-xl border-l-4 border-l-sky-500 border p-4 flex items-center justify-between ${
                      dark ? 'bg-slate-950/50 border-white/10' : 'bg-sky-50/40 border-slate-200'
                    }`}
                  >
                    <div>
                      <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                        Today&apos;s Volume
                      </div>
                      <div className="text-xl font-extrabold text-sky-500 mt-1 font-mono">
                        {liveMetrics[perfTab].today}
                      </div>
                    </div>
                    <div className="w-10 h-10 rounded-xl bg-sky-500/15 text-sky-500 flex items-center justify-center">
                      <Calendar className="w-5 h-5" />
                    </div>
                  </div>

                  <div
                    className={`rounded-xl border-l-4 border-l-indigo-500 border p-4 flex items-center justify-between ${
                      dark ? 'bg-slate-950/50 border-white/10' : 'bg-indigo-50/40 border-slate-200'
                    }`}
                  >
                    <div>
                      <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                        Month to Date (MTD)
                      </div>
                      <div className="text-xl font-extrabold text-indigo-500 mt-1 font-mono">
                        {liveMetrics[perfTab].mtd}
                      </div>
                    </div>
                    <div className="w-10 h-10 rounded-xl bg-indigo-500/15 text-indigo-500 flex items-center justify-center">
                      <TrendingUp className="w-5 h-5" />
                    </div>
                  </div>

                  <div
                    className={`rounded-xl border-l-4 border-l-rose-500 border p-4 flex items-center justify-between ${
                      dark ? 'bg-slate-950/50 border-white/10' : 'bg-rose-50/40 border-slate-200'
                    }`}
                  >
                    <div>
                      <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                        Year to Date (YTD)
                      </div>
                      <div className="text-xl font-extrabold text-rose-500 mt-1 font-mono">
                        {liveMetrics[perfTab].ytd}
                      </div>
                    </div>
                    <div className="w-10 h-10 rounded-xl bg-rose-500/15 text-rose-500 flex items-center justify-center">
                      <Trophy className="w-5 h-5" />
                    </div>
                  </div>
                </div>
              </div>

              {/* PG Wise & Service-Wise Split Grid */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* PG Wise Panel */}
                <div className={`rounded-2xl border border-t-4 border-t-sky-500 p-5 ${cardBg}`}>
                  <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
                    <h3 className="font-bold text-base text-sky-500">PG & Wallet Load Wise</h3>
                    <div className="flex items-center gap-2">
                      <div className="relative">
                        <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-2.5" />
                        <input
                          value={pgSearch}
                          onChange={(e) => setPgSearch(e.target.value)}
                          placeholder="Search mode..."
                          className={`pl-8 pr-3 py-1.5 rounded-lg border text-xs w-36 ${inputBg}`}
                        />
                      </div>
                      <button
                        onClick={() => downloadCsv('pg-wise-live-summary.csv', livePgWise)}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-sky-600 hover:bg-sky-500 text-white text-xs font-semibold"
                      >
                        <Download className="w-3.5 h-3.5" /> CSV
                      </button>
                    </div>
                  </div>
                  <div className="overflow-x-auto">
                    <table className="w-full text-xs text-left">
                      <thead className="text-slate-400 border-b border-white/10">
                        <tr>
                          <th className="pb-2.5">Payment Mode</th>
                          <th className="pb-2.5 text-right">Today</th>
                          <th className="pb-2.5 text-right">MTD</th>
                          <th className="pb-2.5 text-right">YTD</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-white/5">
                        {livePgWise.filter((p) => p.name.toLowerCase().includes(pgSearch.toLowerCase())).length === 0 ? (
                          <tr>
                            <td colSpan={4} className="py-8 text-center text-slate-400">
                              No approved wallet loads recorded this year yet.
                            </td>
                          </tr>
                        ) : (
                          livePgWise
                            .filter((p) => p.name.toLowerCase().includes(pgSearch.toLowerCase()))
                            .map((pg) => (
                              <tr key={pg.name}>
                                <td className="py-3 font-semibold flex items-center gap-2">
                                  <ShieldCheck className="w-4 h-4 text-sky-500 shrink-0" /> {pg.name}
                                </td>
                                <td className="py-3 text-right font-mono">₹{pg.today.toLocaleString('en-IN')}</td>
                                <td className="py-3 text-right font-mono">₹{pg.mtd.toLocaleString('en-IN')}</td>
                                <td className="py-3 text-right font-mono font-bold text-sky-500">
                                  ₹{pg.ytd.toLocaleString('en-IN')}
                                </td>
                              </tr>
                            ))
                        )}
                      </tbody>
                    </table>
                  </div>
                </div>

                {/* Service-Wise Panel + Live Visual Bar Chart */}
                <div className={`rounded-2xl border border-t-4 border-t-rose-500 p-5 space-y-5 ${cardBg}`}>
                  <div className="flex items-center justify-between gap-3">
                    <h3 className="font-bold text-base text-rose-500">Service-Wise (Live)</h3>
                    <button
                      onClick={() => downloadCsv('service-wise-live-summary.csv', liveServiceWise)}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-rose-600 hover:bg-rose-500 text-white text-xs font-semibold"
                    >
                      <Download className="w-3.5 h-3.5" /> CSV
                    </button>
                  </div>

                  <div className="overflow-x-auto">
                    <table className="w-full text-xs text-left">
                      <thead className="text-slate-400 border-b border-white/10">
                        <tr>
                          <th className="pb-2.5">Service</th>
                          <th className="pb-2.5 text-right">Today</th>
                          <th className="pb-2.5 text-right">MTD</th>
                          <th className="pb-2.5 text-right">YTD</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-white/5">
                        {liveServiceWise.map((s) => (
                          <tr key={s.name}>
                            <td className="py-2.5 font-semibold flex items-center gap-2">
                              <span className={`w-2.5 h-2.5 rounded-full ${s.color}`} /> {s.name}
                            </td>
                            <td className="py-2.5 text-right font-mono">₹{s.today.toLocaleString('en-IN')}</td>
                            <td className="py-2.5 text-right font-mono">₹{s.mtd.toLocaleString('en-IN')}</td>
                            <td className="py-2.5 text-right font-mono font-bold">₹{s.ytd.toLocaleString('en-IN')}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>

                  {/* Live YTD Volume Bar Chart */}
                  <div
                    className={`rounded-xl border p-4 ${
                      dark ? 'bg-slate-950/60 border-white/10' : 'bg-slate-50 border-slate-200'
                    }`}
                  >
                    <div className="text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-3">
                      YTD Volume Distribution
                    </div>
                    <div className="flex items-end justify-between gap-3 h-36 pt-2">
                      {liveServiceWise.map((s) => {
                        const maxYtd = Math.max(1, ...liveServiceWise.map((x) => x.ytd));
                        const pct = s.ytd === 0 ? 8 : Math.max(16, Math.round((s.ytd / maxYtd) * 100));
                        return (
                          <div
                            key={s.name}
                            className="flex-1 flex flex-col items-center gap-1.5 h-full justify-end group"
                          >
                            <span className="text-[10px] font-mono text-slate-400">
                              ₹{s.ytd >= 100000 ? `${(s.ytd / 100000).toFixed(1)}L` : s.ytd.toLocaleString('en-IN')}
                            </span>
                            <div
                              style={{ height: `${pct}%` }}
                              className={`w-full max-w-[38px] rounded-t-lg ${s.color} transition-all duration-500 shadow-md`}
                              title={`${s.name}: ₹${s.ytd.toLocaleString('en-IN')}`}
                            />
                            <span className="text-[10px] text-slate-400 truncate max-w-[70px] text-center">
                              {s.name.split(' ')[0]}
                            </span>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* ==================== RECHARGE & BBPS TAB (Bizz Solution Fast Flow) ==================== */}
          {nav === 'RECHARGE' && (
            <div className="space-y-6">
              <div className="flex flex-wrap gap-2">
                {[
                  { id: 'MOBILE', label: 'Mobile', icon: Smartphone },
                  { id: 'DTH', label: 'DTH', icon: Tv },
                  { id: 'BBPS', label: 'Electricity / BBPS', icon: Zap },
                  { id: 'FASTAG', label: 'FASTag', icon: Car },
                  { id: 'CC', label: 'Credit Card', icon: CreditCard },
                ].map((tab: any) => {
                  const Icon = tab.icon;
                  return (
                    <button
                      key={tab.id}
                      onClick={() => {
                        setServiceTab(tab.id);
                        const first = operators.find((o) => o.category === tab.id);
                        if (first) setSelectedOp(first.code);
                      }}
                      className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-medium border transition ${
                        serviceTab === tab.id ? 'bg-sky-500 text-white border-sky-400 shadow-lg shadow-sky-500/20' : cardBg
                      }`}
                    >
                      <Icon className="w-4 h-4" />
                      {tab.label}
                    </button>
                  );
                })}
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
                <div className={`lg:col-span-2 rounded-2xl border p-6 ${cardBg}`}>
                  <h2 className="text-lg font-bold mb-4">{serviceTab} Fast Checkout</h2>
                  <div className="space-y-4">
                    <div>
                      <label className="text-xs text-slate-400 block mb-1.5">Operator</label>
                      <select value={selectedOp} onChange={(e) => setSelectedOp(e.target.value)} className={`w-full rounded-xl border px-3 py-2.5 text-sm ${inputBg}`}>
                        {filteredOps.map((o) => (
                          <option key={o.code} value={o.code}>
                            {o.name} ({o.retComm}% comm)
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="text-xs text-slate-400 block mb-1.5">Customer / Consumer No.</label>
                      <input value={custNumber} onChange={(e) => setCustNumber(e.target.value)} placeholder="98250XXXXX" className={`w-full rounded-xl border px-3 py-2.5 text-sm ${inputBg}`} />
                    </div>
                    <div>
                      <label className="text-xs text-slate-400 block mb-1.5">Amount (₹)</label>
                      <input type="number" value={amount} onChange={(e) => setAmount(e.target.value)} placeholder="299" className={`w-full rounded-xl border px-3 py-2.5 text-sm ${inputBg}`} />
                    </div>
                    <button onClick={executeRecharge} className="w-full py-3 rounded-xl bg-gradient-to-r from-sky-500 to-indigo-600 text-white font-semibold text-sm hover:opacity-95">
                      Proceed to Pay (T-PIN)
                    </button>
                  </div>
                </div>

                <div className={`lg:col-span-3 rounded-2xl border p-6 ${cardBg}`}>
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="font-bold">Recent Transactions</h3>
                    <button onClick={loadDashboardData} className="text-xs text-sky-400 flex items-center gap-1 hover:underline">
                      <RefreshCw className="w-3.5 h-3.5" /> Refresh
                    </button>
                  </div>
                  <div className="overflow-x-auto">
                    <table className="w-full text-sm text-left">
                      <thead className="text-xs text-slate-400 border-b border-white/10">
                        <tr>
                          <th className="pb-2">TXN ID</th>
                          <th className="pb-2">Operator</th>
                          <th className="pb-2">Number</th>
                          <th className="pb-2">Amount</th>
                          <th className="pb-2">Status</th>
                          <th className="pb-2">Receipt</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-white/5">
                        {txns.map((t) => (
                          <tr key={t.id}>
                            <td className="py-2.5 font-mono text-xs">{t.id}</td>
                            <td className="py-2.5">{t.operator}</td>
                            <td className="py-2.5 font-mono text-xs">{t.number}</td>
                            <td className="py-2.5 font-semibold">₹{t.amount}</td>
                            <td className="py-2.5">
                              <span className="px-2 py-0.5 rounded-full text-[11px] bg-emerald-500/15 text-emerald-400">{t.status}</span>
                            </td>
                            <td className="py-2.5">
                              <button onClick={() => setReceiptTxn(t)} className="text-sky-400 hover:underline flex items-center gap-1 text-xs">
                                <Printer className="w-3.5 h-3.5" /> Print
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            </div>
          )}

          {nav === 'AEPS' && (
            <div className={`max-w-xl rounded-2xl border p-6 ${cardBg}`}>
              <div className="flex items-center justify-between gap-2 mb-1">
                <h2 className="text-lg font-bold flex items-center gap-2">
                  <Fingerprint className="w-5 h-5 text-sky-400" /> AEPS Cash Withdrawal
                </h2>
                <span className="px-2.5 py-1 rounded-lg bg-emerald-500/15 text-emerald-400 font-mono text-xs font-bold border border-emerald-500/25">
                  Settlement: ₹{settlementBalance.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                </span>
              </div>
              <p className="text-xs text-slate-400 mb-5">Mantra / Morpho RD Service Ready • Instant Settlement Wallet Credit</p>
              <div className="space-y-4">
                <div>
                  <label className="text-xs text-slate-400 block mb-1">Customer Aadhaar Number (12 Digits) *</label>
                  <input
                    value={aadhaar}
                    onChange={(e) => setAadhaar(e.target.value.replace(/\D/g, '').slice(0, 12))}
                    maxLength={12}
                    inputMode="numeric"
                    placeholder="Enter 12-digit Aadhaar number"
                    className={`w-full rounded-xl border px-3 py-2.5 text-sm font-mono ${inputBg}`}
                  />
                </div>
                <div>
                  <label className="text-xs text-slate-400 block mb-1">Customer Bank *</label>
                  <select value={aepsBank} onChange={(e) => setAepsBank(e.target.value)} className={`w-full rounded-xl border px-3 py-2.5 text-sm ${inputBg}`}>
                    <option>State Bank of India</option>
                    <option>Bank of Baroda</option>
                    <option>HDFC Bank</option>
                    <option>ICICI Bank</option>
                    <option>Punjab National Bank</option>
                    <option>Union Bank of India</option>
                  </select>
                </div>
                <div>
                  <label className="text-xs text-slate-400 block mb-1">Withdrawal Amount (₹100 – ₹10,000) *</label>
                  <input
                    type="number"
                    min={100}
                    max={10000}
                    value={aepsAmt}
                    onChange={(e) => setAepsAmt(e.target.value)}
                    placeholder="Amount (₹)"
                    className={`w-full rounded-xl border px-3 py-2.5 text-sm font-mono ${inputBg}`}
                  />
                </div>
                <button
                  onClick={executeAeps}
                  disabled={biometricScanning}
                  className="w-full py-3 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-600 text-white font-semibold text-sm disabled:opacity-60"
                >
                  {biometricScanning ? 'Capturing Biometric Fingerprint...' : 'Capture Biometric & Withdraw'}
                </button>
              </div>
            </div>
          )}

          {nav === 'DMT' && (
            <div className={`max-w-xl rounded-2xl border p-6 ${cardBg}`}>
              <div className="flex items-center justify-between gap-2 mb-1">
                <h2 className="text-lg font-bold flex items-center gap-2">
                  <Send className="w-5 h-5 text-sky-400" /> Domestic Money Transfer (IMPS)
                </h2>
                <span className="px-2.5 py-1 rounded-lg bg-sky-500/15 text-sky-400 font-mono text-xs font-bold border border-sky-500/25">
                  Main: ₹{mainBalance.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                </span>
              </div>
              <p className="text-xs text-slate-400 mb-5">Verified Beneficiary • Instant Bank Credit via IMPS</p>
              <div className="space-y-4">
                <div>
                  <label className="text-xs text-slate-400 block mb-1">Select Verified Beneficiary *</label>
                  <select value={dmtBeneficiary} onChange={(e) => setDmtBeneficiary(e.target.value)} className={`w-full rounded-xl border px-3 py-2.5 text-sm ${inputBg}`}>
                    <option>Sanofar Jawrawala • HDFC0001245</option>
                    <option>M J Digital Current A/C • SBIN0004821</option>
                  </select>
                </div>
                <div>
                  <label className="text-xs text-slate-400 block mb-1">Transfer Amount (₹100 – ₹25,000) *</label>
                  <input
                    type="number"
                    min={100}
                    max={25000}
                    value={dmtAmt}
                    onChange={(e) => setDmtAmt(e.target.value)}
                    placeholder="Transfer Amount (₹)"
                    className={`w-full rounded-xl border px-3 py-2.5 text-sm font-mono ${inputBg}`}
                  />
                  <div className="text-[11px] text-slate-400 mt-1.5">
                    IMPS Surcharge: <strong className="text-amber-400">₹{Math.max(10, +((parseFloat(dmtAmt) || 0) * 0.01).toFixed(2)).toFixed(2)}</strong> • Total Wallet Debit:{' '}
                    <strong className="text-sky-400">
                      ₹{((parseFloat(dmtAmt) || 0) + Math.max(10, +((parseFloat(dmtAmt) || 0) * 0.01).toFixed(2))).toFixed(2)}
                    </strong>
                  </div>
                </div>
                <button onClick={executeDmt} className="w-full py-3 rounded-xl bg-gradient-to-r from-sky-500 to-indigo-600 text-white font-semibold text-sm">
                  Send via IMPS (T-PIN Required)
                </button>
              </div>
            </div>
          )}

          {nav === 'TRAVEL' && (
            <div className="space-y-6">
              {/* Travel Mode Selector Cards */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {[
                  {
                    mode: 'IRCTC' as const,
                    title: 'IRCTC Rail Booking',
                    sub: '1.5% Instant Agent Comm (up to ₹40)',
                    defaultOrigin: 'Ahmedabad (ADI)',
                    defaultDest: 'Mumbai Central (MMCT)',
                    defaultClass: '3A • AC 3 Tier',
                    defaultFare: '1250',
                  },
                  {
                    mode: 'FLIGHT' as const,
                    title: 'Domestic & International Flights',
                    sub: '2.0% Instant Agent Comm (up to ₹350)',
                    defaultOrigin: 'Ahmedabad (AMD)',
                    defaultDest: 'Delhi (DEL)',
                    defaultClass: 'Economy • Cabin + 15kg',
                    defaultFare: '4850',
                  },
                  {
                    mode: 'BUS' as const,
                    title: 'Bus & Volvo Sleeper',
                    sub: '3.0% Instant Agent Comm (up to ₹120)',
                    defaultOrigin: 'Ahmedabad (Paldi)',
                    defaultDest: 'Udaipur',
                    defaultClass: 'AC Sleeper (2+1)',
                    defaultFare: '750',
                  },
                ].map((card) => {
                  const selected = travelForm.mode === card.mode;
                  return (
                    <button
                      key={card.mode}
                      type="button"
                      onClick={() =>
                        setTravelForm((prev) => ({
                          ...prev,
                          mode: card.mode,
                          origin: card.defaultOrigin,
                          destination: card.defaultDest,
                          travelClass: card.defaultClass,
                          amount: card.defaultFare,
                        }))
                      }
                      className={`rounded-2xl border p-5 text-left transition ${
                        selected
                          ? 'border-sky-400 bg-sky-500/15 shadow-lg shadow-sky-500/10'
                          : `${cardBg} hover:border-sky-400/40`
                      }`}
                    >
                      <div className="flex items-center justify-between mb-2">
                        <Plane className={`w-6 h-6 ${selected ? 'text-sky-400' : 'text-slate-400'}`} />
                        {selected && (
                          <span className="px-2 py-0.5 rounded-full bg-sky-500 text-white text-[10px] font-bold">
                            ACTIVE DESK
                          </span>
                        )}
                      </div>
                      <h3 className="font-bold text-sm">{card.title}</h3>
                      <p className="text-xs text-slate-400 mt-1">{card.sub}</p>
                    </button>
                  );
                })}
              </div>

              {/* Booking Form + Recent Travel PNR Table */}
              <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
                <div className={`lg:col-span-2 rounded-2xl border p-6 space-y-4 ${cardBg}`}>
                  <div className="flex items-center justify-between gap-2">
                    <h2 className="text-base font-bold">
                      {travelForm.mode === 'IRCTC'
                        ? 'IRCTC Ticket Desk'
                        : travelForm.mode === 'FLIGHT'
                        ? 'Flight Ticket Desk'
                        : 'Bus Ticket Desk'}
                    </h2>
                    <span className="px-2.5 py-1 rounded-lg bg-sky-500/15 text-sky-400 font-mono text-xs font-bold border border-sky-500/25">
                      Main: ₹{mainBalance.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                    </span>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="text-xs text-slate-400 block mb-1">From (Origin) *</label>
                      <input
                        value={travelForm.origin}
                        onChange={(e) => setTravelForm({ ...travelForm, origin: e.target.value })}
                        placeholder="Ahmedabad (ADI)"
                        className={`w-full rounded-xl border px-3 py-2 text-xs ${inputBg}`}
                      />
                    </div>
                    <div>
                      <label className="text-xs text-slate-400 block mb-1">To (Destination) *</label>
                      <input
                        value={travelForm.destination}
                        onChange={(e) => setTravelForm({ ...travelForm, destination: e.target.value })}
                        placeholder="Mumbai (MMCT)"
                        className={`w-full rounded-xl border px-3 py-2 text-xs ${inputBg}`}
                      />
                    </div>
                    <div>
                      <label className="text-xs text-slate-400 block mb-1">Journey Date *</label>
                      <input
                        type="date"
                        value={travelForm.journeyDate}
                        onChange={(e) => setTravelForm({ ...travelForm, journeyDate: e.target.value })}
                        className={`w-full rounded-xl border px-3 py-2 text-xs ${inputBg}`}
                      />
                    </div>
                    <div>
                      <label className="text-xs text-slate-400 block mb-1">Class / Coach *</label>
                      <input
                        value={travelForm.travelClass}
                        onChange={(e) => setTravelForm({ ...travelForm, travelClass: e.target.value })}
                        placeholder="3A / Economy / Sleeper"
                        className={`w-full rounded-xl border px-3 py-2 text-xs ${inputBg}`}
                      />
                    </div>
                    <div>
                      <label className="text-xs text-slate-400 block mb-1">Passenger Name *</label>
                      <input
                        value={travelForm.passengerName}
                        onChange={(e) => setTravelForm({ ...travelForm, passengerName: e.target.value })}
                        placeholder="Full Name"
                        className={`w-full rounded-xl border px-3 py-2 text-xs ${inputBg}`}
                      />
                    </div>
                    <div>
                      <label className="text-xs text-slate-400 block mb-1">Passenger Mobile *</label>
                      <input
                        maxLength={10}
                        inputMode="numeric"
                        value={travelForm.passengerPhone}
                        onChange={(e) =>
                          setTravelForm({ ...travelForm, passengerPhone: e.target.value.replace(/\D/g, '').slice(0, 10) })
                        }
                        placeholder="10-digit Mobile"
                        className={`w-full rounded-xl border px-3 py-2 text-xs font-mono ${inputBg}`}
                      />
                    </div>
                  </div>

                  <div>
                    <label className="text-xs text-slate-400 block mb-1">Total Ticket Fare (₹) *</label>
                    <input
                      type="number"
                      min={50}
                      value={travelForm.amount}
                      onChange={(e) => setTravelForm({ ...travelForm, amount: e.target.value })}
                      placeholder="1250"
                      className={`w-full rounded-xl border px-3 py-2.5 text-sm font-mono ${inputBg}`}
                    />
                    {(() => {
                      const fare = parseFloat(travelForm.amount) || 0;
                      const rate = travelForm.mode === 'IRCTC' ? 0.015 : travelForm.mode === 'FLIGHT' ? 0.02 : 0.03;
                      const cap = travelForm.mode === 'IRCTC' ? 40 : travelForm.mode === 'FLIGHT' ? 350 : 120;
                      const estComm = +(Math.min(cap, fare * rate) * 0.95).toFixed(2);
                      return (
                        <div className="text-[11px] text-slate-400 mt-1.5">
                          Instant Agent Commission (net 5% TDS):{' '}
                          <strong className="text-emerald-400">+₹{estComm.toFixed(2)}</strong> • Net Wallet Cost:{' '}
                          <strong className="text-sky-400">₹{Math.max(0, fare - estComm).toFixed(2)}</strong>
                        </div>
                      );
                    })()}
                  </div>

                  <button
                    type="button"
                    onClick={executeTravelBooking}
                    className="w-full py-3 rounded-xl bg-gradient-to-r from-sky-500 to-indigo-600 hover:opacity-95 text-white font-semibold text-sm"
                  >
                    Book Ticket & Generate PNR (T-PIN)
                  </button>
                </div>

                {/* Recent Travel Bookings */}
                <div className={`lg:col-span-3 rounded-2xl border p-6 ${cardBg}`}>
                  <div className="flex items-center justify-between mb-4">
                    <div>
                      <h3 className="font-bold text-base">Recent Travel Bookings & PNR</h3>
                      <p className="text-xs text-slate-400">Instant GST-ready customer ticket receipts</p>
                    </div>
                    <button
                      type="button"
                      onClick={loadDashboardData}
                      className="text-xs text-sky-400 flex items-center gap-1 hover:underline"
                    >
                      <RefreshCw className="w-3.5 h-3.5" /> Refresh
                    </button>
                  </div>

                  <div className="overflow-x-auto">
                    <table className="w-full text-xs text-left">
                      <thead className="text-slate-400 border-b border-white/10">
                        <tr>
                          <th className="py-2.5 px-2">Booking ID</th>
                          <th className="py-2.5 px-2">Mode</th>
                          <th className="py-2.5 px-2">Route & Passenger</th>
                          <th className="py-2.5 px-2 text-right">Fare</th>
                          <th className="py-2.5 px-2 text-right">Comm.</th>
                          <th className="py-2.5 px-2 text-right">Ticket</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-white/5">
                        {txns.filter((t) => t.provider?.startsWith('TRAVEL_') || t.id?.startsWith('TRV')).length === 0 ? (
                          <tr>
                            <td colSpan={6} className="py-8 text-center text-slate-400">
                              No travel bookings yet. Issue your first IRCTC, Flight, or Bus ticket on the left.
                            </td>
                          </tr>
                        ) : (
                          txns
                            .filter((t) => t.provider?.startsWith('TRAVEL_') || t.id?.startsWith('TRV'))
                            .map((t) => (
                              <tr key={t.id}>
                                <td className="py-2.5 px-2 font-mono font-semibold text-sky-400 whitespace-nowrap">{t.id}</td>
                                <td className="py-2.5 px-2 font-semibold whitespace-nowrap">
                                  {t.provider.replace('TRAVEL_', '')}
                                </td>
                                <td className="py-2.5 px-2">{t.number}</td>
                                <td className="py-2.5 px-2 text-right font-mono font-bold whitespace-nowrap">₹{t.amount}</td>
                                <td className="py-2.5 px-2 text-right font-mono text-emerald-400 whitespace-nowrap">
                                  +₹{t.commission.toFixed(2)}
                                </td>
                                <td className="py-2.5 px-2 text-right whitespace-nowrap">
                                  <button
                                    type="button"
                                    onClick={() => setReceiptTxn(t)}
                                    className="text-sky-400 hover:underline inline-flex items-center gap-1 font-semibold"
                                  >
                                    <Printer className="w-3.5 h-3.5" /> Print
                                  </button>
                                </td>
                              </tr>
                            ))
                        )}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            </div>
          )}

          {nav === 'WALLET' && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <form onSubmit={submitManualUtr} className={`rounded-2xl border p-6 space-y-4 ${cardBg}`}>
                <h2 className="font-bold text-base">Manual Bank / UPI UTR Load Request</h2>
                <p className="text-xs text-slate-400">Zero PG fee. Duplicate UTRs (test with <code className="text-amber-400">433519820112</code>) are automatically blocked.</p>
                <input value={utrInput} onChange={(e) => setUtrInput(e.target.value)} placeholder="12-Digit UTR / Reference No." required className={`w-full rounded-xl border px-3 py-2.5 text-sm ${inputBg}`} />
                <input type="number" value={utrAmt} onChange={(e) => setUtrAmt(e.target.value)} placeholder="Amount (₹)" required className={`w-full rounded-xl border px-3 py-2.5 text-sm ${inputBg}`} />
                <button type="submit" className="w-full py-2.5 rounded-xl bg-sky-500 hover:bg-sky-400 text-white font-semibold text-sm">Submit UTR for Admin Approval</button>
              </form>

              <div className={`rounded-2xl border p-6 space-y-4 ${cardBg}`}>
                <h2 className="font-bold text-base">AEPS Settlement (Move to Main Wallet)</h2>
                <div className="text-2xl font-bold text-emerald-400">₹{settlementBalance.toLocaleString('en-IN', { minimumFractionDigits: 2 })}</div>
                <button
                  onClick={async () => {
                    if (settlementBalance <= 0) {
                      showToast('No AEPS settlement balance available', 'error');
                      return;
                    }
                    if (dbUserId) {
                      try {
                        const res = await fetch('/api/wallet/settle', { method: 'POST' });
                        const data = await res.json();
                        if (!res.ok) {
                          showToast(data.error || 'Settlement failed', 'error');
                          return;
                        }
                        showToast(`Moved ₹${data.moved.toLocaleString('en-IN')} to Main Wallet (Ref: ${data.refId})!`);
                        await loadDashboardData();
                        return;
                      } catch {
                        showToast('Network error moving settlement balance', 'error');
                        return;
                      }
                    }
                    const amt = settlementBalance;
                    setMainBalance((b) => +(b + amt).toFixed(2));
                    setSettlementBalance(0);
                    showToast(`Moved ₹${amt} from Settlement Wallet to Main Wallet!`);
                  }}
                  className="w-full py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-semibold text-sm"
                >
                  Move Full Balance to Main Wallet
                </button>
              </div>
            </div>
          )}

          {nav === 'PASSBOOK' && (
            <div className="space-y-5">
              {/* Header + Status Summary Cards */}
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                  <h2 className="text-xl font-extrabold">{REPORT_TITLES[reportTab]}</h2>
                  <p className="text-xs text-slate-400">
                    Filter live records from PostgreSQL, export Excel/CSV, print PDF, or raise an instant dispute.
                  </p>
                </div>

                {reportTab !== 'ACCOUNT' && (
                  <div className="flex flex-wrap items-center gap-3">
                    <div className={`px-4 py-2.5 rounded-xl border flex items-center gap-3 ${cardBg}`}>
                      <div className="w-8 h-8 rounded-lg bg-emerald-500/15 text-emerald-400 flex items-center justify-center">
                        <CheckCircle2 className="w-4 h-4" />
                      </div>
                      <div>
                        <div className="text-base font-extrabold font-mono">{reportSummary.successCount}</div>
                        <div className="text-[11px] font-semibold text-emerald-400">Success</div>
                      </div>
                    </div>

                    <div className={`px-4 py-2.5 rounded-xl border flex items-center gap-3 ${cardBg}`}>
                      <div className="w-8 h-8 rounded-lg bg-amber-500/15 text-amber-400 flex items-center justify-center">
                        <Clock className="w-4 h-4" />
                      </div>
                      <div>
                        <div className="text-base font-extrabold font-mono">{reportSummary.pendingCount}</div>
                        <div className="text-[11px] font-semibold text-amber-400">Pending</div>
                      </div>
                    </div>

                    <div className={`px-4 py-2.5 rounded-xl border flex items-center gap-3 ${cardBg}`}>
                      <div className="w-8 h-8 rounded-lg bg-rose-500/15 text-rose-400 flex items-center justify-center">
                        <AlertTriangle className="w-4 h-4" />
                      </div>
                      <div>
                        <div className="text-base font-extrabold font-mono">{reportSummary.failedCount}</div>
                        <div className="text-[11px] font-semibold text-rose-400">Failure</div>
                      </div>
                    </div>
                  </div>
                )}
              </div>

              {/* Filter Card */}
              <div className={`rounded-2xl border p-5 space-y-4 ${cardBg}`}>
                <div className="text-xs font-bold uppercase tracking-wider text-slate-400">Filter</div>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
                  <div>
                    <label className="text-xs text-slate-400 block mb-1">From Date</label>
                    <input
                      type="date"
                      value={reportFromDate}
                      onChange={(e) => setReportFromDate(e.target.value)}
                      className={`w-full rounded-xl border px-3 py-2 text-xs ${inputBg}`}
                    />
                  </div>

                  <div>
                    <label className="text-xs text-slate-400 block mb-1">To Date</label>
                    <input
                      type="date"
                      value={reportToDate}
                      onChange={(e) => setReportToDate(e.target.value)}
                      className={`w-full rounded-xl border px-3 py-2 text-xs ${inputBg}`}
                    />
                  </div>

                  <div>
                    <label className="text-xs text-slate-400 block mb-1">
                      {reportTab === 'ACCOUNT' ? 'Entry Type' : 'Status'}
                    </label>
                    <select
                      value={reportStatusFilter}
                      onChange={(e) => setReportStatusFilter(e.target.value)}
                      className={`w-full rounded-xl border px-3 py-2 text-xs ${inputBg}`}
                    >
                      <option value="ALL">ALL</option>
                      {reportTab === 'ACCOUNT' ? (
                        <>
                          <option value="CREDIT">CREDIT</option>
                          <option value="DEBIT">DEBIT</option>
                        </>
                      ) : (
                        <>
                          <option value="SUCCESS">SUCCESS</option>
                          <option value="PENDING">PENDING</option>
                          <option value="FAILED">FAILED</option>
                        </>
                      )}
                    </select>
                  </div>

                  <div>
                    <label className="text-xs text-slate-400 block mb-1">Number / Txn ID / UTR</label>
                    <input
                      value={reportSearchQuery}
                      onChange={(e) => setReportSearchQuery(e.target.value)}
                      placeholder="Search number, order ID or UTR..."
                      className={`w-full rounded-xl border px-3 py-2 text-xs ${inputBg}`}
                    />
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2.5 pt-1">
                  <button
                    type="button"
                    onClick={() => loadReportData(reportTab)}
                    disabled={loadingReport}
                    className="inline-flex items-center gap-1.5 px-5 py-2 rounded-xl bg-sky-600 hover:bg-sky-500 text-white text-xs font-bold disabled:opacity-50"
                  >
                    <Search className="w-3.5 h-3.5" /> {loadingReport ? 'SEARCHING...' : 'SEARCH'}
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setReportFromDate('');
                      setReportToDate('');
                      setReportStatusFilter('ALL');
                      setReportSearchQuery('');
                      loadReportData(reportTab, { from: '', to: '', status: 'ALL', q: '' });
                    }}
                    className={`px-4 py-2 rounded-xl border text-xs font-semibold ${
                      dark ? 'border-white/10 hover:bg-white/5' : 'border-slate-300 hover:bg-slate-100'
                    }`}
                  >
                    Show All
                  </button>

                  <button
                    type="button"
                    onClick={exportActiveReport}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl border border-emerald-500/40 bg-emerald-500/15 hover:bg-emerald-500/25 text-emerald-400 text-xs font-bold"
                  >
                    <Download className="w-3.5 h-3.5" /> EXPORT EXCEL / CSV
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      if (reportRows.length === 0) {
                        showToast('No records available to print', 'error');
                        return;
                      }
                      window.print();
                    }}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl border border-indigo-500/40 bg-indigo-500/15 hover:bg-indigo-500/25 text-indigo-400 text-xs font-bold"
                  >
                    <Printer className="w-3.5 h-3.5" /> PRINT / PDF
                  </button>
                </div>
              </div>

              {/* Report Data Table */}
              <div className={`rounded-2xl border p-5 space-y-4 ${cardBg}`}>
                <div className="flex items-center justify-between text-xs text-slate-400">
                  <div className="flex items-center gap-2">
                    <span>Show</span>
                    <select
                      value={reportPageSize}
                      onChange={(e) => setReportPageSize(Number(e.target.value))}
                      className={`rounded-lg border px-2 py-1 text-xs ${inputBg}`}
                    >
                      <option value={10}>10</option>
                      <option value={25}>25</option>
                      <option value={50}>50</option>
                    </select>
                    <span>entries</span>
                  </div>
                  <div>Total Records: {reportRows.length}</div>
                </div>

                <div className="overflow-x-auto">
                  {reportTab === 'ACCOUNT' ? (
                    <table className="w-full text-xs text-left">
                      <thead className="text-slate-400 border-b border-white/10">
                        <tr>
                          <th className="py-2.5 px-3">Payment Date</th>
                          <th className="py-2.5 px-3">Payment ID</th>
                          <th className="py-2.5 px-3">Account ID</th>
                          <th className="py-2.5 px-3">Transaction Type</th>
                          <th className="py-2.5 px-3">Description</th>
                          <th className="py-2.5 px-3 text-right">Credit Amount</th>
                          <th className="py-2.5 px-3 text-right">Debit Amount</th>
                          <th className="py-2.5 px-3 text-right">Balance</th>
                          <th className="py-2.5 px-3">Payment From</th>
                          <th className="py-2.5 px-3">Payment To</th>
                          <th className="py-2.5 px-3">Status</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-white/5">
                        {reportRows.length === 0 ? (
                          <tr>
                            <td colSpan={11} className="py-8 text-center text-slate-400">
                              No data available in table (Click &quot;Show All&quot; or adjust dates)
                            </td>
                          </tr>
                        ) : (
                          reportRows.slice(0, reportPageSize).map((r) => (
                            <tr key={r.id}>
                              <td className="py-2.5 px-3 text-slate-400 whitespace-nowrap">
                                {new Date(r.date).toLocaleString('en-IN', {
                                  day: '2-digit',
                                  month: 'short',
                                  year: 'numeric',
                                  hour: '2-digit',
                                  minute: '2-digit',
                                })}
                              </td>
                              <td className="py-2.5 px-3 font-mono text-sky-400 whitespace-nowrap">{r.paymentId}</td>
                              <td className="py-2.5 px-3 whitespace-nowrap">
                                <div className="flex items-center gap-1.5">
                                  <span className="font-mono font-bold text-indigo-400">{r.accountCode || '—'}</span>
                                  {r.accountRole && (
                                    <span className="px-1.5 py-0.5 rounded bg-indigo-500/15 text-indigo-300 text-[9px] font-bold">
                                      {String(r.accountRole).replace('_', ' ')}
                                    </span>
                                  )}
                                </div>
                                <div className={`text-[11px] font-medium ${dark ? 'text-slate-200' : 'text-slate-700'}`}>
                                  {r.accountName || '—'}
                                </div>
                                {r.accountPhone && (
                                  <div className="text-[10px] font-mono text-slate-400">{r.accountPhone}</div>
                                )}
                              </td>
                              <td className="py-2.5 px-3 whitespace-nowrap">
                                <span
                                  className={`inline-flex items-center gap-1 font-semibold ${
                                    r.txnType === 'CREDIT' ? 'text-emerald-400' : 'text-rose-400'
                                  }`}
                                >
                                  {r.txnType === 'CREDIT' ? (
                                    <ArrowDownLeft className="w-3.5 h-3.5" />
                                  ) : (
                                    <ArrowUpRight className="w-3.5 h-3.5" />
                                  )}
                                  {r.txnType}
                                </span>
                              </td>
                              <td className="py-2.5 px-3">{r.description}</td>
                              <td className="py-2.5 px-3 text-right font-mono text-emerald-400 whitespace-nowrap">
                                {r.credit > 0 ? `+₹${r.credit.toFixed(2)}` : '—'}
                              </td>
                              <td className="py-2.5 px-3 text-right font-mono text-rose-400 whitespace-nowrap">
                                {r.debit > 0 ? `-₹${r.debit.toFixed(2)}` : '—'}
                              </td>
                              <td className="py-2.5 px-3 text-right font-mono font-bold whitespace-nowrap">
                                ₹{Number(r.balance || 0).toFixed(2)}
                              </td>
                              <td className="py-2.5 px-3 text-slate-400 whitespace-nowrap">{r.paymentFrom || '—'}</td>
                              <td className="py-2.5 px-3 text-slate-500 dark:text-slate-300 whitespace-nowrap">
                                {r.paymentTo || '—'}
                              </td>
                              <td className="py-2.5 px-3 whitespace-nowrap">
                                <span
                                  className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                                    r.status === 'SUCCESS'
                                      ? 'bg-emerald-500/20 text-emerald-400'
                                      : r.status === 'PENDING'
                                      ? 'bg-amber-500/20 text-amber-400'
                                      : 'bg-rose-500/20 text-rose-400'
                                  }`}
                                >
                                  {r.status || 'SUCCESS'}
                                </span>
                              </td>
                            </tr>
                          ))
                        )}
                      </tbody>
                    </table>
                  ) : (
                    <table className="w-full text-xs text-left">
                      <thead className="text-slate-400 border-b border-white/10">
                        <tr>
                          <th className="py-2.5 px-3">Sr No</th>
                          <th className="py-2.5 px-3">Order / Recharge ID</th>
                          {role === 'SUPER_ADMIN' && <th className="py-2.5 px-3">Account ID</th>}
                          <th className="py-2.5 px-3">Ref / UTR ID</th>
                          <th className="py-2.5 px-3">Date & Time</th>
                          <th className="py-2.5 px-3">Operator / Mode</th>
                          <th className="py-2.5 px-3">Number / Details</th>
                          <th className="py-2.5 px-3 text-right">Amount</th>
                          <th className="py-2.5 px-3 text-right">Comm.</th>
                          <th className="py-2.5 px-3">Status</th>
                          <th className="py-2.5 px-3 text-right">Complain</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-white/5">
                        {reportRows.length === 0 ? (
                          <tr>
                            <td colSpan={role === 'SUPER_ADMIN' ? 11 : 10} className="py-8 text-center text-slate-400">
                              No data available in table (Click &quot;Show All&quot; or adjust dates)
                            </td>
                          </tr>
                        ) : (
                          reportRows.slice(0, reportPageSize).map((r, idx) => (
                            <tr key={r.id}>
                              <td className="py-2.5 px-3 text-slate-400">{idx + 1}</td>
                              <td className="py-2.5 px-3 font-mono font-semibold text-sky-400 whitespace-nowrap">
                                {r.orderId}
                              </td>
                              {role === 'SUPER_ADMIN' && (
                                <td className="py-2.5 px-3 whitespace-nowrap">
                                  <div className="flex items-center gap-1.5">
                                    <span className="font-mono font-bold text-indigo-400">{r.accountCode || '—'}</span>
                                    {r.accountRole && (
                                      <span className="px-1.5 py-0.5 rounded bg-indigo-500/15 text-indigo-300 text-[9px] font-bold">
                                        {String(r.accountRole).replace('_', ' ')}
                                      </span>
                                    )}
                                  </div>
                                  <div className={`text-[11px] font-medium ${dark ? 'text-slate-200' : 'text-slate-700'}`}>
                                    {r.accountName || '—'}
                                  </div>
                                  {r.accountPhone && (
                                    <div className="text-[10px] font-mono text-slate-400">{r.accountPhone}</div>
                                  )}
                                </td>
                              )}
                              <td className="py-2.5 px-3 font-mono text-slate-400 whitespace-nowrap">{r.refId}</td>
                              <td className="py-2.5 px-3 text-slate-400 whitespace-nowrap">
                                {new Date(r.date).toLocaleString('en-IN', {
                                  day: '2-digit',
                                  month: 'short',
                                  hour: '2-digit',
                                  minute: '2-digit',
                                })}
                              </td>
                              <td className="py-2.5 px-3 font-semibold whitespace-nowrap">{r.operator}</td>
                              <td className="py-2.5 px-3 font-mono">{r.number}</td>
                              <td className="py-2.5 px-3 text-right font-mono font-bold whitespace-nowrap">
                                ₹{r.amount.toFixed(2)}
                              </td>
                              <td className="py-2.5 px-3 text-right font-mono text-emerald-400 whitespace-nowrap">
                                {r.commission > 0 ? `+₹${r.commission.toFixed(2)}` : '₹0.00'}
                              </td>
                              <td className="py-2.5 px-3 whitespace-nowrap">
                                <span
                                  className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                                    r.status === 'SUCCESS'
                                      ? 'bg-emerald-500/20 text-emerald-400'
                                      : r.status === 'PENDING'
                                      ? 'bg-amber-500/20 text-amber-400'
                                      : 'bg-rose-500/20 text-rose-400'
                                  }`}
                                >
                                  {r.status}
                                </span>
                              </td>
                              <td className="py-2.5 px-3 text-right whitespace-nowrap">
                                <div className="inline-flex items-center gap-1.5 justify-end">
                                  {role === 'SUPER_ADMIN' && r.status === 'PENDING' && reportTab !== 'PG' && (
                                    <>
                                      <button
                                        type="button"
                                        onClick={async () => {
                                          const res = await fetch('/api/reports', {
                                            method: 'PATCH',
                                            headers: { 'Content-Type': 'application/json' },
                                            body: JSON.stringify({ transactionId: r.id, newStatus: 'SUCCESS' }),
                                          });
                                          const data = await res.json();
                                          if (!res.ok) {
                                            showToast(data.error || 'Update failed', 'error');
                                            return;
                                          }
                                          showToast(`${r.orderId} marked SUCCESS!`);
                                          loadReportData(reportTab);
                                        }}
                                        className="px-2 py-1 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-semibold"
                                      >
                                        Success
                                      </button>
                                      <button
                                        type="button"
                                        onClick={async () => {
                                          const res = await fetch('/api/reports', {
                                            method: 'PATCH',
                                            headers: { 'Content-Type': 'application/json' },
                                            body: JSON.stringify({ transactionId: r.id, newStatus: 'FAILED' }),
                                          });
                                          const data = await res.json();
                                          if (!res.ok) {
                                            showToast(data.error || 'Refund failed', 'error');
                                            return;
                                          }
                                          showToast(`${r.orderId} marked FAILED & refunded to wallet!`);
                                          await Promise.all([loadReportData(reportTab), loadDashboardData()]);
                                        }}
                                        className="px-2 py-1 rounded-lg bg-amber-600 hover:bg-amber-500 text-white font-semibold"
                                      >
                                        Fail & Refund
                                      </button>
                                    </>
                                  )}

                                  <button
                                    type="button"
                                    onClick={() => {
                                      setTicketForm((prev) => ({
                                        ...prev,
                                        transactionOrderId: r.orderId,
                                      }));
                                      setNav('HELPDESK');
                                    }}
                                    className="px-2.5 py-1 rounded-lg bg-rose-500/15 hover:bg-rose-500/25 text-rose-400 font-semibold border border-rose-500/30"
                                  >
                                    Complain
                                  </button>
                                </div>
                              </td>
                            </tr>
                          ))
                        )}
                      </tbody>
                    </table>
                  )}
                </div>
              </div>
            </div>
          )}

          {nav === 'NETWORK' && (() => {
            const kycByCode = new Map<string, string>();
            adminKycQueue.forEach((k) => {
              if (k.user?.userCode) kycByCode.set(k.user.userCode, k.status);
            });

            const enrichedPartners = partners.map((p) => {
              const liveW = p.id ? partnerWallets[p.id] : undefined;
              const mainBal = liveW ? liveW.mainBalance : Number(p.balance || 0);
              const settleBal = liveW ? liveW.settlementBalance : 0;
              const kycStatus = kycByCode.get(p.code) || 'PENDING';
              return { ...p, mainBal, settleBal, kycStatus };
            });

            const totalFloat = enrichedPartners.reduce((sum, p) => sum + p.mainBal + p.settleBal, 0);
            const verifiedCount = enrichedPartners.filter((p) => p.kycStatus === 'VERIFIED').length;
            const lockedCount = enrichedPartners.filter((p) => p.isLocked).length;

            const filteredPartners = enrichedPartners.filter((p) => {
              const q = partnerSearch.trim().toLowerCase();
              const matchQ =
                !q ||
                p.name.toLowerCase().includes(q) ||
                p.code.toLowerCase().includes(q) ||
                String(p.phone || '').includes(q) ||
                String(p.email || '').toLowerCase().includes(q);
              const matchRole = partnerRoleFilter === 'ALL' || p.role === partnerRoleFilter;
              const matchStatus =
                partnerStatusFilter === 'ALL' ||
                (partnerStatusFilter === 'ACTIVE' && !p.isLocked) ||
                (partnerStatusFilter === 'LOCKED' && p.isLocked) ||
                (partnerStatusFilter === 'KYC_PENDING' && p.kycStatus !== 'VERIFIED');
              return matchQ && matchRole && matchStatus;
            });

            return (
              <div className="space-y-6">
                {/* Network KPI Summary Strip */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                  <div className={`rounded-2xl border p-4 ${cardBg}`}>
                    <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400">Total Partners</div>
                    <div className="text-2xl font-extrabold mt-1 font-mono">{enrichedPartners.length}</div>
                    <div className="text-[11px] text-slate-400 mt-0.5">
                      MD: {enrichedPartners.filter((x) => x.role === 'MASTER_DISTRIBUTOR').length} • Dist:{' '}
                      {enrichedPartners.filter((x) => x.role === 'DISTRIBUTOR').length} • Ret:{' '}
                      {enrichedPartners.filter((x) => x.role === 'RETAILER').length}
                    </div>
                  </div>
                  <div className={`rounded-2xl border p-4 ${cardBg}`}>
                    <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                      Total Network Float
                    </div>
                    <div className="text-2xl font-extrabold mt-1 font-mono text-sky-500">
                      ₹{totalFloat.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                    </div>
                    <div className="text-[11px] text-slate-400 mt-0.5">Main + AEPS Settlement Wallets</div>
                  </div>
                  <div className={`rounded-2xl border p-4 ${cardBg}`}>
                    <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400">KYC Compliance</div>
                    <div className="text-2xl font-extrabold mt-1 font-mono text-emerald-500">
                      {verifiedCount} / {enrichedPartners.length}
                    </div>
                    <div className="text-[11px] text-slate-400 mt-0.5">
                      Pending KYC: {enrichedPartners.length - verifiedCount}
                    </div>
                  </div>
                  <div className={`rounded-2xl border p-4 ${cardBg}`}>
                    <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400">Account Health</div>
                    <div className="text-2xl font-extrabold mt-1 font-mono text-rose-500">{lockedCount} Locked</div>
                    <div className="text-[11px] text-slate-400 mt-0.5">
                      Active Accounts: {enrichedPartners.length - lockedCount}
                    </div>
                  </div>
                </div>

                {/* Onboard New Partner Form */}
                <form
                  onSubmit={async (e) => {
                    e.preventDefault();
                    if (!newPartnerName.trim() || !newPartnerPhone.trim() || !newPartnerEmail.trim()) {
                      showToast('Name, Phone & Email required', 'error');
                      return;
                    }
                    try {
                      const res = await fetch('/api/network/partners', {
                        method: 'POST',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify({
                          fullName: newPartnerName,
                          phone: newPartnerPhone,
                          email: newPartnerEmail,
                          role: newPartnerRole,
                        }),
                      });
                      const data = await res.json();
                      if (!res.ok) {
                        showToast(data.error || 'Failed to create partner', 'error');
                        return;
                      }
                      setNewPartnerName('');
                      setNewPartnerPhone('');
                      setNewPartnerEmail('');
                      showToast(
                        data.emailSent
                          ? `Partner ${data.partner.code} created! Unique temporary Password & T-PIN emailed (valid 3 days).`
                          : `Partner ${data.partner.code} created! Check server logs for temp credentials.`
                      );
                      await Promise.all([loadPartners(), loadPartnerWallets()]);
                    } catch {
                      showToast('Network error creating partner', 'error');
                    }
                  }}
                  className={`rounded-2xl border p-6 space-y-4 ${cardBg}`}
                >
                  <div className="grid grid-cols-1 md:grid-cols-5 gap-3 items-end">
                    <div>
                      <label className="text-xs text-slate-400 block mb-1">Partner / Shop Name *</label>
                      <input
                        required
                        value={newPartnerName}
                        onChange={(e) => setNewPartnerName(e.target.value)}
                        placeholder="Universal Point"
                        className={`w-full rounded-xl border px-3 py-2 text-sm ${inputBg}`}
                      />
                    </div>
                    <div>
                      <label className="text-xs text-slate-400 block mb-1">Mobile No. *</label>
                      <input
                        required
                        maxLength={10}
                        value={newPartnerPhone}
                        onChange={(e) => setNewPartnerPhone(e.target.value.replace(/\D/g, '').slice(0, 10))}
                        placeholder="98250XXXXX"
                        className={`w-full rounded-xl border px-3 py-2 text-sm font-mono ${inputBg}`}
                      />
                    </div>
                    <div>
                      <label className="text-xs text-slate-400 block mb-1">Email (for Credentials & OTP) *</label>
                      <input
                        required
                        type="email"
                        value={newPartnerEmail}
                        onChange={(e) => setNewPartnerEmail(e.target.value)}
                        placeholder="agent@gmail.com"
                        className={`w-full rounded-xl border px-3 py-2 text-sm ${inputBg}`}
                      />
                    </div>
                    <div>
                      <label className="text-xs text-slate-400 block mb-1">Role</label>
                      <select
                        value={newPartnerRole}
                        onChange={(e) => setNewPartnerRole(e.target.value)}
                        className={`w-full rounded-xl border px-3 py-2 text-sm ${inputBg}`}
                      >
                        <option value="RETAILER">Retailer</option>
                        {(role === 'MASTER_DISTRIBUTOR' || role === 'SUPER_ADMIN') && (
                          <option value="DISTRIBUTOR">Distributor</option>
                        )}
                        {role === 'SUPER_ADMIN' && <option value="MASTER_DISTRIBUTOR">Master Distributor</option>}
                      </select>
                    </div>
                    <button
                      type="submit"
                      className="px-4 py-2.5 rounded-xl bg-sky-600 hover:bg-sky-500 text-white text-sm font-semibold flex items-center justify-center gap-1 shadow-sm"
                    >
                      <Plus className="w-4 h-4" /> Create Partner
                    </button>
                  </div>
                  <p className="text-xs text-slate-400">
                    Security Policy: A unique 12-character temporary password & 4-digit T-PIN will be auto-generated and
                    emailed to the partner. Account auto-locks if not changed within 3 days.
                  </p>
                </form>

                {/* Partner List with Search, Filters, Export & Management Actions */}
                <div className={`rounded-2xl border p-6 space-y-4 ${cardBg}`}>
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <h3 className="font-bold text-base">
                      Downline Network ({filteredPartners.length} of {enrichedPartners.length})
                    </h3>
                    <div className="flex flex-wrap items-center gap-2">
                      <div className="relative">
                        <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-2.5" />
                        <input
                          value={partnerSearch}
                          onChange={(e) => setPartnerSearch(e.target.value)}
                          placeholder="Search ID, name, mobile..."
                          className={`pl-8 pr-3 py-1.5 rounded-xl border text-xs w-48 ${inputBg}`}
                        />
                      </div>
                      <select
                        value={partnerRoleFilter}
                        onChange={(e) => setPartnerRoleFilter(e.target.value)}
                        className={`rounded-xl border px-2.5 py-1.5 text-xs ${inputBg}`}
                      >
                        <option value="ALL">All Roles</option>
                        <option value="MASTER_DISTRIBUTOR">Master Distributor</option>
                        <option value="DISTRIBUTOR">Distributor</option>
                        <option value="RETAILER">Retailer</option>
                      </select>
                      <select
                        value={partnerStatusFilter}
                        onChange={(e) => setPartnerStatusFilter(e.target.value)}
                        className={`rounded-xl border px-2.5 py-1.5 text-xs ${inputBg}`}
                      >
                        <option value="ALL">All Status</option>
                        <option value="ACTIVE">Active</option>
                        <option value="LOCKED">Locked / Blocked</option>
                        <option value="KYC_PENDING">KYC Pending</option>
                      </select>
                      <button
                        type="button"
                        onClick={() =>
                          downloadCsv(
                            `MJPay-Partners-${new Date().toISOString().slice(0, 10)}.csv`,
                            filteredPartners.map((p) => ({
                              Code: p.code,
                              Name: p.name,
                              Role: p.role,
                              Phone: p.phone || '',
                              Email: p.email || '',
                              'Main Wallet (INR)': p.mainBal.toFixed(2),
                              'AEPS Settlement (INR)': p.settleBal.toFixed(2),
                              'KYC Status': p.kycStatus,
                              Account: p.isLocked ? 'LOCKED' : 'ACTIVE',
                            }))
                          )
                        }
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold"
                      >
                        <Download className="w-3.5 h-3.5" /> Export CSV
                      </button>
                    </div>
                  </div>

                  {filteredPartners.length === 0 ? (
                    <p className="text-xs text-slate-400 py-6 text-center">No matching partners found.</p>
                  ) : (
                    <div className="space-y-3">
                      {filteredPartners.map((p) => (
                        <div
                          key={p.id || p.code}
                          className={`flex flex-col xl:flex-row xl:items-center justify-between gap-4 p-4 rounded-xl border ${
                            dark ? 'border-white/10 bg-slate-950/40' : 'border-slate-200 bg-slate-50/70'
                          }`}
                        >
                          <div className="space-y-1">
                            <div className="flex flex-wrap items-center gap-2">
                              <span className="font-bold text-sm">{p.name}</span>
                              <span className="text-xs text-sky-500 font-mono font-bold">({p.code})</span>
                              {p.isLocked ? (
                                <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-rose-500/15 text-rose-500 border border-rose-500/30">
                                  LOCKED
                                </span>
                              ) : p.mustChangePassword ? (
                                <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-500/15 text-amber-600 dark:text-amber-400 border border-amber-500/30">
                                  TEMP PASS
                                </span>
                              ) : (
                                <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border border-emerald-500/30">
                                  ACTIVE
                                </span>
                              )}
                              <span
                                className={`px-2 py-0.5 rounded-full text-[10px] font-bold border ${
                                  p.kycStatus === 'VERIFIED'
                                    ? 'bg-sky-500/15 text-sky-600 dark:text-sky-400 border-sky-500/30'
                                    : 'bg-slate-500/15 text-slate-500 dark:text-slate-400 border-slate-500/30'
                                }`}
                              >
                                KYC: {p.kycStatus}
                              </span>
                            </div>
                            <div className="text-xs text-slate-500 dark:text-slate-400">
                              {p.role.replace('_', ' ')} • {p.phone || '—'} • {p.email || ''}
                            </div>
                          </div>

                          <div className="flex flex-wrap items-center gap-2">
                            <div className="mr-2 text-right">
                              <div className="font-mono font-extrabold text-sm">
                                ₹{p.mainBal.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                              </div>
                              <div className="text-[10px] font-mono text-emerald-600 dark:text-emerald-400">
                                AEPS: ₹{p.settleBal.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                              </div>
                            </div>

                            <button
                              type="button"
                              onClick={() =>
                                setWalletModal({
                                  open: true,
                                  partner: p,
                                  action: 'CREDIT',
                                  amount: '1000',
                                  remark: '',
                                  saving: false,
                                })
                              }
                              className="px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold shadow-sm"
                            >
                              Credit / Debit
                            </button>

                            <button
                              type="button"
                              onClick={() => {
                                setReportTab('ACCOUNT');
                                setReportFromDate('');
                                setReportToDate('');
                                setReportStatusFilter('ALL');
                                setReportSearchQuery(p.code);
                                setNav('PASSBOOK');
                                loadReportData('ACCOUNT', { from: '', to: '', status: 'ALL', q: p.code });
                              }}
                              className={`px-3 py-1.5 rounded-lg text-xs font-semibold border ${
                                dark
                                  ? 'bg-sky-500/15 hover:bg-sky-500/25 text-sky-300 border-sky-500/30'
                                  : 'bg-sky-50 hover:bg-sky-100 text-sky-700 border-sky-300'
                              }`}
                            >
                              View Ledger
                            </button>

                            {role === 'SUPER_ADMIN' && p.id && (
                              <>
                                <button
                                  type="button"
                                  onClick={() =>
                                    setEditPartnerModal({
                                      open: true,
                                      id: p.id!,
                                      code: p.code,
                                      fullName: p.name,
                                      phone: p.phone || '',
                                      email: p.email || '',
                                      role: p.role,
                                      saving: false,
                                    })
                                  }
                                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold border ${
                                    dark
                                      ? 'bg-indigo-500/15 hover:bg-indigo-500/25 text-indigo-300 border-indigo-500/30'
                                      : 'bg-indigo-50 hover:bg-indigo-100 text-indigo-700 border-indigo-300'
                                  }`}
                                >
                                  Edit
                                </button>

                                <button
                                  type="button"
                                  onClick={async () => {
                                    const res = await fetch('/api/network/manage', {
                                      method: 'PATCH',
                                      headers: { 'Content-Type': 'application/json' },
                                      body: JSON.stringify({ targetUserId: p.id, isLocked: !p.isLocked }),
                                    });
                                    const data = await res.json();
                                    if (!res.ok) {
                                      showToast(data.error || 'Status update failed', 'error');
                                      return;
                                    }
                                    showToast(`${p.code} ${!p.isLocked ? 'blocked/locked' : 'unblocked/activated'}!`);
                                    await loadPartners();
                                  }}
                                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold border ${
                                    p.isLocked
                                      ? 'bg-emerald-600 hover:bg-emerald-500 text-white border-emerald-500'
                                      : dark
                                      ? 'bg-rose-500/15 hover:bg-rose-500/25 text-rose-300 border-rose-500/30'
                                      : 'bg-rose-50 hover:bg-rose-100 text-rose-700 border-rose-300'
                                  }`}
                                >
                                  {p.isLocked ? 'Unblock' : 'Block'}
                                </button>
                              </>
                            )}

                            <button
                              disabled={resettingId === p.id}
                              onClick={async () => {
                                if (!p.id) return;
                                setResettingId(p.id);
                                try {
                                  const res = await fetch('/api/network/reset-password', {
                                    method: 'POST',
                                    headers: { 'Content-Type': 'application/json' },
                                    body: JSON.stringify({ targetUserId: p.id, resetType: 'BOTH' }),
                                  });
                                  const data = await res.json();
                                  if (!res.ok) {
                                    showToast(data.error || 'Reset failed', 'error');
                                    return;
                                  }
                                  showToast(data.message || `Password & T-PIN reset for ${p.code}`);
                                  await loadPartners();
                                } catch {
                                  showToast('Network error resetting credentials', 'error');
                                } finally {
                                  setResettingId(null);
                                }
                              }}
                              className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition ${
                                dark
                                  ? 'bg-amber-500/15 hover:bg-amber-500/25 text-amber-300 border-amber-500/30'
                                  : 'bg-amber-50 hover:bg-amber-100 text-amber-800 border-amber-300'
                              }`}
                            >
                              {resettingId === p.id ? 'Resetting...' : 'Reset Pass & T-PIN'}
                            </button>

                            <button
                              disabled={resettingId === p.id}
                              onClick={async () => {
                                if (!p.id) return;
                                setResettingId(p.id);
                                try {
                                  const res = await fetch('/api/network/reset-password', {
                                    method: 'POST',
                                    headers: { 'Content-Type': 'application/json' },
                                    body: JSON.stringify({ targetUserId: p.id, resetType: 'TPIN' }),
                                  });
                                  const data = await res.json();
                                  if (!res.ok) {
                                    showToast(data.error || 'T-PIN reset failed', 'error');
                                    return;
                                  }
                                  showToast(data.message || `New T-PIN emailed to ${p.code}`);
                                } catch {
                                  showToast('Network error resetting T-PIN', 'error');
                                } finally {
                                  setResettingId(null);
                                }
                              }}
                              className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition ${
                                dark
                                  ? 'bg-purple-500/15 hover:bg-purple-500/25 text-purple-300 border-purple-500/30'
                                  : 'bg-purple-50 hover:bg-purple-100 text-purple-800 border-purple-300'
                              }`}
                            >
                              Reset T-PIN
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            );
          })()}

          {nav === 'ADMIN' && role === 'SUPER_ADMIN' && (
            <div className="space-y-6">
              {/* Pending Manual UTR Fund Approval Queue */}
              <div className={`rounded-2xl border border-t-4 border-t-amber-500 p-6 ${cardBg}`}>
                <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
                  <div>
                    <h2 className="font-bold text-base flex items-center gap-2">
                      <Wallet className="w-5 h-5 text-amber-400" /> Manual UTR Fund Requests (Approval Queue)
                    </h2>
                    <p className="text-xs text-slate-400 mt-0.5">
                      Verify bank statement UTR before approving. Approved requests credit Main Wallet & Passbook atomically.
                    </p>
                  </div>
                  <button
                    onClick={loadFundRequests}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-sky-500/15 text-sky-400 text-xs font-semibold hover:bg-sky-500/25"
                  >
                    <RefreshCw className="w-3.5 h-3.5" /> Sync Queue
                  </button>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full text-xs text-left">
                    <thead className="text-slate-400 border-b border-white/10">
                      <tr>
                        <th className="pb-2.5">Partner</th>
                        <th className="pb-2.5">UTR / Ref No.</th>
                        <th className="pb-2.5">Amount</th>
                        <th className="pb-2.5">Time</th>
                        <th className="pb-2.5">Status</th>
                        <th className="pb-2.5 text-right">Action</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-white/5">
                      {fundRequests.map((req) => (
                        <tr key={req.id}>
                          <td className="py-3">
                            <div className="font-bold">{req.userName}</div>
                            <div className="text-[11px] text-slate-400 font-mono">{req.userCode} • {req.role}</div>
                          </td>
                          <td className="py-3 font-mono font-semibold text-sky-400">{req.utrNumber}</td>
                          <td className="py-3 font-mono font-bold text-sm">₹{req.amount.toLocaleString('en-IN')}</td>
                          <td className="py-3 text-slate-400">{req.createdAt}</td>
                          <td className="py-3">
                            <span
                              className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold ${
                                req.status === 'APPROVED'
                                  ? 'bg-emerald-500/15 text-emerald-400'
                                  : req.status === 'REJECTED'
                                  ? 'bg-rose-500/15 text-rose-400'
                                  : 'bg-amber-500/15 text-amber-400'
                              }`}
                            >
                              {req.status}
                            </span>
                          </td>
                          <td className="py-3 text-right">
                            {req.status === 'PENDING' ? (
                              <div className="inline-flex items-center gap-1.5">
                                <button
                                  disabled={processingReqId === req.id}
                                  onClick={() => handleFundAction(req.id, 'APPROVE')}
                                  className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-semibold disabled:opacity-50"
                                >
                                  <Check className="w-3.5 h-3.5" /> Approve
                                </button>
                                <button
                                  disabled={processingReqId === req.id}
                                  onClick={() => handleFundAction(req.id, 'REJECT')}
                                  className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-rose-600/80 hover:bg-rose-500 text-white font-semibold disabled:opacity-50"
                                >
                                  <XCircle className="w-3.5 h-3.5" /> Reject
                                </button>
                              </div>
                            ) : (
                              <span className="text-[11px] text-slate-500">Processed</span>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Partner KYC Verification Queue */}
              <div className={`rounded-2xl border p-6 space-y-4 ${cardBg}`}>
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h3 className="font-bold text-base">Partner KYC Verification Queue ({adminKycQueue.length})</h3>
                    <p className="text-xs text-slate-400">
                      Inspect uploaded PAN, Aadhaar & Shop photos before approving partner KYC.
                    </p>
                  </div>
                  <button
                    onClick={loadAdminKycQueue}
                    className="px-3 py-1.5 rounded-xl bg-sky-500/15 hover:bg-sky-500/25 text-sky-400 text-xs font-semibold border border-sky-500/30"
                  >
                    Sync KYC Queue
                  </button>
                </div>

                {adminKycQueue.length === 0 ? (
                  <p className="text-xs text-slate-400">No KYC submissions yet.</p>
                ) : (
                  <div className="space-y-3">
                    {adminKycQueue.map((item) => (
                      <div
                        key={item.id}
                        className="p-4 rounded-xl border border-white/10 flex flex-col lg:flex-row lg:items-center justify-between gap-4"
                      >
                        <div className="space-y-1">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="font-bold text-sm">{item.user?.fullName}</span>
                            <span className="text-xs font-mono text-sky-400">({item.user?.userCode})</span>
                            <span
                              className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                                item.status === 'VERIFIED'
                                  ? 'bg-emerald-500/20 text-emerald-400'
                                  : item.status === 'REJECTED'
                                  ? 'bg-rose-500/20 text-rose-400'
                                  : 'bg-amber-500/20 text-amber-400'
                              }`}
                            >
                              {item.status}
                            </span>
                          </div>
                          <div className="text-xs text-slate-300">
                            PAN: <span className="font-mono font-semibold">{item.panNumber}</span> • Aadhaar:{' '}
                            <span className="font-mono font-semibold">{item.aadhaarNumber}</span>
                          </div>
                          <div className="text-xs text-slate-400">
                            Shop: {item.shopName} — {item.shopAddress}
                          </div>
                          {item.accountNumber && (
                            <div className="text-xs text-emerald-300/90">
                              Bank: <strong>{item.bankName}</strong> ({item.accountHolderName}) • A/C:{' '}
                              <span className="font-mono font-semibold">{item.accountNumber}</span> • IFSC:{' '}
                              <span className="font-mono font-semibold">{item.ifscCode}</span>
                            </div>
                          )}
                          <div className="flex flex-wrap gap-2 pt-1.5">
                            <button
                              type="button"
                              onClick={() => setPreviewImg({ title: `${item.user?.userCode} — PAN Card`, src: item.panImage })}
                              className="px-2.5 py-1 rounded-lg bg-white/5 hover:bg-white/10 text-xs text-sky-300 border border-white/10"
                            >
                              View PAN
                            </button>
                            <button
                              type="button"
                              onClick={() =>
                                setPreviewImg({ title: `${item.user?.userCode} — Aadhaar Front`, src: item.aadhaarFront })
                              }
                              className="px-2.5 py-1 rounded-lg bg-white/5 hover:bg-white/10 text-xs text-sky-300 border border-white/10"
                            >
                              View Aadhaar Front
                            </button>
                            <button
                              type="button"
                              onClick={() =>
                                setPreviewImg({ title: `${item.user?.userCode} — Aadhaar Back`, src: item.aadhaarBack })
                              }
                              className="px-2.5 py-1 rounded-lg bg-white/5 hover:bg-white/10 text-xs text-sky-300 border border-white/10"
                            >
                              View Aadhaar Back
                            </button>
                            {item.shopPhoto && (
                              <button
                                type="button"
                                onClick={() =>
                                  setPreviewImg({ title: `${item.user?.userCode} — Shop Photo`, src: item.shopPhoto })
                                }
                                className="px-2.5 py-1 rounded-lg bg-white/5 hover:bg-white/10 text-xs text-sky-300 border border-white/10"
                              >
                                View Shop
                              </button>
                            )}
                            {item.cancelledCheque && (
                              <button
                                type="button"
                                onClick={() =>
                                  setPreviewImg({
                                    title: `${item.user?.userCode} — Cancelled Cheque / Passbook`,
                                    src: item.cancelledCheque,
                                  })
                                }
                                className="px-2.5 py-1 rounded-lg bg-emerald-500/10 hover:bg-emerald-500/20 text-xs text-emerald-300 border border-emerald-500/30"
                              >
                                View Cheque / Passbook
                              </button>
                            )}
                          </div>
                        </div>

                        {item.status !== 'VERIFIED' && (
                          <div className="flex items-center gap-2 shrink-0">
                            <button
                              onClick={async () => {
                                const res = await fetch('/api/admin/kyc', {
                                  method: 'PATCH',
                                  headers: { 'Content-Type': 'application/json' },
                                  body: JSON.stringify({ kycId: item.id, action: 'VERIFIED' }),
                                });
                                if (res.ok) {
                                  showToast(`KYC Approved for ${item.user?.userCode}!`);
                                  await Promise.all([loadAdminKycQueue(), loadMyKyc()]);
                                } else {
                                  showToast('Failed to approve KYC', 'error');
                                }
                              }}
                              className="px-3.5 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold"
                            >
                              Approve KYC
                            </button>
                            <button
                              onClick={async () => {
                                const reason = window.prompt('Enter rejection reason:', 'Blur or mismatched document');
                                if (reason === null) return;
                                const res = await fetch('/api/admin/kyc', {
                                  method: 'PATCH',
                                  headers: { 'Content-Type': 'application/json' },
                                  body: JSON.stringify({
                                    kycId: item.id,
                                    action: 'REJECTED',
                                    rejectionReason: reason,
                                  }),
                                });
                                if (res.ok) {
                                  showToast(`KYC Rejected for ${item.user?.userCode}`);
                                  await Promise.all([loadAdminKycQueue(), loadMyKyc()]);
                                } else {
                                  showToast('Failed to reject KYC', 'error');
                                }
                              }}
                              className="px-3.5 py-1.5 rounded-lg bg-rose-600 hover:bg-rose-500 text-white text-xs font-semibold"
                            >
                              Reject
                            </button>
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Partner Helpdesk & Dispute Tickets Queue */}
              <div className={`rounded-2xl border border-t-4 border-t-sky-500 p-6 space-y-4 ${cardBg}`}>
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h2 className="font-bold text-base flex items-center gap-2">
                      <HelpCircle className="w-5 h-5 text-sky-400" /> Partner Support & Dispute Tickets ({tickets.length})
                    </h2>
                    <p className="text-xs text-slate-400">
                      Review partner complaints, post resolution remarks, and update ticket status live in PostgreSQL.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={loadTickets}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-sky-500/15 hover:bg-sky-500/25 text-sky-400 text-xs font-semibold border border-sky-500/30"
                  >
                    <RefreshCw className="w-3.5 h-3.5" /> Sync Tickets
                  </button>
                </div>

                {tickets.length === 0 ? (
                  <p className="text-xs text-slate-400">No support tickets raised yet.</p>
                ) : (
                  <div className="space-y-3">
                    {tickets.map((t) => (
                      <div
                        key={t.id}
                        className={`p-4 rounded-xl border space-y-3 ${
                          dark ? 'border-white/10 bg-slate-950/40' : 'border-slate-200 bg-slate-50/70'
                        }`}
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="font-mono font-bold text-xs text-sky-400">{t.ticketNo}</span>
                            <span className="font-bold text-sm">{t.subject}</span>
                            {t.transaction?.orderId && (
                              <span className="px-2 py-0.5 rounded bg-indigo-500/15 text-indigo-400 font-mono text-[11px]">
                                TXN: {t.transaction.orderId} (₹{Number(t.transaction.amount)})
                              </span>
                            )}
                          </div>
                          <div className="flex items-center gap-2 text-xs">
                            <span className="text-slate-400">
                              {t.user?.fullName} ({t.user?.userCode})
                            </span>
                            <span
                              className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                                t.status === 'RESOLVED' || t.status === 'CLOSED'
                                  ? 'bg-emerald-500/20 text-emerald-400'
                                  : t.status === 'IN_PROGRESS'
                                  ? 'bg-sky-500/20 text-sky-400'
                                  : 'bg-amber-500/20 text-amber-400'
                              }`}
                            >
                              {t.status}
                            </span>
                          </div>
                        </div>

                        <p className={`text-xs ${dark ? 'text-slate-300' : 'text-slate-700'}`}>{t.description}</p>

                        <div className="grid grid-cols-1 md:grid-cols-12 gap-2 pt-1">
                          <input
                            value={ticketReplies[t.id] ?? ''}
                            onChange={(e) => setTicketReplies((prev) => ({ ...prev, [t.id]: e.target.value }))}
                            placeholder="Write Admin reply / UTR refund note..."
                            className={`md:col-span-7 rounded-xl border px-3 py-2 text-xs ${inputBg}`}
                          />
                          <select
                            value={ticketStatuses[t.id] || t.status}
                            onChange={(e) => setTicketStatuses((prev) => ({ ...prev, [t.id]: e.target.value }))}
                            className={`md:col-span-3 rounded-xl border px-3 py-2 text-xs ${inputBg}`}
                          >
                            <option value="OPEN">OPEN</option>
                            <option value="IN_PROGRESS">IN_PROGRESS</option>
                            <option value="RESOLVED">RESOLVED</option>
                            <option value="CLOSED">CLOSED</option>
                          </select>
                          <button
                            type="button"
                            disabled={updatingTicketId === t.id}
                            onClick={async () => {
                              setUpdatingTicketId(t.id);
                              try {
                                const res = await fetch('/api/tickets', {
                                  method: 'PATCH',
                                  headers: { 'Content-Type': 'application/json' },
                                  body: JSON.stringify({
                                    ticketId: t.id,
                                    status: ticketStatuses[t.id] || t.status,
                                    adminReply: ticketReplies[t.id] ?? '',
                                  }),
                                });
                                const data = await res.json();
                                if (!res.ok) {
                                  showToast(data.error || 'Failed to update ticket', 'error');
                                  return;
                                }
                                showToast(`Ticket ${t.ticketNo} updated!`);
                                await loadTickets();
                              } catch {
                                showToast('Network error updating ticket', 'error');
                              } finally {
                                setUpdatingTicketId(null);
                              }
                            }}
                            className="md:col-span-2 py-2 px-3 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold disabled:opacity-50"
                          >
                            {updatingTicketId === t.id ? 'Saving...' : 'Update'}
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Persistent White-Label Portal Branding */}
              <form
                onSubmit={async (e) => {
                  e.preventDefault();
                  setSavingBranding(true);
                  try {
                    const res = await fetch('/api/portal-settings', {
                      method: 'PUT',
                      headers: { 'Content-Type': 'application/json' },
                      body: JSON.stringify({ brandName, tagline, supportPhone, supportEmail }),
                    });
                    const data = await res.json();
                    if (!res.ok) {
                      showToast(data.error || 'Failed to save branding', 'error');
                      return;
                    }
                    showToast('White-Label Portal Branding saved to PostgreSQL!');
                  } catch {
                    showToast('Network error saving branding', 'error');
                  } finally {
                    setSavingBranding(false);
                  }
                }}
                className={`rounded-2xl border p-6 space-y-4 ${cardBg}`}
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h2 className="font-bold text-base">White-Label Portal Branding</h2>
                    <p className="text-xs text-slate-400">
                      Customize portal name, tagline, and helpdesk contacts across all partner dashboards.
                    </p>
                  </div>
                  <button
                    type="submit"
                    disabled={savingBranding}
                    className="px-4 py-2 rounded-xl bg-sky-600 hover:bg-sky-500 text-white text-xs font-bold disabled:opacity-50"
                  >
                    {savingBranding ? 'Saving...' : 'Save Branding'}
                  </button>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3.5">
                  <div>
                    <label className="text-xs text-slate-400 block mb-1">Portal Brand Name *</label>
                    <input
                      required
                      value={brandName}
                      onChange={(e) => setBrandName(e.target.value)}
                      className={`w-full rounded-xl border px-3 py-2 text-sm ${inputBg}`}
                      placeholder="MJ Pay"
                    />
                  </div>
                  <div>
                    <label className="text-xs text-slate-400 block mb-1">Portal Tagline *</label>
                    <input
                      required
                      value={tagline}
                      onChange={(e) => setTagline(e.target.value)}
                      className={`w-full rounded-xl border px-3 py-2 text-sm ${inputBg}`}
                      placeholder="One Click for Every Pay"
                    />
                  </div>
                  <div>
                    <label className="text-xs text-slate-400 block mb-1">Helpdesk Phone</label>
                    <input
                      value={supportPhone}
                      onChange={(e) => setSupportPhone(e.target.value)}
                      className={`w-full rounded-xl border px-3 py-2 text-sm font-mono ${inputBg}`}
                      placeholder="8071511507"
                    />
                  </div>
                  <div>
                    <label className="text-xs text-slate-400 block mb-1">Support Email</label>
                    <input
                      type="email"
                      value={supportEmail}
                      onChange={(e) => setSupportEmail(e.target.value)}
                      className={`w-full rounded-xl border px-3 py-2 text-sm ${inputBg}`}
                      placeholder="support@mjpay.store"
                    />
                  </div>
                </div>
              </form>

              <div className="mt-6">
                <AdminSupportContactsManager />
              </div>

              {/* Live Notice Board Manager */}
              <div className={`rounded-2xl border p-6 space-y-5 ${cardBg}`}>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h2 className="font-bold text-base flex items-center gap-2">
                      <Bell className="w-4 h-4 text-sky-400" /> Live Notice Board & Announcements ({notices.length})
                    </h2>
                    <p className="text-xs text-slate-400">
                      Publish live updates, offers, or maintenance alerts directly to every partner&apos;s Home screen.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={loadPortalSettings}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-sky-500/15 hover:bg-sky-500/25 text-sky-400 text-xs font-semibold border border-sky-500/30"
                  >
                    <RefreshCw className="w-3.5 h-3.5" /> Sync Notices
                  </button>
                </div>

                <form
                  onSubmit={async (e) => {
                    e.preventDefault();
                    setSavingNotice(true);
                    try {
                      const res = await fetch('/api/portal-settings', {
                        method: 'POST',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify(noticeForm),
                      });
                      const data = await res.json();
                      if (!res.ok) {
                        showToast(data.error || 'Failed to publish notice', 'error');
                        return;
                      }
                      setNoticeForm({ badge: 'NEW', title: '', content: '' });
                      showToast('Announcement published to Live Notice Board!');
                      await loadPortalSettings();
                    } catch {
                      showToast('Network error publishing notice', 'error');
                    } finally {
                      setSavingNotice(false);
                    }
                  }}
                  className="grid grid-cols-1 md:grid-cols-12 gap-3 items-end"
                >
                  <div className="md:col-span-2">
                    <label className="text-xs text-slate-400 block mb-1">Badge</label>
                    <select
                      value={noticeForm.badge}
                      onChange={(e) => setNoticeForm({ ...noticeForm, badge: e.target.value })}
                      className={`w-full rounded-xl border px-3 py-2 text-xs ${inputBg}`}
                    >
                      <option value="NEW">NEW</option>
                      <option value="ALERT">ALERT</option>
                      <option value="OFFER">OFFER</option>
                      <option value="MAINTENANCE">MAINTENANCE</option>
                    </select>
                  </div>
                  <div className="md:col-span-4">
                    <label className="text-xs text-slate-400 block mb-1">Headline *</label>
                    <input
                      required
                      value={noticeForm.title}
                      onChange={(e) => setNoticeForm({ ...noticeForm, title: e.target.value })}
                      placeholder="e.g., Instant UPI Load Active 24x7"
                      className={`w-full rounded-xl border px-3 py-2 text-xs ${inputBg}`}
                    />
                  </div>
                  <div className="md:col-span-4">
                    <label className="text-xs text-slate-400 block mb-1">Announcement Message *</label>
                    <input
                      required
                      value={noticeForm.content}
                      onChange={(e) => setNoticeForm({ ...noticeForm, content: e.target.value })}
                      placeholder="Details visible to all partners..."
                      className={`w-full rounded-xl border px-3 py-2 text-xs ${inputBg}`}
                    />
                  </div>
                  <div className="md:col-span-2">
                    <button
                      type="submit"
                      disabled={savingNotice}
                      className="w-full py-2 px-3 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold flex items-center justify-center gap-1 disabled:opacity-50"
                    >
                      <Plus className="w-3.5 h-3.5" /> {savingNotice ? 'Posting...' : 'Publish'}
                    </button>
                  </div>
                </form>

                <div className="space-y-2.5">
                  {notices.map((n) => (
                    <div
                      key={n.id}
                      className={`p-3.5 rounded-xl border flex flex-wrap items-center justify-between gap-3 ${
                        dark ? 'border-white/10 bg-slate-950/40' : 'border-slate-200 bg-slate-50/70'
                      }`}
                    >
                      <div className="space-y-0.5 min-w-0 flex-1">
                        <div className="flex items-center gap-2">
                          <span className="px-2 py-0.5 rounded bg-sky-500/20 text-sky-400 font-bold text-[10px]">
                            {n.badge}
                          </span>
                          <span className="font-bold text-xs">{n.title}</span>
                          {!n.isActive && (
                            <span className="px-2 py-0.5 rounded bg-slate-500/20 text-slate-400 text-[10px] font-semibold">
                              HIDDEN
                            </span>
                          )}
                        </div>
                        <p className="text-xs text-slate-400 truncate">{n.content}</p>
                      </div>

                      <div className="flex items-center gap-2 shrink-0">
                        <button
                          type="button"
                          onClick={async () => {
                            const res = await fetch('/api/portal-settings', {
                              method: 'PATCH',
                              headers: { 'Content-Type': 'application/json' },
                              body: JSON.stringify({ id: n.id, isActive: !n.isActive }),
                            });
                            if (res.ok) {
                              showToast(n.isActive ? 'Notice hidden from Home feed' : 'Notice activated on Home feed');
                              await loadPortalSettings();
                            }
                          }}
                          className="px-2.5 py-1 rounded-lg bg-amber-500/15 hover:bg-amber-500/25 text-amber-400 text-xs font-semibold border border-amber-500/30"
                        >
                          {n.isActive ? 'Hide' : 'Show'}
                        </button>
                        <button
                          type="button"
                          onClick={async () => {
                            const res = await fetch(`/api/portal-settings?id=${encodeURIComponent(n.id)}`, {
                              method: 'DELETE',
                            });
                            if (res.ok) {
                              showToast('Notice deleted');
                              await loadPortalSettings();
                            }
                          }}
                          className="px-2.5 py-1 rounded-lg bg-rose-500/15 hover:bg-rose-500/25 text-rose-400 text-xs font-semibold border border-rose-500/30"
                        >
                          Delete
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className={`rounded-2xl border p-6 ${cardBg}`}>
                <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
                  <div>
                    <h2 className="font-bold text-base">Live Commission Slab Editor & API Provider Switcher</h2>
                    <p className="text-xs text-slate-400">
                      Edit Retailer, Distributor & Master Distributor % or switch API provider and click Save to update PostgreSQL live.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={loadOperatorsAndSlabs}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-sky-500/15 hover:bg-sky-500/25 text-sky-400 text-xs font-semibold border border-sky-500/30"
                  >
                    <RefreshCw className="w-3.5 h-3.5" /> Sync Slabs
                  </button>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full text-sm text-left">
                    <thead className="text-xs text-slate-400 border-b border-white/10">
                      <tr>
                        <th className="pb-2">Operator</th>
                        <th className="pb-2">Active API Provider</th>
                        <th className="pb-2">Retailer %</th>
                        <th className="pb-2">Dist %</th>
                        <th className="pb-2">MD %</th>
                        <th className="pb-2 text-right">Action</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-white/5">
                      {operators.map((op) => (
                        <tr key={op.code}>
                          <td className="py-2.5 font-medium">
                            <div>{op.name}</div>
                            <div className="text-[10px] font-mono text-slate-400">{op.code}</div>
                          </td>
                          <td className="py-2.5">
                            <select
                              value={op.provider}
                              onChange={(e) => {
                                const val = e.target.value as OperatorRow['provider'];
                                setOperators((prev) => prev.map((o) => (o.code === op.code ? { ...o, provider: val } : o)));
                              }}
                              className={`rounded-lg border px-2 py-1 text-xs ${inputBg}`}
                            >
                              <option value="PAYSPRINT">PAYSPRINT</option>
                              <option value="CYRUS">CYRUS</option>
                              <option value="INSTANTPAY">INSTANTPAY</option>
                            </select>
                          </td>
                          <td className="py-2.5">
                            <input
                              type="number"
                              step="0.05"
                              min="0"
                              max="10"
                              value={op.retComm}
                              onChange={(e) =>
                                setOperators((prev) =>
                                  prev.map((o) => (o.code === op.code ? { ...o, retComm: parseFloat(e.target.value) || 0 } : o))
                                )
                              }
                              className={`w-20 rounded-lg border px-2 py-1 text-xs font-mono ${inputBg}`}
                            />
                          </td>
                          <td className="py-2.5">
                            <input
                              type="number"
                              step="0.05"
                              min="0"
                              max="10"
                              value={op.distComm}
                              onChange={(e) =>
                                setOperators((prev) =>
                                  prev.map((o) => (o.code === op.code ? { ...o, distComm: parseFloat(e.target.value) || 0 } : o))
                                )
                              }
                              className={`w-20 rounded-lg border px-2 py-1 text-xs font-mono ${inputBg}`}
                            />
                          </td>
                          <td className="py-2.5">
                            <input
                              type="number"
                              step="0.05"
                              min="0"
                              max="10"
                              value={op.mdComm}
                              onChange={(e) =>
                                setOperators((prev) =>
                                  prev.map((o) => (o.code === op.code ? { ...o, mdComm: parseFloat(e.target.value) || 0 } : o))
                                )
                              }
                              className={`w-20 rounded-lg border px-2 py-1 text-xs font-mono ${inputBg}`}
                            />
                          </td>
                          <td className="py-2.5 text-right">
                            <button
                              type="button"
                              disabled={savingSlabCode === op.code}
                              onClick={async () => {
                                setSavingSlabCode(op.code);
                                try {
                                  const res = await fetch('/api/admin/slabs', {
                                    method: 'PATCH',
                                    headers: { 'Content-Type': 'application/json' },
                                    body: JSON.stringify({
                                      operatorCode: op.code,
                                      activeProvider: op.provider,
                                      retComm: op.retComm,
                                      distComm: op.distComm,
                                      mdComm: op.mdComm,
                                    }),
                                  });
                                  const data = await res.json();
                                  if (!res.ok) {
                                    showToast(data.error || 'Failed to save slab', 'error');
                                    return;
                                  }
                                  showToast(`${op.name} saved to PostgreSQL! (${op.provider} • R:${op.retComm}% D:${op.distComm}% MD:${op.mdComm}%)`);
                                } catch {
                                  showToast('Network error saving commission slab', 'error');
                                } finally {
                                  setSavingSlabCode(null);
                                }
                              }}
                              className="px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold disabled:opacity-50"
                            >
                              {savingSlabCode === op.code ? 'Saving...' : 'Save'}
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          <div className="lg:col-span-5">
            <PartnerSupportContacts scope="partner" />
          </div>

          {nav === 'HELPDESK' && (
            <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
              {/* Raise New Ticket Form */}
              <div className={`lg:col-span-2 rounded-2xl border p-6 h-fit ${cardBg}`}>
                <h2 className="font-bold text-lg mb-1">Raise Dispute / Complaint Ticket</h2>
                <p className="text-xs text-slate-400 mb-4">
                  For pending transactions, standard resolution window is T+3 working days.
                </p>
                <form
                  onSubmit={async (e) => {
                    e.preventDefault();
                    setSubmittingTicket(true);
                    try {
                      const res = await fetch('/api/tickets', {
                        method: 'POST',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify(ticketForm),
                      });
                      const data = await res.json();
                      if (!res.ok) {
                        showToast(data.error || 'Failed to submit ticket', 'error');
                        return;
                      }
                      showToast(`Complaint Ticket #${data.ticket.ticketNo} submitted to PostgreSQL!`);
                      setTicketForm({
                        subject: 'Pending Recharge / BBPS Dispute',
                        transactionOrderId: '',
                        description: '',
                      });
                      await loadTickets();
                    } catch {
                      showToast('Network error submitting ticket', 'error');
                    } finally {
                      setSubmittingTicket(false);
                    }
                  }}
                  className="space-y-3.5"
                >
                  <div>
                    <label className="text-xs text-slate-400 block mb-1">Issue Category / Subject *</label>
                    <select
                      value={ticketForm.subject}
                      onChange={(e) => setTicketForm({ ...ticketForm, subject: e.target.value })}
                      className={`w-full rounded-xl border px-3 py-2.5 text-sm ${inputBg}`}
                    >
                      <option value="Pending Recharge / BBPS Dispute">Pending Recharge / BBPS Dispute</option>
                      <option value="AEPS / DMT Settlement Delay">AEPS / DMT Settlement Delay</option>
                      <option value="Manual Wallet UTR Top-Up Query">Manual Wallet UTR Top-Up Query</option>
                      <option value="KYC / Account Unlock Request">KYC / Account Unlock Request</option>
                      <option value="Commission Slab Discrepancy">Commission Slab Discrepancy</option>
                    </select>
                  </div>

                  <div>
                    <label className="text-xs text-slate-400 block mb-1">Transaction Order ID / UTR (Optional)</label>
                    <input
                      value={ticketForm.transactionOrderId}
                      onChange={(e) => setTicketForm({ ...ticketForm, transactionOrderId: e.target.value })}
                      placeholder="e.g., TXN982341 or Bank UTR"
                      className={`w-full rounded-xl border px-3 py-2.5 text-sm font-mono ${inputBg}`}
                    />
                  </div>

                  <div>
                    <label className="text-xs text-slate-400 block mb-1">Describe Your Issue *</label>
                    <textarea
                      required
                      rows={4}
                      value={ticketForm.description}
                      onChange={(e) => setTicketForm({ ...ticketForm, description: e.target.value })}
                      placeholder="Provide customer number, amount, and exact issue details..."
                      className={`w-full rounded-xl border px-3 py-2.5 text-sm ${inputBg}`}
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={submittingTicket}
                    className="w-full py-2.5 rounded-xl bg-sky-500 hover:bg-sky-400 text-white text-sm font-semibold disabled:opacity-50"
                  >
                    {submittingTicket ? 'Submitting Ticket...' : 'Submit Ticket'}
                  </button>
                </form>
              </div>

              {/* My Raised Tickets History */}
              <div className={`lg:col-span-3 rounded-2xl border p-6 ${cardBg}`}>
                <div className="flex items-center justify-between mb-4">
                  <div>
                    <h3 className="font-bold text-base">My Support Tickets ({tickets.length})</h3>
                    <p className="text-xs text-slate-400">Live status & Super Admin replies from PostgreSQL</p>
                  </div>
                  <button
                    type="button"
                    onClick={loadTickets}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-sky-500/15 hover:bg-sky-500/25 text-sky-400 text-xs font-semibold border border-sky-500/30"
                  >
                    <RefreshCw className="w-3.5 h-3.5" /> Refresh
                  </button>
                </div>

                {tickets.length === 0 ? (
                  <div className="text-center py-10 text-xs text-slate-400">
                    No complaint tickets submitted yet. Use the form on the left to raise a ticket.
                  </div>
                ) : (
                  <div className="space-y-3">
                    {tickets.map((t) => (
                      <div
                        key={t.id}
                        className={`p-4 rounded-xl border space-y-2 ${
                          dark ? 'border-white/10 bg-slate-950/40' : 'border-slate-200 bg-slate-50/70'
                        }`}
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="font-mono font-bold text-xs text-sky-400">{t.ticketNo}</span>
                            <span className="font-bold text-sm">{t.subject}</span>
                          </div>
                          <span
                            className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold ${
                              t.status === 'RESOLVED' || t.status === 'CLOSED'
                                ? 'bg-emerald-500/20 text-emerald-400'
                                : t.status === 'IN_PROGRESS'
                                ? 'bg-sky-500/20 text-sky-400'
                                : 'bg-amber-500/20 text-amber-400'
                            }`}
                          >
                            {t.status}
                          </span>
                        </div>

                        {t.transaction?.orderId && (
                          <div className="text-[11px] font-mono text-indigo-400">
                            Linked Transaction: {t.transaction.orderId} • ₹{Number(t.transaction.amount)} ({t.transaction.status})
                          </div>
                        )}

                        <p className={`text-xs ${dark ? 'text-slate-300' : 'text-slate-700'}`}>{t.description}</p>

                        <div className="text-[11px] text-slate-400">
                          Raised on {new Date(t.createdAt).toLocaleString('en-IN', { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' })}
                        </div>

                        {t.adminReply && (
                          <div className="mt-2 p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/25 text-xs">
                            <span className="font-bold text-emerald-400">Admin Reply: </span>
                            <span className={dark ? 'text-slate-200' : 'text-slate-800'}>{t.adminReply}</span>
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* ==================== MY PROFILE & KYC PAGE (Hybrid: DigiSeva + Bizz Solution) ==================== */}
          {nav === 'PROFILE' && (
            <div className="max-w-5xl mx-auto space-y-6">
              {/* DigiSeva-style Gradient Banner Profile Header */}
              <div className={`rounded-2xl border overflow-hidden ${cardBg}`}>
                <div className="h-24 bg-gradient-to-r from-[#0a1d4e] via-[#1d4ed8] to-[#0284c7]" />
                <div className="px-6 pt-4 pb-6 flex flex-wrap items-center justify-between gap-4">
                  <div className="flex items-center gap-4">
                    <div
                      className={`-mt-14 w-20 h-20 rounded-full bg-gradient-to-br from-sky-500 to-indigo-600 border-4 text-white font-black text-2xl flex items-center justify-center shadow-xl shrink-0 ${
                        dark ? 'border-slate-900' : 'border-white'
                      }`}
                    >
                      {activeProfile.name.slice(0, 2).toUpperCase()}
                    </div>
                    <div>
                      <h2 className="text-xl font-extrabold leading-tight">{activeProfile.name}</h2>
                      <div className="flex items-center gap-2.5 mt-1 text-xs">
                        <span className="font-mono text-slate-400"># {activeProfile.code}</span>
                        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-emerald-500/15 text-emerald-500 font-semibold border border-emerald-500/20">
                          <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" /> Active
                        </span>
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => setEditingProfile((e) => !e)}
                      className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-xl border text-xs font-semibold transition ${
                        editingProfile ? 'bg-sky-500 text-white border-sky-400' : cardBg
                      }`}
                    >
                      <Edit3 className="w-3.5 h-3.5" /> {editingProfile ? 'Close Edit Form' : 'Edit Shop Details'}
                    </button>
                    <button
                      onClick={() => {
                        setPwdModalTab('PASSWORD');
                        setPwdModalOpen(true);
                      }}
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-gradient-to-r from-indigo-600 to-sky-600 text-white text-xs font-semibold hover:opacity-95"
                    >
                      <KeyRound className="w-3.5 h-3.5" /> Change Password / T-PIN
                    </button>
                  </div>
                </div>
              </div>

              {/* Contact Details Card (DigiSeva Style) */}
              <div className={`rounded-2xl border p-6 ${cardBg}`}>
                <h3 className="font-bold text-sm mb-4 flex items-center gap-2">
                  <PhoneCall className="w-4 h-4 text-sky-400" /> Contact Details
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
                  <div>
                    <div className="text-[10px] uppercase tracking-wider text-slate-400 font-semibold mb-1">Mobile</div>
                    <div className="font-mono font-bold text-sm">(XXX)XXX-{activeProfile.phone.slice(-4)}</div>
                  </div>
                  <div>
                    <div className="text-[10px] uppercase tracking-wider text-slate-400 font-semibold mb-1">Email</div>
                    <div className="font-semibold text-sm">{activeProfile.email}</div>
                  </div>
                  <div>
                    <div className="text-[10px] uppercase tracking-wider text-slate-400 font-semibold mb-1">Mobile App Enabled</div>
                    <div className="font-semibold text-sm text-emerald-400">Yes</div>
                  </div>
                </div>
              </div>

              {/* Compliance & KYC Details Card (Live PostgreSQL) */}
              <div className={`rounded-2xl border p-6 ${cardBg}`}>
                <h3 className="font-bold text-sm mb-4 flex items-center gap-2">
                  <ShieldCheck className="w-4 h-4 text-emerald-400" /> Compliance & KYC Details
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-5 text-xs">
                  <div>
                    <div className="text-[10px] uppercase tracking-wider text-slate-400 font-semibold mb-1">
                      Shop / Business Name
                    </div>
                    <div className="font-bold text-sm">{shopProfile.shopName || '—'}</div>
                  </div>
                  <div>
                    <div className="text-[10px] uppercase tracking-wider text-slate-400 font-semibold mb-1">PAN No.</div>
                    <div className="font-mono font-bold text-sm">{myKyc?.panNumber || 'Not Submitted'}</div>
                  </div>
                  <div>
                    <div className="text-[10px] uppercase tracking-wider text-slate-400 font-semibold mb-1">GST No.</div>
                    <div className="font-mono font-semibold text-sm">{shopProfile.gstNumber || '—'}</div>
                  </div>
                  <div>
                    <div className="text-[10px] uppercase tracking-wider text-slate-400 font-semibold mb-1">
                      E-KYC Status
                    </div>
                    <div
                      className={`font-bold text-sm ${
                        myKyc?.status === 'VERIFIED' || role === 'SUPER_ADMIN'
                          ? 'text-emerald-500'
                          : myKyc?.status === 'REJECTED'
                          ? 'text-rose-500'
                          : 'text-amber-500'
                      }`}
                    >
                      {role === 'SUPER_ADMIN' ? 'HQ Admin (Active)' : myKyc?.status || 'PENDING'}
                    </div>
                  </div>
                  <div className="md:col-span-2">
                    <div className="text-[10px] uppercase tracking-wider text-slate-400 font-semibold mb-1">
                      Business Address
                    </div>
                    <div className="font-semibold text-sm">
                      {[shopProfile.address, shopProfile.city, shopProfile.state, shopProfile.zipcode]
                        .filter(Boolean)
                        .join(', ') || 'Not Updated'}
                    </div>
                  </div>
                </div>
              </div>

              {/* Editable Shop & Business Details (Saved to PostgreSQL) */}
              {editingProfile && (
                <form
                  onSubmit={async (e) => {
                    e.preventDefault();
                    setSavingProfile(true);
                    try {
                      const res = await fetch('/api/user/profile', {
                        method: 'PUT',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify(shopProfile),
                      });
                      const data = await res.json();
                      if (!res.ok) {
                        showToast(data.error || 'Failed to save profile', 'error');
                        return;
                      }
                      setEditingProfile(false);
                      showToast('Shop & Business Profile saved to PostgreSQL!');
                    } catch {
                      showToast('Network error saving profile', 'error');
                    } finally {
                      setSavingProfile(false);
                    }
                  }}
                  className={`rounded-2xl border p-6 space-y-4 ${cardBg}`}
                >
                  <h3 className="font-bold text-sm flex items-center gap-2">
                    <MapPin className="w-4 h-4 text-sky-400" /> Edit Business & Address Details
                  </h3>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
                    <div>
                      <label className="text-slate-400 block mb-1">Shop Name</label>
                      <input
                        value={shopProfile.shopName}
                        onChange={(e) => setShopProfile({ ...shopProfile, shopName: e.target.value })}
                        className={`w-full rounded-xl border px-3 py-2 text-sm ${inputBg}`}
                      />
                    </div>
                    <div>
                      <label className="text-slate-400 block mb-1">Contact Person</label>
                      <input
                        value={shopProfile.contactPerson}
                        onChange={(e) => setShopProfile({ ...shopProfile, contactPerson: e.target.value })}
                        className={`w-full rounded-xl border px-3 py-2 text-sm ${inputBg}`}
                      />
                    </div>
                    <div>
                      <label className="text-slate-400 block mb-1">Date of Birth</label>
                      <input
                        type="date"
                        value={shopProfile.dob}
                        onChange={(e) => setShopProfile({ ...shopProfile, dob: e.target.value })}
                        className={`w-full rounded-xl border px-3 py-2 text-sm ${inputBg}`}
                      />
                    </div>
                    <div className="md:col-span-2">
                      <label className="text-slate-400 block mb-1">Address</label>
                      <input
                        value={shopProfile.address}
                        onChange={(e) => setShopProfile({ ...shopProfile, address: e.target.value })}
                        className={`w-full rounded-xl border px-3 py-2 text-sm ${inputBg}`}
                      />
                    </div>
                    <div>
                      <label className="text-slate-400 block mb-1">WhatsApp No.</label>
                      <input
                        maxLength={10}
                        value={shopProfile.whatsapp}
                        onChange={(e) =>
                          setShopProfile({ ...shopProfile, whatsapp: e.target.value.replace(/\D/g, '').slice(0, 10) })
                        }
                        className={`w-full rounded-xl border px-3 py-2 text-sm font-mono ${inputBg}`}
                      />
                    </div>
                    <div>
                      <label className="text-slate-400 block mb-1">State</label>
                      <input
                        value={shopProfile.state}
                        onChange={(e) => setShopProfile({ ...shopProfile, state: e.target.value })}
                        className={`w-full rounded-xl border px-3 py-2 text-sm ${inputBg}`}
                      />
                    </div>
                    <div>
                      <label className="text-slate-400 block mb-1">City</label>
                      <input
                        value={shopProfile.city}
                        onChange={(e) => setShopProfile({ ...shopProfile, city: e.target.value })}
                        className={`w-full rounded-xl border px-3 py-2 text-sm ${inputBg}`}
                      />
                    </div>
                    <div>
                      <label className="text-slate-400 block mb-1">Pincode</label>
                      <input
                        maxLength={6}
                        value={shopProfile.zipcode}
                        onChange={(e) =>
                          setShopProfile({ ...shopProfile, zipcode: e.target.value.replace(/\D/g, '').slice(0, 6) })
                        }
                        className={`w-full rounded-xl border px-3 py-2 text-sm font-mono ${inputBg}`}
                      />
                    </div>
                    <div>
                      <label className="text-slate-400 block mb-1">GSTIN (Optional)</label>
                      <input
                        maxLength={15}
                        value={shopProfile.gstNumber}
                        onChange={(e) =>
                          setShopProfile({ ...shopProfile, gstNumber: e.target.value.toUpperCase() })
                        }
                        placeholder="24XXXXX1234X1Z5"
                        className={`w-full rounded-xl border px-3 py-2 text-sm font-mono uppercase ${inputBg}`}
                      />
                    </div>
                  </div>
                  <div className="flex justify-end gap-2 pt-2">
                    <button
                      type="button"
                      onClick={() => setEditingProfile(false)}
                      className="px-4 py-2 rounded-xl border border-white/10 text-xs font-semibold"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      disabled={savingProfile}
                      className="px-5 py-2 rounded-xl bg-sky-600 hover:bg-sky-500 text-white text-xs font-semibold disabled:opacity-50"
                    >
                      {savingProfile ? 'Saving...' : 'Save Changes'}
                    </button>
                  </div>
                </form>
              )}

              {/* My Documents Card (Printable Agent Certificate, ID Card, BC Certificate) */}
              <div className={`rounded-2xl border p-6 ${cardBg}`}>
                <h3 className="font-bold text-sm mb-4 flex items-center gap-2">
                  <FileText className="w-4 h-4 text-sky-400" /> My Documents (Printable / PDF)
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  {[
                    { key: 'AGENT_CERT' as const, label: 'View Certificate', sub: 'Authorized Agent Certificate', icon: Award },
                    { key: 'ID_CARD' as const, label: 'View ID Card', sub: 'Digital Partner ID Card', icon: BadgeCheck },
                    { key: 'BC_CERT' as const, label: 'View BC Certificate', sub: 'Business Correspondent Cert.', icon: ShieldCheck },
                  ].map((doc) => {
                    const Icon = doc.icon;
                    return (
                      <button
                        key={doc.key}
                        type="button"
                        onClick={() => setDocModal(doc.key)}
                        className={`flex items-center gap-3 p-4 rounded-xl border text-left transition hover:border-sky-400/50 ${
                          dark ? 'bg-slate-950/50 border-white/10 hover:bg-slate-900' : 'bg-slate-50 border-slate-200 hover:bg-white'
                        }`}
                      >
                        <div className="w-10 h-10 rounded-xl bg-sky-500/15 text-sky-500 flex items-center justify-center shrink-0">
                          <Icon className="w-5 h-5" />
                        </div>
                        <div>
                          <div className="font-bold text-xs">{doc.label}</div>
                          <div className="text-[11px] text-slate-400">{doc.sub}</div>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          )}
        </main>
      </div>

      {/* T-PIN Modal */}
      {tpinModal.open && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div className={`w-full max-w-sm rounded-2xl border p-6 ${cardBg}`}>
            <div className="flex justify-between items-center mb-3">
              <h3 className="font-bold flex items-center gap-2"><Lock className="w-5 h-5 text-sky-400" /> Enter T-PIN</h3>
              <button onClick={() => setTpinModal({ open: false, action: () => {}, summary: '' })}><X className="w-4 h-4" /></button>
            </div>
            <p className="text-xs text-slate-400 mb-4">{tpinModal.summary}</p>
            <input
              type="password"
              maxLength={4}
              value={tpinInput}
              onChange={(e) => setTpinInput(e.target.value)}
              placeholder="Demo T-PIN: 1234"
              className={`w-full rounded-xl border px-4 py-3 text-center tracking-widest font-mono text-lg mb-4 ${inputBg}`}
            />
            <button onClick={confirmTpin} className="w-full py-2.5 rounded-xl bg-sky-500 text-white font-semibold text-sm">Confirm & Pay</button>
          </div>
        </div>
      )}

      {/* Change Password & T-PIN Modal (Hybrid: DigiSeva Gradient Popup + Bizz Solution Policy Box) */}
      {pwdModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div className={`w-full max-w-md rounded-2xl border overflow-hidden shadow-2xl ${cardBg}`}>
            <div className="bg-gradient-to-r from-sky-600 via-blue-600 to-rose-500 px-5 py-3.5 text-white flex items-center justify-between">
              <span className="font-bold text-sm flex items-center gap-2">
                <KeyRound className="w-4 h-4" /> Security Settings
              </span>
              <button onClick={() => setPwdModalOpen(false)} className="hover:opacity-80">
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-5">
              {/* Tabs: Password vs T-PIN */}
              <div className={`grid grid-cols-2 p-1 rounded-xl border mb-4 text-xs font-semibold ${dark ? 'bg-slate-950/70 border-white/10' : 'bg-slate-100 border-slate-200'}`}>
                <button
                  type="button"
                  onClick={() => setPwdModalTab('PASSWORD')}
                  className={`py-2 rounded-lg transition ${pwdModalTab === 'PASSWORD' ? 'bg-sky-600 text-white' : 'text-slate-400'}`}
                >
                  Change Password
                </button>
                <button
                  type="button"
                  onClick={() => setPwdModalTab('TPIN')}
                  className={`py-2 rounded-lg transition ${pwdModalTab === 'TPIN' ? 'bg-sky-600 text-white' : 'text-slate-400'}`}
                >
                  Create / Reset T-PIN
                </button>
              </div>

              {pwdModalTab === 'PASSWORD' ? (
                <form onSubmit={handlePasswordChange} autoComplete="off" className="space-y-3.5">
                  <div>
                    <label className="text-xs text-slate-400 block mb-1">Current Password *</label>
                    <div className="relative">
                      <input
                        type={eyeVisible.curPwd ? 'text' : 'password'}
                        autoComplete="new-password"
                        required
                        value={currentPwd}
                        onChange={(e) => setCurrentPwd(e.target.value)}
                        placeholder="Enter current password"
                        className={`w-full rounded-xl border px-3 py-2.5 pr-10 text-sm ${inputBg}`}
                      />
                      <button
                        type="button"
                        onClick={() => setEyeVisible((v) => ({ ...v, curPwd: !v.curPwd }))}
                        className="absolute right-3 top-2.5 text-slate-400 hover:text-sky-400"
                      >
                        {eyeVisible.curPwd ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                      </button>
                    </div>
                  </div>

                  <div>
                    <label className="text-xs text-slate-400 block mb-1">New Password *</label>
                    <div className="relative">
                      <input
                        type={eyeVisible.newPwd ? 'text' : 'password'}
                        autoComplete="new-password"
                        required
                        value={newPwd}
                        onChange={(e) => setNewPwd(e.target.value)}
                        placeholder="Min 12 characters"
                        className={`w-full rounded-xl border px-3 py-2.5 pr-10 text-sm ${inputBg}`}
                      />
                      <button
                        type="button"
                        onClick={() => setEyeVisible((v) => ({ ...v, newPwd: !v.newPwd }))}
                        className="absolute right-3 top-2.5 text-slate-400 hover:text-sky-400"
                      >
                        {eyeVisible.newPwd ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                      </button>
                    </div>
                  </div>

                  <div>
                    <label className="text-xs text-slate-400 block mb-1">Confirm New Password *</label>
                    <div className="relative">
                      <input
                        type={eyeVisible.confPwd ? 'text' : 'password'}
                        autoComplete="new-password"
                        required
                        value={confirmPwd}
                        onChange={(e) => setConfirmPwd(e.target.value)}
                        placeholder="Re-enter new password"
                        className={`w-full rounded-xl border px-3 py-2.5 pr-10 text-sm ${inputBg}`}
                      />
                      <button
                        type="button"
                        onClick={() => setEyeVisible((v) => ({ ...v, confPwd: !v.confPwd }))}
                        className="absolute right-3 top-2.5 text-slate-400 hover:text-sky-400"
                      >
                        {eyeVisible.confPwd ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                      </button>
                    </div>
                  </div>

                  <div className="rounded-xl bg-amber-500/15 border border-amber-500/30 p-3 text-[11px] text-amber-500 dark:text-amber-300 space-y-1">
                    <div className="font-bold text-amber-500 dark:text-amber-400">Password Policy:</div>
                    <div>• At least 1 uppercase and 1 lowercase letter</div>
                    <div>• At least 1 number and 1 special character (@, #, $, !, etc.)</div>
                    <div>• Minimum 12 characters required</div>
                  </div>

                  <div className="flex gap-2 pt-1">
                    <button type="submit" className="flex-1 py-2.5 rounded-xl bg-sky-600 hover:bg-sky-500 text-white font-semibold text-xs">
                      Update Password
                    </button>
                    <button type="button" onClick={() => setPwdModalOpen(false)} className="px-4 py-2.5 rounded-xl bg-slate-700/60 hover:bg-slate-700 text-white font-semibold text-xs">
                      Close
                    </button>
                  </div>
                </form>
              ) : (
                <form onSubmit={handleTpinChange} autoComplete="off" className="space-y-3.5">
                  <div>
                    <label className="text-xs text-slate-400 block mb-1">Current 4-Digit T-PIN *</label>
                    <div className="relative">
                      <input
                        type={eyeVisible.oldTpin ? 'text' : 'password'}
                        inputMode="numeric"
                        autoComplete="new-password"
                        maxLength={4}
                        required
                        value={oldTpin}
                        onChange={(e) => setOldTpin(e.target.value.replace(/\D/g, '').slice(0, 4))}
                        placeholder="Enter 4-digit T-PIN"
                        className={`w-full rounded-xl border px-3 py-2.5 pr-10 text-sm font-mono tracking-widest ${inputBg}`}
                      />
                      <button
                        type="button"
                        onClick={() => setEyeVisible((v) => ({ ...v, oldTpin: !v.oldTpin }))}
                        className="absolute right-3 top-2.5 text-slate-400 hover:text-sky-400"
                      >
                        {eyeVisible.oldTpin ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                      </button>
                    </div>
                  </div>

                  <div>
                    <label className="text-xs text-slate-400 block mb-1">New 4-Digit T-PIN *</label>
                    <div className="relative">
                      <input
                        type={eyeVisible.newTpin ? 'text' : 'password'}
                        inputMode="numeric"
                        autoComplete="new-password"
                        maxLength={4}
                        required
                        value={newTpin}
                        onChange={(e) => setNewTpin(e.target.value.replace(/\D/g, '').slice(0, 4))}
                        placeholder="••••"
                        className={`w-full rounded-xl border px-3 py-2.5 pr-10 text-sm font-mono tracking-widest ${inputBg}`}
                      />
                      <button
                        type="button"
                        onClick={() => setEyeVisible((v) => ({ ...v, newTpin: !v.newTpin }))}
                        className="absolute right-3 top-2.5 text-slate-400 hover:text-sky-400"
                      >
                        {eyeVisible.newTpin ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                      </button>
                    </div>
                  </div>

                  <div>
                    <label className="text-xs text-slate-400 block mb-1">Confirm New 4-Digit T-PIN *</label>
                    <div className="relative">
                      <input
                        type={eyeVisible.confTpin ? 'text' : 'password'}
                        inputMode="numeric"
                        autoComplete="new-password"
                        maxLength={4}
                        required
                        value={confirmNewTpin}
                        onChange={(e) => setConfirmNewTpin(e.target.value.replace(/\D/g, '').slice(0, 4))}
                        placeholder="••••"
                        className={`w-full rounded-xl border px-3 py-2.5 pr-10 text-sm font-mono tracking-widest ${inputBg}`}
                      />
                      <button
                        type="button"
                        onClick={() => setEyeVisible((v) => ({ ...v, confTpin: !v.confTpin }))}
                        className="absolute right-3 top-2.5 text-slate-400 hover:text-sky-400"
                      >
                        {eyeVisible.confTpin ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                      </button>
                    </div>
                  </div>

                  <div className="rounded-xl bg-amber-500/15 border border-amber-500/30 p-3 text-[11px] text-amber-500 dark:text-amber-300">
                    <strong>Note:</strong> Enter the 4-digit T-PIN received in your welcome/reset email as Current T-PIN, and set your new 4-digit numeric T-PIN.
                  </div>

                  <div className="flex gap-2 pt-1">
                    <button type="submit" className="flex-1 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-semibold text-xs">
                      Save New T-PIN
                    </button>
                    <button type="button" onClick={() => setPwdModalOpen(false)} className="px-4 py-2.5 rounded-xl bg-slate-700/60 hover:bg-slate-700 text-white font-semibold text-xs">
                      Close
                    </button>
                  </div>
                </form>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Printable Receipt Modal */}
      {receiptTxn && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="w-full max-w-sm rounded-2xl bg-white text-slate-900 p-6 shadow-2xl">
            <div className="text-center border-b pb-3 mb-4">
              <div className="font-black text-lg text-sky-600">{brandName}</div>
              <div className="text-xs text-slate-500">Customer Payment Receipt</div>
            </div>
            <div className="space-y-2 text-xs">
              <div className="flex justify-between"><span className="text-slate-500">TXN ID</span><span className="font-mono font-bold">{receiptTxn.id}</span></div>
              <div className="flex justify-between"><span className="text-slate-500">Operator</span><span>{receiptTxn.operator}</span></div>
              <div className="flex justify-between"><span className="text-slate-500">Customer No.</span><span className="font-mono">{receiptTxn.number}</span></div>
              <div className="flex justify-between"><span className="text-slate-500">Amount Paid</span><span className="font-bold">₹{receiptTxn.amount}</span></div>
              <div className="flex justify-between"><span className="text-slate-500">Status</span><span className="font-bold text-emerald-600">{receiptTxn.status}</span></div>
            </div>
            <div className="mt-5 flex gap-2">
              <button onClick={() => window.print()} className="flex-1 py-2 rounded-xl bg-sky-600 text-white text-xs font-semibold">Print Receipt</button>
              <button onClick={() => setReceiptTxn(null)} className="px-4 py-2 rounded-xl bg-slate-200 text-slate-700 text-xs font-semibold">Close</button>
            </div>
          </div>
        </div>
      )}

      {/* Agent KYC Upload Modal */}
      {kycModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-3 sm:p-6">
          <div
            className={`w-full max-w-2xl max-h-[90vh] flex flex-col rounded-2xl border shadow-2xl overflow-hidden ${cardBg}`}
          >
            {/* Fixed Modal Header */}
            <div
              className={`px-5 py-4 border-b shrink-0 flex items-center justify-between gap-3 ${
                dark ? 'border-white/10' : 'border-slate-200'
              }`}
            >
              <div>
                <h3 className="text-base sm:text-lg font-bold">Partner KYC Verification</h3>
                <p className="text-xs text-slate-400">
                  Upload clear photos of PAN Card, Aadhaar Card, Bank Proof & Shop (auto-compressed).
                </p>
              </div>
              <button
                type="button"
                onClick={() => setKycModalOpen(false)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold shrink-0 transition ${
                  dark
                    ? 'bg-white/10 hover:bg-white/20 text-slate-200'
                    : 'bg-slate-100 hover:bg-slate-200 text-slate-700'
                }`}
              >
                ✕ Close
              </button>
            </div>

            <form
              onSubmit={async (e) => {
                e.preventDefault();
                setKycSubmitting(true);
                try {
                  const res = await fetch('/api/user/kyc', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify(kycForm),
                  });
                  const data = await res.json();
                  if (!res.ok) {
                    showToast(data.error || 'KYC submission failed', 'error');
                    return;
                  }
                  showToast('KYC documents submitted for Admin verification!');
                  setKycModalOpen(false);
                  await Promise.all([loadMyKyc(), loadAdminKycQueue()]);
                } catch {
                  showToast('Network error submitting KYC', 'error');
                } finally {
                  setKycSubmitting(false);
                }
              }}
              className="flex flex-col flex-1 min-h-0"
            >
              {/* Scrollable Form Body */}
              <div className="p-5 overflow-y-auto flex-1 space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  <div>
                    <label className="text-xs text-slate-400 block mb-1">PAN Number *</label>
                    <input
                      required
                      maxLength={10}
                      value={kycForm.panNumber}
                      onChange={(e) => setKycForm({ ...kycForm, panNumber: e.target.value.toUpperCase() })}
                      placeholder="ABCDE1234F"
                      className={`w-full rounded-xl border px-3 py-2 text-sm font-mono uppercase ${inputBg}`}
                    />
                  </div>
                  <div>
                    <label className="text-xs text-slate-400 block mb-1">Aadhaar Number (12 Digits) *</label>
                    <input
                      required
                      maxLength={12}
                      inputMode="numeric"
                      value={kycForm.aadhaarNumber}
                      onChange={(e) =>
                        setKycForm({ ...kycForm, aadhaarNumber: e.target.value.replace(/\D/g, '').slice(0, 12) })
                      }
                      placeholder="Enter 12-digit Aadhaar"
                      className={`w-full rounded-xl border px-3 py-2 text-sm font-mono ${inputBg}`}
                    />
                  </div>
                  <div>
                    <label className="text-xs text-slate-400 block mb-1">Shop / Business Name *</label>
                    <input
                      required
                      value={kycForm.shopName}
                      onChange={(e) => setKycForm({ ...kycForm, shopName: e.target.value })}
                      placeholder="M J Digital Services"
                      className={`w-full rounded-xl border px-3 py-2 text-sm ${inputBg}`}
                    />
                  </div>
                  <div>
                    <label className="text-xs text-slate-400 block mb-1">Complete Shop Address *</label>
                    <input
                      required
                      value={kycForm.shopAddress}
                      onChange={(e) => setKycForm({ ...kycForm, shopAddress: e.target.value })}
                      placeholder="Shop No, Area, City, Pincode"
                      className={`w-full rounded-xl border px-3 py-2 text-sm ${inputBg}`}
                    />
                  </div>
                </div>

                {/* Bank Account Details (For AEPS & Payout Settlement) */}
                <div className={`pt-3 border-t space-y-3 ${dark ? 'border-white/10' : 'border-slate-200'}`}>
                  <div className="text-xs font-bold text-sky-500 uppercase tracking-wider">
                    Settlement Bank Account Details
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    <div>
                      <label className="text-xs text-slate-400 block mb-1">Account Holder Name *</label>
                      <input
                        required
                        value={kycForm.accountHolderName}
                        onChange={(e) => setKycForm({ ...kycForm, accountHolderName: e.target.value })}
                        placeholder="As per Bank Passbook"
                        className={`w-full rounded-xl border px-3 py-2 text-sm ${inputBg}`}
                      />
                    </div>
                    <div>
                      <label className="text-xs text-slate-400 block mb-1">Bank Name *</label>
                      <input
                        required
                        value={kycForm.bankName}
                        onChange={(e) => setKycForm({ ...kycForm, bankName: e.target.value })}
                        placeholder="e.g. HDFC Bank / State Bank of India"
                        className={`w-full rounded-xl border px-3 py-2 text-sm ${inputBg}`}
                      />
                    </div>
                    <div>
                      <label className="text-xs text-slate-400 block mb-1">Bank Account Number *</label>
                      <input
                        required
                        maxLength={18}
                        inputMode="numeric"
                        value={kycForm.accountNumber}
                        onChange={(e) =>
                          setKycForm({ ...kycForm, accountNumber: e.target.value.replace(/\D/g, '').slice(0, 18) })
                        }
                        placeholder="Enter Account Number"
                        className={`w-full rounded-xl border px-3 py-2 text-sm font-mono ${inputBg}`}
                      />
                    </div>
                    <div>
                      <label className="text-xs text-slate-400 block mb-1">IFSC Code *</label>
                      <input
                        required
                        maxLength={11}
                        value={kycForm.ifscCode}
                        onChange={(e) =>
                          setKycForm({ ...kycForm, ifscCode: e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, '') })
                        }
                        placeholder="SBIN0001234"
                        className={`w-full rounded-xl border px-3 py-2 text-sm font-mono uppercase ${inputBg}`}
                      />
                    </div>
                  </div>
                </div>

                {/* Document Upload Grid */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {[
                    { key: 'panImage' as const, label: 'PAN Card Photo *' },
                    { key: 'aadhaarFront' as const, label: 'Aadhaar Front Photo *' },
                    { key: 'aadhaarBack' as const, label: 'Aadhaar Back Photo *' },
                    { key: 'cancelledCheque' as const, label: 'Cancelled Cheque / Passbook Photo *' },
                    { key: 'shopPhoto' as const, label: 'Shop / Selfie Photo (Optional)' },
                  ].map((doc) => (
                    <div
                      key={doc.key}
                      className={`p-3 rounded-xl border space-y-2 ${
                        dark ? 'border-white/10 bg-slate-950/40' : 'border-slate-200 bg-slate-50/80'
                      }`}
                    >
                      <label
                        className={`text-xs font-semibold block ${dark ? 'text-slate-200' : 'text-slate-700'}`}
                      >
                        {doc.label}
                      </label>
                      <input
                        type="file"
                        accept="image/*"
                        onChange={(e) => handleKycFile(doc.key, e.target.files?.[0])}
                        className="w-full text-xs text-slate-500 file:mr-2 file:py-1 file:px-2.5 file:rounded-lg file:border-0 file:bg-sky-500/15 file:text-sky-600 dark:file:text-sky-300 file:font-semibold"
                      />
                      {kycForm[doc.key] && (
                        <div className="text-[11px] text-emerald-500 font-semibold">✓ Image Ready</div>
                      )}
                    </div>
                  ))}
                </div>
              </div>

              {/* Fixed Modal Footer */}
              <div
                className={`px-5 py-3.5 border-t shrink-0 flex justify-end gap-2 ${
                  dark ? 'border-white/10 bg-slate-900/90' : 'border-slate-200 bg-slate-50'
                }`}
              >
                <button
                  type="button"
                  onClick={() => setKycModalOpen(false)}
                  className={`px-4 py-2 rounded-xl border text-xs font-semibold ${
                    dark ? 'border-white/10 hover:bg-white/5' : 'border-slate-300 bg-white hover:bg-slate-100 text-slate-700'
                  }`}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={kycSubmitting}
                  className="px-5 py-2 rounded-xl bg-sky-500 hover:bg-sky-400 text-white text-xs font-bold disabled:opacity-50"
                >
                  {kycSubmitting ? 'Submitting...' : 'Submit KYC for Verification'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Partner Wallet Credit / Debit (Pullback) Modal */}
      {walletModal.open && walletModal.partner && (
        <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4">
          <div className={`w-full max-w-md rounded-2xl border p-6 space-y-4 shadow-2xl ${cardBg}`}>
            <div className="flex items-center justify-between">
              <div>
                <h3 className="font-bold text-base">Manage Partner Wallet</h3>
                <p className="text-xs text-slate-400">
                  {walletModal.partner.name} ({walletModal.partner.code}) • Bal: ₹
                  {Number(walletModal.partner.mainBal || 0).toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setWalletModal((w) => ({ ...w, open: false }))}
                className="p-1.5 rounded-lg hover:bg-white/10"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setWalletModal((w) => ({ ...w, action: 'CREDIT' }))}
                className={`py-2 rounded-xl text-xs font-bold border ${
                  walletModal.action === 'CREDIT'
                    ? 'bg-emerald-600 text-white border-emerald-500'
                    : 'border-white/10 text-slate-400'
                }`}
              >
                + CREDIT (Send Fund)
              </button>
              {role === 'SUPER_ADMIN' && (
                <button
                  type="button"
                  onClick={() => setWalletModal((w) => ({ ...w, action: 'DEBIT' }))}
                  className={`py-2 rounded-xl text-xs font-bold border ${
                    walletModal.action === 'DEBIT'
                      ? 'bg-rose-600 text-white border-rose-500'
                      : 'border-white/10 text-slate-400'
                  }`}
                >
                  − DEBIT (Pullback)
                </button>
              )}
            </div>

            <form
              onSubmit={async (e) => {
                e.preventDefault();
                setWalletModal((w) => ({ ...w, saving: true }));
                try {
                  const res = await fetch('/api/network/manage', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({
                      targetUserId: walletModal.partner.id,
                      action: walletModal.action,
                      amount: Number(walletModal.amount),
                      remark: walletModal.remark,
                    }),
                  });
                  const data = await res.json();
                  if (!res.ok) {
                    showToast(data.error || 'Wallet update failed', 'error');
                    setWalletModal((w) => ({ ...w, saving: false }));
                    return;
                  }
                  showToast(
                    `${walletModal.action === 'CREDIT' ? 'Credited' : 'Pulled back'} ₹${walletModal.amount} (${data.refId})!`
                  );
                  setWalletModal({ open: false, partner: null, action: 'CREDIT', amount: '1000', remark: '', saving: false });
                  await Promise.all([loadPartners(), loadPartnerWallets(), loadDashboardData()]);
                } catch {
                  showToast('Network error updating wallet', 'error');
                  setWalletModal((w) => ({ ...w, saving: false }));
                }
              }}
              className="space-y-3.5"
            >
              <div>
                <label className="text-xs text-slate-400 block mb-1">Amount (₹) *</label>
                <input
                  required
                  type="number"
                  min={1}
                  value={walletModal.amount}
                  onChange={(e) => setWalletModal((w) => ({ ...w, amount: e.target.value }))}
                  className={`w-full rounded-xl border px-3 py-2.5 text-sm font-mono ${inputBg}`}
                />
              </div>
              <div>
                <label className="text-xs text-slate-400 block mb-1">Remark / Reference (Optional)</label>
                <input
                  value={walletModal.remark}
                  onChange={(e) => setWalletModal((w) => ({ ...w, remark: e.target.value }))}
                  placeholder="e.g., Cash received / Wrong transfer reversal"
                  className={`w-full rounded-xl border px-3 py-2 text-xs ${inputBg}`}
                />
              </div>
              <button
                type="submit"
                disabled={walletModal.saving}
                className={`w-full py-2.5 rounded-xl text-white text-xs font-bold disabled:opacity-50 ${
                  walletModal.action === 'CREDIT' ? 'bg-emerald-600 hover:bg-emerald-500' : 'bg-rose-600 hover:bg-rose-500'
                }`}
              >
                {walletModal.saving
                  ? 'Processing...'
                  : walletModal.action === 'CREDIT'
                  ? `Confirm Credit ₹${walletModal.amount || 0}`
                  : `Confirm Debit / Pullback ₹${walletModal.amount || 0}`}
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Edit Partner Details & Role Upgrade Modal */}
      {editPartnerModal.open && (
        <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4">
          <div className={`w-full max-w-md rounded-2xl border p-6 space-y-4 shadow-2xl ${cardBg}`}>
            <div className="flex items-center justify-between">
              <h3 className="font-bold text-base">Edit Partner ({editPartnerModal.code})</h3>
              <button
                type="button"
                onClick={() => setEditPartnerModal((m) => ({ ...m, open: false }))}
                className="p-1.5 rounded-lg hover:bg-white/10"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <form
              onSubmit={async (e) => {
                e.preventDefault();
                setEditPartnerModal((m) => ({ ...m, saving: true }));
                try {
                  const res = await fetch('/api/network/manage', {
                    method: 'PATCH',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({
                      targetUserId: editPartnerModal.id,
                      fullName: editPartnerModal.fullName,
                      phone: editPartnerModal.phone,
                      email: editPartnerModal.email,
                      role: editPartnerModal.role,
                    }),
                  });
                  const data = await res.json();
                  if (!res.ok) {
                    showToast(data.error || 'Failed to update partner', 'error');
                    setEditPartnerModal((m) => ({ ...m, saving: false }));
                    return;
                  }
                  showToast(`Partner ${editPartnerModal.code} updated!`);
                  setEditPartnerModal((m) => ({ ...m, open: false, saving: false }));
                  await loadPartners();
                } catch {
                  showToast('Network error updating partner', 'error');
                  setEditPartnerModal((m) => ({ ...m, saving: false }));
                }
              }}
              className="space-y-3"
            >
              <div>
                <label className="text-xs text-slate-400 block mb-1">Partner / Shop Name *</label>
                <input
                  required
                  value={editPartnerModal.fullName}
                  onChange={(e) => setEditPartnerModal((m) => ({ ...m, fullName: e.target.value }))}
                  className={`w-full rounded-xl border px-3 py-2 text-sm ${inputBg}`}
                />
              </div>
              <div>
                <label className="text-xs text-slate-400 block mb-1">Mobile No. *</label>
                <input
                  required
                  maxLength={10}
                  value={editPartnerModal.phone}
                  onChange={(e) =>
                    setEditPartnerModal((m) => ({ ...m, phone: e.target.value.replace(/\D/g, '').slice(0, 10) }))
                  }
                  className={`w-full rounded-xl border px-3 py-2 text-sm font-mono ${inputBg}`}
                />
              </div>
              <div>
                <label className="text-xs text-slate-400 block mb-1">Email *</label>
                <input
                  required
                  type="email"
                  value={editPartnerModal.email}
                  onChange={(e) => setEditPartnerModal((m) => ({ ...m, email: e.target.value }))}
                  className={`w-full rounded-xl border px-3 py-2 text-sm ${inputBg}`}
                />
              </div>
              <div>
                <label className="text-xs text-slate-400 block mb-1">Partner Role</label>
                <select
                  value={editPartnerModal.role}
                  onChange={(e) => setEditPartnerModal((m) => ({ ...m, role: e.target.value }))}
                  className={`w-full rounded-xl border px-3 py-2 text-sm ${inputBg}`}
                >
                  <option value="RETAILER">Retailer</option>
                  <option value="DISTRIBUTOR">Distributor</option>
                  <option value="MASTER_DISTRIBUTOR">Master Distributor</option>
                </select>
              </div>
              <button
                type="submit"
                disabled={editPartnerModal.saving}
                className="w-full py-2.5 rounded-xl bg-sky-600 hover:bg-sky-500 text-white text-xs font-bold disabled:opacity-50"
              >
                {editPartnerModal.saving ? 'Saving...' : 'Save Partner Changes'}
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Printable Agent Certificate / Partner ID Card / BC Certificate Modal */}
      {docModal && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="w-full max-w-2xl rounded-2xl bg-white text-slate-900 overflow-hidden shadow-2xl border-4 border-sky-600">
            <div className="bg-gradient-to-r from-[#0a1d4e] via-[#1d4ed8] to-[#0284c7] p-6 text-white flex items-center justify-between">
              <div>
                <div className="text-xl font-black tracking-tight">{brandName}</div>
                <div className="text-xs text-sky-200">{tagline}</div>
              </div>
              <div className="text-right text-xs">
                <div className="font-bold uppercase tracking-wider">
                  {docModal === 'AGENT_CERT'
                    ? 'Certificate of Authorization'
                    : docModal === 'ID_CARD'
                    ? 'Official Partner ID Card'
                    : 'Business Correspondent (BC) Certificate'}
                </div>
                <div className="font-mono text-sky-200">ID: {activeProfile.code}</div>
              </div>
            </div>

            <div className="p-8 space-y-5 text-center">
              <div className="text-xs uppercase tracking-[0.2em] text-slate-500 font-bold">
                This is to certify that
              </div>
              <div className="text-2xl font-extrabold text-[#0a1d4e]">{activeProfile.name}</div>
              <p className="text-sm text-slate-600 max-w-lg mx-auto leading-relaxed">
                Operating as <strong>{shopProfile.shopName || activeProfile.name}</strong> ({activeProfile.label}) is an
                authorized digital partner of <strong>{brandName}</strong> for providing BBPS Bill Payments, Mobile/DTH
                Recharges, AEPS, DMT, and Travel Booking services.
              </p>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-2 text-left text-xs border-t border-slate-200">
                <div>
                  <div className="text-slate-400">Partner Code</div>
                  <div className="font-mono font-bold">{activeProfile.code}</div>
                </div>
                <div>
                  <div className="text-slate-400">Mobile</div>
                  <div className="font-mono font-bold">{activeProfile.phone}</div>
                </div>
                <div>
                  <div className="text-slate-400">City / State</div>
                  <div className="font-bold">
                    {shopProfile.city || 'Ahmedabad'}, {shopProfile.state || 'Gujarat'}
                  </div>
                </div>
                <div>
                  <div className="text-slate-400">Status</div>
                  <div className="font-bold text-emerald-600">VERIFIED & ACTIVE</div>
                </div>
              </div>

              <div className="flex items-center justify-between pt-4 border-t border-slate-200 text-xs text-slate-500">
                <div>Support: {supportPhone} • {supportEmail}</div>
                <div className="font-bold text-slate-800">Authorized Signatory — {brandName} HQ</div>
              </div>

              <div className="flex justify-center gap-3 pt-2 print:hidden">
                <button
                  type="button"
                  onClick={() => window.print()}
                  className="px-6 py-2.5 rounded-xl bg-sky-600 hover:bg-sky-500 text-white text-xs font-bold inline-flex items-center gap-1.5"
                >
                  <Printer className="w-4 h-4" /> Print / Save as PDF
                </button>
                <button
                  type="button"
                  onClick={() => setDocModal(null)}
                  className="px-5 py-2.5 rounded-xl bg-slate-200 hover:bg-slate-300 text-slate-800 text-xs font-bold"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Admin Document Preview Lightbox */}
      {previewImg && (
        <div
          onClick={() => setPreviewImg(null)}
          className="fixed inset-0 z-50 bg-black/85 backdrop-blur-sm flex items-center justify-center p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className={`max-w-3xl w-full rounded-2xl border p-4 space-y-3 ${cardBg}`}
          >
            <div className="flex items-center justify-between">
              <h4 className="font-bold text-sm">{previewImg.title}</h4>
              <button
                onClick={() => setPreviewImg(null)}
                className="px-3 py-1 rounded-lg bg-white/10 hover:bg-white/20 text-xs"
              >
                Close
              </button>
            </div>
            <img
              src={previewImg.src}
              alt={previewImg.title}
              className="w-full max-h-[75vh] object-contain rounded-xl bg-black/40"
            />
          </div>
        </div>
      )}
    </div>
  );
}
