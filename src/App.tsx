import React, { useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import Auth from './components/Auth';
import Onboarding from './components/Onboarding';
import Dashboard from './components/Dashboard';
import Store from './components/Store';
import Profile from './components/Profile';
import { useAuthStore } from './store/authStore';
import { Zap } from 'lucide-react';

const LoadingScreen = () => (
  <div className="h-screen w-screen flex flex-col items-center justify-center bg-slate-950 text-white gap-6">
    <div className="w-16 h-16 bg-blue-600 rounded-2xl flex items-center justify-center shadow-2xl shadow-blue-500/40 animate-pulse">
      <Zap className="text-white w-8 h-8" />
    </div>
    <p className="text-slate-500 text-sm font-mono tracking-widest uppercase animate-pulse">Sincronizando Protocolos...</p>
  </div>
);

const ProtectedRoute = ({ children, requireOnboarding = true }: { children: React.ReactNode, requireOnboarding?: boolean }) => {
  const { token, user, isLoading } = useAuthStore();
  const location = useLocation();
  
  if (isLoading) return <LoadingScreen />;
  
  if (!token) return <Navigate to="/login" state={{ from: location }} replace />;
  
  if (requireOnboarding && !user?.onboarding_completed) {
    return <Navigate to="/onboarding" replace />;
  }

  if (!requireOnboarding && user?.onboarding_completed && location.pathname === '/onboarding') {
    return <Navigate to="/dashboard" replace />;
  }
  
  return <>{children}</>;
};

const MobileContainer = ({ children }: { children: React.ReactNode }) => (
  <div className="min-h-screen bg-slate-950 flex justify-center overflow-hidden">
    <div className="w-full max-w-[420px] h-screen bg-[#0B1220] relative flex flex-col shadow-2xl border-x border-white/5 overflow-hidden">
      {children}
    </div>
  </div>
);

export default function App() {
  const { token, setAuth, setLoading, logout } = useAuthStore();

  useEffect(() => {
    const verifySession = async () => {
      if (!token) {
        setLoading(false);
        return;
      }

      try {
        const res = await fetch('/api/auth/me', {
          headers: { 'Authorization': `Bearer ${token}` }
        });
        
        if (res.ok) {
          const data = await res.json();
          setAuth(token, data.user);
        } else {
          logout();
        }
      } catch (e) {
        console.error("Session verification failed", e);
      } finally {
        setLoading(false);
      }
    };

    verifySession();
  }, []);

  return (
    <Router>
      <MobileContainer>
        <Routes>
          <Route path="/login" element={<Auth />} />
          <Route path="/onboarding" element={
            <ProtectedRoute requireOnboarding={false}>
              <Onboarding />
            </ProtectedRoute>
          } />
          <Route path="/dashboard" element={
            <ProtectedRoute>
              <Dashboard />
            </ProtectedRoute>
          } />
          <Route path="/routines" element={
            <ProtectedRoute>
              <Dashboard />
            </ProtectedRoute>
          } />
          <Route path="/store" element={
            <ProtectedRoute>
              <Store />
            </ProtectedRoute>
          } />
          <Route path="/profile" element={
            <ProtectedRoute>
              <Profile />
            </ProtectedRoute>
          } />
          <Route path="/" element={<Navigate to="/dashboard" replace />} />
        </Routes>
      </MobileContainer>
    </Router>
  );
}
