import React, { useState } from 'react';
import { Copy, Share2, ArrowDownLeft, Check } from 'lucide-react';
import { useDhanify } from '../context/DhanifyContext';
import { formatINR } from '../utils/formatters';
import { QrCodeSvg } from '../components/QrCodeSvg';
import { UserAvatar } from '../components/UserAvatar';

export const ReceiveMoneyPage: React.FC = () => {
  const { user, contacts, simulateIncomingPayment, showToast } = useDhanify();

  const [requestAmount, setRequestAmount] = useState('');
  const [requestNote, setRequestNote] = useState('');
  const [copiedId, setCopiedId] = useState(false);

  const [simSender, setSimSender] = useState(contacts[0]?.name ?? 'Priya Sharma');
  const [simAmount, setSimAmount] = useState('1500');
  const [simNote, setSimNote] = useState('Lunch Split Settlement');

  const upiUri = `upi://pay?pa=${encodeURIComponent(user.upiId)}&pn=${encodeURIComponent(
    user.name
  )}${requestAmount ? `&am=${encodeURIComponent(requestAmount)}` : ''}${
    requestNote ? `&tn=${encodeURIComponent(requestNote)}` : ''
  }&cu=INR`;

  const handleCopyUpi = () => {
    navigator.clipboard?.writeText(user.upiId).catch(() => {});
    setCopiedId(true);
    showToast(`Copied UPI ID ${user.upiId}`);
    setTimeout(() => setCopiedId(false), 1800);
  };

  const handleCopyLink = () => {
    const shareLink = `https://dhanify.app/pay/${user.upiId}${
      requestAmount ? `?amount=${requestAmount}` : ''
    }`;
    navigator.clipboard?.writeText(shareLink).catch(() => {});
    showToast('Payment request link copied to clipboard');
  };

  const handleSimulateReceive = (e: React.FormEvent) => {
    e.preventDefault();
    const amt = Number(simAmount);
    if (!amt || amt <= 0) {
      showToast('Enter a valid amount to simulate', 'error');
      return;
    }
    const matched = contacts.find((c) => c.name === simSender);
    simulateIncomingPayment(
      simSender,
      matched?.upiId ?? `${simSender.toLowerCase().replace(/\s+/g, '.')}@dhanify`,
      amt,
      simNote
    );
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      {/* Personal UPI QR Card */}
      <section className="lg:col-span-6 bg-[#101426] text-white rounded-2xl p-6 sm:p-8 flex flex-col items-center text-center">
        <div className="flex items-center gap-3">
          <UserAvatar src={user.avatar} name={user.name} initials="AM" size="md" />
          <div className="text-left">
            <h2 className="text-base font-semibold">{user.name}</h2>
            <p className="text-xs font-mono text-slate-300">{user.upiId}</p>
          </div>
        </div>

        <div className="mt-6">
          <QrCodeSvg value={upiUri} size={215} />
        </div>

        {requestAmount && Number(requestAmount) > 0 && (
          <p className="mt-4 text-lg font-bold font-mono tabular-nums text-[#38D9A9]">
            Requesting {formatINR(Number(requestAmount))}
          </p>
        )}

        <p className="mt-3 text-xs text-slate-400 max-w-xs">
          Scan with any UPI app to transfer directly into your Dhanify Wallet with zero fees.
        </p>

        <div className="mt-6 w-full flex flex-col sm:flex-row gap-3">
          <button
            type="button"
            onClick={handleCopyUpi}
            className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-white/10 hover:bg-white/15 text-sm font-semibold transition-colors cursor-pointer"
          >
            {copiedId ? <Check className="w-4 h-4 text-[#38D9A9]" /> : <Copy className="w-4 h-4" />}
            <span>{copiedId ? 'Copied UPI ID' : 'Copy UPI ID'}</span>
          </button>
          <button
            type="button"
            onClick={handleCopyLink}
            className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[#7558F5] hover:bg-[#6344EE] text-sm font-semibold transition-colors cursor-pointer"
          >
            <Share2 className="w-4 h-4" />
            <span>Share Request Link</span>
          </button>
        </div>
      </section>

      {/* Right Column: Customize Request + Incoming Payment Simulator */}
      <div className="lg:col-span-6 space-y-6">
        <section className="bg-white dark:bg-[#151A30] border border-[#E4E7F2] dark:border-white/10 rounded-2xl p-6 space-y-4">
          <div>
            <h3 className="text-base font-semibold text-[#101426] dark:text-white">
              Customize Payment Request
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Optionally lock an amount and note into your QR code above
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label
                htmlFor="req-amount"
                className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5"
              >
                Amount (Optional)
              </label>
              <input
                id="req-amount"
                type="number"
                min="0"
                value={requestAmount}
                onChange={(e) => setRequestAmount(e.target.value)}
                placeholder="e.g. 2000"
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#E4E7F2] dark:border-white/15 bg-slate-50 dark:bg-white/5 text-sm font-mono tabular-nums text-[#101426] dark:text-white focus:outline-none focus:border-[#7558F5]"
              />
            </div>
            <div>
              <label
                htmlFor="req-note"
                className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5"
              >
                Request Note
              </label>
              <input
                id="req-note"
                type="text"
                value={requestNote}
                onChange={(e) => setRequestNote(e.target.value)}
                placeholder="e.g. Goa Flight Split"
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#E4E7F2] dark:border-white/15 bg-slate-50 dark:bg-white/5 text-sm text-[#101426] dark:text-white focus:outline-none focus:border-[#7558F5]"
              />
            </div>
          </div>
        </section>

        <section className="bg-white dark:bg-[#151A30] border border-[#E4E7F2] dark:border-white/10 rounded-2xl p-6">
          <div className="flex items-start justify-between gap-4 mb-4">
            <div>
              <h3 className="text-base font-semibold text-[#101426] dark:text-white">
                Simulate Incoming Transfer
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                Test receiving an instant UPI credit into your wallet balance
              </p>
            </div>
            <ArrowDownLeft className="w-5 h-5 text-[#38D9A9] shrink-0" />
          </div>

          <form onSubmit={handleSimulateReceive} className="space-y-4">
            <div>
              <label
                htmlFor="sim-sender"
                className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5"
              >
                Sender
              </label>
              <select
                id="sim-sender"
                value={simSender}
                onChange={(e) => setSimSender(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#E4E7F2] dark:border-white/15 bg-white dark:bg-[#101426] text-sm font-medium text-[#101426] dark:text-white"
              >
                {contacts.map((c) => (
                  <option key={c.id} value={c.name}>
                    {c.name} ({c.upiId})
                  </option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label
                  htmlFor="sim-amount"
                  className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5"
                >
                  Incoming Amount (INR)
                </label>
                <input
                  id="sim-amount"
                  type="number"
                  min="1"
                  value={simAmount}
                  onChange={(e) => setSimAmount(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#E4E7F2] dark:border-white/15 bg-slate-50 dark:bg-white/5 text-sm font-mono tabular-nums text-[#101426] dark:text-white focus:outline-none focus:border-[#7558F5]"
                  required
                />
              </div>
              <div>
                <label
                  htmlFor="sim-note"
                  className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5"
                >
                  Transfer Note
                </label>
                <input
                  id="sim-note"
                  type="text"
                  value={simNote}
                  onChange={(e) => setSimNote(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#E4E7F2] dark:border-white/15 bg-slate-50 dark:bg-white/5 text-sm text-[#101426] dark:text-white focus:outline-none focus:border-[#7558F5]"
                />
              </div>
            </div>

            <button
              type="submit"
              className="w-full py-3 rounded-xl bg-[#38D9A9] hover:bg-[#2EC99B] text-[#101426] text-sm font-semibold transition-colors cursor-pointer"
            >
              Receive {formatINR(Number(simAmount) || 0, false)} Now
            </button>
          </form>
        </section>
      </div>
    </div>
  );
};
