import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { soundFx } from '../../utils/audioFx';
import {
  Leaf,
  Award,
  Zap,
  LogOut,
  Volume2,
  VolumeX,
  Sliders,
  ShieldAlert,
  MessageSquare
} from 'lucide-react';

export const Navbar = ({ onOpenSimulator }) => {
  const { user, digitalTwin, logout } = useAuth();
  const navigate = useNavigate();
  const [isMuted, setIsMuted] = useState(soundFx.isMuted());

  const handleLogout = () => {
    soundFx.playTap();
    logout();
    navigate('/login');
  };

  const handleToggleSound = () => {
    const muted = soundFx.toggleMute();
    setIsMuted(muted);
    if (!muted) soundFx.playSuccess();
  };

  return (
    <header className="sticky top-0 z-40 w-full border-b border-white/10 bg-slate-950/80 backdrop-blur-md">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
        {/* Brand Logo */}
        <Link to="/" className="flex items-center gap-3 group">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-emerald-600 to-teal-400 p-0.5 shadow-lg shadow-emerald-500/20 group-hover:scale-105 transition-transform">
            <div className="w-full h-full bg-slate-950 rounded-[10px] flex items-center justify-center">
              <Leaf className="w-5 h-5 text-emerald-400" />
            </div>
          </div>
          <div>
            <span className="text-xl font-bold font-heading bg-gradient-to-r from-emerald-400 via-teal-300 to-cyan-400 bg-clip-text text-transparent">
              EcoTwin AI
            </span>
            <span className="block text-[10px] tracking-widest text-slate-400 font-semibold uppercase -mt-1">
              Autonomous EdTech Twin
            </span>
          </div>
        </Link>

        {/* User Status Bar */}
        {user ? (
          <div className="flex items-center gap-2 sm:gap-4">
            {user.role === 'student' && digitalTwin && (
              <>
                {/* Level Badge */}
                <div className="hidden sm:flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-950/50 border border-emerald-500/30 text-emerald-300 text-xs font-semibold">
                  <Award className="w-3.5 h-3.5 text-emerald-400" />
                  <span>Level {digitalTwin.level}</span>
                </div>

                {/* Points */}
                <div className="flex items-center gap-1 px-3 py-1 rounded-full bg-amber-950/40 border border-amber-500/30 text-amber-300 text-xs font-semibold">
                  <Zap className="w-3.5 h-3.5 text-amber-400 fill-amber-400/40" />
                  <span>{digitalTwin.points} pts</span>
                </div>

                {/* Eco Impact Score Pill with Simulator Click */}
                {onOpenSimulator && (
                  <button
                    onClick={onOpenSimulator}
                    className="hidden lg:flex items-center gap-1.5 px-3 py-1 rounded-full bg-teal-950/50 border border-teal-500/30 text-teal-300 text-xs font-semibold hover:border-teal-400 transition cursor-pointer group"
                    title="Launch What-If Score Simulator"
                  >
                    <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping"></span>
                    <span>Eco Impact: {digitalTwin.eco_impact_score}/100</span>
                    <Sliders className="w-3 h-3 text-teal-400 ml-0.5 opacity-60 group-hover:opacity-100" />
                  </button>
                )}
              </>
            )}

            {user.role === 'teacher' && (
              <div className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-indigo-950/60 border border-indigo-500/40 text-indigo-300 text-xs font-semibold">
                <ShieldAlert className="w-3.5 h-3.5 text-indigo-400" />
                <span>Instructor Console</span>
              </div>
            )}

            {/* Audio Toggle Button */}
            <button
              onClick={handleToggleSound}
              className="p-2 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-slate-400 hover:text-white transition"
              title={isMuted ? 'Unmute Audio FX' : 'Mute Audio FX'}
            >
              {isMuted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4 text-emerald-400" />}
            </button>

            {/* Profile info & Logout */}
            <div className="flex items-center gap-2 sm:gap-3 pl-2 sm:pl-3 border-l border-white/10">
              <div className="text-right hidden md:block">
                <p className="text-xs font-semibold text-slate-200">{user.name}</p>
                <p className="text-[10px] text-slate-400 capitalize">{user.role}</p>
              </div>

              <button
                onClick={handleLogout}
                className="p-2 rounded-xl bg-white/5 hover:bg-rose-950/40 border border-white/10 hover:border-rose-500/30 text-slate-400 hover:text-rose-300 transition"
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
            <Link to="/register" className="btn-primary text-xs py-1.5 px-3.5">
              Get Started
            </Link>
          </div>
        )}
      </div>
    </header>
  );
};
