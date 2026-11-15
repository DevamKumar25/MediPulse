import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';

import { AuthProvider } from './context/AuthContext';
import { LanguageProvider } from './context/LanguageContext';
import { CartProvider } from './context/CartContext';
import { SocketProvider } from './context/SocketContext';

// Public pages
import LandingPage from './pages/public/LandingPage';
import LoginPage from './pages/public/LoginPage';
import RegisterPage from './pages/public/RegisterPage';

// Layouts & Protected Routes
import ProtectedRoute from './components/common/ProtectedRoute';
import UserLayout from './components/layout/UserLayout';
import PartnerLayout from './components/layout/PartnerLayout';

// User pages
import MedicinesPage from './pages/user/MedicinesPage';
import DoctorsPage from './pages/user/DoctorsPage';
import AppointmentsPage from './pages/user/AppointmentsPage';
import LabsPage from './pages/user/LabsPage';
import RecordsPage from './pages/user/RecordsPage';
import OffersPage from './pages/user/OffersPage';
import MorePage from './pages/user/MorePage';
import ProfilePage from './pages/user/ProfilePage';
import FamilyPage from './pages/user/FamilyPage';
import OrdersPage from './pages/user/OrdersPage';
import NotificationsPage from './pages/user/NotificationsPage';
import SettingsPage from './pages/user/SettingsPage';
import HelpSupportPage from './pages/user/HelpSupportPage';

// Partner pages
import PartnerDashboard from './pages/partner/PartnerDashboard';
import PartnerAppointments from './pages/partner/PartnerAppointments';
import PartnerAppointmentDetail from './pages/partner/PartnerAppointmentDetail';
import PartnerPatients from './pages/partner/PartnerPatients';
import PartnerPatientDetail from './pages/partner/PartnerPatientDetail';
import PartnerLabsCrud from './pages/partner/PartnerLabsCrud';
import PartnerMedicinesCrud from './pages/partner/PartnerMedicinesCrud';
import PartnerMorePage from './pages/partner/PartnerMorePage';
import PartnerProfilePage from './pages/partner/PartnerProfilePage';

function App() {
  return (
    <BrowserRouter>
      <LanguageProvider>
        <AuthProvider>
          <CartProvider>
            <SocketProvider>
              {/* Toast container with industry standard styles */}
              <Toaster
                position="top-right"
                toastOptions={{
                  duration: 4000,
                  style: {
                    background: '#ffffff',
                    color: '#0F172A',
                    borderRadius: '1rem',
                    boxShadow: '0 10px 25px -5px rgba(15, 107, 99, 0.15)',
                    padding: '12px 16px',
                    fontSize: '13px',
                    fontWeight: 500,
                    border: '1px solid #E2E8F0',
                  },
                  success: {
                    iconTheme: {
                      primary: '#0F6B63',
                      secondary: '#FFFFFF',
                    },
                  },
                  error: {
                    iconTheme: {
                      primary: '#DC2626',
                      secondary: '#FFFFFF',
                    },
                  },
                }}
              />

              <Routes>
                {/* Public Landing & Auth Routes */}
                <Route path="/" element={<LandingPage />} />
                <Route path="/login" element={<LoginPage />} />
                <Route path="/register" element={<RegisterPage />} />

                {/* Protected User Portal Routes (/app/...) */}
                <Route element={<ProtectedRoute allowedRole="user" />}>
                  <Route path="/app" element={<UserLayout />}>
                    <Route index element={<MedicinesPage />} />
                    <Route path="medicines" element={<MedicinesPage />} />
                    <Route path="doctors" element={<DoctorsPage />} />
                    <Route path="appointments" element={<AppointmentsPage />} />
                    <Route path="labs" element={<LabsPage />} />
                    <Route path="ayurvedic" element={<MedicinesPage defaultCategory="Ayurvedic Products" />} />
                    <Route path="records" element={<RecordsPage />} />
                    <Route path="offers" element={<OffersPage />} />
                    <Route path="more" element={<MorePage />} />
                    <Route path="profile" element={<ProfilePage />} />
                    <Route path="family" element={<FamilyPage />} />
                    <Route path="orders" element={<OrdersPage />} />
                    <Route path="notifications" element={<NotificationsPage />} />
                    <Route path="settings" element={<SettingsPage />} />
                    <Route path="support" element={<HelpSupportPage />} />
                  </Route>
                </Route>

                {/* Protected Partner / Doctor Portal Routes (/partner/...) */}
                <Route element={<ProtectedRoute allowedRole="partner" />}>
                  <Route path="/partner" element={<PartnerLayout />}>
                    <Route index element={<PartnerDashboard />} />
                    <Route path="dashboard" element={<PartnerDashboard />} />
                    <Route path="appointments" element={<PartnerAppointments />} />
                    <Route path="appointments/:id" element={<PartnerAppointmentDetail />} />
                    <Route path="patients" element={<PartnerPatients />} />
                    <Route path="patients/:id" element={<PartnerPatientDetail />} />
                    <Route path="labs" element={<PartnerLabsCrud />} />
                    <Route path="medicines" element={<PartnerMedicinesCrud />} />
                    <Route path="more" element={<PartnerMorePage />} />
                    <Route path="profile" element={<PartnerProfilePage />} />
                    <Route path="notifications" element={<NotificationsPage />} />
                  </Route>
                </Route>

                {/* Catch-all redirect */}
                <Route path="*" element={<Navigate to="/" replace />} />
              </Routes>
            </SocketProvider>
          </CartProvider>
        </AuthProvider>
      </LanguageProvider>
    </BrowserRouter>
  );
}

export default App;
