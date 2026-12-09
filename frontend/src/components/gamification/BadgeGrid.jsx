import React, { useState } from 'react';
import { Award, Lock, CheckCircle2, Shield, Flame, Zap, Droplet, Globe, Leaf, Recycle, X } from 'lucide-react';
import { soundFx } from '../../utils/audioFx';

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

const BADGE_REQUIREMENTS = {
  waste_warrior: {
    domain: 'Waste Management',
    requirement: '75% Waste Management mastery or complete lesson & quiz',
    metricKey: 'Waste Management',
  },
  water_guardian: {
    domain: 'Water Conservation',
    requirement: '75% Water Conservation mastery or complete lesson & quiz',
    metricKey: 'Water Conservation',
  },
  energy_saver: {
    domain: 'Energy Conservation',
    requirement: '75% Energy Conservation mastery or complete lesson & quiz',
    metricKey: 'Energy Conservation',
  },
  climate_pioneer: {
    domain: 'Climate Change',
    requirement: '75% Climate Change mastery or complete lesson & quiz',
    metricKey: 'Climate Change',
  },
  biodiversity_champion: {
    domain: 'Biodiversity',
    requirement: '75% Biodiversity mastery or complete lesson & quiz',
    metricKey: 'Biodiversity',
  },
  quiz_master: {
    domain: 'AI Quizzes',
    requirement: 'Score ≥ 90% on at least 3 distinct quizzes',
    metricKey: null,
  },
  eco_activist: {
    domain: 'Real Actions',
    requirement: '5 verified & approved real-world sustainability activities',
    metricKey: null,
  },
  streak_5: {
    domain: 'Engagement',
    requirement: 'Maintain ≥ 70% consistency score across consecutive active sessions',
    metricKey: null,
  },
};

export const BadgeGrid = ({ badges = [], knowledge = {} }) => {
  const [selectedBadge, setSelectedBadge] = useState(null);

  const handleBadgeClick = (badge) => {
    soundFx.playTap();
    setSelectedBadge(badge);
  };

  return (
    <>
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        {badges.map((badge) => {
          const Icon = iconMap[badge.icon_url] || Award;
          return (
            <div
              key={badge.id}
              onClick={() => handleBadgeClick(badge)}
              role="button"
              tabIndex={0}
              className={`p-4 rounded-2xl border transition-all cursor-pointer text-left ${
                badge.earned
                  ? 'bg-gradient-to-br from-white to-[#F0FDF4] border-emerald-300 shadow-xs hover:border-emerald-500 hover:shadow-sm'
                  : 'bg-[#F7FAF8] border-[#E2ECE6] opacity-75 hover:opacity-100 hover:border-emerald-200'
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

      {/* Badge Details Modal */}
      {selectedBadge && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#16352A]/40 backdrop-blur-sm animate-fade-in">
          <div className="bg-white rounded-3xl w-full max-w-sm p-6 space-y-4 border border-[#DCE9E1] shadow-2xl relative">
            <button
              onClick={() => setSelectedBadge(null)}
              className="absolute top-4 right-4 p-2 rounded-xl bg-[#F5F9F6] text-[#527064] hover:text-[#16352A] hover:bg-[#E2ECE6] transition-colors"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="flex items-center gap-3.5 pt-1">
              <div
                className={`w-12 h-12 rounded-2xl flex items-center justify-center shrink-0 ${
                  selectedBadge.earned
                    ? 'bg-gradient-to-tr from-emerald-600 to-teal-500 text-white shadow-sm'
                    : 'bg-[#E2ECE6] text-[#7A998B]'
                }`}
              >
                {React.createElement(iconMap[selectedBadge.icon_url] || Award, { className: 'w-6 h-6' })}
              </div>
              <div>
                <h3 className="text-base font-bold font-heading text-[#16352A]">
                  {selectedBadge.name}
                </h3>
                <span
                  className={`inline-flex items-center gap-1 text-[11px] font-semibold px-2 py-0.5 rounded-full mt-0.5 ${
                    selectedBadge.earned
                      ? 'bg-emerald-100 text-emerald-800 border border-emerald-200'
                      : 'bg-slate-100 text-slate-600 border border-slate-200'
                  }`}
                >
                  {selectedBadge.earned ? (
                    <>
                      <CheckCircle2 className="w-3 h-3 text-emerald-600" />
                      Unlocked
                    </>
                  ) : (
                    <>
                      <Lock className="w-3 h-3 text-slate-400" />
                      Locked
                    </>
                  )}
                </span>
              </div>
            </div>

            <p className="text-xs text-[#527064] leading-relaxed">
              {selectedBadge.description}
            </p>

            <div className="p-3.5 rounded-xl bg-[#F8FAF9] border border-[#DCE9E1] space-y-2 text-xs">
              <div>
                <span className="font-semibold text-[#16352A] block text-[11px] uppercase tracking-wider">
                  Requirement:
                </span>
                <span className="text-[#527064]">
                  {BADGE_REQUIREMENTS[selectedBadge.rule_key]?.requirement || 'Complete designated curriculum milestones.'}
                </span>
              </div>

              {BADGE_REQUIREMENTS[selectedBadge.rule_key]?.metricKey && (
                <div>
                  <span className="font-semibold text-[#16352A] block text-[11px] uppercase tracking-wider">
                    Current Mastery:
                  </span>
                  <div className="flex items-center justify-between text-xs mt-0.5">
                    <span className="text-[#527064]">
                      {BADGE_REQUIREMENTS[selectedBadge.rule_key].metricKey}
                    </span>
                    <span className="font-bold text-[#16A34A]">
                      {knowledge[BADGE_REQUIREMENTS[selectedBadge.rule_key].metricKey] !== undefined
                        ? `${knowledge[BADGE_REQUIREMENTS[selectedBadge.rule_key].metricKey]}%`
                        : '0%'}
                    </span>
                  </div>
                </div>
              )}
            </div>

            <div className="pt-2 flex justify-end">
              <button
                onClick={() => setSelectedBadge(null)}
                className="btn-primary text-xs py-2 px-4"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};
