import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';

// Layouts
import { PublicLayout } from './layouts/PublicLayout';
import { AdminLayout } from './layouts/AdminLayout';

// Public Pages
import { Home } from './pages/Home';
import { Opportunities } from './pages/Opportunities';
import { JobDetails } from './pages/JobDetails';
import { Referral } from './pages/Referral';
import { ReferralConfirmed } from './pages/ReferralConfirmed';
import { TrackReferral } from './pages/TrackReferral';
import { About } from './pages/About';
import { Contact } from './pages/Contact';

// Admin Pages
import { AdminLogin } from './pages/admin/AdminLogin';
import { Dashboard } from './pages/admin/Dashboard';
import { AdminReferrals } from './pages/admin/AdminReferrals';
import { AdminSlots } from './pages/admin/AdminSlots';
import { AdminJobs } from './pages/admin/AdminJobs';
import { AdminCandidates } from './pages/admin/AdminCandidates';
import { AdminReferrers } from './pages/admin/AdminReferrers';
import { AdminReports } from './pages/admin/AdminReports';
import { AdminContact } from './pages/admin/AdminContact';
import { AdminSettings } from './pages/admin/AdminSettings';

export const App: React.FC = () => {
  return (
    <BrowserRouter>
      <Routes>
        {/* Public Visitor Routes (No login required) */}
        <Route element={<PublicLayout />}>
          <Route path="/" element={<Home />} />
          <Route path="/opportunities" element={<Opportunities />} />
          <Route path="/jobs" element={<Opportunities />} />
          <Route path="/jobs/:id" element={<JobDetails />} />
          <Route path="/referral" element={<Referral />} />
          <Route path="/referral-confirmed" element={<ReferralConfirmed />} />
          <Route path="/track-referral" element={<TrackReferral />} />
          <Route path="/about" element={<About />} />
          <Route path="/contact" element={<Contact />} />
        </Route>

        {/* Admin Login */}
        <Route path="/admin/login" element={<AdminLogin />} />

        {/* Secure Admin Portal */}
        <Route path="/admin" element={<AdminLayout />}>
          <Route index element={<Dashboard />} />
          <Route path="referrals" element={<AdminReferrals />} />
          <Route path="slots" element={<AdminSlots />} />
          <Route path="jobs" element={<AdminJobs />} />
          <Route path="candidates" element={<AdminCandidates />} />
          <Route path="referrers" element={<AdminReferrers />} />
          <Route path="reports" element={<AdminReports />} />
          <Route path="contact" element={<AdminContact />} />
          <Route path="settings" element={<AdminSettings />} />
        </Route>

        {/* Catch-all redirect */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
};

export default App;
