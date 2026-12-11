import React, { useState } from 'react';
import { NavLink, useLocation, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  Send,
  QrCode,
  ArrowDownLeft,
  History,
  PieChart,
  Users,
  Target,
  Gift,
  Settings,
  MoreHorizontal,
  X,
  ArrowUpRight,
  Receipt,
  Sun,
  Moon,
} from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { useDhanify } from '../context/DhanifyContext';
import { DhanifyLogo } from './DhanifyLogo';
import { UserAvatar } from './UserAvatar';

interface NavItem {
  label: string;
  to: string;
  icon: React.ComponentType<{ className?: string }>;
  section: 'overview' | 'payments' | 'wealth' | 'account';
}

const NAV_ITEMS: NavItem[] = [
  { label: 'Dashboard', to: '/', icon: LayoutDashboard, section: 'overview' },
  { label: 'Send Money', to: '/send', icon: Send, section: 'payments' },
  { label: 'Receive Money', to: '/receive', icon: ArrowDownLeft, section: 'payments' },
  { label: 'Scan & Pay', to: '/scan', icon: QrCode, section: 'payments' },
  { label: 'Recharge & Bills', to: '/bills', icon: Receipt, section: 'payments' },
  { label: 'Transactions', to: '/transactions', icon: History, section: 'payments' },
  { label: 'Expense Analytics', to: '/analytics', icon: PieChart, section: 'wealth' },
  { label: 'Smart Split', to: '/split', icon: Users, section: 'wealth' },
  { label: 'Savings Goals', to: '/goals', icon: Target, section: 'wealth' },
  { label: 'Rewards Hub', to: '/rewards', icon: Gift, section: 'wealth' },
  { label: 'Profile & Settings', to: '/profile', icon: Settings, section: 'account' },
];

const ROUTE_TITLES: Record<string, { title: string; subtitle: string }> = {
  '/': { title: 'Dashboard', subtitle: 'Money Moves Smarter.' },
  '/send': { title: 'Send Money', subtitle: 'Instant UPI, UPI Lite & wallet transfers' },
  '/receive': { title: 'Receive Money', subtitle: 'Personal UPI QR & payment requests' },
  '/scan': { title: 'Scan & Pay', subtitle: 'Merchant QR & instant checkout' },
  '/bills': { title: 'Recharge & Bills', subtitle: 'Mobile plans, utilities, FASTag & Metro QR passes' },
  '/transactions': { title: 'Transaction History', subtitle: 'Complete ledger & downloadable receipts' },
  '/analytics': { title: 'Expense Analytics', subtitle: 'Smart insights & recurring subscriptions' },
  '/split': { title: 'Smart Split', subtitle: 'Divide shared bills cleanly with friends' },
  '/goals': { title: 'Savings Goals', subtitle: 'Target milestones & automated contributions' },
  '/rewards': { title: 'Rewards & Cashback', subtitle: 'Scratch cards, points store & offers' },
  '/profile': { title: 'Profile & Settings', subtitle: 'Account, linked banks & preferences' },
};

export const AppLayout: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user, preferences, setTheme } = useDhanify();
  const location = useLocation();
  const navigate = useNavigate();
  const [mobileMoreOpen, setMobileMoreOpen] = useState(false);

  const pageMeta = ROUTE_TITLES[location.pathname] ?? ROUTE_TITLES['/'];

  const renderNavSection = (section: NavItem['section'], heading?: string) => {
    const items = NAV_ITEMS.filter((i) => i.section === section);
    return (
      <div className="space-y-1">
        {heading && (
          <p className="px-3 pt-4 pb-1.5 text-[11px] font-semibold tracking-wider text-slate-400/80">
            {heading}
          </p>
        )}
        {items.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.to === '/'}
              className={({ isActive }) =>
                `flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-all whitespace-nowrap ${
                  isActive
                    ? 'bg-[#7558F5] text-white shadow-sm shadow-[#7558F5]/30'
                    : 'text-slate-300 hover:text-white hover:bg-white/8'
                }`
              }
            >
              <Icon className="w-[18px] h-[18px] shrink-0" />
              <span className="truncate">{item.label}</span>
            </NavLink>
          );
        })}
      </div>
    );
  };

  return (
    <div className="min-h-screen bg-[#F8F9FC] dark:bg-[#0B0E1C] text-[#101426] dark:text-slate-100 flex">
      {/* Desktop Midnight Navy Sidebar */}
      <aside className="hidden lg:flex lg:flex-col lg:w-64 lg:fixed lg:inset-y-0 bg-[#101426] text-white border-r border-white/10 z-30">
        <div className="h-16 px-5 flex items-center border-b border-white/10">
          <NavLink to="/" aria-label="Dhanify Home">
            <DhanifyLogo size={32} inverted />
          </NavLink>
        </div>

        <nav className="flex-1 px-3 py-4 overflow-y-auto" aria-label="Primary Navigation">
          {renderNavSection('overview')}
          {renderNavSection('payments', 'Payments')}
          {renderNavSection('wealth', 'Smart Wealth')}
          {renderNavSection('account', 'Account')}
        </nav>

        <div className="p-3 border-t border-white/10">
          <button
            type="button"
            onClick={() => navigate('/profile')}
            className="w-full flex items-center gap-3 p-2.5 rounded-xl bg-white/5 hover:bg-white/10 transition-colors text-left cursor-pointer"
          >
            <UserAvatar src={user.avatar} name={user.name} initials="AM" size="sm" />
            <div className="min-w-0 flex-1">
              <p className="text-sm font-semibold text-white truncate">
                {user.name}
              </p>
              <p className="text-xs font-mono text-slate-400 truncate">
                {user.upiId}
              </p>
            </div>
          </button>
        </div>
      </aside>

      {/* Main Content Shell */}
      <div className="flex-1 lg:pl-64 flex flex-col min-w-0">
        {/* Top Header */}
        <header className="sticky top-0 z-20 h-16 bg-white/90 dark:bg-[#12172B]/90 backdrop-blur-md border-b border-[#E4E7F2] dark:border-white/10 px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <div className="lg:hidden">
              <NavLink to="/" aria-label="Dhanify Home">
                <DhanifyLogo size={28} showText={false} />
              </NavLink>
            </div>
            <div className="min-w-0">
              <h1 className="text-base sm:text-lg font-semibold text-[#101426] dark:text-white truncate">
                {pageMeta.title}
              </h1>
              <p className="hidden sm:block text-xs text-slate-500 dark:text-slate-400 truncate">
                {pageMeta.subtitle}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={() => setTheme(preferences.theme === 'dark' ? 'light' : 'dark')}
              aria-label="Toggle light or dark theme"
              className="p-2 rounded-xl border border-[#E4E7F2] dark:border-white/15 text-slate-600 dark:text-slate-300 hover:border-[#7558F5] hover:text-[#7558F5] transition-colors cursor-pointer"
            >
              {preferences.theme === 'dark' ? (
                <Sun className="w-4 h-4" />
              ) : (
                <Moon className="w-4 h-4" />
              )}
            </button>
            {location.pathname !== '/send' && (
              <button
                type="button"
                onClick={() => navigate('/send')}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#7558F5] hover:bg-[#6344EE] text-white text-sm font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <span>Send Money</span>
                <ArrowUpRight className="w-4 h-4" />
              </button>
            )}
            <button
              type="button"
              onClick={() => navigate('/profile')}
              aria-label="Open Profile & Settings"
              className="hidden sm:inline-flex rounded-full focus-visible:outline-2 focus-visible:outline-[#7558F5]"
            >
              <UserAvatar src={user.avatar} name={user.name} initials="AM" size="sm" />
            </button>
          </div>
        </header>

        {/* Main Viewport */}
        <main className="flex-1 px-4 sm:px-6 lg:px-8 py-6 pb-24 lg:pb-10 max-w-[1320px] w-full mx-auto">
          <motion.div
            key={location.pathname}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
          >
            {children}
          </motion.div>
        </main>
      </div>

      {/* Mobile Bottom Navigation Bar */}
      <nav
        aria-label="Mobile Navigation"
        className="lg:hidden fixed bottom-0 inset-x-0 z-30 h-16 bg-white/95 dark:bg-[#12172B]/95 backdrop-blur-md border-t border-[#E4E7F2] dark:border-white/10 px-2 flex items-center justify-around"
      >
        <NavLink
          to="/"
          end
          className={({ isActive }) =>
            `flex flex-col items-center justify-center gap-1 min-w-[56px] py-1 text-[11px] font-medium ${
              isActive ? 'text-[#7558F5]' : 'text-slate-500 dark:text-slate-400'
            }`
          }
        >
          <LayoutDashboard className="w-5 h-5" />
          <span>Home</span>
        </NavLink>

        <NavLink
          to="/send"
          className={({ isActive }) =>
            `flex flex-col items-center justify-center gap-1 min-w-[56px] py-1 text-[11px] font-medium ${
              isActive ? 'text-[#7558F5]' : 'text-slate-500 dark:text-slate-400'
            }`
          }
        >
          <Send className="w-5 h-5" />
          <span>Send</span>
        </NavLink>

        <NavLink
          to="/scan"
          aria-label="Scan and Pay"
          className="flex flex-col items-center justify-center -mt-4"
        >
          <span className="w-12 h-12 rounded-2xl bg-[#7558F5] text-white flex items-center justify-center shadow-lg shadow-[#7558F5]/30">
            <QrCode className="w-5 h-5" />
          </span>
          <span className="text-[11px] font-medium text-[#7558F5] mt-0.5">Scan</span>
        </NavLink>

        <NavLink
          to="/transactions"
          className={({ isActive }) =>
            `flex flex-col items-center justify-center gap-1 min-w-[56px] py-1 text-[11px] font-medium ${
              isActive ? 'text-[#7558F5]' : 'text-slate-500 dark:text-slate-400'
            }`
          }
        >
          <History className="w-5 h-5" />
          <span>History</span>
        </NavLink>

        <button
          type="button"
          onClick={() => setMobileMoreOpen(true)}
          className="flex flex-col items-center justify-center gap-1 min-w-[56px] py-1 text-[11px] font-medium text-slate-500 dark:text-slate-400"
        >
          <MoreHorizontal className="w-5 h-5" />
          <span>More</span>
        </button>
      </nav>

      {/* Mobile More Drawer */}
      <AnimatePresence>
        {mobileMoreOpen && (
          <div className="lg:hidden fixed inset-0 z-50 flex items-end">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setMobileMoreOpen(false)}
              className="fixed inset-0 bg-[#101426]/60 backdrop-blur-xs"
            />
            <motion.div
              initial={{ y: '100%' }}
              animate={{ y: 0 }}
              exit={{ y: '100%' }}
              transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
              className="relative w-full bg-white dark:bg-[#151A30] rounded-t-3xl p-5 pb-8 border-t border-[#E4E7F2] dark:border-white/10"
            >
              <div className="flex items-center justify-between mb-4">
                <DhanifyLogo size={28} />
                <button
                  type="button"
                  onClick={() => setMobileMoreOpen(false)}
                  aria-label="Close navigation menu"
                  className="p-2 rounded-lg text-slate-500 hover:bg-slate-100 dark:hover:bg-white/5"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
              <div className="grid grid-cols-2 gap-2.5">
                {NAV_ITEMS.filter((item) =>
                  ['/bills', '/receive', '/analytics', '/split', '/goals', '/rewards', '/profile'].includes(
                    item.to
                  )
                ).map((item) => {
                  const Icon = item.icon;
                  return (
                    <button
                      key={item.to}
                      type="button"
                      onClick={() => {
                        setMobileMoreOpen(false);
                        navigate(item.to);
                      }}
                      className="flex items-center gap-3 p-3.5 rounded-xl border border-[#E4E7F2] dark:border-white/10 text-left hover:border-[#7558F5] transition-colors"
                    >
                      <Icon className="w-5 h-5 text-[#7558F5] shrink-0" />
                      <span className="text-sm font-medium text-[#101426] dark:text-white truncate">
                        {item.label}
                      </span>
                    </button>
                  );
                })}
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};
