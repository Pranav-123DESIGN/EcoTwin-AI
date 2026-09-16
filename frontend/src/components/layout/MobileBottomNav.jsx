import React from 'react';
import { NavLink } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import {
  LayoutDashboard,
  BookOpen,
  Gamepad2,
  HelpCircle,
  Camera,
  BarChart3,
  CheckSquare
} from 'lucide-react';

export const MobileBottomNav = () => {
  const { user } = useAuth();
  if (!user) return null;

  const studentLinks = [
    { to: '/dashboard', label: 'Twin', icon: LayoutDashboard },
    { to: '/learn', label: 'Learn', icon: BookOpen },
    { to: '/games', label: 'Games', icon: Gamepad2 },
    { to: '/quiz', label: 'Quiz', icon: HelpCircle },
    { to: '/activities', label: 'Action', icon: Camera },
  ];

  const teacherLinks = [
    { to: '/teacher/dashboard', label: 'Analytics', icon: BarChart3 },
    { to: '/teacher/review', label: 'Reviews', icon: CheckSquare },
  ];

  const links = user.role === 'teacher' ? teacherLinks : studentLinks;

  return (
    <nav className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-slate-950/95 border-t border-white/10 backdrop-blur-xl px-2 py-1.5 flex items-center justify-around shadow-2xl">
      {links.map((link) => {
        const Icon = link.icon;
        return (
          <NavLink
            key={link.to}
            to={link.to}
            className={({ isActive }) =>
              `flex flex-col items-center gap-1 py-1 px-3 rounded-xl transition text-[10px] font-medium ${
                isActive
                  ? 'text-emerald-400 font-bold'
                  : 'text-slate-400 hover:text-white'
              }`
            }
          >
            <Icon className="w-5 h-5" />
            <span>{link.label}</span>
          </NavLink>
        );
      })}
    </nav>
  );
};
