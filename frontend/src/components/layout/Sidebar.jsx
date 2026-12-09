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
  CheckSquare,
  Sparkles
} from 'lucide-react';

export const Sidebar = () => {
  const { user } = useAuth();

  if (!user) return null;

  const studentLinks = [
    { 
      to: '/student/dashboard', 
      label: 'Twin Dashboard', 
      icon: LayoutDashboard,
      activeClass: 'bg-emerald-50 text-emerald-700 border-emerald-200 shadow-xs'
    },
    { 
      to: '/learn', 
      label: 'Learning Modules', 
      icon: BookOpen,
      activeClass: 'bg-sky-50 text-sky-700 border-sky-200 shadow-xs'
    },
    { 
      to: '/games', 
      label: 'Scenario Games', 
      icon: Gamepad2,
      activeClass: 'bg-purple-50 text-purple-700 border-purple-200 shadow-xs'
    },
    { 
      to: '/quiz', 
      label: 'AI Quiz Engine', 
      icon: HelpCircle,
      activeClass: 'bg-amber-50 text-amber-700 border-amber-200 shadow-xs'
    },
    { 
      to: '/activities', 
      label: 'Real Actions', 
      icon: Camera,
      activeClass: 'bg-emerald-50 text-emerald-700 border-emerald-200 shadow-xs'
    },
    { 
      to: '/challenges', 
      label: 'Quests & Streaks', 
      icon: Compass,
      activeClass: 'bg-yellow-50 text-yellow-800 border-yellow-200 shadow-xs'
    },
    { 
      to: '/leaderboard', 
      label: 'Leaderboard', 
      icon: Trophy,
      activeClass: 'bg-orange-50 text-orange-700 border-orange-200 shadow-xs'
    },
    { 
      to: '/mentor', 
      label: 'AI Eco Mentor', 
      icon: Bot,
      activeClass: 'bg-violet-50 text-violet-700 border-violet-200 shadow-xs'
    },
    { 
      to: '/profile', 
      label: 'Digital Twin & Badges', 
      icon: User,
      activeClass: 'bg-teal-50 text-teal-700 border-teal-200 shadow-xs'
    },
  ];

  const teacherLinks = [
    { 
      to: '/teacher/dashboard', 
      label: 'Analytics Dashboard', 
      icon: BarChart3,
      activeClass: 'bg-indigo-50 text-indigo-700 border-indigo-200 shadow-xs'
    },
    { 
      to: '/teacher/review', 
      label: 'Proof Approval Queue', 
      icon: CheckSquare,
      activeClass: 'bg-teal-50 text-teal-700 border-teal-200 shadow-xs'
    },
  ];

  const links = user.role === 'teacher' ? teacherLinks : studentLinks;

  return (
    <aside className="w-64 border-r border-[#DCE9E1] bg-white hidden md:flex flex-col justify-between py-6 px-4 shrink-0 shadow-[2px_0_12px_rgba(22,53,42,0.02)]">
      <div className="space-y-6">
        <div className="px-3">
          <p className="text-[11px] font-bold text-[#7A998B] tracking-wider uppercase">
            {user.role === 'teacher' ? 'Instructor Portal' : 'Student Navigation'}
          </p>
        </div>

        <nav className="space-y-1">
          {links.map((link) => {
            const Icon = link.icon;
            return (
              <NavLink
                key={link.to}
                to={link.to}
                className={({ isActive }) =>
                  `flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-all border ${
                    isActive
                      ? link.activeClass
                      : 'border-transparent text-[#527064] hover:text-[#16352A] hover:bg-[#F1F5F3]'
                  }`
                }
              >
                <Icon className="w-4 h-4 shrink-0" />
                <span>{link.label}</span>
              </NavLink>
            );
          })}
        </nav>
      </div>

      {/* Sustainability Tip Card */}
      {user.role === 'student' && (
        <div className="p-4 rounded-2xl bg-[#F0FDF4] border border-emerald-200 text-xs space-y-1.5 shadow-xs">
          <div className="flex items-center gap-1.5 text-emerald-800 font-semibold">
            <Sparkles className="w-3.5 h-3.5 text-emerald-600" />
            <span>Eco Fact of the Day</span>
          </div>
          <p className="text-[#527064] leading-relaxed text-[11px]">
            Fixing one leaking bathroom faucet saves up to 4,000 liters of freshwater every year.
          </p>
        </div>
      )}
    </aside>
  );
};
