import LoginPage from './pages/LoginPage';
import Dashboard from './pages/Dashboard';
import Tickets from './pages/Tickets';
import TicketDetail from './pages/TicketDetail';
import UserManagement from './pages/UserManagement';
import Messages from './pages/Messages';
import Settings from './pages/Settings';
import KnowledgeBase from './pages/KnowledgeBase';
import ArticleDetail from './pages/ArticleDetail';
import Assets from './pages/Assets';
import Reports from './pages/Reports';
import Profile from './pages/Profile';
import AppLayout from './layouts/AppLayout';
import useAuthStore from './store/authStore';
import { BrowserRouter as Router, Routes, Route, Navigate, Outlet } from 'react-router-dom';

import { useState, useEffect } from 'react';
import notificationService from './services/notificationService';

const ProtectedRoute = ({ children }) => {
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);

  useEffect(() => {
    if (isAuthenticated) {
      notificationService.start();
    } else {
      notificationService.stop();
    }
  }, [isAuthenticated]);

  return isAuthenticated ? children : <Navigate to="/login" />;
};

const RoleBasedRedirect = () => {
  const { user } = useAuthStore();
  if (user?.role === 'Admin' || user?.role === 'ITPersonnel') {
    return <Dashboard />;
  }
  return <Navigate to="/tickets" replace />;
};

function App() {
  // Security Enhancement: Block DevTools and Context Menu
  useEffect(() => {
    const handleKeyDown = (e) => {
      // Allow F5 (Refresh) and F11 (Fullscreen) but block others
      if (
        e.key === 'F12' ||
        (e.ctrlKey && e.shiftKey && (e.key === 'I' || e.key === 'i' || e.key === 'J' || e.key === 'j' || e.key === 'C' || e.key === 'c')) ||
        (e.ctrlKey && (e.key === 'U' || e.key === 'u'))
      ) {
        e.preventDefault();
        return false;
      }
    };

    const handleContextMenu = (e) => {
      e.preventDefault();
      return false;
    };

    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('contextmenu', handleContextMenu);

    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('contextmenu', handleContextMenu);
    };
  }, []);

  return (
    <Router>
      <Routes>
        <Route path="/login" element={<LoginPage />} />

        <Route path="/" element={
          <ProtectedRoute>
            <AppLayout>
              <Outlet />
            </AppLayout>
          </ProtectedRoute>
        }>
          <Route index element={<RoleBasedRedirect />} />
          <Route path="dashboard" element={<RoleBasedRedirect />} />
          <Route path="tickets" element={<Tickets />} />
          <Route path="tickets/:id" element={<TicketDetail />} />
          <Route path="messages" element={<Messages />} />
          <Route path="kb" element={<KnowledgeBase />} />
          <Route path="kb/:id" element={<ArticleDetail />} />
          <Route path="assets" element={<Assets />} />
          <Route path="reports" element={<Reports />} />
          <Route path="settings" element={<Settings />} />
          <Route path="profile" element={<Profile />} />
          <Route path="admin/users" element={<UserManagement />} />
        </Route>

        <Route path="*" element={<Navigate to="/" />} />
      </Routes>
    </Router>
  );
}

export default App;
