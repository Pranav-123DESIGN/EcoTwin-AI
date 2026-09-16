import React from 'react';
import { Award, Lock, CheckCircle2, Shield, Flame, Zap, Droplet, Globe, Leaf, Recycle } from 'lucide-react';

const iconMap = {
  recycle: Recycle,
  droplet: Droplet,
  zap: Zap,
  globe: Globe,
  leaf: Leaf,
  award: Award,
  'shield-check': Shield,
  flame: Flame,
};

export const BadgeGrid = ({ badges = [] }) => {
  return (
    <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
      {badges.map((badge) => {
        const Icon = iconMap[badge.icon_url] || Award;
        return (
          <div
            key={badge.id}
            className={`p-4 rounded-2xl border transition-all ${
              badge.earned
                ? 'bg-gradient-to-br from-white to-[#F0FDF4] border-emerald-300 shadow-xs hover:border-emerald-400'
                : 'bg-[#F7FAF8] border-[#E2ECE6] opacity-70 hover:opacity-90'
            }`}
          >
            <div className="flex items-center justify-between mb-3">
              <div
                className={`w-10 h-10 rounded-xl flex items-center justify-center ${
                  badge.earned
                    ? 'bg-gradient-to-tr from-emerald-600 to-teal-500 text-white shadow-xs'
                    : 'bg-[#E2ECE6] text-[#7A998B]'
                }`}
              >
                <Icon className="w-5 h-5" />
              </div>
              {badge.earned ? (
                <span className="flex items-center gap-1 text-[10px] font-bold text-emerald-700 bg-emerald-100/70 px-2 py-0.5 rounded-full">
                  <CheckCircle2 className="w-3 h-3" /> Unlocked
                </span>
              ) : (
                <span className="flex items-center gap-1 text-[10px] font-medium text-[#7A998B]">
                  <Lock className="w-3 h-3" /> Locked
                </span>
              )}
            </div>

            <h4 className="text-xs font-bold text-[#16352A] mb-1 font-heading">{badge.name}</h4>
            <p className="text-[11px] text-[#527064] line-clamp-2 leading-relaxed">
              {badge.description}
            </p>
          </div>
        );
      })}
    </div>
  );
};
