import React, { useMemo, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import {
  Smartphone,
  Zap,
  Car,
  Tv,
  Wifi,
  CreditCard,
  Flame,
  TrainFront,
  CheckCircle2,
  ArrowRight,
  Search,
} from 'lucide-react';
import { useDhanify } from '../context/DhanifyContext';
import { METRO_STATIONS, MOBILE_RECHARGE_PLANS } from '../data/demoData';
import { ExpenseCategory, MetroTicket, Transaction } from '../types/dhanify';
import { formatDateTime, formatINR } from '../utils/formatters';
import { PaymentSuccessView } from '../components/PaymentSuccessView';
import { QrCodeSvg } from '../components/QrCodeSvg';

type ServiceTab =
  | 'mobile'
  | 'electricity'
  | 'fastag'
  | 'dth'
  | 'broadband'
  | 'creditcard'
  | 'gas'
  | 'metro';

const SERVICE_TABS: {
  id: ServiceTab;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  category: ExpenseCategory;
  providers: string[];
  fieldLabel: string;
  placeholder: string;
  defaultAccount: string;
  sampleAmount: number;
}[] = [
  {
    id: 'mobile',
    label: 'Mobile',
    icon: Smartphone,
    category: 'Utilities & Bills',
    providers: ['Jio 5G', 'Airtel Prepaid', 'Vi Max', 'BSNL Mobile'],
    fieldLabel: '10-Digit Mobile Number',
    placeholder: '9876543210',
    defaultAccount: '9876543210',
    sampleAmount: 299,
  },
  {
    id: 'electricity',
    label: 'Electricity',
    icon: Zap,
    category: 'Utilities & Bills',
    providers: ['BESCOM Bengaluru', 'Tata Power Mumbai', 'MSEDCL Mahavitaran', 'BSES Rajdhani'],
    fieldLabel: 'Consumer / CA Number',
    placeholder: 'CA-88392014',
    defaultAccount: 'CA-88392014',
    sampleAmount: 2480,
  },
  {
    id: 'fastag',
    label: 'FASTag',
    icon: Car,
    category: 'Travel & Commute',
    providers: ['NHAI FASTag', 'ICICI FASTag', 'HDFC Bank FASTag', 'Paytm Payments FASTag'],
    fieldLabel: 'Vehicle Registration Number',
    placeholder: 'KA03MN4821',
    defaultAccount: 'KA03MN4821',
    sampleAmount: 500,
  },
  {
    id: 'dth',
    label: 'DTH',
    icon: Tv,
    category: 'Entertainment',
    providers: ['Tata Play', 'Airtel Digital TV', 'Dish TV', 'd2h'],
    fieldLabel: 'Subscriber ID',
    placeholder: '1094827163',
    defaultAccount: '1094827163',
    sampleAmount: 420,
  },
  {
    id: 'broadband',
    label: 'Broadband',
    icon: Wifi,
    category: 'Utilities & Bills',
    providers: ['JioFiber', 'Airtel Xstream Fiber', 'ACT Fibernet', 'Tata Play Fiber'],
    fieldLabel: 'Account / Landline ID',
    placeholder: 'JF-29018471',
    defaultAccount: 'JF-29018471',
    sampleAmount: 1179,
  },
  {
    id: 'creditcard',
    label: 'Credit Card',
    icon: CreditCard,
    category: 'Utilities & Bills',
    providers: ['HDFC Regalia Gold', 'Axis Ace Visa', 'SBI Cashback Card', 'ICICI Amazon Pay'],
    fieldLabel: 'Last 4 Digits of Card',
    placeholder: '3319',
    defaultAccount: '3319',
    sampleAmount: 14250,
  },
  {
    id: 'gas',
    label: 'Piped Gas',
    icon: Flame,
    category: 'Utilities & Bills',
    providers: ['GAIL Gas Bengaluru', 'Mahanagar Gas', 'Indraprastha Gas (IGL)', 'Adani Total Gas'],
    fieldLabel: 'BP / Customer Number',
    placeholder: 'BP-4029182',
    defaultAccount: 'BP-4029182',
    sampleAmount: 840,
  },
  {
    id: 'metro',
    label: 'Metro QR',
    icon: TrainFront,
    category: 'Travel & Commute',
    providers: ['Namma Metro (BMRCL)', 'Delhi Metro (DMRC)', 'Mumbai Metro'],
    fieldLabel: 'Station Route',
    placeholder: '',
    defaultAccount: '',
    sampleAmount: 45,
  },
];

export const BillsRechargePage: React.FC = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const navigate = useNavigate();
  const {
    paymentMethods,
    walletBalance,
    upiLiteBalance,
    metroTickets,
    payUtilityRecharge,
    bookMetroTicket,
    showToast,
  } = useDhanify();

  const initialTab = (searchParams.get('tab') as ServiceTab) || 'mobile';
  const validTab = SERVICE_TABS.some((t) => t.id === initialTab) ? initialTab : 'mobile';

  const [activeTab, setActiveTab] = useState<ServiceTab>(validTab);
  const currentService = SERVICE_TABS.find((t) => t.id === activeTab) ?? SERVICE_TABS[0];

  const [provider, setProvider] = useState(currentService.providers[0]);
  const [accountNumber, setAccountNumber] = useState(currentService.defaultAccount);
  const [amount, setAmount] = useState(String(currentService.sampleAmount));
  const [selectedMethod, setSelectedMethod] = useState('Dhanify Wallet');
  const [fetchedBill, setFetchedBill] = useState<{
    consumerName: string;
    billDate: string;
    dueIn: string;
    amount: number;
  } | null>(null);
  const [completedTxn, setCompletedTxn] = useState<Transaction | null>(null);

  // Metro QR Ticket State
  const [fromStation, setFromStation] = useState(METRO_STATIONS[0]);
  const [toStation, setToStation] = useState(METRO_STATIONS[3]);
  const [passengers, setPassengers] = useState(1);
  const [latestTicket, setLatestTicket] = useState<MetroTicket | null>(null);

  const metroFare = useMemo(() => {
    const idx1 = METRO_STATIONS.indexOf(fromStation);
    const idx2 = METRO_STATIONS.indexOf(toStation);
    const hops = Math.max(1, Math.abs(idx1 - idx2));
    const perPerson = Math.min(60, 15 + hops * 10);
    return perPerson * passengers;
  }, [fromStation, toStation, passengers]);

  const handleSelectTab = (tabId: ServiceTab) => {
    const svc = SERVICE_TABS.find((t) => t.id === tabId)!;
    setActiveTab(tabId);
    setSearchParams({ tab: tabId });
    setProvider(svc.providers[0]);
    setAccountNumber(svc.defaultAccount);
    setAmount(String(svc.sampleAmount));
    setFetchedBill(null);
    setCompletedTxn(null);
    setLatestTicket(null);
  };

  const handleFetchBill = () => {
    if (!accountNumber.trim()) {
      showToast(`Enter ${currentService.fieldLabel}`, 'error');
      return;
    }
    const fetchedAmount = currentService.sampleAmount;
    setFetchedBill({
      consumerName: 'Aarav Mehta',
      billDate: '10 Dec 2026',
      dueIn: 'Due in 4 days',
      amount: fetchedAmount,
    });
    setAmount(String(fetchedAmount));
    showToast(`Fetched bill for ${provider}`, 'info');
  };

  const handlePayUtility = (e: React.FormEvent) => {
    e.preventDefault();
    const numeric = Number(amount);
    if (!accountNumber.trim() || !numeric || numeric <= 0) {
      showToast('Enter account details and a valid amount', 'error');
      return;
    }

    const txn = payUtilityRecharge({
      provider,
      accountNumber: accountNumber.trim(),
      amount: numeric,
      category: currentService.category,
      method: selectedMethod,
      note: `${currentService.label} · ${accountNumber.trim()}`,
    });

    if (txn) {
      setCompletedTxn(txn);
    }
  };

  const handleBookMetro = (e: React.FormEvent) => {
    e.preventDefault();
    if (fromStation === toStation) {
      showToast('Select two different stations', 'error');
      return;
    }
    const ticket = bookMetroTicket(fromStation, toStation, passengers, metroFare, selectedMethod);
    if (ticket) {
      setLatestTicket(ticket);
    }
  };

  if (completedTxn) {
    return (
      <PaymentSuccessView
        transaction={completedTxn}
        onReset={() => setCompletedTxn(null)}
        onBackDashboard={() => navigate('/')}
        actionLabel="Pay Another Bill"
      />
    );
  }

  return (
    <div className="space-y-6">
      {/* Paytm-style Service Strip */}
      <section className="bg-white dark:bg-[#151A30] border border-[#E4E7F2] dark:border-white/10 rounded-2xl p-4 sm:p-5">
        <div className="grid grid-cols-4 lg:grid-cols-8 gap-2.5">
          {SERVICE_TABS.map((svc) => {
            const Icon = svc.icon;
            const active = activeTab === svc.id;
            return (
              <button
                key={svc.id}
                type="button"
                onClick={() => handleSelectTab(svc.id)}
                className={`p-3 rounded-xl border flex flex-col items-center justify-center gap-2 text-center transition-colors cursor-pointer ${
                  active
                    ? 'border-[#7558F5] bg-[#7558F5]/10 text-[#7558F5]'
                    : 'border-transparent hover:bg-slate-50 dark:hover:bg-white/5 text-slate-600 dark:text-slate-300'
                }`}
              >
                <Icon className="w-5 h-5" />
                <span className="text-xs font-semibold whitespace-nowrap">{svc.label}</span>
              </button>
            );
          })}
        </div>
      </section>

      {activeTab === 'metro' ? (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Metro Ticket Booking Form */}
          <form
            onSubmit={handleBookMetro}
            className="lg:col-span-6 bg-white dark:bg-[#151A30] border border-[#E4E7F2] dark:border-white/10 rounded-2xl p-6 space-y-5"
          >
            <div>
              <h2 className="text-lg font-semibold text-[#101426] dark:text-white">
                Instant Metro QR Ticket
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                Skip the queue · Scan directly at AFC entry & exit gates
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label
                  htmlFor="metro-from"
                  className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5"
                >
                  From Station
                </label>
                <select
                  id="metro-from"
                  value={fromStation}
                  onChange={(e) => setFromStation(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#E4E7F2] dark:border-white/15 bg-white dark:bg-[#101426] text-sm text-[#101426] dark:text-white"
                >
                  {METRO_STATIONS.map((s) => (
                    <option key={s} value={s}>
                      {s}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label
                  htmlFor="metro-to"
                  className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5"
                >
                  To Station
                </label>
                <select
                  id="metro-to"
                  value={toStation}
                  onChange={(e) => setToStation(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#E4E7F2] dark:border-white/15 bg-white dark:bg-[#101426] text-sm text-[#101426] dark:text-white"
                >
                  {METRO_STATIONS.map((s) => (
                    <option key={s} value={s}>
                      {s}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <p className="text-xs font-semibold text-slate-600 dark:text-slate-300 mb-2">
                Passengers
              </p>
              <div className="flex gap-2">
                {[1, 2, 3, 4].map((count) => (
                  <button
                    key={count}
                    type="button"
                    onClick={() => setPassengers(count)}
                    className={`flex-1 py-2.5 rounded-xl border text-sm font-semibold transition-colors cursor-pointer ${
                      passengers === count
                        ? 'border-[#7558F5] bg-[#7558F5]/10 text-[#7558F5]'
                        : 'border-[#E4E7F2] dark:border-white/15 text-slate-600 dark:text-slate-300'
                    }`}
                  >
                    {count} {count === 1 ? 'Rider' : 'Riders'}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label
                htmlFor="metro-method"
                className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5"
              >
                Pay Using
              </label>
              <select
                id="metro-method"
                value={selectedMethod}
                onChange={(e) => setSelectedMethod(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#E4E7F2] dark:border-white/15 bg-white dark:bg-[#101426] text-sm text-[#101426] dark:text-white"
              >
                {paymentMethods.map((pm) => (
                  <option key={pm.id} value={pm.name}>
                    {pm.name} (
                    {pm.type === 'wallet'
                      ? formatINR(walletBalance, false)
                      : pm.type === 'lite'
                        ? formatINR(upiLiteBalance, false)
                        : pm.accountMask}
                    )
                  </option>
                ))}
              </select>
            </div>

            <div className="p-4 rounded-xl bg-slate-50 dark:bg-white/5 flex items-center justify-between">
              <span className="text-sm font-medium text-slate-600 dark:text-slate-300">
                Total Metro Fare
              </span>
              <span className="text-2xl font-bold font-mono tabular-nums text-[#101426] dark:text-white">
                {formatINR(metroFare, false)}
              </span>
            </div>

            <button
              type="submit"
              className="w-full py-3.5 rounded-xl bg-[#7558F5] hover:bg-[#6344EE] text-white text-sm font-semibold transition-colors cursor-pointer"
            >
              Book Metro QR Ticket ({formatINR(metroFare, false)})
            </button>
          </form>

          {/* Active Metro QR Pass Display */}
          <div className="lg:col-span-6 space-y-6">
            {latestTicket || metroTickets[0] ? (
              (() => {
                const ticket = latestTicket ?? metroTickets[0];
                return (
                  <section className="bg-[#101426] text-white rounded-2xl p-6 sm:p-7 flex flex-col items-center text-center">
                    <p className="text-xs font-mono text-[#38D9A9]">
                      ACTIVE METRO QR PASS · {ticket.id}
                    </p>
                    <h3 className="mt-1.5 text-lg font-bold">
                      {ticket.fromStation} → {ticket.toStation}
                    </h3>
                    <p className="text-xs text-slate-400 mt-0.5">
                      {ticket.passengers} {ticket.passengers === 1 ? 'Passenger' : 'Passengers'} · Booked{' '}
                      {formatDateTime(ticket.bookedAt)}
                    </p>

                    <div className="my-5">
                      <QrCodeSvg value={ticket.qrPayload} size={190} />
                    </div>

                    <p className="text-xs text-slate-300 max-w-xs">
                      Hold brightness up and scan at the Metro turnstile QR reader.
                    </p>
                  </section>
                );
              })()
            ) : (
              <section className="bg-white dark:bg-[#151A30] border border-[#E4E7F2] dark:border-white/10 rounded-2xl p-8 text-center">
                <TrainFront className="w-10 h-10 text-[#7558F5] mx-auto" />
                <h3 className="mt-3 text-base font-semibold text-[#101426] dark:text-white">
                  No Active Metro Passes
                </h3>
                <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                  Choose your origin and destination stations on the left to generate a live QR pass.
                </p>
              </section>
            )}
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Bill / Recharge Form */}
          <form
            onSubmit={handlePayUtility}
            className="lg:col-span-6 bg-white dark:bg-[#151A30] border border-[#E4E7F2] dark:border-white/10 rounded-2xl p-6 space-y-5"
          >
            <div>
              <h2 className="text-lg font-semibold text-[#101426] dark:text-white">
                {currentService.label} Payment
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                Instant BBPS settlement · Earn 2% cashback up to ₹50
              </p>
            </div>

            <div>
              <label
                htmlFor="bill-provider"
                className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5"
              >
                Operator / Biller
              </label>
              <select
                id="bill-provider"
                value={provider}
                onChange={(e) => setProvider(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#E4E7F2] dark:border-white/15 bg-white dark:bg-[#101426] text-sm font-medium text-[#101426] dark:text-white"
              >
                {currentService.providers.map((p) => (
                  <option key={p} value={p}>
                    {p}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="bill-acct"
                className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5"
              >
                {currentService.fieldLabel}
              </label>
              <div className="flex gap-2">
                <input
                  id="bill-acct"
                  type="text"
                  value={accountNumber}
                  onChange={(e) => setAccountNumber(e.target.value)}
                  placeholder={currentService.placeholder}
                  className="flex-1 px-3.5 py-2.5 rounded-xl border border-[#E4E7F2] dark:border-white/15 bg-slate-50 dark:bg-white/5 text-sm font-mono text-[#101426] dark:text-white"
                  required
                />
                {activeTab !== 'mobile' && (
                  <button
                    type="button"
                    onClick={handleFetchBill}
                    className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl border border-[#E4E7F2] dark:border-white/15 text-xs font-semibold text-[#7558F5] hover:border-[#7558F5] whitespace-nowrap cursor-pointer"
                  >
                    <Search className="w-3.5 h-3.5" />
                    <span>Fetch Bill</span>
                  </button>
                )}
              </div>
            </div>

            {fetchedBill && (
              <div className="p-4 rounded-xl bg-[#38D9A9]/10 border border-[#38D9A9]/30 flex items-center justify-between text-xs">
                <div>
                  <p className="font-semibold text-[#101426] dark:text-white">
                    {fetchedBill.consumerName}
                  </p>
                  <p className="text-slate-600 dark:text-slate-300 mt-0.5">
                    Bill Date {fetchedBill.billDate} · {fetchedBill.dueIn}
                  </p>
                </div>
                <span className="inline-flex items-center gap-1 font-semibold text-[#189E77] dark:text-[#38D9A9]">
                  <CheckCircle2 className="w-4 h-4" />
                  <span>Verified</span>
                </span>
              </div>
            )}

            <div>
              <label
                htmlFor="bill-amt"
                className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5"
              >
                Amount (INR)
              </label>
              <input
                id="bill-amt"
                type="number"
                min="10"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                className="w-full px-4 py-3 rounded-xl border border-[#E4E7F2] dark:border-white/15 bg-slate-50 dark:bg-white/5 text-2xl font-bold font-mono tabular-nums text-[#101426] dark:text-white"
                required
              />
            </div>

            <div>
              <label
                htmlFor="bill-method-select"
                className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5"
              >
                Payment Method
              </label>
              <select
                id="bill-method-select"
                value={selectedMethod}
                onChange={(e) => setSelectedMethod(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#E4E7F2] dark:border-white/15 bg-white dark:bg-[#101426] text-sm text-[#101426] dark:text-white"
              >
                {paymentMethods.map((pm) => (
                  <option key={pm.id} value={pm.name}>
                    {pm.name} (
                    {pm.type === 'wallet'
                      ? formatINR(walletBalance, false)
                      : pm.type === 'lite'
                        ? formatINR(upiLiteBalance, false)
                        : pm.accountMask}
                    )
                  </option>
                ))}
              </select>
            </div>

            <button
              type="submit"
              className="w-full inline-flex items-center justify-center gap-2 py-3.5 rounded-xl bg-[#7558F5] hover:bg-[#6344EE] text-white text-sm font-semibold transition-colors cursor-pointer"
            >
              <span>Proceed to Pay {formatINR(Number(amount) || 0, false)}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </form>

          {/* Right Panel: Browse Recharge Plans or Quick Presets */}
          <section className="lg:col-span-6 bg-white dark:bg-[#151A30] border border-[#E4E7F2] dark:border-white/10 rounded-2xl p-6 space-y-4">
            {activeTab === 'mobile' ? (
              <>
                <div>
                  <h3 className="text-base font-semibold text-[#101426] dark:text-white">
                    Browse {provider} Plans
                  </h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                    Click any plan to auto-fill recharge amount
                  </p>
                </div>
                <div className="space-y-3">
                  {MOBILE_RECHARGE_PLANS.map((plan) => {
                    const selected = Number(amount) === plan.price;
                    return (
                      <button
                        key={plan.id}
                        type="button"
                        onClick={() => setAmount(String(plan.price))}
                        className={`w-full p-4 rounded-xl border text-left transition-colors cursor-pointer ${
                          selected
                            ? 'border-[#7558F5] bg-[#7558F5]/8 dark:bg-[#7558F5]/15'
                            : 'border-[#E4E7F2] dark:border-white/10 hover:border-[#7558F5]/50'
                        }`}
                      >
                        <div className="flex items-center justify-between">
                          <span className="text-lg font-bold font-mono tabular-nums text-[#101426] dark:text-white">
                            {formatINR(plan.price, false)}
                          </span>
                          <span className="text-xs font-semibold text-[#7558F5]">
                            {plan.tag} · {plan.validity}
                          </span>
                        </div>
                        <p className="mt-1 text-sm font-medium text-slate-700 dark:text-slate-200">
                          {plan.data}
                        </p>
                        <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                          {plan.benefits}
                        </p>
                      </button>
                    );
                  })}
                </div>
              </>
            ) : (
              <>
                <div>
                  <h3 className="text-base font-semibold text-[#101426] dark:text-white">
                    Quick {currentService.label} Presets
                  </h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                    One-tap amount presets for faster BBPS checkout
                  </p>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  {[250, 500, 1000, 2500].map((preset) => (
                    <button
                      key={preset}
                      type="button"
                      onClick={() => setAmount(String(preset))}
                      className={`p-4 rounded-xl border text-left transition-colors cursor-pointer ${
                        Number(amount) === preset
                          ? 'border-[#7558F5] bg-[#7558F5]/10'
                          : 'border-[#E4E7F2] dark:border-white/10 hover:border-[#7558F5]'
                      }`}
                    >
                      <p className="text-lg font-bold font-mono tabular-nums text-[#101426] dark:text-white">
                        {formatINR(preset, false)}
                      </p>
                      <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                        Instant settlement
                      </p>
                    </button>
                  ))}
                </div>
              </>
            )}
          </section>
        </div>
      )}
    </div>
  );
};
