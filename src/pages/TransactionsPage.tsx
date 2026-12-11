import React, { useMemo, useState } from 'react';
import {
  Search,
  Download,
  CheckCircle2,
  Clock,
  XCircle,
  RefreshCw,
  ArrowUpRight,
  ArrowDownLeft,
} from 'lucide-react';
import { useDhanify } from '../context/DhanifyContext';
import { Transaction, TransactionStatus, TransactionType } from '../types/dhanify';
import { formatDateShort, formatINR, generateReceiptDownload } from '../utils/formatters';
import { UserAvatar } from '../components/UserAvatar';
import { TransactionDetailModal } from '../components/TransactionDetailModal';

type DateRangeFilter = 'all' | '7d' | '30d' | 'month';

export const TransactionsPage: React.FC = () => {
  const { transactions, user, showToast } = useDhanify();

  const [search, setSearch] = useState('');
  const [dateRange, setDateRange] = useState<DateRangeFilter>('all');
  const [typeFilter, setTypeFilter] = useState<'all' | TransactionType>('all');
  const [statusFilter, setStatusFilter] = useState<'all' | TransactionStatus>('all');
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [selectedTxn, setSelectedTxn] = useState<Transaction | null>(null);

  const filtered = useMemo(() => {
    const now = new Date();
    const q = search.trim().toLowerCase();

    return transactions.filter((txn) => {
      if (typeFilter !== 'all' && txn.type !== typeFilter) return false;
      if (statusFilter !== 'all' && txn.status !== statusFilter) return false;

      if (dateRange !== 'all') {
        const d = new Date(txn.date);
        const diffDays = (now.getTime() - d.getTime()) / (1000 * 60 * 60 * 24);
        if (dateRange === '7d' && diffDays > 7) return false;
        if (dateRange === '30d' && diffDays > 30) return false;
        if (
          dateRange === 'month' &&
          (d.getMonth() !== now.getMonth() || d.getFullYear() !== now.getFullYear())
        ) {
          return false;
        }
      }

      if (q) {
        const hay = `${txn.counterparty} ${txn.counterpartyHandle} ${txn.referenceId} ${
          txn.note ?? ''
        } ${txn.category}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }

      return true;
    });
  }, [transactions, search, dateRange, typeFilter, statusFilter]);

  const summary = useMemo(() => {
    return filtered.reduce(
      (acc, t) => {
        if (t.status === 'completed') {
          if (t.type === 'credit') acc.credits += t.amount;
          else acc.debits += t.amount;
        }
        return acc;
      },
      { credits: 0, debits: 0 }
    );
  }, [filtered]);

  const handleRefresh = () => {
    setIsRefreshing(true);
    setTimeout(() => {
      setIsRefreshing(false);
      showToast('Ledger synced', 'info');
    }, 450);
  };

  const resetFilters = () => {
    setSearch('');
    setDateRange('all');
    setTypeFilter('all');
    setStatusFilter('all');
  };

  return (
    <div className="space-y-6">
      {/* Controls & Filters */}
      <section className="bg-white dark:bg-[#151A30] border border-[#E4E7F2] dark:border-white/10 rounded-2xl p-5 space-y-4">
        <div className="flex flex-col lg:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search merchant, contact, UPI ID, or transaction reference"
              aria-label="Search transactions"
              className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-[#E4E7F2] dark:border-white/15 bg-slate-50 dark:bg-white/5 text-sm text-[#101426] dark:text-white placeholder:text-slate-400 focus:outline-none focus:border-[#7558F5]"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <select
              aria-label="Filter by date range"
              value={dateRange}
              onChange={(e) => setDateRange(e.target.value as DateRangeFilter)}
              className="px-3.5 py-2.5 rounded-xl border border-[#E4E7F2] dark:border-white/15 bg-white dark:bg-[#101426] text-sm font-medium text-[#101426] dark:text-white"
            >
              <option value="all">All Dates</option>
              <option value="7d">Last 7 Days</option>
              <option value="30d">Last 30 Days</option>
              <option value="month">This Month</option>
            </select>

            <select
              aria-label="Filter by status"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value as 'all' | TransactionStatus)}
              className="px-3.5 py-2.5 rounded-xl border border-[#E4E7F2] dark:border-white/15 bg-white dark:bg-[#101426] text-sm font-medium text-[#101426] dark:text-white"
            >
              <option value="all">All Statuses</option>
              <option value="completed">Completed</option>
              <option value="pending">Pending</option>
              <option value="failed">Failed</option>
            </select>

            <div className="flex items-center gap-1 p-1 bg-slate-100 dark:bg-white/5 rounded-xl">
              {(['all', 'debit', 'credit'] as const).map((t) => (
                <button
                  key={t}
                  type="button"
                  onClick={() => setTypeFilter(t)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold capitalize transition-colors cursor-pointer ${
                    typeFilter === t
                      ? 'bg-white dark:bg-[#7558F5] text-[#101426] dark:text-white shadow-xs'
                      : 'text-slate-600 dark:text-slate-300 hover:text-[#101426] dark:hover:text-white'
                  }`}
                >
                  {t}
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={handleRefresh}
              aria-label="Sync transactions"
              className="p-2.5 rounded-xl border border-[#E4E7F2] dark:border-white/15 text-slate-600 dark:text-slate-300 hover:text-[#7558F5] transition-colors cursor-pointer"
            >
              <RefreshCw className={`w-4 h-4 ${isRefreshing ? 'animate-spin' : ''}`} />
            </button>
          </div>
        </div>

        {/* Summary Strip */}
        <div className="pt-3 border-t border-[#E4E7F2] dark:border-white/10 flex flex-wrap items-center justify-between gap-4 text-xs sm:text-sm">
          <p className="text-slate-500 dark:text-slate-400">
            Showing <span className="font-semibold text-[#101426] dark:text-white">{filtered.length}</span> transactions
          </p>
          <div className="flex items-center gap-5">
            <span className="inline-flex items-center gap-1.5 font-mono tabular-nums text-[#189E77] dark:text-[#38D9A9] font-semibold">
              <ArrowDownLeft className="w-4 h-4" />
              Credits: {formatINR(summary.credits, false)}
            </span>
            <span className="inline-flex items-center gap-1.5 font-mono tabular-nums text-[#101426] dark:text-white font-semibold">
              <ArrowUpRight className="w-4 h-4 text-[#7558F5]" />
              Debits: {formatINR(summary.debits, false)}
            </span>
          </div>
        </div>
      </section>

      {/* Transactions Ledger */}
      <section className="bg-white dark:bg-[#151A30] border border-[#E4E7F2] dark:border-white/10 rounded-2xl overflow-hidden">
        {isRefreshing ? (
          <div className="divide-y divide-[#E4E7F2] dark:divide-white/10 p-5 space-y-3">
            {[1, 2, 3, 4, 5].map((row) => (
              <div key={row} className="h-14 rounded-xl bg-slate-100 dark:bg-white/5 animate-pulse" />
            ))}
          </div>
        ) : filtered.length === 0 ? (
          <div className="py-16 px-6 text-center">
            <p className="text-base font-semibold text-[#101426] dark:text-white">
              No matching transactions
            </p>
            <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
              Adjust your search terms or reset filters to view your full ledger.
            </p>
            <button
              type="button"
              onClick={resetFilters}
              className="mt-4 px-4 py-2 rounded-xl bg-[#7558F5] text-white text-sm font-semibold cursor-pointer"
            >
              Clear Filters
            </button>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-[#E4E7F2] dark:border-white/10 text-xs font-semibold text-slate-500 dark:text-slate-400">
                  <th className="py-3.5 px-5">Counterparty</th>
                  <th className="py-3.5 px-4 hidden md:table-cell">Date</th>
                  <th className="py-3.5 px-4 hidden lg:table-cell">Method</th>
                  <th className="py-3.5 px-4">Status</th>
                  <th className="py-3.5 px-4 text-right">Amount</th>
                  <th className="py-3.5 px-5 text-right">Receipt</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E4E7F2] dark:divide-white/10 text-sm">
                {filtered.map((txn) => {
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
                    <tr
                      key={txn.id}
                      onClick={() => setSelectedTxn(txn)}
                      className="hover:bg-slate-50/80 dark:hover:bg-white/[0.03] transition-colors cursor-pointer"
                    >
                      <td className="py-3.5 px-5">
                        <div className="flex items-center gap-3 min-w-0">
                          <UserAvatar
                            src={txn.avatar}
                            name={txn.counterparty}
                            initials={txn.initials}
                            size="sm"
                          />
                          <div className="min-w-0">
                            <p className="font-semibold text-[#101426] dark:text-white truncate">
                              {txn.counterparty}
                            </p>
                            <p className="text-xs text-slate-500 dark:text-slate-400 truncate">
                              {txn.category} · <span className="font-mono">{txn.referenceId}</span>
                            </p>
                          </div>
                        </div>
                      </td>
                      <td className="py-3.5 px-4 hidden md:table-cell text-slate-600 dark:text-slate-300 whitespace-nowrap">
                        {formatDateShort(txn.date)}
                      </td>
                      <td className="py-3.5 px-4 hidden lg:table-cell text-slate-600 dark:text-slate-300 whitespace-nowrap">
                        {txn.method}
                      </td>
                      <td className="py-3.5 px-4 whitespace-nowrap">
                        <span className={`inline-flex items-center gap-1.5 text-xs font-semibold ${statusColor}`}>
                          <StatusIcon className="w-3.5 h-3.5" />
                          <span className="capitalize">{txn.status}</span>
                        </span>
                      </td>
                      <td className="py-3.5 px-4 text-right whitespace-nowrap">
                        <span
                          className={`font-mono tabular-nums font-bold ${
                            isCredit
                              ? 'text-[#189E77] dark:text-[#38D9A9]'
                              : 'text-[#101426] dark:text-white'
                          }`}
                        >
                          {isCredit ? '+' : '-'}
                          {formatINR(txn.amount)}
                        </span>
                      </td>
                      <td className="py-3.5 px-5 text-right whitespace-nowrap">
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            generateReceiptDownload(txn, user.upiId);
                            showToast(`Receipt ${txn.referenceId} downloaded`);
                          }}
                          aria-label={`Download receipt for ${txn.counterparty}`}
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-[#E4E7F2] dark:border-white/15 text-xs font-semibold text-slate-600 dark:text-slate-300 hover:border-[#7558F5] hover:text-[#7558F5] transition-colors cursor-pointer"
                        >
                          <Download className="w-3.5 h-3.5" />
                          <span className="hidden sm:inline">Receipt</span>
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>

      <TransactionDetailModal
        transaction={selectedTxn}
        onClose={() => setSelectedTxn(null)}
      />
    </div>
  );
};
