import React, { useState } from 'react';
import {
  Landmark,
  CreditCard,
  Wallet,
  Plus,
  Trash2,
  Sun,
  Moon,
  RotateCcw,
  ShieldCheck,
} from 'lucide-react';
import { useDhanify } from '../context/DhanifyContext';
import { UserAvatar } from '../components/UserAvatar';
import { Modal } from '../components/Modal';

export const ProfileSettingsPage: React.FC = () => {
  const {
    user,
    paymentMethods,
    preferences,
    updateUserProfile,
    updatePreferences,
    setTheme,
    addPaymentMethod,
    removePaymentMethod,
    resetDemoData,
  } = useDhanify();

  const [name, setName] = useState(user.name);
  const [phone, setPhone] = useState(user.phone);
  const [email, setEmail] = useState(user.email);
  const [city, setCity] = useState(user.city);

  const [linkBankOpen, setLinkBankOpen] = useState(false);
  const [bankName, setBankName] = useState('');
  const [bankMask, setBankMask] = useState('•••• 6120');

  const [resetConfirmOpen, setResetConfirmOpen] = useState(false);

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    updateUserProfile({
      name: name.trim() || user.name,
      phone: phone.trim() || user.phone,
      email: email.trim() || user.email,
      city: city.trim() || user.city,
    });
  };

  const handleLinkBank = (e: React.FormEvent) => {
    e.preventDefault();
    if (!bankName.trim()) return;
    addPaymentMethod({
      name: bankName.trim(),
      type: 'bank',
      accountMask: bankMask.trim() || '•••• 1092',
      upiHandle: `${user.name.split(' ')[0].toLowerCase()}@okbank`,
      balanceLabel: '₹48,500 available',
    });
    setLinkBankOpen(false);
    setBankName('');
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      {/* Left Column: Profile Form & Linked Accounts */}
      <div className="lg:col-span-7 space-y-6">
        <section className="bg-white dark:bg-[#151A30] border border-[#E4E7F2] dark:border-white/10 rounded-2xl p-6">
          <div className="flex items-center gap-4 pb-6 border-b border-[#E4E7F2] dark:border-white/10">
            <UserAvatar src={user.avatar} name={user.name} initials="AM" size="xl" />
            <div>
              <h2 className="text-lg font-bold text-[#101426] dark:text-white">{user.name}</h2>
              <p className="text-xs font-mono text-slate-500 dark:text-slate-400 mt-0.5">
                {user.upiId}
              </p>
              <p className="mt-1 inline-flex items-center gap-1 text-xs font-semibold text-[#189E77] dark:text-[#38D9A9]">
                <ShieldCheck className="w-3.5 h-3.5" />
                <span>KYC Verified · Member since {user.memberSince}</span>
              </p>
            </div>
          </div>

          <form onSubmit={handleSaveProfile} className="mt-6 space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label
                  htmlFor="prof-name"
                  className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5"
                >
                  Full Name
                </label>
                <input
                  id="prof-name"
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#E4E7F2] dark:border-white/15 bg-slate-50 dark:bg-white/5 text-sm text-[#101426] dark:text-white"
                  required
                />
              </div>
              <div>
                <label
                  htmlFor="prof-phone"
                  className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5"
                >
                  Mobile Number
                </label>
                <input
                  id="prof-phone"
                  type="text"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#E4E7F2] dark:border-white/15 bg-slate-50 dark:bg-white/5 text-sm font-mono text-[#101426] dark:text-white"
                  required
                />
              </div>
              <div>
                <label
                  htmlFor="prof-email"
                  className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5"
                >
                  Email Address
                </label>
                <input
                  id="prof-email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#E4E7F2] dark:border-white/15 bg-slate-50 dark:bg-white/5 text-sm text-[#101426] dark:text-white"
                  required
                />
              </div>
              <div>
                <label
                  htmlFor="prof-city"
                  className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5"
                >
                  City
                </label>
                <input
                  id="prof-city"
                  type="text"
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#E4E7F2] dark:border-white/15 bg-slate-50 dark:bg-white/5 text-sm text-[#101426] dark:text-white"
                />
              </div>
            </div>

            <button
              type="submit"
              className="px-5 py-2.5 rounded-xl bg-[#7558F5] hover:bg-[#6344EE] text-white text-sm font-semibold transition-colors cursor-pointer"
            >
              Save Profile Changes
            </button>
          </form>
        </section>

        {/* Linked Accounts */}
        <section className="bg-white dark:bg-[#151A30] border border-[#E4E7F2] dark:border-white/10 rounded-2xl p-6">
          <div className="flex items-center justify-between gap-4 mb-4">
            <div>
              <h3 className="text-base font-semibold text-[#101426] dark:text-white">
                Linked Accounts & Cards
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                Payment instruments available at UPI checkout
              </p>
            </div>
            <button
              type="button"
              onClick={() => setLinkBankOpen(true)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-[#E4E7F2] dark:border-white/15 text-xs font-semibold text-[#101426] dark:text-white hover:border-[#7558F5] cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>Link Account</span>
            </button>
          </div>

          <div className="divide-y divide-[#E4E7F2] dark:divide-white/10">
            {paymentMethods.map((pm) => {
              const Icon =
                pm.type === 'wallet'
                  ? Wallet
                  : pm.type === 'bank'
                    ? Landmark
                    : CreditCard;
              return (
                <div key={pm.id} className="py-3.5 flex items-center justify-between gap-3">
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="w-10 h-10 rounded-xl bg-slate-100 dark:bg-white/5 flex items-center justify-center text-[#7558F5] shrink-0">
                      <Icon className="w-5 h-5" />
                    </div>
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-[#101426] dark:text-white truncate">
                        {pm.name}
                      </p>
                      <p className="text-xs text-slate-500 dark:text-slate-400 truncate">
                        {pm.accountMask} · {pm.balanceLabel}
                      </p>
                    </div>
                  </div>
                  {!pm.isPrimary && (
                    <button
                      type="button"
                      onClick={() => removePaymentMethod(pm.id)}
                      aria-label={`Remove ${pm.name}`}
                      className="p-1.5 rounded-lg text-slate-400 hover:text-rose-500 transition-colors cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  )}
                </div>
              );
            })}
          </div>
        </section>
      </div>

      {/* Right Column: Appearance, Security & Notifications */}
      <div className="lg:col-span-5 space-y-6">
        <section className="bg-white dark:bg-[#151A30] border border-[#E4E7F2] dark:border-white/10 rounded-2xl p-6 space-y-5">
          <h3 className="text-base font-semibold text-[#101426] dark:text-white">
            Appearance & Theme
          </h3>
          <div className="grid grid-cols-2 gap-3">
            <button
              type="button"
              onClick={() => setTheme('light')}
              className={`p-3.5 rounded-xl border flex items-center gap-2.5 text-sm font-semibold transition-colors cursor-pointer ${
                preferences.theme === 'light'
                  ? 'border-[#7558F5] bg-[#7558F5]/10 text-[#7558F5]'
                  : 'border-[#E4E7F2] dark:border-white/15 text-slate-600 dark:text-slate-300'
              }`}
            >
              <Sun className="w-4 h-4" />
              <span>Soft White</span>
            </button>
            <button
              type="button"
              onClick={() => setTheme('dark')}
              className={`p-3.5 rounded-xl border flex items-center gap-2.5 text-sm font-semibold transition-colors cursor-pointer ${
                preferences.theme === 'dark'
                  ? 'border-[#7558F5] bg-[#7558F5]/20 text-white'
                  : 'border-[#E4E7F2] dark:border-white/15 text-slate-600 dark:text-slate-300'
              }`}
            >
              <Moon className="w-4 h-4" />
              <span>Midnight Dark</span>
            </button>
          </div>

          <div className="pt-4 border-t border-[#E4E7F2] dark:border-white/10 space-y-4">
            <h3 className="text-base font-semibold text-[#101426] dark:text-white">
              Security & Alerts
            </h3>

            {[
              {
                key: 'upiPinEnabled' as const,
                label: 'Require 4-digit UPI PIN',
                desc: 'Prompt simulated PIN verification before transfers',
              },
              {
                key: 'biometricAuth' as const,
                label: 'Biometric Fast Checkout',
                desc: 'Allow quick confirmation under ₹2,000',
              },
              {
                key: 'hideBalance' as const,
                label: 'Mask Dashboard Balance',
                desc: 'Hide wallet INR total until revealed manually',
              },
              {
                key: 'paymentAlerts' as const,
                label: 'Instant Payment Alerts',
                desc: 'Show toast confirmations on credits and debits',
              },
              {
                key: 'billReminders' as const,
                label: 'Upcoming Bill Reminders',
                desc: 'Highlight due utility bills on dashboard',
              },
              {
                key: 'soundboxEnabled' as const,
                label: 'Dhanify Soundbox Voice Alerts',
                desc: 'Announce incoming and outgoing payments via voice',
              },
            ].map((item) => {
              const checked = preferences[item.key];
              return (
                <div key={item.key} className="flex items-center justify-between gap-4">
                  <div>
                    <p className="text-sm font-medium text-[#101426] dark:text-white">
                      {item.label}
                    </p>
                    <p className="text-xs text-slate-500 dark:text-slate-400">{item.desc}</p>
                  </div>
                  <button
                    type="button"
                    role="switch"
                    aria-checked={checked}
                    aria-label={item.label}
                    onClick={() => updatePreferences({ [item.key]: !checked })}
                    className={`w-11 h-6 rounded-full transition-colors p-0.5 shrink-0 cursor-pointer ${
                      checked ? 'bg-[#7558F5]' : 'bg-slate-200 dark:bg-white/15'
                    }`}
                  >
                    <span
                      className={`block w-5 h-5 rounded-full bg-white transition-transform ${
                        checked ? 'translate-x-5' : 'translate-x-0'
                      }`}
                    />
                  </button>
                </div>
              );
            })}
          </div>
        </section>

        <section className="bg-white dark:bg-[#151A30] border border-[#E4E7F2] dark:border-white/10 rounded-2xl p-6">
          <h3 className="text-base font-semibold text-[#101426] dark:text-white">
            Prototype Data Reset
          </h3>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            Restore initial balances, transactions, goals, and splits stored in LocalStorage.
          </p>
          <button
            type="button"
            onClick={() => setResetConfirmOpen(true)}
            className="mt-4 inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-rose-500/30 text-rose-600 dark:text-rose-400 hover:bg-rose-500/10 text-xs font-semibold transition-colors cursor-pointer"
          >
            <RotateCcw className="w-4 h-4" />
            <span>Reset Demo Data</span>
          </button>
        </section>
      </div>

      {/* Link Bank Modal */}
      <Modal
        open={linkBankOpen}
        onClose={() => setLinkBankOpen(false)}
        title="Link Bank Account"
        subtitle="Add a simulated bank account to your UPI profile"
      >
        <form onSubmit={handleLinkBank} className="space-y-4">
          <div>
            <label
              htmlFor="bank-name"
              className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5"
            >
              Bank Name
            </label>
            <input
              id="bank-name"
              type="text"
              value={bankName}
              onChange={(e) => setBankName(e.target.value)}
              placeholder="e.g. Kotak Mahindra Savings"
              className="w-full px-3.5 py-2.5 rounded-xl border border-[#E4E7F2] dark:border-white/15 bg-slate-50 dark:bg-white/5 text-sm text-[#101426] dark:text-white"
              required
            />
          </div>
          <div>
            <label
              htmlFor="bank-mask"
              className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5"
            >
              Last 4 Digits
            </label>
            <input
              id="bank-mask"
              type="text"
              value={bankMask}
              onChange={(e) => setBankMask(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-[#E4E7F2] dark:border-white/15 bg-slate-50 dark:bg-white/5 text-sm font-mono text-[#101426] dark:text-white"
            />
          </div>
          <button
            type="submit"
            className="w-full py-3 rounded-xl bg-[#7558F5] hover:bg-[#6344EE] text-white text-sm font-semibold cursor-pointer"
          >
            Link Bank Account
          </button>
        </form>
      </Modal>

      {/* Confirm Reset Modal */}
      <Modal
        open={resetConfirmOpen}
        onClose={() => setResetConfirmOpen(false)}
        title="Reset Demo Data?"
        subtitle="All simulated transactions, goals, and splits will return to initial defaults."
      >
        <div className="flex gap-3">
          <button
            type="button"
            onClick={() => setResetConfirmOpen(false)}
            className="flex-1 py-2.5 rounded-xl border border-[#E4E7F2] dark:border-white/15 text-sm font-semibold text-slate-600 dark:text-slate-300 cursor-pointer"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={() => {
              resetDemoData();
              setResetConfirmOpen(false);
            }}
            className="flex-1 py-2.5 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-sm font-semibold cursor-pointer"
          >
            Confirm Reset
          </button>
        </div>
      </Modal>
    </div>
  );
};
