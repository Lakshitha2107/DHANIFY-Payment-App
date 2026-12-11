export type TransactionType = 'debit' | 'credit';
export type TransactionStatus = 'completed' | 'pending' | 'failed';
export type ExpenseCategory =
  | 'Food & Dining'
  | 'Utilities & Bills'
  | 'Shopping'
  | 'Travel & Commute'
  | 'Transfers'
  | 'Entertainment'
  | 'Savings'
  | 'Income & Cashback';

export interface UserProfile {
  name: string;
  upiId: string;
  phone: string;
  email: string;
  avatar: string;
  city: string;
  memberSince: string;
  kycVerified: boolean;
}

export interface PaymentMethod {
  id: string;
  name: string;
  type: 'wallet' | 'bank' | 'card' | 'lite';
  accountMask: string;
  upiHandle?: string;
  balanceLabel: string;
  isPrimary?: boolean;
}

export interface Contact {
  id: string;
  name: string;
  upiId: string;
  phone: string;
  avatar?: string;
  initials: string;
  accentColor: string;
  isFrequent: boolean;
  lastPaidNote?: string;
}

export interface Transaction {
  id: string;
  referenceId: string;
  counterparty: string;
  counterpartyHandle: string;
  avatar?: string;
  initials: string;
  type: TransactionType;
  amount: number;
  status: TransactionStatus;
  category: ExpenseCategory;
  date: string; // ISO string
  method: string;
  note?: string;
}

export interface UpcomingBill {
  id: string;
  provider: string;
  category: ExpenseCategory;
  accountNumber: string;
  amount: number;
  dueDate: string; // ISO date
  autoPay: boolean;
}

export interface SplitParticipant {
  id: string;
  name: string;
  upiId: string;
  avatar?: string;
  initials: string;
  shareAmount: number;
  paid: boolean;
  isSelf?: boolean;
}

export interface BillSplit {
  id: string;
  title: string;
  totalAmount: number;
  date: string;
  paidBy: string;
  splitMode: 'equal' | 'custom';
  participants: SplitParticipant[];
}

export interface SavingsGoal {
  id: string;
  title: string;
  category: 'Tech' | 'Travel' | 'Emergency' | 'Home' | 'Education';
  targetAmount: number;
  savedAmount: number;
  deadline: string; // YYYY-MM-DD
  monthlyContribution: number;
}

export interface SubscriptionItem {
  id: string;
  name: string;
  plan: string;
  category: ExpenseCategory;
  amount: number;
  billingCycle: 'Monthly' | 'Quarterly' | 'Annual';
  nextBillingDate: string;
  status: 'active' | 'paused';
  paymentMethod: string;
  color: string;
}

export interface RewardOffer {
  id: string;
  merchant: string;
  title: string;
  description: string;
  code: string;
  cashbackText: string;
  validTill: string;
  claimed: boolean;
}

export interface ScratchCardItem {
  id: string;
  title: string;
  subtitle: string;
  cashbackAmount: number;
  pointsBonus: number;
  scratched: boolean;
}

export interface VoucherCatalogItem {
  id: string;
  brand: string;
  title: string;
  valueInr: number;
  pointsCost: number;
  accentColor: string;
}

export interface RedeemedVoucher {
  id: string;
  brand: string;
  title: string;
  code: string;
  redeemedAt: string;
}

export interface MetroTicket {
  id: string;
  fromStation: string;
  toStation: string;
  passengers: number;
  fare: number;
  bookedAt: string;
  qrPayload: string;
}

export interface AchievementBadge {
  id: string;
  title: string;
  description: string;
  progress: number;
  target: number;
  unlocked: boolean;
  pointsReward: number;
}

export interface UserPreferences {
  theme: 'light' | 'dark';
  hideBalance: boolean;
  upiPinEnabled: boolean;
  biometricAuth: boolean;
  paymentAlerts: boolean;
  billReminders: boolean;
  weeklyDigest: boolean;
  soundboxEnabled: boolean;
}

export interface ToastItem {
  id: string;
  message: string;
  type: 'success' | 'info' | 'error';
}
