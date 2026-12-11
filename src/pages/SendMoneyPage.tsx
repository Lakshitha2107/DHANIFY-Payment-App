import React, { useMemo, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { Search, ShieldCheck, ArrowRight, ArrowLeft, Wallet, Landmark, CreditCard } from 'lucide-react';
import { useDhanify } from '../context/DhanifyContext';
import { Contact, Transaction } from '../types/dhanify';
import { formatINR } from '../utils/formatters';
import { UserAvatar } from '../components/UserAvatar';
import { PaymentSuccessView } from '../components/PaymentSuccessView';

type FlowStep = 'compose' | 'confirm' | 'success';

export const SendMoneyPage: React.FC = () => {
  const {
    contacts,
    paymentMethods,
    walletBalance,
    upiLiteBalance,
    preferences,
    sendPayment,
    showToast,
  } = useDhanify();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const preselectedId = searchParams.get('to');
  const initialContact =
    (preselectedId ? contacts.find((c) => c.id === preselectedId) : null) ??
    contacts[0] ??
    null;

  const [step, setStep] = useState<FlowStep>('compose');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedContact, setSelectedContact] = useState<Contact | null>(initialContact);
  const [customRecipient, setCustomRecipient] = useState('');
  const [amount, setAmount] = useState('1250');
  const [note, setNote] = useState('');
  const [selectedMethod, setSelectedMethod] = useState(paymentMethods[0].name);
  const [upiPin, setUpiPin] = useState('4820');
  const [completedTxn, setCompletedTxn] = useState<Transaction | null>(null);

  const frequentContacts = useMemo(
    () => contacts.filter((c) => c.isFrequent),
    [contacts]
  );

  const filteredContacts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return contacts;
    return contacts.filter(
      (c) =>
        c.name.toLowerCase().includes(q) ||
        c.upiId.toLowerCase().includes(q) ||
        c.phone.toLowerCase().includes(q)
    );
  }, [contacts, searchQuery]);

  const activeRecipient = useMemo(() => {
    if (customRecipient.trim()) {
      const clean = customRecipient.trim();
      const isPhone = /^[+\d\s-]{8,15}$/.test(clean);
      return {
        name: isPhone ? `UPI Contact (${clean})` : clean.split('@')[0].replace(/[._]/g, ' '),
        handle: isPhone ? `${clean.replace(/\D/g, '').slice(-10)}@dhanify` : clean,
        avatar: undefined,
        initials: clean.slice(0, 2).toUpperCase(),
      };
    }
    if (selectedContact) {
      return {
        name: selectedContact.name,
        handle: selectedContact.upiId,
        avatar: selectedContact.avatar,
        initials: selectedContact.initials,
      };
    }
    return null;
  }, [customRecipient, selectedContact]);

  const numericAmount = Number(amount) || 0;

  const handleProceedConfirm = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeRecipient) {
      showToast('Select a contact or enter a UPI ID / mobile number', 'error');
      return;
    }
    if (numericAmount <= 0) {
      showToast('Enter a valid transfer amount greater than ₹0', 'error');
      return;
    }
    if (selectedMethod === 'Dhanify Wallet' && numericAmount > walletBalance) {
      showToast('Insufficient Dhanify Wallet balance. Switch to HDFC or ICICI bank.', 'error');
      return;
    }
    if (selectedMethod === 'Dhanify UPI Lite') {
      if (numericAmount > 500) {
        showToast('Dhanify UPI Lite supports instant pinless transfers up to ₹500', 'error');
        return;
      }
      if (numericAmount > upiLiteBalance) {
        showToast('Insufficient UPI Lite balance. Load Lite from Dashboard or pick Wallet.', 'error');
        return;
      }
    }
    setStep('confirm');
  };

  const handleExecutePayment = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeRecipient) return;
    if (preferences.upiPinEnabled && selectedMethod !== 'Dhanify UPI Lite' && upiPin.trim().length !== 4) {
      showToast('Enter your 4-digit simulated UPI PIN', 'error');
      return;
    }

    const txn = sendPayment({
      recipientName: activeRecipient.name,
      recipientHandle: activeRecipient.handle,
      amount: numericAmount,
      method: selectedMethod,
      note: note.trim() || undefined,
      category: 'Transfers',
      avatar: activeRecipient.avatar,
    });
    setCompletedTxn(txn);
    setStep('success');
    showToast(`Sent ${formatINR(numericAmount, false)} to ${activeRecipient.name}`);
  };

  const resetFlow = () => {
    setStep('compose');
    setAmount('');
    setNote('');
    setCompletedTxn(null);
  };

  if (step === 'success' && completedTxn) {
    return (
      <PaymentSuccessView
        transaction={completedTxn}
        onReset={resetFlow}
        onBackDashboard={() => navigate('/')}
        actionLabel="Send Another Payment"
      />
    );
  }

  if (step === 'confirm' && activeRecipient) {
    return (
      <div className="max-w-lg mx-auto bg-white dark:bg-[#151A30] border border-[#E4E7F2] dark:border-white/10 rounded-2xl p-6 sm:p-8">
        <button
          type="button"
          onClick={() => setStep('compose')}
          className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-500 hover:text-[#101426] dark:hover:text-white transition-colors cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Edit Payment</span>
        </button>

        <div className="mt-5 text-center pb-6 border-b border-[#E4E7F2] dark:border-white/10">
          <div className="flex justify-center">
            <UserAvatar
              src={activeRecipient.avatar}
              name={activeRecipient.name}
              initials={activeRecipient.initials}
              size="xl"
            />
          </div>
          <h2 className="mt-3 text-lg font-semibold text-[#101426] dark:text-white">
            Paying {activeRecipient.name}
          </h2>
          <p className="text-xs font-mono text-slate-500 dark:text-slate-400">
            {activeRecipient.handle}
          </p>
          <p className="mt-4 text-4xl font-bold font-mono tabular-nums text-[#101426] dark:text-white">
            {formatINR(numericAmount)}
          </p>
        </div>

        <form onSubmit={handleExecutePayment} className="mt-6 space-y-5">
          <div className="space-y-2.5 text-sm">
            <div className="flex items-center justify-between">
              <span className="text-slate-500 dark:text-slate-400">Payment Method</span>
              <span className="font-semibold text-[#101426] dark:text-white">{selectedMethod}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-slate-500 dark:text-slate-400">Transfer Fee</span>
              <span className="font-semibold text-[#189E77] dark:text-[#38D9A9]">₹0 (Zero Fee)</span>
            </div>
            {note.trim() && (
              <div className="flex items-center justify-between gap-4">
                <span className="text-slate-500 dark:text-slate-400">Note</span>
                <span className="font-medium text-[#101426] dark:text-white truncate">{note}</span>
              </div>
            )}
          </div>

          {preferences.upiPinEnabled && selectedMethod !== 'Dhanify UPI Lite' ? (
            <div>
              <label
                htmlFor="upi-pin"
                className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5"
              >
                Enter 4-Digit Simulated UPI PIN
              </label>
              <input
                id="upi-pin"
                type="password"
                inputMode="numeric"
                maxLength={4}
                value={upiPin}
                onChange={(e) => setUpiPin(e.target.value.replace(/\D/g, ''))}
                placeholder="••••"
                className="w-full px-4 py-3 rounded-xl border border-[#E4E7F2] dark:border-white/15 bg-slate-50 dark:bg-white/5 text-center text-xl font-mono tracking-[0.6em] text-[#101426] dark:text-white focus:outline-none focus:border-[#7558F5]"
                required
              />
            </div>
          ) : selectedMethod === 'Dhanify UPI Lite' ? (
            <div className="p-3.5 rounded-xl bg-[#38D9A9]/10 border border-[#38D9A9]/30 text-xs font-semibold text-[#189E77] dark:text-[#38D9A9] text-center">
              Pinless UPI Lite Express Checkout · Zero PIN required
            </div>
          ) : null}

          <button
            type="submit"
            className="w-full py-3.5 rounded-xl bg-[#7558F5] hover:bg-[#6344EE] text-white text-sm font-semibold transition-colors cursor-pointer"
          >
            Authorize & Send {formatINR(numericAmount)}
          </button>

          <p className="flex items-center justify-center gap-1.5 text-xs text-slate-400">
            <ShieldCheck className="w-4 h-4 text-[#38D9A9]" />
            <span>Simulated encrypted UPI verification · No real funds debited</span>
          </p>
        </form>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      {/* Left Column: Contacts & Directory */}
      <div className="lg:col-span-5 space-y-6">
        <section className="bg-white dark:bg-[#151A30] border border-[#E4E7F2] dark:border-white/10 rounded-2xl p-6">
          <h2 className="text-base font-semibold text-[#101426] dark:text-white">
            Frequently Paid
          </h2>
          <div className="mt-4 grid grid-cols-3 sm:grid-cols-5 lg:grid-cols-3 gap-3">
            {frequentContacts.map((contact) => {
              const isSelected = !customRecipient && selectedContact?.id === contact.id;
              return (
                <button
                  key={contact.id}
                  type="button"
                  onClick={() => {
                    setSelectedContact(contact);
                    setCustomRecipient('');
                  }}
                  className={`p-3 rounded-xl border text-center transition-colors cursor-pointer ${
                    isSelected
                      ? 'border-[#7558F5] bg-[#7558F5]/8 dark:bg-[#7558F5]/15'
                      : 'border-[#E4E7F2] dark:border-white/10 hover:border-[#7558F5]/50'
                  }`}
                >
                  <div className="flex justify-center">
                    <UserAvatar
                      src={contact.avatar}
                      name={contact.name}
                      initials={contact.initials}
                      size="md"
                      accentColor={contact.accentColor}
                    />
                  </div>
                  <p className="mt-2 text-xs font-semibold text-[#101426] dark:text-white truncate">
                    {contact.name.split(' ')[0]}
                  </p>
                </button>
              );
            })}
          </div>
        </section>

        <section className="bg-white dark:bg-[#151A30] border border-[#E4E7F2] dark:border-white/10 rounded-2xl p-6">
          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search contact name, phone, or UPI ID"
              aria-label="Search contacts"
              className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-[#E4E7F2] dark:border-white/15 bg-slate-50 dark:bg-white/5 text-sm text-[#101426] dark:text-white placeholder:text-slate-400 focus:outline-none focus:border-[#7558F5]"
            />
          </div>

          <div className="mt-4 divide-y divide-[#E4E7F2] dark:divide-white/10 max-h-80 overflow-y-auto">
            {filteredContacts.length === 0 ? (
              <p className="py-6 text-center text-sm text-slate-500 dark:text-slate-400">
                No saved contact matches "{searchQuery}". Enter their UPI ID on the right.
              </p>
            ) : (
              filteredContacts.map((contact) => {
                const isSelected = !customRecipient && selectedContact?.id === contact.id;
                return (
                  <button
                    key={contact.id}
                    type="button"
                    onClick={() => {
                      setSelectedContact(contact);
                      setCustomRecipient('');
                    }}
                    className={`w-full py-3 px-2 rounded-xl flex items-center justify-between gap-3 text-left transition-colors cursor-pointer ${
                      isSelected
                        ? 'bg-[#7558F5]/10'
                        : 'hover:bg-slate-50 dark:hover:bg-white/5'
                    }`}
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <UserAvatar
                        src={contact.avatar}
                        name={contact.name}
                        initials={contact.initials}
                        size="sm"
                        accentColor={contact.accentColor}
                      />
                      <div className="min-w-0">
                        <p className="text-sm font-semibold text-[#101426] dark:text-white truncate">
                          {contact.name}
                        </p>
                        <p className="text-xs font-mono text-slate-500 dark:text-slate-400 truncate">
                          {contact.upiId}
                        </p>
                      </div>
                    </div>
                    {isSelected && (
                      <span className="text-xs font-semibold text-[#7558F5] shrink-0">
                        Selected
                      </span>
                    )}
                  </button>
                );
              })
            )}
          </div>
        </section>
      </div>

      {/* Right Column: Payment Transfer Composer */}
      <form
        onSubmit={handleProceedConfirm}
        className="lg:col-span-7 bg-white dark:bg-[#151A30] border border-[#E4E7F2] dark:border-white/10 rounded-2xl p-6 sm:p-8 space-y-6"
      >
        <div>
          <h2 className="text-lg font-semibold text-[#101426] dark:text-white">
            Transfer Details
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            Select a contact or type any UPI ID / 10-digit mobile number
          </p>
        </div>

        {/* Direct UPI ID / Mobile Input */}
        <div>
          <label
            htmlFor="custom-upi"
            className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5"
          >
            Recipient UPI ID or Mobile Number
          </label>
          <input
            id="custom-upi"
            type="text"
            value={customRecipient}
            onChange={(e) => setCustomRecipient(e.target.value)}
            placeholder={
              selectedContact
                ? `Selected: ${selectedContact.name} (${selectedContact.upiId})`
                : 'e.g. name@dhanify or 9876543210'
            }
            className="w-full px-4 py-2.5 rounded-xl border border-[#E4E7F2] dark:border-white/15 bg-slate-50 dark:bg-white/5 text-sm font-mono text-[#101426] dark:text-white placeholder:font-sans placeholder:text-slate-400 focus:outline-none focus:border-[#7558F5]"
          />
        </div>

        {activeRecipient && (
          <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-white/5 border border-[#E4E7F2] dark:border-white/10 flex items-center gap-3">
            <UserAvatar
              src={activeRecipient.avatar}
              name={activeRecipient.name}
              initials={activeRecipient.initials}
              size="sm"
            />
            <div className="min-w-0 flex-1">
              <p className="text-sm font-semibold text-[#101426] dark:text-white truncate">
                {activeRecipient.name}
              </p>
              <p className="text-xs font-mono text-slate-500 dark:text-slate-400 truncate">
                {activeRecipient.handle}
              </p>
            </div>
            <span className="text-xs font-medium text-[#189E77] dark:text-[#38D9A9]">
              Verified UPI
            </span>
          </div>
        )}

        {/* Amount Input */}
        <div>
          <label
            htmlFor="send-amount"
            className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5"
          >
            Amount (INR)
          </label>
          <div className="relative">
            <span className="absolute left-4 top-1/2 -translate-y-1/2 text-2xl font-bold text-slate-400">
              ₹
            </span>
            <input
              id="send-amount"
              type="number"
              min="1"
              step="1"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              placeholder="0"
              className="w-full pl-10 pr-4 py-3.5 rounded-xl border border-[#E4E7F2] dark:border-white/15 bg-slate-50 dark:bg-white/5 text-3xl font-bold font-mono tabular-nums text-[#101426] dark:text-white focus:outline-none focus:border-[#7558F5]"
              required
            />
          </div>
          <div className="mt-2.5 flex flex-wrap gap-2">
            {[500, 1000, 2000, 5000].map((preset) => (
              <button
                key={preset}
                type="button"
                onClick={() => setAmount(String(preset))}
                className="px-3 py-1.5 rounded-lg border border-[#E4E7F2] dark:border-white/15 text-xs font-mono font-semibold text-slate-700 dark:text-slate-200 hover:border-[#7558F5] hover:text-[#7558F5] transition-colors cursor-pointer"
              >
                ₹{preset.toLocaleString('en-IN')}
              </button>
            ))}
          </div>
        </div>

        {/* Optional Note */}
        <div>
          <label
            htmlFor="send-note"
            className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5"
          >
            Payment Note (Optional)
          </label>
          <input
            id="send-note"
            type="text"
            value={note}
            onChange={(e) => setNote(e.target.value)}
            placeholder="e.g. Dinner split, Rent contribution, Cab fare"
            maxLength={80}
            className="w-full px-4 py-2.5 rounded-xl border border-[#E4E7F2] dark:border-white/15 bg-slate-50 dark:bg-white/5 text-sm text-[#101426] dark:text-white placeholder:text-slate-400 focus:outline-none focus:border-[#7558F5]"
          />
        </div>

        {/* Payment Method Selector */}
        <div>
          <p className="text-xs font-semibold text-slate-600 dark:text-slate-300 mb-2">
            Pay Using
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {paymentMethods.map((pm) => {
              const Icon =
                pm.type === 'wallet'
                  ? Wallet
                  : pm.type === 'bank'
                    ? Landmark
                    : CreditCard;
              const active = selectedMethod === pm.name;
              const balanceText =
                pm.type === 'wallet'
                  ? formatINR(walletBalance, false)
                  : pm.type === 'lite'
                    ? formatINR(upiLiteBalance, false)
                    : pm.balanceLabel;
              return (
                <button
                  key={pm.id}
                  type="button"
                  onClick={() => setSelectedMethod(pm.name)}
                  className={`p-3.5 rounded-xl border text-left flex items-center gap-3 transition-colors cursor-pointer ${
                    active
                      ? 'border-[#7558F5] bg-[#7558F5]/8 dark:bg-[#7558F5]/15'
                      : 'border-[#E4E7F2] dark:border-white/10 hover:border-[#7558F5]/40'
                  }`}
                >
                  <Icon
                    className={`w-5 h-5 shrink-0 ${
                      active ? 'text-[#7558F5]' : 'text-slate-400'
                    }`}
                  />
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-[#101426] dark:text-white truncate">
                      {pm.name}
                    </p>
                    <p className="text-xs text-slate-500 dark:text-slate-400 truncate">
                      {pm.accountMask} · {balanceText}
                    </p>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        <button
          type="submit"
          className="w-full inline-flex items-center justify-center gap-2 py-3.5 rounded-xl bg-[#7558F5] hover:bg-[#6344EE] text-white text-sm font-semibold transition-colors cursor-pointer"
        >
          <span>Continue to Review</span>
          <ArrowRight className="w-4 h-4" />
        </button>
      </form>
    </div>
  );
};
