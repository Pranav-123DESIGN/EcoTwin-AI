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
            className={`p-4 rounded-xl border transition-all ${
              badge.earned
                ? 'bg-emerald-950/20 border-emerald-500/40 shadow-sm shadow-emerald-500/10'
                : 'bg-slate-900/40 border-white/5 opacity-60'
            }`}
          >
            <div className="flex items-center justify-between mb-3">
              <div
                className={`w-10 h-10 rounded-xl flex items-center justify-center ${
                  badge.earned
                    ? 'bg-gradient-to-tr from-emerald-500 to-teal-400 text-slate-950 shadow-md shadow-emerald-500/30'
                    : 'bg-slate-800 text-slate-500'
                }`}
              >
                <Icon className="w-5 h-5" />
              </div>
              {badge.earned ? (
                <span className="flex items-center gap-1 text-[10px] font-semibold text-emerald-400">
                  <CheckCircle2 className="w-3 h-3" /> Unlocked
                </span>
              ) : (
                <span className="flex items-center gap-1 text-[10px] font-medium text-slate-500">
                  <Lock className="w-3 h-3" /> Locked
                </span>
              )}
            </div>

            <h4 className="text-xs font-bold text-white mb-1 font-heading">{badge.name}</h4>
            <p className="text-[11px] text-slate-400 line-clamp-2 leading-relaxed">
              {badge.description}
            </p>
          </div>
        );
      })}
    </div>
  );
};
