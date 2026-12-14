/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { GymVisionProvider } from './hooks/useGymVisionStore';
import { AppLayout } from './layouts/AppLayout';
import { DashboardPage } from './pages/DashboardPage';
import { LiveCamerasPage } from './pages/LiveCamerasPage';
import { MembersPage } from './pages/MembersPage';
import { SettingsPage } from './pages/SettingsPage';

export default function App() {
  return (
    <GymVisionProvider>
      <BrowserRouter>
        <Routes>
          <Route element={<AppLayout />}>
            <Route path="/" element={<DashboardPage />} />
            <Route path="/live-cameras" element={<LiveCamerasPage />} />
            <Route path="/members" element={<MembersPage />} />
            <Route path="/settings" element={<SettingsPage />} />
            {/* Redirect legacy routes from earlier prototype */}
            <Route path="/live-monitoring" element={<Navigate to="/live-cameras" replace />} />
            <Route path="/memberships" element={<Navigate to="/members" replace />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Route>
        </Routes>
      </BrowserRouter>
    </GymVisionProvider>
  );
}
