import React from 'react';
import { Check, Download, RotateCcw, ArrowLeft } from 'lucide-react';
import { motion } from 'motion/react';
import { Transaction } from '../types/dhanify';
import { formatDateTime, formatINR, generateReceiptDownload } from '../utils/formatters';
import { useDhanify } from '../context/DhanifyContext';

interface PaymentSuccessViewProps {
  transaction: Transaction;
  onReset: () => void;
  onBackDashboard: () => void;
  actionLabel?: string;
}

export const PaymentSuccessView: React.FC<PaymentSuccessViewProps> = ({
  transaction,
  onReset,
  onBackDashboard,
  actionLabel = 'Make Another Payment',
}) => {
  const { user, showToast } = useDhanify();

  return (
    <div className="max-w-lg mx-auto bg-white dark:bg-[#151A30] border border-[#E4E7F2] dark:border-white/10 rounded-2xl p-6 sm:p-8 text-center">
      <motion.div
        initial={{ scale: 0.6, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ type: 'spring', stiffness: 280, damping: 20 }}
        className="w-20 h-20 mx-auto rounded-full bg-[#38D9A9]/15 flex items-center justify-center"
      >
        <motion.div
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ delay: 0.12, type: 'spring', stiffness: 320, damping: 22 }}
          className="w-14 h-14 rounded-full bg-[#38D9A9] text-[#101426] flex items-center justify-center"
        >
          <Check className="w-8 h-8 stroke-[2.75]" />
        </motion.div>
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.15, duration: 0.2 }}
      >
        <p className="mt-5 text-sm font-semibold text-[#189E77] dark:text-[#38D9A9]">
          Payment Successful
        </p>
        <p className="mt-1.5 text-4xl font-bold font-mono tabular-nums text-[#101426] dark:text-white">
          {formatINR(transaction.amount)}
        </p>
        <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">
          Paid to <span className="font-semibold text-[#101426] dark:text-white">{transaction.counterparty}</span>
        </p>
        <p className="text-xs font-mono text-slate-400 dark:text-slate-500 mt-0.5">
          {transaction.counterpartyHandle}
        </p>
      </motion.div>

      <div className="mt-6 py-4 border-y border-[#E4E7F2] dark:border-white/10 text-left space-y-2.5 text-sm">
        <div className="flex items-center justify-between">
          <span className="text-slate-500 dark:text-slate-400">Transaction ID</span>
          <span className="font-mono text-xs font-semibold text-[#101426] dark:text-white">
            {transaction.referenceId}
          </span>
        </div>
        <div className="flex items-center justify-between">
          <span className="text-slate-500 dark:text-slate-400">Payment Method</span>
          <span className="font-medium text-[#101426] dark:text-white">{transaction.method}</span>
        </div>
        <div className="flex items-center justify-between">
          <span className="text-slate-500 dark:text-slate-400">Date & Time</span>
          <span className="font-medium text-[#101426] dark:text-white">
            {formatDateTime(transaction.date)}
          </span>
        </div>
        {transaction.note && (
          <div className="flex items-center justify-between gap-4">
            <span className="text-slate-500 dark:text-slate-400">Note</span>
            <span className="font-medium text-[#101426] dark:text-white truncate">
              {transaction.note}
            </span>
          </div>
        )}
      </div>

      <div className="mt-6 flex flex-col sm:flex-row gap-3">
        <button
          type="button"
          onClick={() => {
            generateReceiptDownload(transaction, user.upiId);
            showToast(`Receipt ${transaction.referenceId} downloaded`);
          }}
          className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl border border-[#E4E7F2] dark:border-white/15 text-sm font-semibold text-[#101426] dark:text-white hover:bg-slate-50 dark:hover:bg-white/5 transition-colors cursor-pointer"
        >
          <Download className="w-4 h-4" />
          <span>Download Receipt</span>
        </button>
        <button
          type="button"
          onClick={onReset}
          className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[#7558F5] hover:bg-[#6344EE] text-white text-sm font-semibold transition-colors cursor-pointer"
        >
          <RotateCcw className="w-4 h-4" />
          <span>{actionLabel}</span>
        </button>
      </div>

      <button
        type="button"
        onClick={onBackDashboard}
        className="mt-4 inline-flex items-center gap-1.5 text-sm font-medium text-slate-500 hover:text-[#101426] dark:hover:text-white transition-colors cursor-pointer"
      >
        <ArrowLeft className="w-4 h-4" />
        <span>Return to Dashboard</span>
      </button>
    </div>
  );
};
