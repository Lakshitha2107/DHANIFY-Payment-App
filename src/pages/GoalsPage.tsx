import React, { useMemo, useState } from 'react';
import { Plus, Target, Trash2, ArrowUpRight, CheckCircle2 } from 'lucide-react';
import { motion } from 'motion/react';
import { useDhanify } from '../context/DhanifyContext';
import { SavingsGoal } from '../types/dhanify';
import { formatDateShort, formatINR } from '../utils/formatters';
import { Modal } from '../components/Modal';

export const GoalsPage: React.FC = () => {
  const { goals, walletBalance, createGoal, depositToGoal, deleteGoal, showToast } =
    useDhanify();

  const [createOpen, setCreateOpen] = useState(false);
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState<SavingsGoal['category']>('Travel');
  const [targetAmount, setTargetAmount] = useState('50000');
  const [savedAmount, setSavedAmount] = useState('5000');
  const [deadline, setDeadline] = useState('2027-06-30');

  const [depositGoalId, setDepositGoalId] = useState<string | null>(null);
  const [depositAmount, setDepositAmount] = useState('2500');

  const totals = useMemo(() => {
    const saved = goals.reduce((acc, g) => acc + g.savedAmount, 0);
    const target = goals.reduce((acc, g) => acc + g.targetAmount, 0);
    return { saved, target };
  }, [goals]);

  const activeDepositGoal = goals.find((g) => g.id === depositGoalId) ?? null;

  const handleCreateGoal = (e: React.FormEvent) => {
    e.preventDefault();
    const targetNum = Number(targetAmount);
    const savedNum = Number(savedAmount) || 0;
    if (!title.trim() || !targetNum || targetNum <= 0) {
      showToast('Enter a valid goal title and target amount', 'error');
      return;
    }

    createGoal({
      title: title.trim(),
      category,
      targetAmount: targetNum,
      savedAmount: Math.min(targetNum, savedNum),
      deadline,
      monthlyContribution: Math.max(1000, Math.round((targetNum - savedNum) / 10)),
    });
    setCreateOpen(false);
    setTitle('');
    setTargetAmount('50000');
    setSavedAmount('5000');
  };

  const handleDeposit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeDepositGoal) return;
    const amt = Number(depositAmount);
    if (!amt || amt <= 0) {
      showToast('Enter a valid deposit amount', 'error');
      return;
    }
    if (depositToGoal(activeDepositGoal.id, amt)) {
      setDepositGoalId(null);
      setDepositAmount('2500');
    }
  };

  return (
    <div className="space-y-6">
      {/* Top KPI Row */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 flex-1 max-w-2xl">
          <div className="bg-white dark:bg-[#151A30] border border-[#E4E7F2] dark:border-white/10 rounded-2xl p-4">
            <p className="text-xs text-slate-500 dark:text-slate-400">Total Saved</p>
            <p className="mt-1 text-xl font-bold font-mono tabular-nums text-[#189E77] dark:text-[#38D9A9]">
              {formatINR(totals.saved, false)}
            </p>
          </div>
          <div className="bg-white dark:bg-[#151A30] border border-[#E4E7F2] dark:border-white/10 rounded-2xl p-4">
            <p className="text-xs text-slate-500 dark:text-slate-400">Combined Target</p>
            <p className="mt-1 text-xl font-bold font-mono tabular-nums text-[#101426] dark:text-white">
              {formatINR(totals.target, false)}
            </p>
          </div>
          <div className="col-span-2 sm:col-span-1 bg-white dark:bg-[#151A30] border border-[#E4E7F2] dark:border-white/10 rounded-2xl p-4">
            <p className="text-xs text-slate-500 dark:text-slate-400">Wallet Available</p>
            <p className="mt-1 text-xl font-bold font-mono tabular-nums text-[#101426] dark:text-white">
              {formatINR(walletBalance, false)}
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => setCreateOpen(true)}
          className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-[#7558F5] hover:bg-[#6344EE] text-white text-sm font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          <span>Create Savings Goal</span>
        </button>
      </div>

      {/* Goals Grid */}
      {goals.length === 0 ? (
        <div className="bg-white dark:bg-[#151A30] border border-[#E4E7F2] dark:border-white/10 rounded-2xl py-16 px-6 text-center">
          <Target className="w-10 h-10 text-[#7558F5] mx-auto" />
          <h3 className="mt-3 text-base font-semibold text-[#101426] dark:text-white">
            No savings goals yet
          </h3>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            Create a target for travel, gadgets, or your emergency fund.
          </p>
          <button
            type="button"
            onClick={() => setCreateOpen(true)}
            className="mt-4 px-4 py-2.5 rounded-xl bg-[#7558F5] text-white text-sm font-semibold cursor-pointer"
          >
            Create First Goal
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {goals.map((goal) => {
            const pct = Math.min(100, Math.round((goal.savedAmount / goal.targetAmount) * 100));
            const completed = goal.savedAmount >= goal.targetAmount;

            return (
              <section
                key={goal.id}
                className="bg-white dark:bg-[#151A30] border border-[#E4E7F2] dark:border-white/10 rounded-2xl p-6 flex flex-col justify-between space-y-5"
              >
                <div>
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="text-xs text-slate-500 dark:text-slate-400">
                        {goal.category} · Due {formatDateShort(goal.deadline)}
                      </p>
                      <h3 className="mt-1 text-base font-semibold text-[#101426] dark:text-white">
                        {goal.title}
                      </h3>
                    </div>
                    <button
                      type="button"
                      onClick={() => deleteGoal(goal.id)}
                      aria-label={`Delete ${goal.title}`}
                      className="p-1.5 rounded-lg text-slate-400 hover:text-rose-500 transition-colors cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>

                  <div className="mt-5">
                    <div className="flex items-baseline justify-between">
                      <span className="text-2xl font-bold font-mono tabular-nums text-[#101426] dark:text-white">
                        {formatINR(goal.savedAmount, false)}
                      </span>
                      <span className="text-xs font-mono tabular-nums text-slate-500 dark:text-slate-400">
                        of {formatINR(goal.targetAmount, false)}
                      </span>
                    </div>

                    <div className="mt-3 h-2.5 w-full rounded-full bg-slate-100 dark:bg-white/10 overflow-hidden">
                      <motion.div
                        initial={{ width: 0 }}
                        animate={{ width: `${pct}%` }}
                        transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
                        className={`h-full rounded-full ${
                          completed ? 'bg-[#38D9A9]' : 'bg-[#7558F5]'
                        }`}
                      />
                    </div>

                    <div className="mt-2 flex items-center justify-between text-xs">
                      <span className="font-semibold text-[#7558F5] dark:text-[#A491FF] font-mono tabular-nums">
                        {pct}% funded
                      </span>
                      <span className="text-slate-500 dark:text-slate-400 font-mono tabular-nums">
                        {completed
                          ? 'Target reached'
                          : `${formatINR(goal.targetAmount - goal.savedAmount, false)} left`}
                      </span>
                    </div>
                  </div>
                </div>

                {completed ? (
                  <div className="py-2.5 px-4 rounded-xl bg-[#38D9A9]/15 text-[#189E77] dark:text-[#38D9A9] text-xs font-semibold flex items-center justify-center gap-1.5">
                    <CheckCircle2 className="w-4 h-4" />
                    <span>Goal Accomplished</span>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => setDepositGoalId(goal.id)}
                    className="w-full inline-flex items-center justify-center gap-1.5 py-2.5 px-4 rounded-xl bg-[#101426] dark:bg-[#7558F5] hover:opacity-90 text-white text-xs font-semibold transition-opacity cursor-pointer"
                  >
                    <span>Add Funds from Wallet</span>
                    <ArrowUpRight className="w-4 h-4" />
                  </button>
                )}
              </section>
            );
          })}
        </div>
      )}

      {/* Create Goal Modal */}
      <Modal
        open={createOpen}
        onClose={() => setCreateOpen(false)}
        title="New Savings Goal"
        subtitle="Set a target amount and deadline to track automatically"
      >
        <form onSubmit={handleCreateGoal} className="space-y-4">
          <div>
            <label
              htmlFor="goal-title"
              className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5"
            >
              Goal Name
            </label>
            <input
              id="goal-title"
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Sony Alpha Camera, Europe Fund"
              className="w-full px-3.5 py-2.5 rounded-xl border border-[#E4E7F2] dark:border-white/15 bg-slate-50 dark:bg-white/5 text-sm text-[#101426] dark:text-white"
              required
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label
                htmlFor="goal-cat"
                className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5"
              >
                Category
              </label>
              <select
                id="goal-cat"
                value={category}
                onChange={(e) => setCategory(e.target.value as SavingsGoal['category'])}
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#E4E7F2] dark:border-white/15 bg-white dark:bg-[#101426] text-sm text-[#101426] dark:text-white"
              >
                <option value="Travel">Travel</option>
                <option value="Tech">Tech</option>
                <option value="Emergency">Emergency</option>
                <option value="Home">Home</option>
                <option value="Education">Education</option>
              </select>
            </div>
            <div>
              <label
                htmlFor="goal-deadline"
                className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5"
              >
                Target Date
              </label>
              <input
                id="goal-deadline"
                type="date"
                value={deadline}
                onChange={(e) => setDeadline(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#E4E7F2] dark:border-white/15 bg-slate-50 dark:bg-white/5 text-sm text-[#101426] dark:text-white"
                required
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label
                htmlFor="goal-target"
                className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5"
              >
                Target Amount (INR)
              </label>
              <input
                id="goal-target"
                type="number"
                min="500"
                value={targetAmount}
                onChange={(e) => setTargetAmount(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#E4E7F2] dark:border-white/15 bg-slate-50 dark:bg-white/5 text-sm font-mono tabular-nums text-[#101426] dark:text-white"
                required
              />
            </div>
            <div>
              <label
                htmlFor="goal-initial"
                className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5"
              >
                Starting Balance (INR)
              </label>
              <input
                id="goal-initial"
                type="number"
                min="0"
                value={savedAmount}
                onChange={(e) => setSavedAmount(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#E4E7F2] dark:border-white/15 bg-slate-50 dark:bg-white/5 text-sm font-mono tabular-nums text-[#101426] dark:text-white"
              />
            </div>
          </div>

          <button
            type="submit"
            className="w-full py-3 rounded-xl bg-[#7558F5] hover:bg-[#6344EE] text-white text-sm font-semibold cursor-pointer"
          >
            Save Goal
          </button>
        </form>
      </Modal>

      {/* Deposit to Goal Modal */}
      <Modal
        open={Boolean(activeDepositGoal)}
        onClose={() => setDepositGoalId(null)}
        title="Contribute to Goal"
        subtitle={activeDepositGoal?.title}
      >
        {activeDepositGoal && (
          <form onSubmit={handleDeposit} className="space-y-4">
            <div>
              <label
                htmlFor="deposit-amt"
                className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5"
              >
                Transfer from Dhanify Wallet ({formatINR(walletBalance, false)} available)
              </label>
              <input
                id="deposit-amt"
                type="number"
                min="100"
                value={depositAmount}
                onChange={(e) => setDepositAmount(e.target.value)}
                className="w-full px-3.5 py-3 rounded-xl border border-[#E4E7F2] dark:border-white/15 bg-slate-50 dark:bg-white/5 text-xl font-bold font-mono tabular-nums text-[#101426] dark:text-white"
                required
              />
              <div className="mt-2.5 flex gap-2">
                {[1000, 2500, 5000].map((preset) => (
                  <button
                    key={preset}
                    type="button"
                    onClick={() => setDepositAmount(String(preset))}
                    className="px-3 py-1.5 rounded-lg border border-[#E4E7F2] dark:border-white/15 text-xs font-mono font-semibold text-slate-700 dark:text-slate-200 hover:border-[#7558F5] cursor-pointer"
                  >
                    +₹{preset.toLocaleString('en-IN')}
                  </button>
                ))}
              </div>
            </div>
            <button
              type="submit"
              className="w-full py-3 rounded-xl bg-[#7558F5] hover:bg-[#6344EE] text-white text-sm font-semibold cursor-pointer"
            >
              Add {formatINR(Number(depositAmount) || 0, false)} to Goal
            </button>
          </form>
        )}
      </Modal>
    </div>
  );
};
