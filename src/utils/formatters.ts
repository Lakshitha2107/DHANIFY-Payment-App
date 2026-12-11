import { Transaction } from '../types/dhanify';

export function formatINR(amount: number, showDecimals = true): string {
  const formatted = new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    minimumFractionDigits: showDecimals ? 2 : 0,
    maximumFractionDigits: showDecimals ? 2 : 0,
  }).format(Math.abs(amount));
  return amount < 0 ? `-${formatted}` : formatted;
}

export function formatINRCompact(amount: number): string {
  if (amount >= 100000) {
    return `₹${(amount / 100000).toFixed(2)}L`;
  }
  if (amount >= 1000) {
    return `₹${(amount / 1000).toFixed(1)}k`;
  }
  return `₹${amount.toFixed(0)}`;
}

export function formatDateShort(isoDate: string): string {
  const date = new Date(isoDate);
  return date.toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}

export function formatDateTime(isoDate: string): string {
  const date = new Date(isoDate);
  return date.toLocaleString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export function getGreeting(): string {
  const hour = new Date().getHours();
  if (hour < 12) return 'Good morning';
  if (hour < 17) return 'Good afternoon';
  return 'Good evening';
}

export function generateReferenceId(): string {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let suffix = '';
  for (let i = 0; i < 8; i++) {
    suffix += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return `DHY${Date.now().toString().slice(-6)}${suffix}`;
}

export function generateReceiptDownload(txn: Transaction, userUpi: string): void {
  const lines = [
    '================================================',
    '                    DHANIFY                     ',
    '             Money Moves Smarter.               ',
    '         Simulated Transaction Receipt          ',
    '================================================',
    '',
    `Transaction ID : ${txn.referenceId}`,
    `Date & Time    : ${formatDateTime(txn.date)}`,
    `Status         : ${txn.status.toUpperCase()}`,
    `Type           : ${txn.type === 'credit' ? 'Money Received (Credit)' : 'Payment Sent (Debit)'}`,
    '',
    '------------------------------------------------',
    `Counterparty   : ${txn.counterparty}`,
    `UPI / Handle   : ${txn.counterpartyHandle}`,
    `Your UPI ID    : ${userUpi}`,
    `Payment Method : ${txn.method}`,
    `Category       : ${txn.category}`,
    `Amount         : ${formatINR(txn.amount)}`,
    txn.note ? `Note           : ${txn.note}` : '',
    '------------------------------------------------',
    '',
    'This is a computer-generated simulation receipt',
    'created in the DHANIFY prototype environment.',
    '================================================',
  ]
    .filter(Boolean)
    .join('\n');

  const blob = new Blob([lines], { type: 'text/plain;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `DHANIFY-Receipt-${txn.referenceId}.txt`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

/**
 * Generates a deterministic 21x21 QR-like bit matrix from an input string
 * with authentic corner finder patterns so every UPI ID renders a crisp custom SVG QR.
 */
export function buildQrMatrix(seedText: string): boolean[][] {
  const size = 21;
  const grid: boolean[][] = Array.from({ length: size }, () =>
    Array.from({ length: size }, () => false)
  );

  const placeFinder = (startR: number, startC: number) => {
    for (let r = 0; r < 7; r++) {
      for (let c = 0; c < 7; c++) {
        const isBorder = r === 0 || r === 6 || c === 0 || c === 6;
        const isInner = r >= 2 && r <= 4 && c >= 2 && c <= 4;
        grid[startR + r][startC + c] = isBorder || isInner;
      }
    }
  };

  placeFinder(0, 0);
  placeFinder(0, size - 7);
  placeFinder(size - 7, 0);

  // Timing lines
  for (let i = 8; i < size - 8; i++) {
    grid[6][i] = i % 2 === 0;
    grid[i][6] = i % 2 === 0;
  }

  let hash = 2166136261;
  for (let i = 0; i < seedText.length; i++) {
    hash ^= seedText.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }

  const isReserved = (r: number, c: number) => {
    if (r < 8 && c < 8) return true;
    if (r < 8 && c >= size - 8) return true;
    if (r >= size - 8 && c < 8) return true;
    if (r === 6 || c === 6) return true;
    // Leave clean center window for DHANIFY emblem
    if (r >= 8 && r <= 12 && c >= 8 && c <= 12) return true;
    return false;
  };

  let state = hash >>> 0;
  for (let r = 0; r < size; r++) {
    for (let c = 0; c < size; c++) {
      if (isReserved(r, c)) continue;
      state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
      grid[r][c] = (state & 3) !== 0 && (state & 1) === 1;
    }
  }

  return grid;
}
