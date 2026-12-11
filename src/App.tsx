/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { DhanifyProvider } from './context/DhanifyContext';
import { AppLayout } from './components/AppLayout';
import { ToastContainer } from './components/ToastContainer';
import { DashboardPage } from './pages/DashboardPage';
import { SendMoneyPage } from './pages/SendMoneyPage';
import { ReceiveMoneyPage } from './pages/ReceiveMoneyPage';
import { ScanPayPage } from './pages/ScanPayPage';
import { TransactionsPage } from './pages/TransactionsPage';
import { AnalyticsPage } from './pages/AnalyticsPage';
import { SmartSplitPage } from './pages/SmartSplitPage';
import { GoalsPage } from './pages/GoalsPage';
import { RewardsPage } from './pages/RewardsPage';
import { ProfileSettingsPage } from './pages/ProfileSettingsPage';
import { BillsRechargePage } from './pages/BillsRechargePage';

export default function App() {
  return (
    <DhanifyProvider>
      <BrowserRouter>
        <AppLayout>
          <Routes>
            <Route path="/" element={<DashboardPage />} />
            <Route path="/send" element={<SendMoneyPage />} />
            <Route path="/receive" element={<ReceiveMoneyPage />} />
            <Route path="/scan" element={<ScanPayPage />} />
            <Route path="/bills" element={<BillsRechargePage />} />
            <Route path="/transactions" element={<TransactionsPage />} />
            <Route path="/analytics" element={<AnalyticsPage />} />
            <Route path="/split" element={<SmartSplitPage />} />
            <Route path="/goals" element={<GoalsPage />} />
            <Route path="/rewards" element={<RewardsPage />} />
            <Route path="/profile" element={<ProfileSettingsPage />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </AppLayout>
        <ToastContainer />
      </BrowserRouter>
    </DhanifyProvider>
  );
}
