import React from 'react';
import { Link, Navigate } from 'react-router-dom';
import { ShieldAlert, ArrowLeft, LogIn } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

export const ProtectedRoute = ({ children, allowedRole }) => {
  const { user, isAuthenticated, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#F5F9F6]">
        <div className="flex flex-col items-center gap-3">
          <div className="w-9 h-9 border-2 border-emerald-600 border-t-transparent rounded-full animate-spin"></div>
          <span className="text-xs font-semibold text-[#527064]">Loading your EcoTwin profile...</span>
        </div>
      </div>
    );
  }

  if (!isAuthenticated || !user) {
    const loginPath = allowedRole === 'teacher' ? '/teacher/login' : '/login';
    return <Navigate to={loginPath} replace />;
  }

  if (allowedRole && user.role !== allowedRole) {
    const ownDashboard = user.role === 'teacher' ? '/teacher/dashboard' : '/student/dashboard';
    const targetLogin = allowedRole === 'teacher' ? '/teacher/login' : '/login';
    const roleLabel = allowedRole === 'teacher' ? 'Faculty / Instructor' : 'Student';
    const currentRoleLabel = user.role === 'teacher' ? 'Faculty / Instructor' : 'Student';

    return (
      <div className="min-h-[65vh] flex items-center justify-center p-4">
        <div className="w-full max-w-md bg-white rounded-3xl p-8 border border-[#DCE9E1] shadow-xs text-center space-y-5">
          <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-rose-50 border border-rose-200 text-rose-600 mx-auto">
            <ShieldAlert className="w-7 h-7" />
          </div>

          <div className="space-y-2">
            <span className="inline-block px-3 py-1 rounded-full text-[11px] font-bold uppercase tracking-wider bg-rose-50 text-rose-700 border border-rose-200">
              403 • Access Denied
            </span>
            <h1 className="text-xl font-bold font-heading text-[#16352A]">
              Access Denied
            </h1>
            <p className="text-xs sm:text-sm text-[#527064] leading-relaxed">
              This route requires a <strong>{roleLabel}</strong> account. You are currently signed in as a{' '}
              <strong>{currentRoleLabel}</strong> ({user.name}).
            </p>
          </div>

          <div className="flex flex-col sm:flex-row gap-2.5 pt-2">
            <Link
              to={ownDashboard}
              className="flex-1 py-2.5 px-4 rounded-xl bg-[#16A34A] hover:bg-[#15803D] text-white text-xs font-semibold flex items-center justify-center gap-1.5 transition shadow-xs"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>My Dashboard</span>
            </Link>
            <Link
              to={targetLogin}
              className="flex-1 py-2.5 px-4 rounded-xl bg-[#F5F9F6] hover:bg-[#E2ECE6] border border-[#DCE9E1] text-[#16352A] text-xs font-semibold flex items-center justify-center gap-1.5 transition"
            >
              <LogIn className="w-3.5 h-3.5" />
              <span>{roleLabel} Login</span>
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return children;
};
