import React, { useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Camera,
  Upload,
  QrCode,
  ShieldCheck,
  ArrowLeft,
  Store,
  Flashlight,
} from 'lucide-react';
import { useDhanify } from '../context/DhanifyContext';
import { ExpenseCategory, Transaction } from '../types/dhanify';
import { formatINR } from '../utils/formatters';
import { PaymentSuccessView } from '../components/PaymentSuccessView';

interface ScannedMerchant {
  name: string;
  handle: string;
  suggestedAmount: string;
  category: ExpenseCategory;
  note: string;
}

const SIMULATED_QR_PRESETS: ScannedMerchant[] = [
  {
    name: 'Blue Tokai Coffee Roasters',
    handle: 'bluetokai@razorpay',
    suggestedAmount: '380',
    category: 'Food & Dining',
    note: 'Counter QR Checkout',
  },
  {
    name: 'Zepto Instant Mart',
    handle: 'zepto.pay@okaxis',
    suggestedAmount: '1120',
    category: 'Shopping',
    note: 'Order #ZP-8834',
  },
  {
    name: 'Third Wave Coffee',
    handle: 'thirdwave@icici',
    suggestedAmount: '540',
    category: 'Food & Dining',
    note: 'Indiranagar 100ft Rd',
  },
  {
    name: 'Namma Metro QR Ticket',
    handle: 'bmrcl.upi@sbi',
    suggestedAmount: '60',
    category: 'Travel & Commute',
    note: 'MG Road to Indiranagar',
  },
];

export const ScanPayPage: React.FC = () => {
  const { paymentMethods, walletBalance, upiLiteBalance, sendPayment, showToast } = useDhanify();
  const navigate = useNavigate();
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const [cameraGranted, setCameraGranted] = useState(true);
  const [torchOn, setTorchOn] = useState(false);
  const [scanningState, setScanningState] = useState<'idle' | 'scanning' | 'confirm' | 'success'>(
    'idle'
  );
  const [uploadedPreview, setUploadedPreview] = useState<string | null>(null);
  const [scannedTarget, setScannedTarget] = useState<ScannedMerchant | null>(null);
  const [amount, setAmount] = useState('');
  const [note, setNote] = useState('');
  const [selectedMethod, setSelectedMethod] = useState(paymentMethods[0].name);
  const [completedTxn, setCompletedTxn] = useState<Transaction | null>(null);

  const triggerSimulatedScan = (merchant: ScannedMerchant) => {
    setScanningState('scanning');
    setTimeout(() => {
      setScannedTarget(merchant);
      setAmount(merchant.suggestedAmount);
      setNote(merchant.note);
      setScanningState('confirm');
      showToast(`QR verified: ${merchant.name}`, 'info');
    }, 650);
  };

  const handleUploadQr = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      setUploadedPreview(String(reader.result));
      const matched = SIMULATED_QR_PRESETS[1];
      triggerSimulatedScan({
        ...matched,
        name: file.name.toLowerCase().includes('coffee')
          ? 'Blue Tokai Coffee Roasters'
          : matched.name,
        note: `Decoded from ${file.name}`,
      });
    };
    reader.readAsDataURL(file);
  };

  const handleConfirmPay = (e: React.FormEvent) => {
    e.preventDefault();
    if (!scannedTarget) return;
    const numeric = Number(amount);
    if (!numeric || numeric <= 0) {
      showToast('Enter a valid amount to pay', 'error');
      return;
    }
    if (selectedMethod === 'Dhanify Wallet' && numeric > walletBalance) {
      showToast('Insufficient wallet balance. Choose a linked bank account.', 'error');
      return;
    }
    if (selectedMethod === 'Dhanify UPI Lite') {
      if (numeric > 500) {
        showToast('Dhanify UPI Lite supports instant payments up to ₹500', 'error');
        return;
      }
      if (numeric > upiLiteBalance) {
        showToast('Insufficient UPI Lite balance. Load Lite or pick Wallet.', 'error');
        return;
      }
    }

    const txn = sendPayment({
      recipientName: scannedTarget.name,
      recipientHandle: scannedTarget.handle,
      amount: numeric,
      method: selectedMethod,
      category: scannedTarget.category,
      note: note.trim() || 'QR Merchant Payment',
    });
    setCompletedTxn(txn);
    setScanningState('success');
    showToast(`Paid ${formatINR(numeric, false)} to ${scannedTarget.name}`);
  };

  const resetScanner = () => {
    setScanningState('idle');
    setScannedTarget(null);
    setUploadedPreview(null);
    setAmount('');
    setNote('');
    setCompletedTxn(null);
  };

  if (scanningState === 'success' && completedTxn) {
    return (
      <PaymentSuccessView
        transaction={completedTxn}
        onReset={resetScanner}
        onBackDashboard={() => navigate('/')}
        actionLabel="Scan Another QR"
      />
    );
  }

  if (scanningState === 'confirm' && scannedTarget) {
    return (
      <div className="max-w-lg mx-auto bg-white dark:bg-[#151A30] border border-[#E4E7F2] dark:border-white/10 rounded-2xl p-6 sm:p-8">
        <button
          type="button"
          onClick={resetScanner}
          className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-500 hover:text-[#101426] dark:hover:text-white transition-colors cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Scanner</span>
        </button>

        <div className="mt-5 flex items-center gap-3.5 pb-5 border-b border-[#E4E7F2] dark:border-white/10">
          <div className="w-12 h-12 rounded-2xl bg-[#7558F5]/12 text-[#7558F5] flex items-center justify-center shrink-0">
            <Store className="w-6 h-6" />
          </div>
          <div className="min-w-0">
            <h2 className="text-lg font-semibold text-[#101426] dark:text-white truncate">
              {scannedTarget.name}
            </h2>
            <p className="text-xs font-mono text-slate-500 dark:text-slate-400 truncate">
              {scannedTarget.handle} · {scannedTarget.category}
            </p>
          </div>
        </div>

        <form onSubmit={handleConfirmPay} className="mt-6 space-y-5">
          <div>
            <label
              htmlFor="qr-pay-amount"
              className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5"
            >
              Payment Amount (INR)
            </label>
            <div className="relative">
              <span className="absolute left-4 top-1/2 -translate-y-1/2 text-2xl font-bold text-slate-400">
                ₹
              </span>
              <input
                id="qr-pay-amount"
                type="number"
                min="1"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                className="w-full pl-10 pr-4 py-3.5 rounded-xl border border-[#E4E7F2] dark:border-white/15 bg-slate-50 dark:bg-white/5 text-3xl font-bold font-mono tabular-nums text-[#101426] dark:text-white focus:outline-none focus:border-[#7558F5]"
                required
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="qr-pay-note"
              className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5"
            >
              Note
            </label>
            <input
              id="qr-pay-note"
              type="text"
              value={note}
              onChange={(e) => setNote(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-[#E4E7F2] dark:border-white/15 bg-slate-50 dark:bg-white/5 text-sm text-[#101426] dark:text-white focus:outline-none focus:border-[#7558F5]"
            />
          </div>

          <div>
            <label
              htmlFor="qr-pay-method"
              className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5"
            >
              Payment Method
            </label>
            <select
              id="qr-pay-method"
              value={selectedMethod}
              onChange={(e) => setSelectedMethod(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-[#E4E7F2] dark:border-white/15 bg-white dark:bg-[#101426] text-sm font-medium text-[#101426] dark:text-white"
            >
              {paymentMethods.map((pm) => (
                <option key={pm.id} value={pm.name}>
                  {pm.name} ({pm.accountMask})
                </option>
              ))}
            </select>
          </div>

          <button
            type="submit"
            className="w-full py-3.5 rounded-xl bg-[#7558F5] hover:bg-[#6344EE] text-white text-sm font-semibold transition-colors cursor-pointer"
          >
            Pay {formatINR(Number(amount) || 0)}
          </button>

          <p className="flex items-center justify-center gap-1.5 text-xs text-slate-400">
            <ShieldCheck className="w-4 h-4 text-[#38D9A9]" />
            <span>Verified BharatQR / UPI Merchant Simulation</span>
          </p>
        </form>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      {/* Left: QR Scanner Interface */}
      <section className="lg:col-span-7 bg-[#101426] text-white rounded-2xl p-6 sm:p-8 flex flex-col items-center">
        <div className="w-full flex items-center justify-between mb-6">
          <div>
            <h2 className="text-base font-semibold">QR Code Scanner</h2>
            <p className="text-xs text-slate-400 mt-0.5">
              Align any UPI or BharatQR inside the frame
            </p>
          </div>
          <button
            type="button"
            onClick={() => setTorchOn((v) => !v)}
            aria-label="Toggle simulated flashlight"
            className={`p-2.5 rounded-xl border transition-colors cursor-pointer ${
              torchOn
                ? 'bg-[#38D9A9]/20 border-[#38D9A9] text-[#38D9A9]'
                : 'bg-white/5 border-white/10 text-slate-300 hover:bg-white/10'
            }`}
          >
            <Flashlight className="w-4 h-4" />
          </button>
        </div>

        {/* Scanner Viewfinder */}
        <div className="relative w-full max-w-[300px] aspect-square rounded-2xl bg-[#161B33] border border-white/10 overflow-hidden flex items-center justify-center">
          {!cameraGranted ? (
            <div className="p-6 text-center space-y-3">
              <Camera className="w-10 h-10 text-slate-400 mx-auto" />
              <p className="text-sm font-semibold">Camera Permission Paused</p>
              <p className="text-xs text-slate-400">
                Enable simulated camera viewfinder or upload a QR image below.
              </p>
              <button
                type="button"
                onClick={() => setCameraGranted(true)}
                className="px-4 py-2 rounded-xl bg-[#7558F5] text-xs font-semibold text-white cursor-pointer"
              >
                Enable Viewfinder
              </button>
            </div>
          ) : uploadedPreview ? (
            <img
              src={uploadedPreview}
              alt="Uploaded QR code preview"
              className="w-full h-full object-cover opacity-80"
            />
          ) : (
            <div className="relative w-full h-full flex flex-col items-center justify-center p-6">
              {torchOn && (
                <div className="absolute inset-0 bg-radial from-white/15 to-transparent pointer-events-none" />
              )}
              <QrCode className="w-24 h-24 text-white/20" />
              <p className="mt-3 text-xs text-slate-400 text-center">
                {scanningState === 'scanning'
                  ? 'Decoding UPI payload...'
                  : 'Ready to scan merchant QR'}
              </p>
            </div>
          )}

          {/* Corner Brackets */}
          <span className="absolute top-4 left-4 w-7 h-7 border-t-2 border-l-2 border-[#38D9A9] rounded-tl-lg pointer-events-none" />
          <span className="absolute top-4 right-4 w-7 h-7 border-t-2 border-r-2 border-[#38D9A9] rounded-tr-lg pointer-events-none" />
          <span className="absolute bottom-4 left-4 w-7 h-7 border-b-2 border-l-2 border-[#38D9A9] rounded-bl-lg pointer-events-none" />
          <span className="absolute bottom-4 right-4 w-7 h-7 border-b-2 border-r-2 border-[#38D9A9] rounded-br-lg pointer-events-none" />

          {/* Scanning Beam */}
          {cameraGranted && (
            <div className="absolute top-6 inset-x-6 h-0.5 bg-gradient-to-r from-transparent via-[#38D9A9] to-transparent animate-scan-beam pointer-events-none" />
          )}
        </div>

        {/* Scanner Actions */}
        <div className="mt-6 w-full max-w-[340px] flex flex-col sm:flex-row gap-3">
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            onChange={handleUploadQr}
            className="hidden"
          />
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-white/10 hover:bg-white/15 text-sm font-semibold transition-colors cursor-pointer"
          >
            <Upload className="w-4 h-4" />
            <span>Upload QR Image</span>
          </button>
          <button
            type="button"
            onClick={() => setCameraGranted((v) => !v)}
            className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl border border-white/15 text-sm font-medium text-slate-300 hover:text-white transition-colors cursor-pointer"
          >
            <Camera className="w-4 h-4" />
            <span>{cameraGranted ? 'Pause Camera' : 'Resume Camera'}</span>
          </button>
        </div>
      </section>

      {/* Right: Simulated QR Presets */}
      <section className="lg:col-span-5 bg-white dark:bg-[#151A30] border border-[#E4E7F2] dark:border-white/10 rounded-2xl p-6 space-y-4">
        <div>
          <h3 className="text-base font-semibold text-[#101426] dark:text-white">
            Simulated QR Merchants
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            Click any merchant card to simulate scanning their counter QR code
          </p>
        </div>

        <div className="space-y-3">
          {SIMULATED_QR_PRESETS.map((merchant) => (
            <button
              key={merchant.handle}
              type="button"
              disabled={scanningState === 'scanning'}
              onClick={() => triggerSimulatedScan(merchant)}
              className="w-full p-4 rounded-xl border border-[#E4E7F2] dark:border-white/10 hover:border-[#7558F5] text-left flex items-center justify-between gap-3 transition-colors cursor-pointer disabled:opacity-60"
            >
              <div className="min-w-0">
                <p className="text-sm font-semibold text-[#101426] dark:text-white truncate">
                  {merchant.name}
                </p>
                <p className="text-xs font-mono text-slate-500 dark:text-slate-400 truncate mt-0.5">
                  {merchant.handle} · {merchant.category}
                </p>
              </div>
              <span className="px-3 py-1.5 rounded-lg bg-[#7558F5]/10 text-[#7558F5] text-xs font-semibold whitespace-nowrap shrink-0">
                Scan {formatINR(Number(merchant.suggestedAmount), false)}
              </span>
            </button>
          ))}
        </div>
      </section>
    </div>
  );
};
