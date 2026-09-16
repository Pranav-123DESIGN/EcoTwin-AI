import React from 'react';
import { NavLink } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import {
  LayoutDashboard,
  BookOpen,
  Gamepad2,
  HelpCircle,
  Camera,
  Compass,
  Trophy,
  User,
  Bot,
  BarChart3,
  CheckSquare
} from 'lucide-react';

export const Sidebar = () => {
  const { user } = useAuth();

  if (!user) return null;

  const studentLinks = [
    { to: '/dashboard', label: 'Twin Dashboard', icon: LayoutDashboard },
    { to: '/learn', label: 'Learning Modules', icon: BookOpen },
    { to: '/games', label: 'Scenario Games', icon: Gamepad2 },
    { to: '/quiz', label: 'AI Quiz Engine', icon: HelpCircle },
    { to: '/activities', label: 'Real Actions', icon: Camera },
    { to: '/challenges', label: 'Quests & Streaks', icon: Compass },
    { to: '/leaderboard', label: 'Leaderboard', icon: Trophy },
    { to: '/mentor', label: 'AI Eco Mentor', icon: Bot },
    { to: '/profile', label: 'Digital Twin & Badges', icon: User },
  ];

  const teacherLinks = [
    { to: '/teacher/dashboard', label: 'Analytics Dashboard', icon: BarChart3 },
    { to: '/teacher/review', label: 'Proof Approval Queue', icon: CheckSquare },
  ];

  const links = user.role === 'teacher' ? teacherLinks : studentLinks;

  return (
    <aside className="w-64 border-r border-white/10 bg-slate-950/60 backdrop-blur-md hidden md:flex flex-col justify-between py-6 px-4">
      <div className="space-y-6">
        <div className="px-3">
          <p className="text-[11px] font-bold text-slate-500 tracking-wider uppercase">
            {user.role === 'teacher' ? 'Instructor Portal' : 'Student Navigation'}
          </p>
        </div>

        <nav className="space-y-1.5">
          {links.map((link) => {
            const Icon = link.icon;
            return (
              <NavLink
                key={link.to}
                to={link.to}
                className={({ isActive }) =>
                  `flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-all ${
                    isActive
                      ? 'bg-emerald-500/15 text-emerald-400 border border-emerald-500/30 shadow-sm shadow-emerald-500/10'
                      : 'text-slate-400 hover:text-slate-200 hover:bg-white/5'
                  }`
                }
              >
                <Icon className="w-4 h-4" />
                <span>{link.label}</span>
              </NavLink>
            );
          })}
        </nav>
      </div>

      {/* Mini Sustainability Tip Card */}
      {user.role === 'student' && (
        <div className="p-3.5 rounded-xl bg-gradient-to-br from-emerald-950/40 to-slate-900 border border-emerald-500/20 text-xs">
          <p className="font-semibold text-emerald-400 mb-1">Eco Fact of the Day</p>
          <p className="text-slate-400 leading-relaxed text-[11px]">
            Fixing one leaking bathroom tap saves up to 4,000 liters of freshwater every year.
          </p>
        </div>
      )}
    </aside>
  );
};
