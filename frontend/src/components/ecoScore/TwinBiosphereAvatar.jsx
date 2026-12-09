import React from 'react';
import { Sparkles, Shield, Heart, Zap } from 'lucide-react';

export const TwinBiosphereAvatar = ({ level = 1, ecoScore, score, points = 0, name = 'Student', showDetails = false }) => {
  const currentScore = score !== undefined ? score : (ecoScore !== undefined ? ecoScore : 50);
  const numericScore = Number(currentScore) || 0;
  const formattedScore = numericScore.toFixed(1).replace(/\.0$/, '');

  const stages = [
    {
      level: 1,
      minVitality: 0,
      maxVitality: 30,
      title: 'Eco Sprout',
      desc: 'Fresh seedling awakening in nutrient-rich organic soil.',
      primaryColor: '#16A34A',
      badgeBg: 'bg-emerald-50 text-emerald-800 border-emerald-200',
    },
    {
      level: 2,
      minVitality: 31,
      maxVitality: 50,
      title: 'Sapling',
      desc: 'Developing root system and initial organic leaves.',
      primaryColor: '#059669',
      badgeBg: 'bg-emerald-50 text-emerald-800 border-emerald-200',
    },
    {
      level: 2,
      minVitality: 51,
      maxVitality: 70,
      title: 'Growing Sapling',
      desc: 'Developing resilient root system and young canopy.',
      primaryColor: '#0D9488',
      badgeBg: 'bg-teal-50 text-teal-800 border-teal-200',
    },
    {
      level: 3,
      minVitality: 71,
      maxVitality: 85,
      title: 'Eco Guardian',
      desc: 'Lush canopy harboring diverse native biodiversity.',
      primaryColor: '#0284C7',
      badgeBg: 'bg-sky-50 text-sky-800 border-sky-200',
    },
    {
      level: 4,
      minVitality: 86,
      maxVitality: 100,
      title: 'Eco Champion',
      desc: 'Deep ecological anchor actively sustaining balanced life.',
      primaryColor: '#7C3AED',
      badgeBg: 'bg-purple-50 text-purple-800 border-purple-200',
    },
  ];

  // Stage derived deterministically from level and vitality
  const currentStage = stages.find(
    (s) => numericScore >= s.minVitality && numericScore <= s.maxVitality
  ) || stages.find((s) => s.level === level) || stages[2];

  return (
    <div className="card-base p-6 flex flex-col items-center justify-between text-center relative overflow-hidden group bg-white border border-[#DCE9E1] rounded-2xl shadow-sm">
      {/* Dynamic soft radial ambient glow */}
      <div
        className="absolute w-56 h-56 rounded-full blur-3xl opacity-15 pointer-events-none"
        style={{ backgroundColor: currentStage.primaryColor }}
      ></div>

      <div className="w-full flex items-center justify-between mb-3 text-xs">
        <span className={`badge-tag border ${currentStage.badgeBg}`}>
          Digital Twin State
        </span>
        <span className="flex items-center gap-1 text-emerald-700 font-semibold text-[11px] bg-emerald-50 px-2.5 py-0.5 rounded-full border border-emerald-200">
          <Heart className="w-3 h-3 fill-emerald-500 text-emerald-600" />
          Vitality: {formattedScore}%
        </span>
      </div>

      {/* Animated Visual Biosphere SVG */}
      <div className="relative w-40 h-40 flex items-center justify-center my-3">
        {/* Orbital rings */}
        <div className="absolute inset-0 rounded-full border border-dashed border-[#DCE9E1] animate-spin" style={{ animationDuration: '40s' }}></div>
        <div className="absolute inset-2 rounded-full border border-emerald-300/40 animate-spin" style={{ animationDuration: '24s', animationDirection: 'reverse' }}></div>

        {/* Central Avatar Visual by Level */}
        <div 
          className="w-28 h-28 rounded-full p-1 bg-gradient-to-tr from-[#F0FDF4] to-[#ECFDF5] border-2 shadow-sm flex items-center justify-center transition-transform duration-500 group-hover:scale-105"
          style={{ borderColor: currentStage.primaryColor }}
        >
          {level === 1 && (
            /* Level 1: Sprout */
            <svg viewBox="0 0 100 100" className="w-16 h-16 animate-bounce" style={{ animationDuration: '3s' }}>
              <path d="M50 85 C50 65, 45 45, 50 35 C55 45, 50 65, 50 85" stroke="#059669" strokeWidth="4" strokeLinecap="round" fill="none" />
              <path d="M50 40 C35 30, 30 15, 45 18 C50 20, 52 30, 50 40 Z" fill="#34d399" />
              <path d="M50 35 C65 25, 70 12, 55 15 C50 17, 48 25, 50 35 Z" fill="#10b981" />
              <ellipse cx="50" cy="85" rx="18" ry="5" fill="#A7F3D0" />
            </svg>
          )}

          {level === 2 && (
            /* Level 2: Sapling */
            <svg viewBox="0 0 100 100" className="w-18 h-18 animate-pulse">
              <path d="M50 85 Q48 55 50 30" stroke="#78350F" strokeWidth="5" strokeLinecap="round" fill="none" />
              <circle cx="50" cy="30" r="16" fill="#10B981" opacity="0.9" />
              <circle cx="38" cy="40" r="12" fill="#34D399" opacity="0.9" />
              <circle cx="62" cy="40" r="12" fill="#059669" opacity="0.9" />
              <ellipse cx="50" cy="85" rx="22" ry="6" fill="#A7F3D0" />
            </svg>
          )}

          {level === 3 && (
            /* Level 3: Thriving Grove */
            <svg viewBox="0 0 100 100" className="w-20 h-20 animate-pulse">
              <path d="M50 88 L50 45" stroke="#78350F" strokeWidth="7" strokeLinecap="round" />
              <path d="M50 60 Q35 50 28 42" stroke="#78350F" strokeWidth="4" strokeLinecap="round" fill="none" />
              <path d="M50 55 Q65 48 72 40" stroke="#78350F" strokeWidth="4" strokeLinecap="round" fill="none" />
              <circle cx="50" cy="32" r="20" fill="#10B981" />
              <circle cx="32" cy="40" r="15" fill="#14B8A6" />
              <circle cx="68" cy="40" r="15" fill="#059669" />
              <circle cx="50" cy="20" r="12" fill="#34D399" />
            </svg>
          )}

          {level === 4 && (
            /* Level 4: Biome Guardian */
            <svg viewBox="0 0 100 100" className="w-20 h-20 animate-pulse">
              <circle cx="50" cy="50" r="38" fill="none" stroke="#8B5CF6" strokeWidth="2" strokeDasharray="4 2" />
              <circle cx="50" cy="50" r="32" fill="#ECFDF5" />
              <path d="M50 90 L50 40" stroke="#92400E" strokeWidth="6" strokeLinecap="round" />
              <circle cx="50" cy="36" r="22" fill="#10B981" />
              <circle cx="34" cy="42" r="16" fill="#059669" />
              <circle cx="66" cy="42" r="16" fill="#14B8A6" />
              <polygon points="50,12 55,22 45,22" fill="#FBBF24" />
            </svg>
          )}

          {level >= 5 && (
            /* Level 5: Planetary Biosphere */
            <svg viewBox="0 0 100 100" className="w-22 h-22 animate-float">
              <circle cx="50" cy="50" r="32" fill="#0284C7" />
              <path d="M35 40 Q40 32 50 35 Q58 38 52 48 Q44 54 35 40 Z" fill="#10B981" />
              <path d="M42 60 Q52 58 60 65 Q55 75 42 70 Z" fill="#059669" />
              <circle cx="50" cy="50" r="36" fill="none" stroke="#38BDF8" strokeWidth="2" opacity="0.6" />
              <ellipse cx="50" cy="50" rx="44" ry="14" fill="none" stroke="#F59E0B" strokeWidth="2" transform="rotate(-25 50 50)" />
            </svg>
          )}
        </div>
      </div>

      <div className="space-y-1 mt-1">
        <h3 className="text-base font-bold font-heading text-[#16352A] flex items-center justify-center gap-1.5">
          <span>{currentStage.title}</span>
          <Sparkles className="w-3.5 h-3.5" style={{ color: currentStage.primaryColor }} />
        </h3>
        <p className="text-xs text-[#527064] max-w-xs leading-relaxed">{currentStage.desc}</p>
      </div>

      <div className="w-full pt-3 mt-3 border-t border-[#DCE9E1] flex items-center justify-around text-xs text-[#527064]">
        <span className="flex items-center gap-1 font-medium">
          <Shield className="w-3.5 h-3.5 text-indigo-600" /> Tier {level}
        </span>
        <span className="text-[#DCE9E1]">•</span>
        <span className="flex items-center gap-1 font-medium text-amber-700">
          <Zap className="w-3.5 h-3.5 text-amber-500 fill-amber-500" /> Live Aura
        </span>
      </div>
    </div>
  );
};
