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
    { to: '/student/dashboard', label: 'Twin', icon: LayoutDashboard },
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
    <nav className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-white/95 border-t border-[#DCE9E1] backdrop-blur-xl px-3 py-2 flex items-center justify-around shadow-[0_-4px_20px_rgba(22,53,42,0.06)]">
      {links.map((link) => {
        const Icon = link.icon;
        return (
          <NavLink
            key={link.to}
            to={link.to}
            className={({ isActive }) =>
              `flex flex-col items-center gap-1 py-1 px-3 rounded-xl transition text-[11px] font-medium ${
                isActive
                  ? 'text-emerald-700 font-bold bg-emerald-50'
                  : 'text-[#527064] hover:text-[#16352A]'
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
