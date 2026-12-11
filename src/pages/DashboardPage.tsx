import React, { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Eye,
  EyeOff,
  Send,
  ArrowDownLeft,
  QrCode,
  Plus,
  Copy,
  Gift,
  ArrowRight,
  CalendarClock,
  TrendingDown,
  TrendingUp,
  CheckCircle2,
  Clock,
  XCircle,
  Smartphone,
  Zap,
  Car,
  Tv,
  Wifi,
  CreditCard,
  Flame,
  TrainFront,
  Landmark,
  ArrowLeftRight,
  Volume2,
  VolumeX,
  Lock,
  Unlock,
  Nfc,
  Sparkles,
} from 'lucide-react';
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from 'recharts';
import { useDhanify } from '../context/DhanifyContext';
import { MONTHLY_CHART_BASELINE } from '../data/demoData';
import { Transaction } from '../types/dhanify';
import { formatDateShort, formatINR, formatINRCompact, getGreeting } from '../utils/formatters';
import { speakPaymentAlert } from '../utils/soundbox';
import { UserAvatar } from '../components/UserAvatar';
import { Modal } from '../components/Modal';
import { TransactionDetailModal } from '../components/TransactionDetailModal';

const CATEGORY_COLORS: Record<string, string> = {
  'Food & Dining': '#7558F5',
  Shopping: '#38D9A9',
  'Utilities & Bills': '#0EA5E9',
  'Travel & Commute': '#F59E0B',
  Transfers: '#6366F1',
  Entertainment: '#EC4899',
  Savings: '#10B981',
};

const QUICK_SERVICES = [
  { id: 'mobile', label: 'Mobile Recharge', icon: Smartphone, color: '#7558F5' },
  { id: 'electricity', label: 'Electricity', icon: Zap, color: '#F59E0B' },
  { id: 'fastag', label: 'FASTag', icon: Car, color: '#0EA5E9' },
  { id: 'dth', label: 'DTH', icon: Tv, color: '#EC4899' },
  { id: 'broadband', label: 'Broadband', icon: Wifi, color: '#38D9A9' },
  { id: 'creditcard', label: 'Credit Card', icon: CreditCard, color: '#6366F1' },
  { id: 'gas', label: 'Piped Gas', icon: Flame, color: '#EF4444' },
  { id: 'metro', label: 'Metro QR', icon: TrainFront, color: '#14B8A6' },
];

export const DashboardPage: React.FC = () => {
  const {
    user,
    contacts,
    walletBalance,
    upiLiteBalance,
    bankBalances,
    cashbackBalance,
    rewardPoints,
    transactions,
    upcomingBills,
    paymentMethods,
    goals,
    preferences,
    virtualCardFrozen,
    virtualCardLimit,
    toggleHideBalance,
    updatePreferences,
    addMoneyToWallet,
    loadUpiLite,
    selfTransfer,
    payUpcomingBill,
    toggleVirtualCardFrozen,
    updateVirtualCardLimit,
    sendPayment,
    showToast,
  } = useDhanify();

  const navigate = useNavigate();
  const [selectedTxn, setSelectedTxn] = useState<Transaction | null>(null);
  const [addMoneyOpen, setAddMoneyOpen] = useState(false);
  const [topUpAmount, setTopUpAmount] = useState('2500');
  const [topUpSource, setTopUpSource] = useState(
    paymentMethods.find((p) => p.type === 'bank')?.name ?? 'HDFC Bank Savings'
  );

  // UPI Lite modal
  const [liteOpen, setLiteOpen] = useState(false);
  const [liteAmount, setLiteAmount] = useState('500');

  // Check Bank Balance modal
  const [balanceCheckOpen, setBalanceCheckOpen] = useState(false);
  const [selectedBankId, setSelectedBankId] = useState('pm-hdfc');
  const [pinInput, setPinInput] = useState('4820');
  const [revealedBankId, setRevealedBankId] = useState<string | null>(null);

  // Self Transfer modal
  const [selfTransferOpen, setSelfTransferOpen] = useState(false);
  const [fromAcctId, setFromAcctId] = useState('pm-hdfc');
  const [toAcctId, setToAcctId] = useState('pm-wallet');
  const [selfAmount, setSelfAmount] = useState('5000');

  // Virtual Card modal
  const [cardModalOpen, setCardModalOpen] = useState(false);
  const [cardFlipped, setCardFlipped] = useState(false);

  // Upcoming Bill modal
  const [billPayMethod, setBillPayMethod] = useState('Dhanify Wallet');
  const [activeBillId, setActiveBillId] = useState<string | null>(null);

  const bankAccounts = useMemo(
    () => paymentMethods.filter((p) => p.type === 'bank'),
    [paymentMethods]
  );

  const transferableAccounts = useMemo(
    () => paymentMethods.filter((p) => p.type === 'wallet' || p.type === 'bank'),
    [paymentMethods]
  );

  const { totalSpentThisMonth, totalIncomeThisMonth, categoryBreakdown, monthlyChartData } =
    useMemo(() => {
      const now = new Date();
      const thisMonthTxns = transactions.filter((t) => {
        const d = new Date(t.date);
        return (
          t.status === 'completed' &&
          d.getMonth() === now.getMonth() &&
          d.getFullYear() === now.getFullYear()
        );
      });

      const spent = thisMonthTxns
        .filter((t) => t.type === 'debit')
        .reduce((acc, t) => acc + t.amount, 0);
      const income = thisMonthTxns
        .filter((t) => t.type === 'credit')
        .reduce((acc, t) => acc + t.amount, 0);

      const catTotals: Record<string, number> = {};
      transactions
        .filter((t) => t.type === 'debit' && t.status === 'completed')
        .forEach((t) => {
          catTotals[t.category] = (catTotals[t.category] ?? 0) + t.amount;
        });

      const totalAllDebits = Object.values(catTotals).reduce((a, b) => a + b, 0) || 1;
      const breakdown = Object.entries(catTotals)
        .map(([category, amount]) => ({
          category,
          amount,
          percent: Math.round((amount / totalAllDebits) * 100),
          color: CATEGORY_COLORS[category] ?? '#7558F5',
        }))
        .sort((a, b) => b.amount - a.amount)
        .slice(0, 5);

      const currentMonthLabel = now.toLocaleDateString('en-IN', { month: 'short' });
      const chartData = [
        ...MONTHLY_CHART_BASELINE,
        {
          month: currentMonthLabel,
          spent: Math.round(spent),
          income: Math.round(income || 95000),
        },
      ];

      return {
        totalSpentThisMonth: spent,
        totalIncomeThisMonth: income,
        categoryBreakdown: breakdown,
        monthlyChartData: chartData,
      };
    }, [transactions]);

  const handleCopyUpi = () => {
    navigator.clipboard?.writeText(user.upiId).catch(() => {});
    showToast(`Copied ${user.upiId}`);
  };

  const handleToggleSoundbox = () => {
    const next = !preferences.soundboxEnabled;
    updatePreferences({ soundboxEnabled: next });
    showToast(next ? 'Dhanify Soundbox voice alerts enabled' : 'Dhanify Soundbox muted', 'info');
    if (next) {
      speakPaymentAlert('Dhanify Soundbox activated.', true);
    }
  };

  const handleAddMoney = (e: React.FormEvent) => {
    e.preventDefault();
    const numeric = Number(topUpAmount);
    if (!numeric || numeric <= 0) {
      showToast('Enter a valid amount', 'error');
      return;
    }
    addMoneyToWallet(numeric, topUpSource);
    setAddMoneyOpen(false);
    setTopUpAmount('2500');
  };

  const handleLoadLite = (e: React.FormEvent) => {
    e.preventDefault();
    const numeric = Number(liteAmount);
    if (loadUpiLite(numeric)) {
      setLiteOpen(false);
    }
  };

  const handleRevealBankBalance = (e: React.FormEvent) => {
    e.preventDefault();
    if (pinInput.trim().length !== 4) {
      showToast('Enter 4-digit UPI PIN', 'error');
      return;
    }
    setRevealedBankId(selectedBankId);
  };

  const handleSelfTransfer = (e: React.FormEvent) => {
    e.preventDefault();
    const numeric = Number(selfAmount);
    if (selfTransfer(fromAcctId, toAcctId, numeric)) {
      setSelfTransferOpen(false);
    }
  };

  const handleSimulateTapToPay = () => {
    if (virtualCardFrozen) {
      showToast('Unfreeze your Dhanify Metal Card before Tap & Pay', 'error');
      return;
    }
    if (walletBalance < 245) {
      showToast('Insufficient wallet balance for NFC tap', 'error');
      return;
    }
    sendPayment({
      recipientName: 'Starbucks Reserve NFC',
      recipientHandle: 'starbucks.nfc@okaxis',
      amount: 245,
      method: 'Dhanify Wallet',
      category: 'Food & Dining',
      note: 'Contactless Tap & Pay',
    });
    showToast('NFC Tap & Pay succeeded: ₹245 at Starbucks Reserve');
    setCardModalOpen(false);
  };

  const activeBill = upcomingBills.find((b) => b.id === activeBillId) ?? null;

  return (
    <div className="space-y-6">
      {/* Greeting Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3.5">
          <UserAvatar src={user.avatar} name={user.name} initials="AM" size="lg" />
          <div>
            <h2 className="text-xl sm:text-2xl font-bold text-[#101426] dark:text-white tracking-tight">
              {getGreeting()}, {user.name.split(' ')[0]}
            </h2>
            <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-0.5">
              <span className="font-mono">{user.upiId}</span>
              <button
                type="button"
                onClick={handleCopyUpi}
                className="inline-flex items-center gap-1 text-[#7558F5] hover:underline font-medium cursor-pointer"
              >
                <Copy className="w-3.5 h-3.5" />
                <span>Copy</span>
              </button>
              <span aria-hidden="true">·</span>
              <button
                type="button"
                onClick={handleToggleSoundbox}
                className="inline-flex items-center gap-1 text-xs font-medium text-slate-600 dark:text-slate-300 hover:text-[#7558F5] cursor-pointer"
              >
                {preferences.soundboxEnabled ? (
                  <Volume2 className="w-3.5 h-3.5 text-[#38D9A9]" />
                ) : (
                  <VolumeX className="w-3.5 h-3.5 text-slate-400" />
                )}
                <span>Soundbox {preferences.soundboxEnabled ? 'On' : 'Off'}</span>
              </button>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-3 text-sm">
          <div className="px-4 py-2 rounded-xl bg-white dark:bg-[#151A30] border border-[#E4E7F2] dark:border-white/10">
            <span className="text-xs text-slate-500 dark:text-slate-400 block">This Month In</span>
            <span className="font-mono tabular-nums font-semibold text-[#189E77] dark:text-[#38D9A9] inline-flex items-center gap-1">
              <TrendingUp className="w-3.5 h-3.5" />
              {formatINR(totalIncomeThisMonth, false)}
            </span>
          </div>
          <div className="px-4 py-2 rounded-xl bg-white dark:bg-[#151A30] border border-[#E4E7F2] dark:border-white/10">
            <span className="text-xs text-slate-500 dark:text-slate-400 block">This Month Out</span>
            <span className="font-mono tabular-nums font-semibold text-[#101426] dark:text-white inline-flex items-center gap-1">
              <TrendingDown className="w-3.5 h-3.5 text-[#7558F5]" />
              {formatINR(totalSpentThisMonth, false)}
            </span>
          </div>
        </div>
      </div>

      {/* Focal Anchor Row: Midnight Navy Wallet Card + Cashback & Quick Pay Friends */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        {/* Hero Wallet Balance Card */}
        <section
          aria-label="Wallet Balance and Quick Actions"
          className="lg:col-span-7 relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#101426] via-[#171C3A] to-[#281E5C] text-white p-6 sm:p-8 flex flex-col justify-between shadow-lg shadow-[#101426]/10"
        >
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -top-24 -right-16 w-72 h-72 rounded-full bg-[#7558F5]/30 blur-3xl"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -bottom-24 left-12 w-60 h-60 rounded-full bg-[#38D9A9]/20 blur-3xl"
          />

          <div className="relative flex flex-wrap items-start justify-between gap-4">
            <div>
              <div className="flex items-center gap-2.5">
                <p className="text-sm font-medium text-slate-300">Total Wallet Balance</p>
                <button
                  type="button"
                  onClick={toggleHideBalance}
                  aria-label={preferences.hideBalance ? 'Show balance' : 'Hide balance'}
                  className="p-1.5 rounded-lg bg-white/10 hover:bg-white/15 text-slate-200 transition-colors cursor-pointer"
                >
                  {preferences.hideBalance ? (
                    <EyeOff className="w-4 h-4" />
                  ) : (
                    <Eye className="w-4 h-4" />
                  )}
                </button>
              </div>
              <p className="mt-2 text-3xl sm:text-4xl font-bold font-mono tabular-nums tracking-tight">
                {preferences.hideBalance ? '₹ • • • • • •' : formatINR(walletBalance)}
              </p>
              <div className="mt-2.5 flex flex-wrap items-center gap-3 text-xs text-slate-300">
                <span>
                  UPI Lite (Pinless):{' '}
                  <strong className="font-mono text-[#38D9A9]">
                    {preferences.hideBalance ? '₹•••' : formatINR(upiLiteBalance, false)}
                  </strong>
                </span>
                <button
                  type="button"
                  onClick={() => setLiteOpen(true)}
                  className="text-[#A491FF] hover:underline font-semibold cursor-pointer"
                >
                  + Load Lite
                </button>
              </div>
            </div>

            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => {
                  setRevealedBankId(null);
                  setBalanceCheckOpen(true);
                }}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-white/10 hover:bg-white/18 text-xs font-semibold text-white transition-colors cursor-pointer"
              >
                <Landmark className="w-3.5 h-3.5 text-[#38D9A9]" />
                <span>Check Balance</span>
              </button>
              <button
                type="button"
                onClick={() => setSelfTransferOpen(true)}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-white/10 hover:bg-white/18 text-xs font-semibold text-white transition-colors cursor-pointer"
              >
                <ArrowLeftRight className="w-3.5 h-3.5 text-[#A491FF]" />
                <span>Self Transfer</span>
              </button>
              <button
                type="button"
                onClick={() => setCardModalOpen(true)}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-white/10 hover:bg-white/18 text-xs font-semibold text-white transition-colors cursor-pointer"
              >
                <CreditCard className="w-3.5 h-3.5 text-[#38D9A9]" />
                <span>Metal Card</span>
              </button>
            </div>
          </div>

          {/* 4 Quick Action Buttons */}
          <div className="relative mt-8 grid grid-cols-2 sm:grid-cols-4 gap-3">
            <button
              type="button"
              onClick={() => navigate('/send')}
              className="flex items-center justify-center gap-2 py-3 px-4 rounded-2xl bg-[#7558F5] hover:bg-[#6344EE] text-white text-sm font-semibold transition-all hover:-translate-y-0.5 whitespace-nowrap cursor-pointer"
            >
              <Send className="w-4 h-4 shrink-0" />
              <span>Send Money</span>
            </button>
            <button
              type="button"
              onClick={() => navigate('/receive')}
              className="flex items-center justify-center gap-2 py-3 px-4 rounded-2xl bg-white/10 hover:bg-white/18 text-white text-sm font-semibold transition-all hover:-translate-y-0.5 whitespace-nowrap cursor-pointer"
            >
              <ArrowDownLeft className="w-4 h-4 text-[#38D9A9] shrink-0" />
              <span>Receive</span>
            </button>
            <button
              type="button"
              onClick={() => navigate('/scan')}
              className="flex items-center justify-center gap-2 py-3 px-4 rounded-2xl bg-white/10 hover:bg-white/18 text-white text-sm font-semibold transition-all hover:-translate-y-0.5 whitespace-nowrap cursor-pointer"
            >
              <QrCode className="w-4 h-4 text-[#A491FF] shrink-0" />
              <span>Scan & Pay</span>
            </button>
            <button
              type="button"
              onClick={() => setAddMoneyOpen(true)}
              className="flex items-center justify-center gap-2 py-3 px-4 rounded-2xl bg-[#38D9A9] hover:bg-[#2EC99B] text-[#101426] text-sm font-semibold transition-all hover:-translate-y-0.5 whitespace-nowrap cursor-pointer"
            >
              <Plus className="w-4 h-4 shrink-0" />
              <span>Add Money</span>
            </button>
          </div>
        </section>

        {/* Right Stack: Cashback + Quick Pay People */}
        <div className="lg:col-span-5 flex flex-col gap-5">
          <section
            aria-label="Cashback and Rewards"
            className="bg-white dark:bg-[#151A30] border border-[#E4E7F2] dark:border-white/10 rounded-3xl p-6 flex-1 flex flex-col justify-between"
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                  Available Cashback
                </p>
                <p className="text-3xl font-bold font-mono tabular-nums text-[#189E77] dark:text-[#38D9A9] mt-1">
                  {formatINR(cashbackBalance)}
                </p>
              </div>
              <div className="text-right">
                <p className="text-xs text-slate-500 dark:text-slate-400">Dhanify Points</p>
                <p className="font-mono tabular-nums font-semibold text-[#101426] dark:text-white mt-0.5">
                  {rewardPoints.toLocaleString('en-IN')} pts
                </p>
              </div>
            </div>

            <div className="mt-4 pt-4 border-t border-[#E4E7F2] dark:border-white/10 flex items-center justify-between gap-3">
              <span className="text-xs text-slate-500 dark:text-slate-400">
                {goals.length} active savings targets
              </span>
              <button
                type="button"
                onClick={() => navigate('/rewards')}
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#7558F5] hover:underline cursor-pointer"
              >
                <Gift className="w-3.5 h-3.5" />
                <span>Scratch Cards & Vouchers</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </section>

          {/* 1-Tap Quick Pay Contacts (Google Pay / PhonePe style) */}
          <section
            aria-label="Quick Pay People"
            className="bg-white dark:bg-[#151A30] border border-[#E4E7F2] dark:border-white/10 rounded-3xl p-5"
          >
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-sm font-semibold text-[#101426] dark:text-white">
                Quick Pay People
              </h3>
              <button
                type="button"
                onClick={() => navigate('/send')}
                className="text-xs font-semibold text-[#7558F5] hover:underline cursor-pointer"
              >
                All Contacts
              </button>
            </div>
            <div className="grid grid-cols-5 gap-2">
              {contacts.slice(0, 5).map((person) => (
                <button
                  key={person.id}
                  type="button"
                  onClick={() => navigate(`/send?to=${person.id}`)}
                  className="group flex flex-col items-center gap-1.5 p-1.5 rounded-xl hover:bg-slate-50 dark:hover:bg-white/5 transition-colors cursor-pointer"
                >
                  <div className="transition-transform group-hover:scale-105">
                    <UserAvatar
                      src={person.avatar}
                      name={person.name}
                      initials={person.initials}
                      size="md"
                      accentColor={person.accentColor}
                    />
                  </div>
                  <span className="text-[11px] font-medium text-[#101426] dark:text-slate-200 truncate w-full text-center">
                    {person.name.split(' ')[0]}
                  </span>
                </button>
              ))}
            </div>
          </section>
        </div>
      </div>

      {/* Paytm-Style Recharge & Bill Payments Hub Strip */}
      <section className="bg-white dark:bg-[#151A30] border border-[#E4E7F2] dark:border-white/10 rounded-3xl p-5 sm:p-6">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h3 className="text-base font-semibold text-[#101426] dark:text-white">
              Recharge, Bills & Transit
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Zero convenience fee · Up to ₹50 cashback on BBPS & Metro QR
            </p>
          </div>
          <button
            type="button"
            onClick={() => navigate('/bills')}
            className="text-xs font-semibold text-[#7558F5] hover:underline whitespace-nowrap cursor-pointer"
          >
            Open Bill Hub
          </button>
        </div>

        <div className="grid grid-cols-4 sm:grid-cols-8 gap-2.5">
          {QUICK_SERVICES.map((svc) => {
            const Icon = svc.icon;
            return (
              <button
                key={svc.id}
                type="button"
                onClick={() => navigate(`/bills?tab=${svc.id}`)}
                className="group p-3 rounded-2xl border border-transparent hover:border-[#E4E7F2] dark:hover:border-white/10 hover:bg-slate-50/70 dark:hover:bg-white/5 flex flex-col items-center text-center gap-2 transition-all hover:-translate-y-0.5 cursor-pointer"
              >
                <span
                  style={{ backgroundColor: `${svc.color}15`, color: svc.color }}
                  className="w-11 h-11 rounded-2xl flex items-center justify-center transition-transform group-hover:scale-105"
                >
                  <Icon className="w-5 h-5" />
                </span>
                <span className="text-xs font-medium text-[#101426] dark:text-slate-200 leading-tight">
                  {svc.label}
                </span>
              </button>
            );
          })}
        </div>
      </section>

      {/* Charts Row: Monthly Spending Overview + Category Breakdown */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <section className="lg:col-span-7 bg-white dark:bg-[#151A30] border border-[#E4E7F2] dark:border-white/10 rounded-2xl p-6">
          <div className="flex items-center justify-between gap-4 mb-5">
            <div>
              <h3 className="text-base font-semibold text-[#101426] dark:text-white">
                Monthly Spending Overview
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                6-month debit outflow vs incoming cashflow
              </p>
            </div>
            <button
              type="button"
              onClick={() => navigate('/analytics')}
              className="text-xs font-semibold text-[#7558F5] hover:underline whitespace-nowrap cursor-pointer"
            >
              Full Analytics
            </button>
          </div>

          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={monthlyChartData} margin={{ top: 8, right: 8, left: -12, bottom: 0 }}>
                <defs>
                  <linearGradient id="dhanifySpentGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#7558F5" stopOpacity={0.28} />
                    <stop offset="95%" stopColor="#7558F5" stopOpacity={0} />
                  </linearGradient>
                  <linearGradient id="dhanifyIncomeGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#38D9A9" stopOpacity={0.2} />
                    <stop offset="95%" stopColor="#38D9A9" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E4E7F2" strokeOpacity={0.6} />
                <XAxis
                  dataKey="month"
                  axisLine={false}
                  tickLine={false}
                  tick={{ fill: '#64748B', fontSize: 12 }}
                />
                <YAxis
                  axisLine={false}
                  tickLine={false}
                  tickFormatter={(v) => formatINRCompact(Number(v))}
                  tick={{ fill: '#64748B', fontSize: 11 }}
                />
                <Tooltip
                  formatter={(value: unknown, name: unknown) => [
                    formatINR(Number(value ?? 0), false),
                    name === 'spent' ? 'Spent' : 'Income',
                  ]}
                  contentStyle={{
                    backgroundColor: '#101426',
                    border: '1px solid rgba(255,255,255,0.1)',
                    borderRadius: '12px',
                    color: '#fff',
                    fontSize: '12px',
                  }}
                />
                <Area
                  type="monotone"
                  dataKey="income"
                  stroke="#38D9A9"
                  strokeWidth={2}
                  fillOpacity={1}
                  fill="url(#dhanifyIncomeGrad)"
                />
                <Area
                  type="monotone"
                  dataKey="spent"
                  stroke="#7558F5"
                  strokeWidth={2.5}
                  fillOpacity={1}
                  fill="url(#dhanifySpentGrad)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </section>

        {/* Spending Category Breakdown */}
        <section className="lg:col-span-5 bg-white dark:bg-[#151A30] border border-[#E4E7F2] dark:border-white/10 rounded-2xl p-6 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-5">
              <div>
                <h3 className="text-base font-semibold text-[#101426] dark:text-white">
                  Spending by Category
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                  Automatic transaction categorization
                </p>
              </div>
              <button
                type="button"
                onClick={() => navigate('/analytics')}
                className="text-xs font-semibold text-[#7558F5] hover:underline whitespace-nowrap cursor-pointer"
              >
                Insights
              </button>
            </div>

            <div className="space-y-4">
              {categoryBreakdown.map((item) => (
                <div key={item.category} className="space-y-1.5">
                  <div className="flex items-center justify-between text-sm">
                    <span className="font-medium text-[#101426] dark:text-slate-200">
                      {item.category}
                    </span>
                    <span className="font-mono tabular-nums text-xs text-slate-600 dark:text-slate-300">
                      {formatINR(item.amount, false)} · {item.percent}%
                    </span>
                  </div>
                  <div className="h-2 w-full rounded-full bg-slate-100 dark:bg-white/10 overflow-hidden">
                    <div
                      className="h-full rounded-full transition-all duration-500"
                      style={{ width: `${item.percent}%`, backgroundColor: item.color }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>

          <p className="mt-5 pt-4 border-t border-[#E4E7F2] dark:border-white/10 text-xs text-slate-500 dark:text-slate-400">
            Top category:{' '}
            <span className="font-semibold text-[#101426] dark:text-white">
              {categoryBreakdown[0]?.category ?? 'Transfers'}
            </span>
          </p>
        </section>
      </div>

      {/* Bottom Row: Recent Transactions + Upcoming Bill Reminders */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <section className="lg:col-span-7 bg-white dark:bg-[#151A30] border border-[#E4E7F2] dark:border-white/10 rounded-2xl p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-base font-semibold text-[#101426] dark:text-white">
              Recent Transactions
            </h3>
            <button
              type="button"
              onClick={() => navigate('/transactions')}
              className="text-xs font-semibold text-[#7558F5] hover:underline whitespace-nowrap cursor-pointer"
            >
              View All
            </button>
          </div>

          <div className="divide-y divide-[#E4E7F2] dark:divide-white/10">
            {transactions.slice(0, 6).map((txn) => {
              const isCredit = txn.type === 'credit';
              const StatusIcon =
                txn.status === 'completed'
                  ? CheckCircle2
                  : txn.status === 'pending'
                    ? Clock
                    : XCircle;
              const statusColor =
                txn.status === 'completed'
                  ? 'text-[#189E77] dark:text-[#38D9A9]'
                  : txn.status === 'pending'
                    ? 'text-amber-600 dark:text-amber-400'
                    : 'text-rose-600 dark:text-rose-400';

              return (
                <button
                  key={txn.id}
                  type="button"
                  onClick={() => setSelectedTxn(txn)}
                  className="w-full py-3.5 flex items-center justify-between gap-3 text-left hover:bg-slate-50/70 dark:hover:bg-white/[0.03] -mx-2 px-2 rounded-xl transition-colors cursor-pointer"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <UserAvatar
                      src={txn.avatar}
                      name={txn.counterparty}
                      initials={txn.initials}
                      size="md"
                    />
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-[#101426] dark:text-white truncate">
                        {txn.counterparty}
                      </p>
                      <p className="text-xs text-slate-500 dark:text-slate-400 truncate mt-0.5">
                        {formatDateShort(txn.date)} · {txn.method}
                      </p>
                    </div>
                  </div>

                  <div className="text-right shrink-0">
                    <p
                      className={`text-sm font-bold font-mono tabular-nums ${
                        isCredit
                          ? 'text-[#189E77] dark:text-[#38D9A9]'
                          : 'text-[#101426] dark:text-white'
                      }`}
                    >
                      {isCredit ? '+' : '-'}
                      {formatINR(txn.amount)}
                    </p>
                    <p className={`inline-flex items-center gap-1 text-[11px] font-medium mt-0.5 ${statusColor}`}>
                      <StatusIcon className="w-3 h-3" />
                      <span className="capitalize">{txn.status}</span>
                    </p>
                  </div>
                </button>
              );
            })}
          </div>
        </section>

        {/* Upcoming Bill Reminders */}
        <section className="lg:col-span-5 bg-white dark:bg-[#151A30] border border-[#E4E7F2] dark:border-white/10 rounded-2xl p-6 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-4">
              <div>
                <h3 className="text-base font-semibold text-[#101426] dark:text-white">
                  Upcoming Bill Reminders
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                  Earn ₹25 instant cashback per utility bill
                </p>
              </div>
              <CalendarClock className="w-5 h-5 text-[#7558F5]" />
            </div>

            {upcomingBills.length === 0 ? (
              <div className="py-10 text-center">
                <CheckCircle2 className="w-8 h-8 text-[#38D9A9] mx-auto" />
                <p className="mt-2 text-sm font-semibold text-[#101426] dark:text-white">
                  All bills settled
                </p>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                  Zero pending utility dues this week.
                </p>
              </div>
            ) : (
              <div className="divide-y divide-[#E4E7F2] dark:divide-white/10">
                {upcomingBills.map((bill) => (
                  <div
                    key={bill.id}
                    className="py-3.5 flex items-center justify-between gap-3"
                  >
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-[#101426] dark:text-white truncate">
                        {bill.provider}
                      </p>
                      <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                        Due {formatDateShort(bill.dueDate)} · {bill.accountNumber}
                      </p>
                    </div>
                    <div className="flex items-center gap-3 shrink-0">
                      <span className="text-sm font-bold font-mono tabular-nums text-[#101426] dark:text-white">
                        {formatINR(bill.amount, false)}
                      </span>
                      <button
                        type="button"
                        onClick={() => setActiveBillId(bill.id)}
                        className="px-3 py-1.5 rounded-lg bg-[#7558F5] hover:bg-[#6344EE] text-white text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer"
                      >
                        Pay Now
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="mt-5 pt-4 border-t border-[#E4E7F2] dark:border-white/10 flex items-center justify-between text-xs">
            <span className="text-slate-500 dark:text-slate-400">
              Manage recurring subscriptions
            </span>
            <button
              type="button"
              onClick={() => navigate('/analytics')}
              className="font-semibold text-[#7558F5] hover:underline cursor-pointer"
            >
              Subscription Manager
            </button>
          </div>
        </section>
      </div>

      {/* Add Money Modal */}
      <Modal
        open={addMoneyOpen}
        onClose={() => setAddMoneyOpen(false)}
        title="Add Money to Wallet"
        subtitle="Instant top-up from your linked bank account"
      >
        <form onSubmit={handleAddMoney} className="space-y-5">
          <div>
            <label
              htmlFor="topup-amount"
              className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5"
            >
              Amount (INR)
            </label>
            <div className="relative">
              <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-lg font-bold text-slate-400">
                ₹
              </span>
              <input
                id="topup-amount"
                type="number"
                min="10"
                step="1"
                value={topUpAmount}
                onChange={(e) => setTopUpAmount(e.target.value)}
                className="w-full pl-8 pr-4 py-3 rounded-xl border border-[#E4E7F2] dark:border-white/15 bg-slate-50 dark:bg-white/5 text-xl font-bold font-mono tabular-nums text-[#101426] dark:text-white focus:outline-none focus:border-[#7558F5]"
                required
              />
            </div>
            <div className="mt-2.5 flex flex-wrap gap-2">
              {[1000, 2500, 5000, 10000].map((preset) => (
                <button
                  key={preset}
                  type="button"
                  onClick={() => setTopUpAmount(String(preset))}
                  className="px-3 py-1.5 rounded-lg border border-[#E4E7F2] dark:border-white/15 text-xs font-mono font-semibold text-slate-700 dark:text-slate-200 hover:border-[#7558F5] hover:text-[#7558F5] transition-colors cursor-pointer"
                >
                  +₹{preset.toLocaleString('en-IN')}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label
              htmlFor="topup-source"
              className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5"
            >
              Funding Bank Account
            </label>
            <select
              id="topup-source"
              value={topUpSource}
              onChange={(e) => setTopUpSource(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-[#E4E7F2] dark:border-white/15 bg-white dark:bg-[#101426] text-sm font-medium text-[#101426] dark:text-white focus:outline-none focus:border-[#7558F5]"
            >
              {paymentMethods
                .filter((p) => p.type !== 'wallet' && p.type !== 'lite')
                .map((pm) => (
                  <option key={pm.id} value={pm.name}>
                    {pm.name} ({pm.accountMask})
                  </option>
                ))}
            </select>
          </div>

          <button
            type="submit"
            className="w-full py-3 rounded-xl bg-[#7558F5] hover:bg-[#6344EE] text-white text-sm font-semibold transition-colors cursor-pointer"
          >
            Add {formatINR(Number(topUpAmount) || 0, false)} to Wallet
          </button>
        </form>
      </Modal>

      {/* UPI Lite Top-up Modal */}
      <Modal
        open={liteOpen}
        onClose={() => setLiteOpen(false)}
        title="Dhanify UPI Lite (Pinless)"
        subtitle="Instant 1-tap payments up to ₹500 without entering a UPI PIN"
      >
        <form onSubmit={handleLoadLite} className="space-y-4">
          <div className="p-4 rounded-xl bg-slate-50 dark:bg-white/5 flex items-center justify-between text-sm">
            <span className="text-slate-500 dark:text-slate-400">Current UPI Lite Balance</span>
            <span className="font-bold font-mono tabular-nums text-[#101426] dark:text-white">
              {formatINR(upiLiteBalance, false)} / ₹2,000
            </span>
          </div>
          <div>
            <label
              htmlFor="lite-amt"
              className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5"
            >
              Load from Wallet (Max ₹2,000 total)
            </label>
            <input
              id="lite-amt"
              type="number"
              min="50"
              max={2000 - upiLiteBalance}
              value={liteAmount}
              onChange={(e) => setLiteAmount(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-[#E4E7F2] dark:border-white/15 bg-slate-50 dark:bg-white/5 text-lg font-bold font-mono tabular-nums text-[#101426] dark:text-white"
              required
            />
            <div className="mt-2 flex gap-2">
              {[200, 500, 1000].map((v) => (
                <button
                  key={v}
                  type="button"
                  onClick={() => setLiteAmount(String(v))}
                  className="px-3 py-1 rounded-lg border border-[#E4E7F2] dark:border-white/15 text-xs font-mono font-semibold text-slate-600 dark:text-slate-200 cursor-pointer"
                >
                  +₹{v}
                </button>
              ))}
            </div>
          </div>
          <button
            type="submit"
            className="w-full py-3 rounded-xl bg-[#7558F5] hover:bg-[#6344EE] text-white text-sm font-semibold cursor-pointer"
          >
            Load UPI Lite
          </button>
        </form>
      </Modal>

      {/* Check Bank Balance Modal */}
      <Modal
        open={balanceCheckOpen}
        onClose={() => setBalanceCheckOpen(false)}
        title="Check Bank Balance"
        subtitle="Verify simulated UPI PIN to fetch live bank account balance"
      >
        <form onSubmit={handleRevealBankBalance} className="space-y-4">
          <div>
            <label
              htmlFor="chk-bank"
              className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5"
            >
              Select Linked Bank Account
            </label>
            <select
              id="chk-bank"
              value={selectedBankId}
              onChange={(e) => {
                setSelectedBankId(e.target.value);
                setRevealedBankId(null);
              }}
              className="w-full px-3.5 py-2.5 rounded-xl border border-[#E4E7F2] dark:border-white/15 bg-white dark:bg-[#101426] text-sm text-[#101426] dark:text-white"
            >
              {bankAccounts.map((b) => (
                <option key={b.id} value={b.id}>
                  {b.name} ({b.accountMask})
                </option>
              ))}
            </select>
          </div>

          {revealedBankId === selectedBankId ? (
            <div className="p-5 rounded-2xl bg-[#101426] text-white text-center space-y-1">
              <p className="text-xs text-[#38D9A9] font-semibold">Verified Available Balance</p>
              <p className="text-3xl font-bold font-mono tabular-nums">
                {formatINR(bankBalances[selectedBankId] ?? 0)}
              </p>
            </div>
          ) : (
            <>
              <div>
                <label
                  htmlFor="chk-pin"
                  className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5"
                >
                  4-Digit Simulated UPI PIN
                </label>
                <input
                  id="chk-pin"
                  type="password"
                  maxLength={4}
                  value={pinInput}
                  onChange={(e) => setPinInput(e.target.value.replace(/\D/g, ''))}
                  className="w-full px-4 py-2.5 rounded-xl border border-[#E4E7F2] dark:border-white/15 bg-slate-50 dark:bg-white/5 text-center font-mono text-lg tracking-[0.5em] text-[#101426] dark:text-white"
                  required
                />
              </div>
              <button
                type="submit"
                className="w-full py-3 rounded-xl bg-[#7558F5] hover:bg-[#6344EE] text-white text-sm font-semibold cursor-pointer"
              >
                Fetch Bank Balance
              </button>
            </>
          )}
        </form>
      </Modal>

      {/* Self Transfer Modal */}
      <Modal
        open={selfTransferOpen}
        onClose={() => setSelfTransferOpen(false)}
        title="Self Account Transfer"
        subtitle="Move funds instantly between your own bank accounts and wallet"
      >
        <form onSubmit={handleSelfTransfer} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label
                htmlFor="st-from"
                className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5"
              >
                From Account
              </label>
              <select
                id="st-from"
                value={fromAcctId}
                onChange={(e) => setFromAcctId(e.target.value)}
                className="w-full px-3 py-2.5 rounded-xl border border-[#E4E7F2] dark:border-white/15 bg-white dark:bg-[#101426] text-sm text-[#101426] dark:text-white"
              >
                {transferableAccounts.map((a) => (
                  <option key={a.id} value={a.id}>
                    {a.name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label
                htmlFor="st-to"
                className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5"
              >
                To Account
              </label>
              <select
                id="st-to"
                value={toAcctId}
                onChange={(e) => setToAcctId(e.target.value)}
                className="w-full px-3 py-2.5 rounded-xl border border-[#E4E7F2] dark:border-white/15 bg-white dark:bg-[#101426] text-sm text-[#101426] dark:text-white"
              >
                {transferableAccounts.map((a) => (
                  <option key={a.id} value={a.id}>
                    {a.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label
              htmlFor="st-amt"
              className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5"
            >
              Amount (INR)
            </label>
            <input
              id="st-amt"
              type="number"
              min="10"
              value={selfAmount}
              onChange={(e) => setSelfAmount(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-[#E4E7F2] dark:border-white/15 bg-slate-50 dark:bg-white/5 text-xl font-bold font-mono tabular-nums text-[#101426] dark:text-white"
              required
            />
          </div>

          <button
            type="submit"
            className="w-full py-3 rounded-xl bg-[#7558F5] hover:bg-[#6344EE] text-white text-sm font-semibold cursor-pointer"
          >
            Transfer {formatINR(Number(selfAmount) || 0, false)}
          </button>
        </form>
      </Modal>

      {/* Virtual Metal Card Modal */}
      <Modal
        open={cardModalOpen}
        onClose={() => setCardModalOpen(false)}
        title="Dhanify Metal Debit Card"
        subtitle="Virtual RuPay Platinum · Tap & Pay NFC enabled"
      >
        <div className="space-y-5">
          {/* Interactive Card Face */}
          <div
            onClick={() => setCardFlipped((v) => !v)}
            role="button"
            tabIndex={0}
            onKeyDown={(e) => e.key === 'Enter' && setCardFlipped((v) => !v)}
            className={`relative rounded-2xl p-6 text-white cursor-pointer select-none transition-all ${
              virtualCardFrozen
                ? 'bg-slate-700 grayscale'
                : 'bg-gradient-to-br from-[#101426] via-[#1C2242] to-[#2B205E]'
            }`}
          >
            {!cardFlipped ? (
              <div className="space-y-6">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-bold tracking-wider">DHANIFY METAL</span>
                  <span className="text-xs font-mono text-[#38D9A9]">
                    {virtualCardFrozen ? 'FROZEN' : 'RuPay PLATINUM'}
                  </span>
                </div>
                <p className="font-mono text-lg sm:text-xl tracking-[0.2em]">
                  6521 •••• •••• 8842
                </p>
                <div className="flex items-center justify-between text-xs">
                  <div>
                    <p className="text-slate-400">CARD HOLDER</p>
                    <p className="font-semibold mt-0.5">{user.name.toUpperCase()}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-slate-400">VALID THRU</p>
                    <p className="font-mono font-semibold mt-0.5">09/30</p>
                  </div>
                </div>
              </div>
            ) : (
              <div className="space-y-5 py-2">
                <div className="h-8 bg-black/50 -mx-6" />
                <div className="flex items-center justify-between text-xs">
                  <div>
                    <p className="text-slate-400">FULL CARD NUMBER</p>
                    <p className="font-mono text-sm font-semibold mt-0.5">
                      6521 4409 7120 8842
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="text-slate-400">CVV</p>
                    <p className="font-mono text-sm font-semibold text-[#38D9A9] mt-0.5">847</p>
                  </div>
                </div>
                <p className="text-[11px] text-slate-400 text-center">
                  Tap card again to hide sensitive details
                </p>
              </div>
            )}
          </div>

          <div className="space-y-2">
            <div className="flex items-center justify-between text-xs font-semibold text-slate-600 dark:text-slate-300">
              <span>Monthly Online Spend Limit</span>
              <span className="font-mono tabular-nums text-[#101426] dark:text-white">
                {formatINR(virtualCardLimit, false)}
              </span>
            </div>
            <input
              type="range"
              min="5000"
              max="200000"
              step="5000"
              value={virtualCardLimit}
              onChange={(e) => updateVirtualCardLimit(Number(e.target.value))}
              className="w-full accent-[#7558F5]"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <button
              type="button"
              onClick={toggleVirtualCardFrozen}
              className="inline-flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl border border-[#E4E7F2] dark:border-white/15 text-xs font-semibold text-[#101426] dark:text-white cursor-pointer"
            >
              {virtualCardFrozen ? (
                <>
                  <Unlock className="w-4 h-4 text-[#38D9A9]" />
                  <span>Unfreeze Card</span>
                </>
              ) : (
                <>
                  <Lock className="w-4 h-4 text-rose-500" />
                  <span>Freeze Card</span>
                </>
              )}
            </button>
            <button
              type="button"
              onClick={handleSimulateTapToPay}
              className="inline-flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl bg-[#7558F5] hover:bg-[#6344EE] text-white text-xs font-semibold cursor-pointer"
            >
              <Nfc className="w-4 h-4" />
              <span>NFC Tap ₹245</span>
            </button>
          </div>
        </div>
      </Modal>

      {/* Pay Upcoming Bill Confirmation Modal */}
      <Modal
        open={Boolean(activeBill)}
        onClose={() => setActiveBillId(null)}
        title="Confirm Bill Payment"
        subtitle={activeBill ? `${activeBill.provider} · ${activeBill.accountNumber}` : ''}
      >
        {activeBill && (
          <div className="space-y-5">
            <div className="p-4 rounded-xl bg-slate-50 dark:bg-white/5 flex items-center justify-between">
              <div>
                <p className="text-xs text-slate-500 dark:text-slate-400">Bill Amount</p>
                <p className="text-2xl font-bold font-mono tabular-nums text-[#101426] dark:text-white mt-0.5">
                  {formatINR(activeBill.amount)}
                </p>
              </div>
              <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#189E77] dark:text-[#38D9A9]">
                <Sparkles className="w-3.5 h-3.5" />
                <span>+₹25 Cashback</span>
              </span>
            </div>

            <div>
              <label
                htmlFor="bill-method"
                className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5"
              >
                Select Payment Method
              </label>
              <select
                id="bill-method"
                value={billPayMethod}
                onChange={(e) => setBillPayMethod(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#E4E7F2] dark:border-white/15 bg-white dark:bg-[#101426] text-sm font-medium text-[#101426] dark:text-white"
              >
                {paymentMethods.map((pm) => (
                  <option key={pm.id} value={pm.name}>
                    {pm.name} ({pm.accountMask})
                  </option>
                ))}
              </select>
            </div>

            <div className="flex gap-3">
              <button
                type="button"
                onClick={() => setActiveBillId(null)}
                className="flex-1 py-2.5 rounded-xl border border-[#E4E7F2] dark:border-white/15 text-sm font-semibold text-slate-600 dark:text-slate-300 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => {
                  payUpcomingBill(activeBill.id, billPayMethod);
                  setActiveBillId(null);
                }}
                className="flex-1 py-2.5 rounded-xl bg-[#7558F5] hover:bg-[#6344EE] text-white text-sm font-semibold transition-colors cursor-pointer"
              >
                Confirm & Pay
              </button>
            </div>
          </div>
        )}
      </Modal>

      <TransactionDetailModal
        transaction={selectedTxn}
        onClose={() => setSelectedTxn(null)}
      />
    </div>
  );
};
