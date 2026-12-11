import React from 'react';
import { CheckCircle2, Clock, XCircle, Download, Printer } from 'lucide-react';
import { Transaction } from '../types/dhanify';
import { formatDateTime, formatINR, generateReceiptDownload } from '../utils/formatters';
import { useDhanify } from '../context/DhanifyContext';
import { Modal } from './Modal';
import { UserAvatar } from './UserAvatar';

interface TransactionDetailModalProps {
  transaction: Transaction | null;
  onClose: () => void;
}

export const TransactionDetailModal: React.FC<TransactionDetailModalProps> = ({
  transaction,
  onClose,
}) => {
  const { user, showToast } = useDhanify();

  if (!transaction) return null;

  const isCredit = transaction.type === 'credit';

  const statusMeta =
    transaction.status === 'completed'
      ? { label: 'Completed', icon: CheckCircle2, color: 'text-[#189E77] dark:text-[#38D9A9]' }
      : transaction.status === 'pending'
        ? { label: 'Pending', icon: Clock, color: 'text-amber-600 dark:text-amber-400' }
        : { label: 'Failed', icon: XCircle, color: 'text-rose-600 dark:text-rose-400' };

  const StatusIcon = statusMeta.icon;

  const handleDownload = () => {
    generateReceiptDownload(transaction, user.upiId);
    showToast(`Receipt ${transaction.referenceId} downloaded`);
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <Modal
      open={Boolean(transaction)}
      onClose={onClose}
      title="Transaction Details"
      subtitle={`Reference ${transaction.referenceId}`}
    >
      <div className="space-y-6">
        <div className="flex flex-col items-center text-center pb-5 border-b border-[#E4E7F2] dark:border-white/10">
          <UserAvatar
            src={transaction.avatar}
            name={transaction.counterparty}
            initials={transaction.initials}
            size="xl"
          />
          <h3 className="mt-3 text-lg font-semibold text-[#101426] dark:text-white">
            {transaction.counterparty}
          </h3>
          <p className="text-xs font-mono text-slate-500 dark:text-slate-400">
            {transaction.counterpartyHandle}
          </p>
          <p
            className={`mt-4 text-3xl font-bold font-mono tabular-nums ${
              isCredit ? 'text-[#189E77] dark:text-[#38D9A9]' : 'text-[#101426] dark:text-white'
            }`}
          >
            {isCredit ? '+' : '-'}
            {formatINR(transaction.amount)}
          </p>
          <div className={`mt-2 inline-flex items-center gap-1.5 text-xs font-semibold ${statusMeta.color}`}>
            <StatusIcon className="w-4 h-4" />
            <span>{statusMeta.label}</span>
          </div>
        </div>

        <dl className="grid grid-cols-2 gap-y-4 gap-x-6 text-sm">
          <div>
            <dt className="text-xs text-slate-500 dark:text-slate-400">Transaction ID</dt>
            <dd className="mt-0.5 font-mono text-xs font-medium text-[#101426] dark:text-white">
              {transaction.referenceId}
            </dd>
          </div>
          <div>
            <dt className="text-xs text-slate-500 dark:text-slate-400">Date & Time</dt>
            <dd className="mt-0.5 font-medium text-[#101426] dark:text-white">
              {formatDateTime(transaction.date)}
            </dd>
          </div>
          <div>
            <dt className="text-xs text-slate-500 dark:text-slate-400">Payment Method</dt>
            <dd className="mt-0.5 font-medium text-[#101426] dark:text-white">
              {transaction.method}
            </dd>
          </div>
          <div>
            <dt className="text-xs text-slate-500 dark:text-slate-400">Category</dt>
            <dd className="mt-0.5 font-medium text-[#101426] dark:text-white">
              {transaction.category}
            </dd>
          </div>
          {transaction.note && (
            <div className="col-span-2">
              <dt className="text-xs text-slate-500 dark:text-slate-400">Payment Note</dt>
              <dd className="mt-0.5 font-medium text-[#101426] dark:text-white">
                {transaction.note}
              </dd>
            </div>
          )}
        </dl>

        <div className="pt-2 flex flex-col sm:flex-row gap-3">
          <button
            type="button"
            onClick={handleDownload}
            className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[#7558F5] hover:bg-[#6344EE] text-white text-sm font-semibold transition-colors cursor-pointer"
          >
            <Download className="w-4 h-4" />
            <span>Download Receipt</span>
          </button>
          <button
            type="button"
            onClick={handlePrint}
            className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl border border-[#E4E7F2] dark:border-white/15 text-[#101426] dark:text-white hover:bg-slate-50 dark:hover:bg-white/5 text-sm font-semibold transition-colors cursor-pointer"
          >
            <Printer className="w-4 h-4" />
            <span>Print</span>
          </button>
        </div>

        <p className="text-[11px] text-center text-slate-400 dark:text-slate-500">
          Simulated payment record generated inside the Dhanify prototype.
        </p>
      </div>
    </Modal>
  );
};
