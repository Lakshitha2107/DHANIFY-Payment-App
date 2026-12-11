import React, { createContext, useContext, useEffect, useState } from 'react';
import {
  INITIAL_BADGES,
  INITIAL_BANK_BALANCES,
  INITIAL_CONTACTS,
  INITIAL_GOALS,
  INITIAL_OFFERS,
  INITIAL_PAYMENT_METHODS,
  INITIAL_PREFERENCES,
  INITIAL_SCRATCH_CARDS,
  INITIAL_SPLITS,
  INITIAL_SUBSCRIPTIONS,
  INITIAL_TRANSACTIONS,
  INITIAL_UPCOMING_BILLS,
  INITIAL_USER,
} from '../data/demoData';
import {
  AchievementBadge,
  BillSplit,
  Contact,
  ExpenseCategory,
  MetroTicket,
  PaymentMethod,
  RedeemedVoucher,
  RewardOffer,
  SavingsGoal,
  ScratchCardItem,
  SplitParticipant,
  SubscriptionItem,
  ToastItem,
  Transaction,
  UpcomingBill,
  UserPreferences,
  UserProfile,
  VoucherCatalogItem,
} from '../types/dhanify';
import { generateReferenceId } from '../utils/formatters';
import { speakPaymentAlert } from '../utils/soundbox';

const STORAGE_KEY = 'dhanify_state_v1';

interface PersistedState {
  user: UserProfile;
  walletBalance: number;
  upiLiteBalance: number;
  bankBalances: Record<string, number>;
  cashbackBalance: number;
  rewardPoints: number;
  scratchClaimed: boolean;
  scratchCards: ScratchCardItem[];
  redeemedVouchers: RedeemedVoucher[];
  metroTickets: MetroTicket[];
  virtualCardFrozen: boolean;
  virtualCardLimit: number;
  paymentMethods: PaymentMethod[];
  contacts: Contact[];
  transactions: Transaction[];
  upcomingBills: UpcomingBill[];
  splits: BillSplit[];
  goals: SavingsGoal[];
  subscriptions: SubscriptionItem[];
  offers: RewardOffer[];
  badges: AchievementBadge[];
  preferences: UserPreferences;
}

function getInitialState(): PersistedState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<PersistedState>;
      if (parsed && parsed.user && Array.isArray(parsed.transactions)) {
        return {
          user: parsed.user,
          walletBalance: typeof parsed.walletBalance === 'number' ? parsed.walletBalance : 84650,
          upiLiteBalance: typeof parsed.upiLiteBalance === 'number' ? parsed.upiLiteBalance : 650,
          bankBalances: parsed.bankBalances ?? INITIAL_BANK_BALANCES,
          cashbackBalance: typeof parsed.cashbackBalance === 'number' ? parsed.cashbackBalance : 1240,
          rewardPoints: typeof parsed.rewardPoints === 'number' ? parsed.rewardPoints : 4850,
          scratchClaimed: Boolean(parsed.scratchClaimed),
          scratchCards: parsed.scratchCards ?? INITIAL_SCRATCH_CARDS,
          redeemedVouchers: parsed.redeemedVouchers ?? [],
          metroTickets: parsed.metroTickets ?? [],
          virtualCardFrozen: Boolean(parsed.virtualCardFrozen),
          virtualCardLimit:
            typeof parsed.virtualCardLimit === 'number' ? parsed.virtualCardLimit : 50000,
          paymentMethods: parsed.paymentMethods ?? INITIAL_PAYMENT_METHODS,
          contacts: parsed.contacts ?? INITIAL_CONTACTS,
          transactions: parsed.transactions,
          upcomingBills: parsed.upcomingBills ?? INITIAL_UPCOMING_BILLS,
          splits: parsed.splits ?? INITIAL_SPLITS,
          goals: parsed.goals ?? INITIAL_GOALS,
          subscriptions: parsed.subscriptions ?? INITIAL_SUBSCRIPTIONS,
          offers: parsed.offers ?? INITIAL_OFFERS,
          badges: parsed.badges ?? INITIAL_BADGES,
          preferences: { ...INITIAL_PREFERENCES, ...(parsed.preferences ?? {}) },
        };
      }
    }
  } catch {
    // Fallback cleanly to defaults
  }

  return {
    user: INITIAL_USER,
    walletBalance: 84650,
    upiLiteBalance: 650,
    bankBalances: INITIAL_BANK_BALANCES,
    cashbackBalance: 1240,
    rewardPoints: 4850,
    scratchClaimed: false,
    scratchCards: INITIAL_SCRATCH_CARDS,
    redeemedVouchers: [],
    metroTickets: [],
    virtualCardFrozen: false,
    virtualCardLimit: 50000,
    paymentMethods: INITIAL_PAYMENT_METHODS,
    contacts: INITIAL_CONTACTS,
    transactions: INITIAL_TRANSACTIONS,
    upcomingBills: INITIAL_UPCOMING_BILLS,
    splits: INITIAL_SPLITS,
    goals: INITIAL_GOALS,
    subscriptions: INITIAL_SUBSCRIPTIONS,
    offers: INITIAL_OFFERS,
    badges: INITIAL_BADGES,
    preferences: INITIAL_PREFERENCES,
  };
}

interface SendPaymentInput {
  recipientName: string;
  recipientHandle: string;
  amount: number;
  method: string;
  note?: string;
  category?: ExpenseCategory;
  avatar?: string;
}

interface DhanifyContextValue extends PersistedState {
  toasts: ToastItem[];
  showToast: (message: string, type?: ToastItem['type']) => void;
  dismissToast: (id: string) => void;
  toggleHideBalance: () => void;
  setTheme: (theme: 'light' | 'dark') => void;
  updatePreferences: (patch: Partial<UserPreferences>) => void;
  updateUserProfile: (patch: Partial<UserProfile>) => void;
  addPaymentMethod: (method: Omit<PaymentMethod, 'id'>) => void;
  removePaymentMethod: (id: string) => void;
  sendPayment: (input: SendPaymentInput) => Transaction;
  addMoneyToWallet: (amount: number, sourceName: string) => Transaction;
  loadUpiLite: (amount: number) => boolean;
  selfTransfer: (fromId: string, toId: string, amount: number) => boolean;
  simulateIncomingPayment: (senderName: string, senderUpi: string, amount: number, note?: string) => Transaction;
  payUpcomingBill: (billId: string, methodName: string) => Transaction | null;
  payUtilityRecharge: (input: {
    provider: string;
    accountNumber: string;
    amount: number;
    category: ExpenseCategory;
    method: string;
    note?: string;
  }) => Transaction | null;
  bookMetroTicket: (
    fromStation: string,
    toStation: string,
    passengers: number,
    fare: number,
    method: string
  ) => MetroTicket | null;
  toggleVirtualCardFrozen: () => void;
  updateVirtualCardLimit: (limit: number) => void;
  createSplit: (input: {
    title: string;
    totalAmount: number;
    paidBy: string;
    splitMode: 'equal' | 'custom';
    participants: SplitParticipant[];
  }) => void;
  markSplitParticipantPaid: (splitId: string, participantId: string) => void;
  createGoal: (goal: Omit<SavingsGoal, 'id'>) => void;
  depositToGoal: (goalId: string, amount: number) => boolean;
  deleteGoal: (goalId: string) => void;
  toggleSubscriptionStatus: (subId: string) => void;
  addSubscription: (sub: Omit<SubscriptionItem, 'id'>) => void;
  removeSubscription: (subId: string) => void;
  redeemCashbackToWallet: () => void;
  claimOffer: (offerId: string) => void;
  claimScratchReward: () => number;
  scratchCardById: (cardId: string) => void;
  redeemPointsForVoucher: (voucher: VoucherCatalogItem) => RedeemedVoucher | null;
  resetDemoData: () => void;
}

const DhanifyContext = createContext<DhanifyContextValue | null>(null);

export const DhanifyProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [state, setState] = useState<PersistedState>(getInitialState);
  const [toasts, setToasts] = useState<ToastItem[]>([]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage quota errors
    }
  }, [state]);

  useEffect(() => {
    const root = document.documentElement;
    if (state.preferences.theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
  }, [state.preferences.theme]);

  const showToast = (message: string, type: ToastItem['type'] = 'success') => {
    const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    setToasts((prev) => [...prev, { id, message, type }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3600);
  };

  const dismissToast = (id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  };

  const toggleHideBalance = () => {
    setState((prev) => ({
      ...prev,
      preferences: { ...prev.preferences, hideBalance: !prev.preferences.hideBalance },
    }));
  };

  const setTheme = (theme: 'light' | 'dark') => {
    setState((prev) => ({
      ...prev,
      preferences: { ...prev.preferences, theme },
    }));
  };

  const updatePreferences = (patch: Partial<UserPreferences>) => {
    setState((prev) => ({
      ...prev,
      preferences: { ...prev.preferences, ...patch },
    }));
  };

  const updateUserProfile = (patch: Partial<UserProfile>) => {
    setState((prev) => ({
      ...prev,
      user: { ...prev.user, ...patch },
    }));
    showToast('Profile settings saved');
  };

  const addPaymentMethod = (method: Omit<PaymentMethod, 'id'>) => {
    const id = `pm-${Date.now()}`;
    const newMethod: PaymentMethod = { ...method, id };
    setState((prev) => ({
      ...prev,
      paymentMethods: [...prev.paymentMethods, newMethod],
      bankBalances:
        method.type === 'bank'
          ? { ...prev.bankBalances, [id]: 48500 }
          : prev.bankBalances,
    }));
    showToast(`${method.name} linked to your UPI profile`);
  };

  const removePaymentMethod = (id: string) => {
    setState((prev) => ({
      ...prev,
      paymentMethods: prev.paymentMethods.filter((pm) => pm.id !== id),
    }));
    showToast('Payment method removed', 'info');
  };

  const sendPayment = (input: SendPaymentInput): Transaction => {
    const initials = input.recipientName
      .split(' ')
      .map((part) => part[0])
      .join('')
      .slice(0, 2)
      .toUpperCase();

    const newTxn: Transaction = {
      id: `t-${Date.now()}`,
      referenceId: generateReferenceId(),
      counterparty: input.recipientName,
      counterpartyHandle: input.recipientHandle,
      avatar: input.avatar,
      initials: initials || 'DH',
      type: 'debit',
      amount: input.amount,
      status: 'completed',
      category: input.category ?? 'Transfers',
      date: new Date().toISOString(),
      method: input.method,
      note: input.note,
    };

    const earnedPoints = Math.max(5, Math.round(input.amount / 50));

    setState((prev) => {
      const matchedBank = prev.paymentMethods.find(
        (pm) => pm.name === input.method && pm.type === 'bank'
      );
      const nextBankBalances = { ...prev.bankBalances };
      if (matchedBank && typeof nextBankBalances[matchedBank.id] === 'number') {
        nextBankBalances[matchedBank.id] = Math.max(
          0,
          nextBankBalances[matchedBank.id] - input.amount
        );
      }

      return {
        ...prev,
        walletBalance:
          input.method === 'Dhanify Wallet'
            ? Math.max(0, prev.walletBalance - input.amount)
            : prev.walletBalance,
        upiLiteBalance:
          input.method === 'Dhanify UPI Lite'
            ? Math.max(0, prev.upiLiteBalance - input.amount)
            : prev.upiLiteBalance,
        bankBalances: nextBankBalances,
        rewardPoints: prev.rewardPoints + earnedPoints,
        transactions: [newTxn, ...prev.transactions],
      };
    });

    speakPaymentAlert(
      `Paid rupees ${input.amount} to ${input.recipientName} on Dhanify.`,
      state.preferences.soundboxEnabled
    );

    return newTxn;
  };

  const addMoneyToWallet = (amount: number, sourceName: string): Transaction => {
    const newTxn: Transaction = {
      id: `t-${Date.now()}`,
      referenceId: generateReferenceId(),
      counterparty: `Wallet Top-up · ${sourceName}`,
      counterpartyHandle: 'wallet@dhanify',
      initials: 'WT',
      type: 'credit',
      amount,
      status: 'completed',
      category: 'Income & Cashback',
      date: new Date().toISOString(),
      method: sourceName,
      note: 'Instant wallet load',
    };

    setState((prev) => ({
      ...prev,
      walletBalance: prev.walletBalance + amount,
      transactions: [newTxn, ...prev.transactions],
    }));
    showToast(`₹${amount.toLocaleString('en-IN')} added to Dhanify Wallet`);
    return newTxn;
  };

  const loadUpiLite = (amount: number): boolean => {
    if (amount <= 0) return false;
    if (state.upiLiteBalance + amount > 2000) {
      showToast('UPI Lite wallet cap is ₹2,000', 'error');
      return false;
    }
    if (state.walletBalance < amount) {
      showToast('Insufficient Dhanify Wallet balance to load UPI Lite', 'error');
      return false;
    }

    const txn: Transaction = {
      id: `t-${Date.now()}`,
      referenceId: generateReferenceId(),
      counterparty: 'Dhanify UPI Lite Top-up',
      counterpartyHandle: 'lite.aarav@dhanify',
      initials: 'UL',
      type: 'debit',
      amount,
      status: 'completed',
      category: 'Transfers',
      date: new Date().toISOString(),
      method: 'Dhanify Wallet',
      note: 'Loaded on-device UPI Lite wallet',
    };

    setState((prev) => ({
      ...prev,
      walletBalance: prev.walletBalance - amount,
      upiLiteBalance: prev.upiLiteBalance + amount,
      transactions: [txn, ...prev.transactions],
    }));
    showToast(`Loaded ₹${amount.toLocaleString('en-IN')} into Dhanify UPI Lite`);
    return true;
  };

  const selfTransfer = (fromId: string, toId: string, amount: number): boolean => {
    if (fromId === toId || amount <= 0) {
      showToast('Select two distinct accounts and a valid amount', 'error');
      return false;
    }

    const fromPm = state.paymentMethods.find((p) => p.id === fromId);
    const toPm = state.paymentMethods.find((p) => p.id === toId);
    if (!fromPm || !toPm) return false;

    const fromAvailable =
      fromPm.type === 'wallet'
        ? state.walletBalance
        : state.bankBalances[fromPm.id] ?? 0;

    if (fromAvailable < amount) {
      showToast(`Insufficient balance in ${fromPm.name}`, 'error');
      return false;
    }

    const txn: Transaction = {
      id: `t-${Date.now()}`,
      referenceId: generateReferenceId(),
      counterparty: `Self Transfer · ${toPm.name}`,
      counterpartyHandle: toPm.upiHandle ?? state.user.upiId,
      initials: 'ST',
      type: toPm.type === 'wallet' ? 'credit' : 'debit',
      amount,
      status: 'completed',
      category: 'Transfers',
      date: new Date().toISOString(),
      method: fromPm.name,
      note: `Moved from ${fromPm.name} to ${toPm.name}`,
    };

    setState((prev) => {
      let nextWallet = prev.walletBalance;
      const nextBanks = { ...prev.bankBalances };

      if (fromPm.type === 'wallet') nextWallet -= amount;
      else nextBanks[fromPm.id] = (nextBanks[fromPm.id] ?? 0) - amount;

      if (toPm.type === 'wallet') nextWallet += amount;
      else nextBanks[toPm.id] = (nextBanks[toPm.id] ?? 0) + amount;

      return {
        ...prev,
        walletBalance: nextWallet,
        bankBalances: nextBanks,
        transactions: [txn, ...prev.transactions],
      };
    });

    showToast(
      `Transferred ₹${amount.toLocaleString('en-IN')} from ${fromPm.name} to ${toPm.name}`
    );
    return true;
  };

  const simulateIncomingPayment = (
    senderName: string,
    senderUpi: string,
    amount: number,
    note?: string
  ): Transaction => {
    const initials = senderName
      .split(' ')
      .map((p) => p[0])
      .join('')
      .slice(0, 2)
      .toUpperCase();

    const newTxn: Transaction = {
      id: `t-${Date.now()}`,
      referenceId: generateReferenceId(),
      counterparty: senderName,
      counterpartyHandle: senderUpi,
      initials: initials || 'IN',
      type: 'credit',
      amount,
      status: 'completed',
      category: 'Transfers',
      date: new Date().toISOString(),
      method: 'Dhanify Wallet',
      note: note || 'UPI Instant Receive',
    };

    setState((prev) => ({
      ...prev,
      walletBalance: prev.walletBalance + amount,
      transactions: [newTxn, ...prev.transactions],
    }));

    showToast(`Received ₹${amount.toLocaleString('en-IN')} from ${senderName}`);
    speakPaymentAlert(
      `Received rupees ${amount} from ${senderName} on Dhanify.`,
      state.preferences.soundboxEnabled
    );
    return newTxn;
  };

  const payUpcomingBill = (billId: string, methodName: string): Transaction | null => {
    const bill = state.upcomingBills.find((b) => b.id === billId);
    if (!bill) return null;

    if (methodName === 'Dhanify Wallet' && state.walletBalance < bill.amount) {
      showToast('Insufficient wallet balance. Try paying via HDFC or ICICI.', 'error');
      return null;
    }

    const txn = sendPayment({
      recipientName: bill.provider,
      recipientHandle: `${bill.provider.toLowerCase().replace(/\s+/g, '')}.bbps@dhanify`,
      amount: bill.amount,
      method: methodName,
      category: bill.category,
      note: `Bill Payment · ${bill.accountNumber}`,
    });

    setState((prev) => ({
      ...prev,
      upcomingBills: prev.upcomingBills.filter((b) => b.id !== billId),
      cashbackBalance: prev.cashbackBalance + 25,
    }));

    showToast(`Paid ${bill.provider} (₹${bill.amount.toLocaleString('en-IN')}) + ₹25 cashback`);
    return txn;
  };

  const payUtilityRecharge = (input: {
    provider: string;
    accountNumber: string;
    amount: number;
    category: ExpenseCategory;
    method: string;
    note?: string;
  }): Transaction | null => {
    if (input.method === 'Dhanify Wallet' && state.walletBalance < input.amount) {
      showToast('Insufficient Dhanify Wallet balance. Choose HDFC or ICICI bank.', 'error');
      return null;
    }
    if (input.method === 'Dhanify UPI Lite' && (input.amount > 500 || state.upiLiteBalance < input.amount)) {
      showToast('UPI Lite supports up to ₹500 within available Lite balance.', 'error');
      return null;
    }

    const txn = sendPayment({
      recipientName: input.provider,
      recipientHandle: `${input.provider.toLowerCase().replace(/[^a-z0-9]/g, '')}.bbps@dhanify`,
      amount: input.amount,
      method: input.method,
      category: input.category,
      note: input.note || `Account ${input.accountNumber}`,
    });

    const cashbackBonus = Math.min(50, Math.max(10, Math.round(input.amount * 0.02)));
    setState((prev) => ({
      ...prev,
      cashbackBalance: prev.cashbackBalance + cashbackBonus,
    }));
    showToast(
      `${input.provider} paid (${`₹${input.amount.toLocaleString('en-IN')}`}) + ₹${cashbackBonus} cashback`
    );
    return txn;
  };

  const bookMetroTicket = (
    fromStation: string,
    toStation: string,
    passengers: number,
    fare: number,
    method: string
  ): MetroTicket | null => {
    if (method === 'Dhanify Wallet' && state.walletBalance < fare) {
      showToast('Insufficient wallet balance for Metro ticket', 'error');
      return null;
    }
    if (method === 'Dhanify UPI Lite' && (fare > 500 || state.upiLiteBalance < fare)) {
      showToast('Insufficient UPI Lite balance', 'error');
      return null;
    }

    sendPayment({
      recipientName: 'Namma Metro QR Pass',
      recipientHandle: 'bmrcl.qr@dhanify',
      amount: fare,
      method,
      category: 'Travel & Commute',
      note: `${fromStation} to ${toStation} (${passengers} Pax)`,
    });

    const ticket: MetroTicket = {
      id: `MTR-${Date.now().toString().slice(-6)}`,
      fromStation,
      toStation,
      passengers,
      fare,
      bookedAt: new Date().toISOString(),
      qrPayload: `METRO|${fromStation}|${toStation}|PAX:${passengers}|ID:${Date.now()}`,
    };

    setState((prev) => ({
      ...prev,
      metroTickets: [ticket, ...prev.metroTickets],
    }));

    showToast(`Metro QR Pass booked: ${fromStation} → ${toStation}`);
    return ticket;
  };

  const toggleVirtualCardFrozen = () => {
    setState((prev) => {
      const next = !prev.virtualCardFrozen;
      showToast(next ? 'Dhanify Virtual Card frozen' : 'Dhanify Virtual Card unfrozen', 'info');
      return { ...prev, virtualCardFrozen: next };
    });
  };

  const updateVirtualCardLimit = (limit: number) => {
    setState((prev) => ({ ...prev, virtualCardLimit: limit }));
    showToast(`Card monthly spend limit updated to ₹${limit.toLocaleString('en-IN')}`);
  };

  const createSplit = (input: {
    title: string;
    totalAmount: number;
    paidBy: string;
    splitMode: 'equal' | 'custom';
    participants: SplitParticipant[];
  }) => {
    const newSplit: BillSplit = {
      id: `sp-${Date.now()}`,
      title: input.title,
      totalAmount: input.totalAmount,
      date: new Date().toISOString(),
      paidBy: input.paidBy,
      splitMode: input.splitMode,
      participants: input.participants,
    };
    setState((prev) => ({
      ...prev,
      splits: [newSplit, ...prev.splits],
    }));
    showToast(`Smart Split "${input.title}" created`);
  };

  const markSplitParticipantPaid = (splitId: string, participantId: string) => {
    const split = state.splits.find((s) => s.id === splitId);
    const participant = split?.participants.find((p) => p.id === participantId);
    if (!split || !participant || participant.paid) return;

    if (participant.isSelf) {
      if (state.walletBalance < participant.shareAmount) {
        showToast('Insufficient wallet balance to settle share', 'error');
        return;
      }
      sendPayment({
        recipientName: split.paidBy,
        recipientHandle: `${split.paidBy.toLowerCase().replace(/\s+/g, '.')}@dhanify`,
        amount: participant.shareAmount,
        method: 'Dhanify Wallet',
        category: 'Transfers',
        note: `Smart Split: ${split.title}`,
      });
    }

    setState((prev) => ({
      ...prev,
      splits: prev.splits.map((s) =>
        s.id === splitId
          ? {
              ...s,
              participants: s.participants.map((p) =>
                p.id === participantId ? { ...p, paid: true } : p
              ),
            }
          : s
      ),
    }));

    showToast(
      participant.isSelf
        ? `Settled your share of ₹${participant.shareAmount.toLocaleString('en-IN')}`
        : `Marked ${participant.name} as settled`
    );
  };

  const createGoal = (goal: Omit<SavingsGoal, 'id'>) => {
    const newGoal: SavingsGoal = { ...goal, id: `goal-${Date.now()}` };
    setState((prev) => ({
      ...prev,
      goals: [newGoal, ...prev.goals],
    }));
    showToast(`Savings goal "${goal.title}" created`);
  };

  const depositToGoal = (goalId: string, amount: number): boolean => {
    if (amount <= 0) return false;
    if (state.walletBalance < amount) {
      showToast('Insufficient wallet balance for goal deposit', 'error');
      return false;
    }

    const targetGoal = state.goals.find((g) => g.id === goalId);
    if (!targetGoal) return false;

    const txn: Transaction = {
      id: `t-${Date.now()}`,
      referenceId: generateReferenceId(),
      counterparty: `Goal · ${targetGoal.title}`,
      counterpartyHandle: 'goals@dhanify',
      initials: 'SG',
      type: 'debit',
      amount,
      status: 'completed',
      category: 'Savings',
      date: new Date().toISOString(),
      method: 'Dhanify Wallet',
      note: 'Automated goal contribution',
    };

    setState((prev) => ({
      ...prev,
      walletBalance: prev.walletBalance - amount,
      transactions: [txn, ...prev.transactions],
      goals: prev.goals.map((g) =>
        g.id === goalId
          ? { ...g, savedAmount: Math.min(g.targetAmount, g.savedAmount + amount) }
          : g
      ),
    }));
    showToast(`Added ₹${amount.toLocaleString('en-IN')} to ${targetGoal.title}`);
    return true;
  };

  const deleteGoal = (goalId: string) => {
    setState((prev) => ({
      ...prev,
      goals: prev.goals.filter((g) => g.id !== goalId),
    }));
    showToast('Savings goal removed', 'info');
  };

  const toggleSubscriptionStatus = (subId: string) => {
    setState((prev) => ({
      ...prev,
      subscriptions: prev.subscriptions.map((sub) =>
        sub.id === subId
          ? { ...sub, status: sub.status === 'active' ? 'paused' : 'active' }
          : sub
      ),
    }));
    showToast('Subscription status updated');
  };

  const addSubscription = (sub: Omit<SubscriptionItem, 'id'>) => {
    const newSub: SubscriptionItem = { ...sub, id: `sub-${Date.now()}` };
    setState((prev) => ({
      ...prev,
      subscriptions: [newSub, ...prev.subscriptions],
    }));
    showToast(`Added ${sub.name} to Subscription Manager`);
  };

  const removeSubscription = (subId: string) => {
    setState((prev) => ({
      ...prev,
      subscriptions: prev.subscriptions.filter((s) => s.id !== subId),
    }));
    showToast('Subscription cancelled', 'info');
  };

  const redeemCashbackToWallet = () => {
    if (state.cashbackBalance <= 0) {
      showToast('No cashback available to redeem yet', 'info');
      return;
    }
    const amount = state.cashbackBalance;
    const txn: Transaction = {
      id: `t-${Date.now()}`,
      referenceId: generateReferenceId(),
      counterparty: 'Dhanify Rewards Redemption',
      counterpartyHandle: 'rewards@dhanify',
      initials: 'DR',
      type: 'credit',
      amount,
      status: 'completed',
      category: 'Income & Cashback',
      date: new Date().toISOString(),
      method: 'Dhanify Wallet',
      note: 'Cashback transferred to primary wallet',
    };

    setState((prev) => ({
      ...prev,
      walletBalance: prev.walletBalance + amount,
      cashbackBalance: 0,
      transactions: [txn, ...prev.transactions],
    }));
    showToast(`₹${amount.toLocaleString('en-IN')} cashback transferred to your wallet`);
  };

  const claimOffer = (offerId: string) => {
    setState((prev) => ({
      ...prev,
      offers: prev.offers.map((o) => (o.id === offerId ? { ...o, claimed: true } : o)),
      rewardPoints: prev.rewardPoints + 100,
    }));
    showToast('Offer activated! +100 Dhanify Points added');
  };

  const claimScratchReward = (): number => {
    if (state.scratchClaimed) return 0;
    const bonus = 175;
    setState((prev) => ({
      ...prev,
      scratchClaimed: true,
      cashbackBalance: prev.cashbackBalance + bonus,
      rewardPoints: prev.rewardPoints + 250,
    }));
    showToast(`Unlocked ₹${bonus} cashback + 250 reward points!`);
    return bonus;
  };

  const scratchCardById = (cardId: string) => {
    const target = state.scratchCards.find((c) => c.id === cardId);
    if (!target || target.scratched) return;

    setState((prev) => ({
      ...prev,
      cashbackBalance: prev.cashbackBalance + target.cashbackAmount,
      rewardPoints: prev.rewardPoints + target.pointsBonus,
      scratchCards: prev.scratchCards.map((c) =>
        c.id === cardId ? { ...c, scratched: true } : c
      ),
    }));
    showToast(
      `Scratched "${target.title}": +₹${target.cashbackAmount} cashback & +${target.pointsBonus} pts!`
    );
  };

  const redeemPointsForVoucher = (voucher: VoucherCatalogItem): RedeemedVoucher | null => {
    if (state.rewardPoints < voucher.pointsCost) {
      showToast(`Need ${voucher.pointsCost - state.rewardPoints} more Dhanify Points`, 'error');
      return null;
    }
    const code = `DHY-${voucher.brand.slice(0, 3).toUpperCase()}-${Math.random()
      .toString(36)
      .slice(2, 7)
      .toUpperCase()}`;

    const redeemed: RedeemedVoucher = {
      id: `rv-${Date.now()}`,
      brand: voucher.brand,
      title: voucher.title,
      code,
      redeemedAt: new Date().toISOString(),
    };

    setState((prev) => ({
      ...prev,
      rewardPoints: prev.rewardPoints - voucher.pointsCost,
      redeemedVouchers: [redeemed, ...prev.redeemedVouchers],
    }));
    showToast(`Redeemed ${voucher.brand} voucher (${code})`);
    return redeemed;
  };

  const resetDemoData = () => {
    localStorage.removeItem(STORAGE_KEY);
    setState({
      user: INITIAL_USER,
      walletBalance: 84650,
      upiLiteBalance: 650,
      bankBalances: INITIAL_BANK_BALANCES,
      cashbackBalance: 1240,
      rewardPoints: 4850,
      scratchClaimed: false,
      scratchCards: INITIAL_SCRATCH_CARDS,
      redeemedVouchers: [],
      metroTickets: [],
      virtualCardFrozen: false,
      virtualCardLimit: 50000,
      paymentMethods: INITIAL_PAYMENT_METHODS,
      contacts: INITIAL_CONTACTS,
      transactions: INITIAL_TRANSACTIONS,
      upcomingBills: INITIAL_UPCOMING_BILLS,
      splits: INITIAL_SPLITS,
      goals: INITIAL_GOALS,
      subscriptions: INITIAL_SUBSCRIPTIONS,
      offers: INITIAL_OFFERS,
      badges: INITIAL_BADGES,
      preferences: INITIAL_PREFERENCES,
    });
    showToast('Demo data restored to defaults', 'info');
  };

  return (
    <DhanifyContext.Provider
      value={{
        ...state,
        toasts,
        showToast,
        dismissToast,
        toggleHideBalance,
        setTheme,
        updatePreferences,
        updateUserProfile,
        addPaymentMethod,
        removePaymentMethod,
        sendPayment,
        addMoneyToWallet,
        loadUpiLite,
        selfTransfer,
        simulateIncomingPayment,
        payUpcomingBill,
        payUtilityRecharge,
        bookMetroTicket,
        toggleVirtualCardFrozen,
        updateVirtualCardLimit,
        createSplit,
        markSplitParticipantPaid,
        createGoal,
        depositToGoal,
        deleteGoal,
        toggleSubscriptionStatus,
        addSubscription,
        removeSubscription,
        redeemCashbackToWallet,
        claimOffer,
        claimScratchReward,
        scratchCardById,
        redeemPointsForVoucher,
        resetDemoData,
      }}
    >
      {children}
    </DhanifyContext.Provider>
  );
};

export function useDhanify(): DhanifyContextValue {
  const ctx = useContext(DhanifyContext);
  if (!ctx) {
    throw new Error('useDhanify must be used within DhanifyProvider');
  }
  return ctx;
}
