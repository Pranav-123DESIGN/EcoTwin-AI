import React, { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { isAuthRoutePath } from '../../api/client';
import { soundFx } from '../../utils/audioFx';
import {
  Leaf,
  Award,
  Zap,
  LogOut,
  Volume2,
  VolumeX,
  Sliders,
  ShieldCheck,
} from 'lucide-react';

export const Navbar = ({ onOpenSimulator }) => {
  const { user, digitalTwin, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [isMuted, setIsMuted] = useState(soundFx.isMuted());

  const isAuthPage = isAuthRoutePath(location.pathname);
  const activeUser = isAuthPage ? null : user;
  const brandDestination =
    activeUser?.role === 'teacher'
      ? '/teacher/dashboard'
      : activeUser?.role === 'student'
      ? '/student/dashboard'
      : location.pathname.startsWith('/teacher')
      ? '/teacher/login'
      : '/login';

  const handleLogout = () => {
    soundFx.playTap();
    const currentRole = user?.role;
    logout(currentRole);
    if (currentRole === 'teacher') {
      navigate('/teacher/login', { replace: true });
    } else {
      navigate('/login', { replace: true });
    }
  };

  const handleToggleSound = () => {
    const muted = soundFx.toggleMute();
    setIsMuted(muted);
    if (!muted) soundFx.playSuccess();
  };

  return (
    <header className="sticky top-0 z-40 w-full border-b border-[#DCE9E1] bg-white/95 backdrop-blur-md shadow-[0_2px_12px_rgba(22,53,42,0.03)]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
        {/* Brand Logo */}
        <Link to={brandDestination} className="flex items-center gap-3 group">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-emerald-600 to-teal-500 p-0.5 shadow-sm shadow-emerald-600/20 group-hover:scale-105 transition-transform">
            <div className="w-full h-full bg-white rounded-[10px] flex items-center justify-center">
              <Leaf className="w-5 h-5 text-emerald-600" />
            </div>
          </div>
          <div>
            <span className="text-xl font-bold font-heading text-[#16352A] tracking-tight">
              EcoTwin<span className="text-emerald-600"> AI</span>
            </span>
            <span className="block text-[10px] tracking-widest text-[#7A998B] font-semibold uppercase -mt-1">
              Autonomous EdTech Twin
            </span>
          </div>
        </Link>

        {/* User Status Bar */}
        {activeUser ? (
          <div className="flex items-center gap-2 sm:gap-3">
            {activeUser.role === 'student' && digitalTwin && (
              <>
                {/* Level Badge */}
                <div className="hidden sm:flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-semibold shadow-xs">
                  <Award className="w-3.5 h-3.5 text-emerald-600" />
                  <span>Level {digitalTwin.level}</span>
                </div>

                {/* Points */}
                <div className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-50 border border-amber-200 text-amber-800 text-xs font-semibold shadow-xs">
                  <Zap className="w-3.5 h-3.5 text-amber-500 fill-amber-500" />
                  <span>{digitalTwin.points} pts</span>
                </div>

                {/* Eco Impact Score Pill with Simulator Trigger */}
                {onOpenSimulator && (
                  <button
                    onClick={onOpenSimulator}
                    className="hidden lg:flex items-center gap-1.5 px-3 py-1 rounded-full bg-teal-50 border border-teal-200 text-teal-800 text-xs font-semibold hover:border-teal-400 hover:bg-teal-100 transition cursor-pointer group shadow-xs"
                    title="Launch What-If Score Simulator"
                  >
                    <span className="w-2 h-2 rounded-full bg-emerald-500 animate-ping"></span>
                    <span>Eco Impact: {Number(digitalTwin.eco_impact_score || 0).toFixed(1).replace(/\.0$/, '')}/100</span>
                    <Sliders className="w-3 h-3 text-teal-600 ml-0.5 opacity-60 group-hover:opacity-100 transition-opacity" />
                  </button>
                )}
              </>
            )}

            {activeUser.role === 'teacher' && (
              <div className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-indigo-50 border border-indigo-200 text-indigo-700 text-xs font-semibold shadow-xs">
                <ShieldCheck className="w-3.5 h-3.5 text-indigo-600" />
                <span>Instructor Console</span>
              </div>
            )}

            {/* Audio Toggle Button */}
            <button
              onClick={handleToggleSound}
              className="p-2 rounded-xl bg-[#F1F5F3] hover:bg-[#E2ECE6] border border-[#DCE9E1] text-[#527064] hover:text-[#16352A] transition"
              title={isMuted ? 'Unmute Audio FX' : 'Mute Audio FX'}
            >
              {isMuted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4 text-emerald-600" />}
            </button>

            {/* Profile Info & Logout */}
            <div className="flex items-center gap-2 sm:gap-3 pl-2 sm:pl-3 border-l border-[#DCE9E1]">
              <div className="text-right hidden md:block">
                <p className="text-xs font-semibold text-[#16352A]">{activeUser.name}</p>
                <p className="text-[10px] text-[#7A998B] capitalize">{activeUser.role}</p>
              </div>

              <button
                onClick={handleLogout}
                className="p-2 rounded-xl bg-[#F1F5F3] hover:bg-rose-50 border border-[#DCE9E1] hover:border-rose-200 text-[#527064] hover:text-rose-600 transition"
                title="Log Out"
              >
                <LogOut className="w-4 h-4" />
              </button>
            </div>
          </div>
        ) : (
          <div className="flex items-center gap-3">
            <Link to="/login" className="btn-secondary text-xs py-1.5 px-3.5">
              Sign In
            </Link>
            <Link to="/login" className="btn-primary text-xs py-1.5 px-3.5">
              Get Started
            </Link>
          </div>
        )}
      </div>
    </header>
  );
};
