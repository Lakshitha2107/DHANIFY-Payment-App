import React, { useMemo, useState } from 'react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
} from 'recharts';
import {
  Repeat,
  Plus,
  Pause,
  Play,
  Trash2,
  TrendingUp,
  Lightbulb,
} from 'lucide-react';
import { useDhanify } from '../context/DhanifyContext';
import { MONTHLY_CHART_BASELINE } from '../data/demoData';
import { ExpenseCategory } from '../types/dhanify';
import { formatDateShort, formatINR, formatINRCompact } from '../utils/formatters';
import { Modal } from '../components/Modal';

const PIE_COLORS = ['#7558F5', '#38D9A9', '#0EA5E9', '#F59E0B', '#EC4899', '#6366F1'];

export const AnalyticsPage: React.FC = () => {
  const {
    transactions,
    subscriptions,
    paymentMethods,
    toggleSubscriptionStatus,
    addSubscription,
    removeSubscription,
    showToast,
  } = useDhanify();

  const [range, setRange] = useState<'3M' | '6M' | '1Y'>('6M');
  const [addSubOpen, setAddSubOpen] = useState(false);
  const [subName, setSubName] = useState('');
  const [subPlan, setSubPlan] = useState('Monthly Standard');
  const [subAmount, setSubAmount] = useState('299');
  const [subMethod, setSubMethod] = useState(paymentMethods[0].name);

  const {
    monthlySeries,
    weeklyComparison,
    categoryPieData,
    totalDebits,
    avgMonthlySpend,
    activeSubscriptionsBurn,
  } = useMemo(() => {
    const now = new Date();
    const currentMonthSpent = transactions
      .filter((t) => {
        const d = new Date(t.date);
        return (
          t.type === 'debit' &&
          t.status === 'completed' &&
          d.getMonth() === now.getMonth() &&
          d.getFullYear() === now.getFullYear()
        );
      })
      .reduce((acc, t) => acc + t.amount, 0);

    const currentMonthIncome = transactions
      .filter((t) => {
        const d = new Date(t.date);
        return (
          t.type === 'credit' &&
          t.status === 'completed' &&
          d.getMonth() === now.getMonth() &&
          d.getFullYear() === now.getFullYear()
        );
      })
      .reduce((acc, t) => acc + t.amount, 0);

    const full6M = [
      ...MONTHLY_CHART_BASELINE,
      {
        month: now.toLocaleDateString('en-IN', { month: 'short' }),
        spent: Math.round(currentMonthSpent),
        income: Math.round(currentMonthIncome || 95000),
      },
    ];

    const series =
      range === '3M'
        ? full6M.slice(-3)
        : range === '1Y'
          ? [
              { month: 'Jan', spent: 26400, income: 88000 },
              { month: 'Feb', spent: 29100, income: 88000 },
              { month: 'Mar', spent: 31800, income: 90000 },
              { month: 'Apr', spent: 27900, income: 90000 },
              { month: 'May', spent: 35400, income: 92000 },
              { month: 'Jun', spent: 30200, income: 92000 },
              ...full6M,
            ]
          : full6M;

    const weekly = [
      { day: 'Mon', thisWeek: 840, lastWeek: 620 },
      { day: 'Tue', thisWeek: 1345, lastWeek: 1120 },
      { day: 'Wed', thisWeek: 460, lastWeek: 890 },
      { day: 'Thu', thisWeek: 2150, lastWeek: 1480 },
      { day: 'Fri', thisWeek: 1890, lastWeek: 2640 },
      { day: 'Sat', thisWeek: 3420, lastWeek: 2980 },
      { day: 'Sun', thisWeek: 1120, lastWeek: 1540 },
    ];

    const catMap: Record<string, number> = {};
    transactions
      .filter((t) => t.type === 'debit' && t.status === 'completed')
      .forEach((t) => {
        catMap[t.category] = (catMap[t.category] ?? 0) + t.amount;
      });

    const pie = Object.entries(catMap)
      .map(([name, value]) => ({ name, value }))
      .sort((a, b) => b.value - a.value);

    const debitsSum = pie.reduce((acc, p) => acc + p.value, 0);
    const avgSpend = Math.round(
      series.reduce((acc, m) => acc + m.spent, 0) / Math.max(1, series.length)
    );

    const subBurn = subscriptions
      .filter((s) => s.status === 'active')
      .reduce((acc, s) => acc + s.amount, 0);

    return {
      monthlySeries: series,
      weeklyComparison: weekly,
      categoryPieData: pie,
      totalDebits: debitsSum,
      avgMonthlySpend: avgSpend,
      activeSubscriptionsBurn: subBurn,
    };
  }, [transactions, subscriptions, range]);

  const handleAddSub = (e: React.FormEvent) => {
    e.preventDefault();
    const numeric = Number(subAmount);
    if (!subName.trim() || !numeric || numeric <= 0) {
      showToast('Provide a valid service name and amount', 'error');
      return;
    }
    const nextDate = new Date();
    nextDate.setDate(nextDate.getDate() + 18);

    addSubscription({
      name: subName.trim(),
      plan: subPlan.trim() || 'Monthly Plan',
      category: 'Entertainment' as ExpenseCategory,
      amount: numeric,
      billingCycle: 'Monthly',
      nextBillingDate: nextDate.toISOString().split('T')[0],
      status: 'active',
      paymentMethod: subMethod,
      color: '#7558F5',
    });
    setAddSubOpen(false);
    setSubName('');
    setSubAmount('299');
  };

  return (
    <div className="space-y-6">
      {/* Top Smart Insights KPI Row */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white dark:bg-[#151A30] border border-[#E4E7F2] dark:border-white/10 rounded-2xl p-5">
          <p className="text-xs text-slate-500 dark:text-slate-400">Average Monthly Outflow</p>
          <p className="mt-1.5 text-2xl font-bold font-mono tabular-nums text-[#101426] dark:text-white">
            {formatINR(avgMonthlySpend, false)}
          </p>
          <p className="mt-1 text-xs text-[#189E77] dark:text-[#38D9A9] inline-flex items-center gap-1">
            <TrendingUp className="w-3.5 h-3.5" />
            <span>6.4% lower than Q3 average</span>
          </p>
        </div>

        <div className="bg-white dark:bg-[#151A30] border border-[#E4E7F2] dark:border-white/10 rounded-2xl p-5">
          <p className="text-xs text-slate-500 dark:text-slate-400">Active Subscriptions</p>
          <p className="mt-1.5 text-2xl font-bold font-mono tabular-nums text-[#101426] dark:text-white">
            {formatINR(activeSubscriptionsBurn, false)}
            <span className="text-xs font-sans font-normal text-slate-400"> / mo</span>
          </p>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            {subscriptions.filter((s) => s.status === 'active').length} active auto-pay mandates
          </p>
        </div>

        <div className="bg-white dark:bg-[#151A30] border border-[#E4E7F2] dark:border-white/10 rounded-2xl p-5">
          <div className="flex items-center gap-1.5 text-xs text-[#7558F5] font-semibold">
            <Lightbulb className="w-3.5 h-3.5" />
            <span>Smart Insight</span>
          </div>
          <p className="mt-1.5 text-sm font-semibold text-[#101426] dark:text-white leading-snug">
            Dining & coffee spend peaks on Saturdays (+42%). Setting a ₹2,500 weekend cap saves ~₹3,200/mo.
          </p>
        </div>
      </div>

      {/* Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Monthly Spending Comparison */}
        <section className="lg:col-span-7 bg-white dark:bg-[#151A30] border border-[#E4E7F2] dark:border-white/10 rounded-2xl p-6">
          <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
            <div>
              <h2 className="text-base font-semibold text-[#101426] dark:text-white">
                Monthly Cashflow & Spending
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                Income vs expenditure trends
              </p>
            </div>
            <div className="flex items-center gap-1 p-1 bg-slate-100 dark:bg-white/5 rounded-xl">
              {(['3M', '6M', '1Y'] as const).map((r) => (
                <button
                  key={r}
                  type="button"
                  onClick={() => setRange(r)}
                  className={`px-3 py-1 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                    range === r
                      ? 'bg-white dark:bg-[#7558F5] text-[#101426] dark:text-white shadow-xs'
                      : 'text-slate-500 dark:text-slate-300'
                  }`}
                >
                  {r}
                </button>
              ))}
            </div>
          </div>

          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={monthlySeries} margin={{ top: 8, right: 8, left: -12, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E4E7F2" strokeOpacity={0.5} />
                <XAxis dataKey="month" axisLine={false} tickLine={false} tick={{ fill: '#64748B', fontSize: 12 }} />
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
                    border: 'none',
                    borderRadius: '12px',
                    color: '#fff',
                    fontSize: '12px',
                  }}
                />
                <Bar dataKey="income" fill="#38D9A9" radius={[6, 6, 0, 0]} maxBarSize={24} />
                <Bar dataKey="spent" fill="#7558F5" radius={[6, 6, 0, 0]} maxBarSize={24} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </section>

        {/* Category Donut Chart */}
        <section className="lg:col-span-5 bg-white dark:bg-[#151A30] border border-[#E4E7F2] dark:border-white/10 rounded-2xl p-6">
          <h2 className="text-base font-semibold text-[#101426] dark:text-white">
            Expense Categorization
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            Automatic classification across {formatINR(totalDebits, false)}
          </p>

          <div className="h-52 w-full mt-2">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={categoryPieData}
                  dataKey="value"
                  nameKey="name"
                  cx="50%"
                  cy="50%"
                  innerRadius={52}
                  outerRadius={80}
                  paddingAngle={3}
                >
                  {categoryPieData.map((entry, idx) => (
                    <Cell key={entry.name} fill={PIE_COLORS[idx % PIE_COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip
                  formatter={(val: unknown) => formatINR(Number(val ?? 0), false)}
                  contentStyle={{
                    backgroundColor: '#101426',
                    border: 'none',
                    borderRadius: '12px',
                    color: '#fff',
                    fontSize: '12px',
                  }}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>

          <div className="space-y-2 mt-2">
            {categoryPieData.slice(0, 5).map((cat, idx) => (
              <div key={cat.name} className="flex items-center justify-between text-xs">
                <div className="flex items-center gap-2 min-w-0">
                  <span
                    className="w-2.5 h-2.5 rounded-xs shrink-0"
                    style={{ backgroundColor: PIE_COLORS[idx % PIE_COLORS.length] }}
                  />
                  <span className="font-medium text-slate-700 dark:text-slate-200 truncate">
                    {cat.name}
                  </span>
                </div>
                <span className="font-mono tabular-nums font-semibold text-[#101426] dark:text-white">
                  {formatINR(cat.value, false)}
                </span>
              </div>
            ))}
          </div>
        </section>
      </div>

      {/* Weekly Spending Comparison */}
      <section className="bg-white dark:bg-[#151A30] border border-[#E4E7F2] dark:border-white/10 rounded-2xl p-6">
        <div className="flex flex-wrap items-center justify-between gap-4 mb-5">
          <div>
            <h2 className="text-base font-semibold text-[#101426] dark:text-white">
              Weekly Spending Comparison
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              This week vs previous week daily outflow
            </p>
          </div>
          <div className="flex items-center gap-4 text-xs">
            <span className="inline-flex items-center gap-1.5 font-medium text-slate-600 dark:text-slate-300">
              <span className="w-2.5 h-2.5 rounded-xs bg-[#7558F5]" />
              This Week
            </span>
            <span className="inline-flex items-center gap-1.5 font-medium text-slate-600 dark:text-slate-300">
              <span className="w-2.5 h-2.5 rounded-xs bg-slate-300 dark:bg-slate-600" />
              Last Week
            </span>
          </div>
        </div>

        <div className="h-56 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={weeklyComparison} margin={{ top: 5, right: 8, left: -12, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E4E7F2" strokeOpacity={0.5} />
              <XAxis dataKey="day" axisLine={false} tickLine={false} tick={{ fill: '#64748B', fontSize: 12 }} />
              <YAxis
                axisLine={false}
                tickLine={false}
                tickFormatter={(v) => `₹${v}`}
                tick={{ fill: '#64748B', fontSize: 11 }}
              />
              <Tooltip
                formatter={(value: unknown, name: unknown) => [
                  formatINR(Number(value ?? 0), false),
                  name === 'thisWeek' ? 'This Week' : 'Last Week',
                ]}
                contentStyle={{
                  backgroundColor: '#101426',
                  border: 'none',
                  borderRadius: '12px',
                  color: '#fff',
                  fontSize: '12px',
                }}
              />
              <Bar dataKey="lastWeek" fill="#CBD5E1" radius={[5, 5, 0, 0]} maxBarSize={20} />
              <Bar dataKey="thisWeek" fill="#7558F5" radius={[5, 5, 0, 0]} maxBarSize={20} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </section>

      {/* Subscription Manager */}
      <section className="bg-white dark:bg-[#151A30] border border-[#E4E7F2] dark:border-white/10 rounded-2xl p-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-5">
          <div className="flex items-start gap-3">
            <div className="w-10 h-10 rounded-xl bg-[#7558F5]/10 text-[#7558F5] flex items-center justify-center shrink-0">
              <Repeat className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base font-semibold text-[#101426] dark:text-white">
                Subscription Manager
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                Recurring UPI AutoPay mandates · Active spend {formatINR(activeSubscriptionsBurn, false)}/month
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setAddSubOpen(true)}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#7558F5] hover:bg-[#6344EE] text-white text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Add Subscription</span>
          </button>
        </div>

        <div className="divide-y divide-[#E4E7F2] dark:divide-white/10">
          {subscriptions.map((sub) => (
            <div
              key={sub.id}
              className="py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
            >
              <div className="flex items-center gap-3.5 min-w-0">
                <div
                  style={{ backgroundColor: sub.color }}
                  className="w-10 h-10 rounded-xl text-white font-bold text-sm flex items-center justify-center shrink-0"
                >
                  {sub.name.slice(0, 2).toUpperCase()}
                </div>
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-[#101426] dark:text-white truncate">
                    {sub.name} · <span className="font-normal text-slate-500 dark:text-slate-400">{sub.plan}</span>
                  </p>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                    Next billing {formatDateShort(sub.nextBillingDate)} · {sub.paymentMethod} ·{' '}
                    <span
                      className={
                        sub.status === 'active'
                          ? 'text-[#189E77] dark:text-[#38D9A9] font-semibold'
                          : 'text-amber-600 dark:text-amber-400 font-semibold'
                      }
                    >
                      {sub.status === 'active' ? 'Active' : 'Paused'}
                    </span>
                  </p>
                </div>
              </div>

              <div className="flex items-center justify-between sm:justify-end gap-3 shrink-0">
                <span className="text-sm font-bold font-mono tabular-nums text-[#101426] dark:text-white">
                  {formatINR(sub.amount, false)}
                  <span className="text-xs font-sans font-normal text-slate-400">/{sub.billingCycle.toLowerCase()}</span>
                </span>
                <button
                  type="button"
                  onClick={() => toggleSubscriptionStatus(sub.id)}
                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-[#E4E7F2] dark:border-white/15 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:border-[#7558F5] cursor-pointer"
                >
                  {sub.status === 'active' ? (
                    <>
                      <Pause className="w-3.5 h-3.5" />
                      <span>Pause</span>
                    </>
                  ) : (
                    <>
                      <Play className="w-3.5 h-3.5" />
                      <span>Resume</span>
                    </>
                  )}
                </button>
                <button
                  type="button"
                  onClick={() => removeSubscription(sub.id)}
                  aria-label={`Cancel ${sub.name}`}
                  className="p-1.5 rounded-lg text-slate-400 hover:text-rose-500 transition-colors cursor-pointer"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Add Subscription Modal */}
      <Modal
        open={addSubOpen}
        onClose={() => setAddSubOpen(false)}
        title="Track New Subscription"
        subtitle="Add a recurring payment to your monthly ledger"
      >
        <form onSubmit={handleAddSub} className="space-y-4">
          <div>
            <label
              htmlFor="sub-name"
              className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5"
            >
              Service Name
            </label>
            <input
              id="sub-name"
              type="text"
              value={subName}
              onChange={(e) => setSubName(e.target.value)}
              placeholder="e.g. Adobe Creative Cloud, iCloud+"
              className="w-full px-3.5 py-2.5 rounded-xl border border-[#E4E7F2] dark:border-white/15 bg-slate-50 dark:bg-white/5 text-sm text-[#101426] dark:text-white"
              required
            />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label
                htmlFor="sub-plan"
                className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5"
              >
                Plan Label
              </label>
              <input
                id="sub-plan"
                type="text"
                value={subPlan}
                onChange={(e) => setSubPlan(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#E4E7F2] dark:border-white/15 bg-slate-50 dark:bg-white/5 text-sm text-[#101426] dark:text-white"
              />
            </div>
            <div>
              <label
                htmlFor="sub-amount"
                className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5"
              >
                Monthly Amount (INR)
              </label>
              <input
                id="sub-amount"
                type="number"
                min="1"
                value={subAmount}
                onChange={(e) => setSubAmount(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#E4E7F2] dark:border-white/15 bg-slate-50 dark:bg-white/5 text-sm font-mono tabular-nums text-[#101426] dark:text-white"
                required
              />
            </div>
          </div>
          <div>
            <label
              htmlFor="sub-method"
              className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5"
            >
              AutoPay Method
            </label>
            <select
              id="sub-method"
              value={subMethod}
              onChange={(e) => setSubMethod(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-[#E4E7F2] dark:border-white/15 bg-white dark:bg-[#101426] text-sm text-[#101426] dark:text-white"
            >
              {paymentMethods.map((pm) => (
                <option key={pm.id} value={pm.name}>
                  {pm.name}
                </option>
              ))}
            </select>
          </div>
          <button
            type="submit"
            className="w-full py-3 rounded-xl bg-[#7558F5] hover:bg-[#6344EE] text-white text-sm font-semibold cursor-pointer"
          >
            Save Subscription
          </button>
        </form>
      </Modal>
    </div>
  );
};
