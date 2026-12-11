import React, { useMemo, useState } from 'react';
import { Plus, CheckCircle2, Clock, BellRing, Users } from 'lucide-react';
import { useDhanify } from '../context/DhanifyContext';
import { SplitParticipant } from '../types/dhanify';
import { formatDateShort, formatINR } from '../utils/formatters';
import { UserAvatar } from '../components/UserAvatar';
import { Modal } from '../components/Modal';

export const SmartSplitPage: React.FC = () => {
  const {
    user,
    contacts,
    splits,
    createSplit,
    markSplitParticipantPaid,
    showToast,
  } = useDhanify();

  const [createOpen, setCreateOpen] = useState(false);
  const [billTitle, setBillTitle] = useState('');
  const [totalAmount, setTotalAmount] = useState('3000');
  const [paidBy, setPaidBy] = useState('Aarav Mehta (You)');
  const [splitMode, setSplitMode] = useState<'equal' | 'custom'>('equal');
  const [selectedContactIds, setSelectedContactIds] = useState<string[]>([
    contacts[0]?.id ?? '',
    contacts[1]?.id ?? '',
  ]);
  const [customShares, setCustomShares] = useState<Record<string, number>>({});

  const summary = useMemo(() => {
    let owedToYou = 0;
    let youOwe = 0;

    splits.forEach((split) => {
      const iPaid = split.paidBy.includes('You');
      split.participants.forEach((p) => {
        if (iPaid && !p.isSelf && !p.paid) {
          owedToYou += p.shareAmount;
        }
        if (!iPaid && p.isSelf && !p.paid) {
          youOwe += p.shareAmount;
        }
      });
    });

    return { owedToYou, youOwe };
  }, [splits]);

  const draftParticipants = useMemo(() => {
    const selectedContacts = contacts.filter((c) => selectedContactIds.includes(c.id));
    const total = Number(totalAmount) || 0;
    const count = 1 + selectedContacts.length;
    const equalShare = count > 0 ? Math.round(total / count) : 0;

    const list: SplitParticipant[] = [
      {
        id: 'p-self',
        name: `${user.name} (You)`,
        upiId: user.upiId,
        avatar: user.avatar,
        initials: 'AM',
        shareAmount:
          splitMode === 'equal'
            ? equalShare
            : customShares['p-self'] ?? equalShare,
        paid: paidBy.includes('You'),
        isSelf: true,
      },
      ...selectedContacts.map((c, idx) => ({
        id: c.id,
        name: c.name,
        upiId: c.upiId,
        avatar: c.avatar,
        initials: c.initials,
        shareAmount:
          splitMode === 'equal'
            ? idx === selectedContacts.length - 1
              ? Math.max(0, total - equalShare * selectedContacts.length)
              : equalShare
            : customShares[c.id] ?? equalShare,
        paid: paidBy === c.name,
      })),
    ];

    return list;
  }, [contacts, selectedContactIds, totalAmount, splitMode, customShares, paidBy, user]);

  const customSum = draftParticipants.reduce((acc, p) => acc + p.shareAmount, 0);

  const toggleContact = (id: string) => {
    setSelectedContactIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleCreateSplit = (e: React.FormEvent) => {
    e.preventDefault();
    const numericTotal = Number(totalAmount);
    if (!billTitle.trim() || !numericTotal || numericTotal <= 0) {
      showToast('Enter a bill title and total amount', 'error');
      return;
    }
    if (draftParticipants.length < 2) {
      showToast('Select at least one friend to split with', 'error');
      return;
    }
    if (splitMode === 'custom' && Math.abs(customSum - numericTotal) > 1) {
      showToast(
        `Custom shares (${formatINR(customSum, false)}) must equal ${formatINR(numericTotal, false)}`,
        'error'
      );
      return;
    }

    createSplit({
      title: billTitle.trim(),
      totalAmount: numericTotal,
      paidBy,
      splitMode,
      participants: draftParticipants,
    });

    setCreateOpen(false);
    setBillTitle('');
    setTotalAmount('3000');
    setCustomShares({});
  };

  return (
    <div className="space-y-6">
      {/* Header Summary Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="grid grid-cols-2 gap-4 flex-1 max-w-xl">
          <div className="bg-white dark:bg-[#151A30] border border-[#E4E7F2] dark:border-white/10 rounded-2xl p-4">
            <p className="text-xs text-slate-500 dark:text-slate-400">Owed to You</p>
            <p className="mt-1 text-xl font-bold font-mono tabular-nums text-[#189E77] dark:text-[#38D9A9]">
              +{formatINR(summary.owedToYou, false)}
            </p>
          </div>
          <div className="bg-white dark:bg-[#151A30] border border-[#E4E7F2] dark:border-white/10 rounded-2xl p-4">
            <p className="text-xs text-slate-500 dark:text-slate-400">You Owe</p>
            <p className="mt-1 text-xl font-bold font-mono tabular-nums text-[#101426] dark:text-white">
              {formatINR(summary.youOwe, false)}
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => setCreateOpen(true)}
          className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-[#7558F5] hover:bg-[#6344EE] text-white text-sm font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          <span>New Bill Split</span>
        </button>
      </div>

      {/* Splits List */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {splits.map((split) => {
          const settledCount = split.participants.filter((p) => p.paid).length;
          const allSettled = settledCount === split.participants.length;

          return (
            <section
              key={split.id}
              className="bg-white dark:bg-[#151A30] border border-[#E4E7F2] dark:border-white/10 rounded-2xl p-6 space-y-4"
            >
              <div className="flex items-start justify-between gap-4">
                <div>
                  <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                    <span className="capitalize">{split.splitMode} split</span>
                    <span aria-hidden="true">·</span>
                    <span>{formatDateShort(split.date)}</span>
                    <span aria-hidden="true">·</span>
                    <span>Paid by {split.paidBy}</span>
                  </div>
                  <h3 className="mt-1 text-base font-semibold text-[#101426] dark:text-white">
                    {split.title}
                  </h3>
                </div>
                <div className="text-right shrink-0">
                  <p className="text-lg font-bold font-mono tabular-nums text-[#101426] dark:text-white">
                    {formatINR(split.totalAmount, false)}
                  </p>
                  <p
                    className={`text-xs font-semibold ${
                      allSettled
                        ? 'text-[#189E77] dark:text-[#38D9A9]'
                        : 'text-amber-600 dark:text-amber-400'
                    }`}
                  >
                    {settledCount}/{split.participants.length} settled
                  </p>
                </div>
              </div>

              <div className="divide-y divide-[#E4E7F2] dark:divide-white/10 border-t border-[#E4E7F2] dark:border-white/10">
                {split.participants.map((p) => (
                  <div key={p.id} className="py-3 flex items-center justify-between gap-3">
                    <div className="flex items-center gap-3 min-w-0">
                      <UserAvatar
                        src={p.avatar}
                        name={p.name}
                        initials={p.initials}
                        size="sm"
                      />
                      <div className="min-w-0">
                        <p className="text-sm font-medium text-[#101426] dark:text-white truncate">
                          {p.name}
                        </p>
                        <p className="text-xs font-mono tabular-nums text-slate-500 dark:text-slate-400">
                          {formatINR(p.shareAmount, false)}
                        </p>
                      </div>
                    </div>

                    {p.paid ? (
                      <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#189E77] dark:text-[#38D9A9]">
                        <CheckCircle2 className="w-4 h-4" />
                        <span>Paid</span>
                      </span>
                    ) : (
                      <div className="flex items-center gap-2 shrink-0">
                        {!p.isSelf && (
                          <button
                            type="button"
                            onClick={() =>
                              showToast(
                                `Payment nudge sent to ${p.name} for ${formatINR(p.shareAmount, false)}`,
                                'info'
                              )
                            }
                            aria-label={`Send reminder to ${p.name}`}
                            className="p-1.5 rounded-lg border border-[#E4E7F2] dark:border-white/15 text-slate-500 hover:text-[#7558F5] transition-colors cursor-pointer"
                          >
                            <BellRing className="w-3.5 h-3.5" />
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => markSplitParticipantPaid(split.id, p.id)}
                          className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                            p.isSelf
                              ? 'bg-[#7558F5] hover:bg-[#6344EE] text-white'
                              : 'border border-[#E4E7F2] dark:border-white/15 text-[#101426] dark:text-white hover:border-[#38D9A9]'
                          }`}
                        >
                          {p.isSelf ? 'Pay Share' : 'Mark Paid'}
                        </button>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </section>
          );
        })}
      </div>

      {/* Create New Split Modal */}
      <Modal
        open={createOpen}
        onClose={() => setCreateOpen(false)}
        title="Create Smart Split"
        subtitle="Divide expenses equally or customize each person's share"
        maxWidthClass="max-w-xl"
      >
        <form onSubmit={handleCreateSplit} className="space-y-5">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label
                htmlFor="split-title"
                className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5"
              >
                Bill Description
              </label>
              <input
                id="split-title"
                type="text"
                value={billTitle}
                onChange={(e) => setBillTitle(e.target.value)}
                placeholder="e.g. Coorg Road Trip Fuel"
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#E4E7F2] dark:border-white/15 bg-slate-50 dark:bg-white/5 text-sm text-[#101426] dark:text-white"
                required
              />
            </div>
            <div>
              <label
                htmlFor="split-total"
                className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5"
              >
                Total Bill Amount (INR)
              </label>
              <input
                id="split-total"
                type="number"
                min="10"
                value={totalAmount}
                onChange={(e) => setTotalAmount(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#E4E7F2] dark:border-white/15 bg-slate-50 dark:bg-white/5 text-sm font-mono tabular-nums text-[#101426] dark:text-white"
                required
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label
                htmlFor="split-paidby"
                className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5"
              >
                Who Paid Initially?
              </label>
              <select
                id="split-paidby"
                value={paidBy}
                onChange={(e) => setPaidBy(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#E4E7F2] dark:border-white/15 bg-white dark:bg-[#101426] text-sm text-[#101426] dark:text-white"
              >
                <option value="Aarav Mehta (You)">Aarav Mehta (You)</option>
                {contacts
                  .filter((c) => selectedContactIds.includes(c.id))
                  .map((c) => (
                    <option key={c.id} value={c.name}>
                      {c.name}
                    </option>
                  ))}
              </select>
            </div>

            <div>
              <p className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5">
                Split Mode
              </p>
              <div className="flex gap-1 p-1 bg-slate-100 dark:bg-white/5 rounded-xl">
                {(['equal', 'custom'] as const).map((mode) => (
                  <button
                    key={mode}
                    type="button"
                    onClick={() => setSplitMode(mode)}
                    className={`flex-1 py-2 rounded-lg text-xs font-semibold capitalize transition-colors cursor-pointer ${
                      splitMode === mode
                        ? 'bg-white dark:bg-[#7558F5] text-[#101426] dark:text-white shadow-xs'
                        : 'text-slate-600 dark:text-slate-300'
                    }`}
                  >
                    {mode} Split
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div>
            <p className="text-xs font-semibold text-slate-600 dark:text-slate-300 mb-2 flex items-center gap-1.5">
              <Users className="w-3.5 h-3.5" />
              <span>Select Friends ({selectedContactIds.length} selected)</span>
            </p>
            <div className="flex flex-wrap gap-2">
              {contacts.map((c) => {
                const selected = selectedContactIds.includes(c.id);
                return (
                  <button
                    key={c.id}
                    type="button"
                    onClick={() => toggleContact(c.id)}
                    className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-xl border text-xs font-medium transition-colors cursor-pointer ${
                      selected
                        ? 'border-[#7558F5] bg-[#7558F5]/10 text-[#7558F5]'
                        : 'border-[#E4E7F2] dark:border-white/15 text-slate-600 dark:text-slate-300'
                    }`}
                  >
                    <span>{c.name}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Live Share Breakdown */}
          <div className="p-4 rounded-xl bg-slate-50 dark:bg-white/5 space-y-2.5">
            <div className="flex items-center justify-between text-xs font-semibold text-slate-500 dark:text-slate-400">
              <span>Participant Shares</span>
              {splitMode === 'custom' && (
                <span
                  className={
                    Math.abs(customSum - (Number(totalAmount) || 0)) <= 1
                      ? 'text-[#189E77] dark:text-[#38D9A9]'
                      : 'text-amber-600'
                  }
                >
                  Allocated: {formatINR(customSum, false)} / {formatINR(Number(totalAmount) || 0, false)}
                </span>
              )}
            </div>
            {draftParticipants.map((p) => (
              <div key={p.id} className="flex items-center justify-between gap-3 text-sm">
                <span className="font-medium text-[#101426] dark:text-white truncate">
                  {p.name}
                </span>
                {splitMode === 'equal' ? (
                  <span className="font-mono tabular-nums font-semibold text-[#101426] dark:text-white">
                    {formatINR(p.shareAmount, false)}
                  </span>
                ) : (
                  <input
                    type="number"
                    min="0"
                    value={p.shareAmount}
                    onChange={(e) =>
                      setCustomShares((prev) => ({
                        ...prev,
                        [p.id]: Number(e.target.value) || 0,
                      }))
                    }
                    className="w-28 px-2.5 py-1 rounded-lg border border-[#E4E7F2] dark:border-white/15 bg-white dark:bg-[#101426] text-right font-mono tabular-nums text-sm text-[#101426] dark:text-white"
                  />
                )}
              </div>
            ))}
          </div>

          <button
            type="submit"
            className="w-full py-3 rounded-xl bg-[#7558F5] hover:bg-[#6344EE] text-white text-sm font-semibold cursor-pointer"
          >
            Create Bill Split
          </button>
        </form>
      </Modal>
    </div>
  );
};
