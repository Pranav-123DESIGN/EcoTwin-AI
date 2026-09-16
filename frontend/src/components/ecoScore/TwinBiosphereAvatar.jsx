import React from 'react';
import { Sparkles, Shield, Heart, Zap, Globe } from 'lucide-react';

export const TwinBiosphereAvatar = ({ level = 1, ecoScore = 50, name = 'Student' }) => {
  const cleanScore = Math.min(100, Math.max(0, Math.round(ecoScore)));

  const stages = [
    {
      level: 1,
      title: 'Eco Sprout',
      desc: 'Fresh seedling awakening in rich organic soil.',
      primaryColor: '#10b981',
      glow: 'shadow-emerald-500/30',
    },
    {
      level: 2,
      title: 'Growing Sapling',
      desc: 'Developing root system and young foliage.',
      primaryColor: '#14b8a6',
      glow: 'shadow-teal-500/30',
    },
    {
      level: 3,
      title: 'Thriving Grove',
      desc: 'Lush canopy harboring diverse micro-fauna.',
      primaryColor: '#06b6d4',
      glow: 'shadow-cyan-500/30',
    },
    {
      level: 4,
      title: 'Biome Guardian',
      desc: 'Ancient ecological anchor filtering atmospheric carbon.',
      primaryColor: '#8b5cf6',
      glow: 'shadow-purple-500/30',
    },
    {
      level: 5,
      title: 'Planetary Biosphere',
      desc: 'Harmonious closed-loop biosphere sustaining balanced life.',
      primaryColor: '#f59e0b',
      glow: 'shadow-amber-500/40',
    },
  ];

  const currentStage = stages.find((s) => s.level === level) || stages[0];

  return (
    <div className="glass-panel p-6 flex flex-col items-center justify-between text-center relative overflow-hidden group">
      {/* Dynamic ambient radial pulse behind avatar */}
      <div
        className="absolute w-48 h-48 rounded-full blur-3xl opacity-30 animate-pulse pointer-events-none"
        style={{ backgroundColor: currentStage.primaryColor }}
      ></div>

      <div className="w-full flex items-center justify-between mb-3 text-xs">
        <span className="badge-tag bg-white/5 text-slate-300 border border-white/10">
          Digital Twin State
        </span>
        <span className="flex items-center gap-1 text-emerald-400 font-semibold text-[11px]">
          <Heart className="w-3 h-3 fill-emerald-400/40 text-emerald-400" />
          Vitality: {cleanScore}%
        </span>
      </div>

      {/* Animated Visual Biosphere SVG */}
      <div className="relative w-40 h-40 flex items-center justify-center my-2">
        {/* Orbital rings */}
        <div className="absolute inset-0 rounded-full border border-dashed border-white/15 animate-spin" style={{ animationDuration: '35s' }}></div>
        <div className="absolute inset-2 rounded-full border border-emerald-500/20 animate-spin" style={{ animationDuration: '20s', animationDirection: 'reverse' }}></div>

        {/* Central Avatar Visual by Level */}
        <div className={`w-28 h-28 rounded-full p-1 bg-gradient-to-tr from-slate-900 to-slate-800 border-2 shadow-2xl flex items-center justify-center transition-transform duration-500 group-hover:scale-105 ${currentStage.glow}`}
             style={{ borderColor: currentStage.primaryColor }}>
          {level === 1 && (
            /* Level 1: Sprout */
            <svg viewBox="0 0 100 100" className="w-16 h-16 animate-bounce" style={{ animationDuration: '3s' }}>
              <path d="M50 85 C50 65, 45 45, 50 35 C55 45, 50 65, 50 85" stroke="#059669" strokeWidth="4" strokeLinecap="round" fill="none" />
              <path d="M50 40 C35 30, 30 15, 45 18 C50 20, 52 30, 50 40 Z" fill="#34d399" />
              <path d="M50 35 C65 25, 70 12, 55 15 C50 17, 48 25, 50 35 Z" fill="#10b981" />
              <ellipse cx="50" cy="85" rx="18" ry="5" fill="#334155" />
            </svg>
          )}

          {level === 2 && (
            /* Level 2: Sapling */
            <svg viewBox="0 0 100 100" className="w-18 h-18 animate-pulse-subtle">
              <path d="M50 85 Q48 55 50 30" stroke="#78350f" strokeWidth="6" strokeLinecap="round" fill="none" />
              <circle cx="50" cy="30" r="16" fill="#10b981" opacity="0.9" />
              <circle cx="38" cy="40" r="12" fill="#34d399" opacity="0.9" />
              <circle cx="62" cy="40" r="12" fill="#059669" opacity="0.9" />
              <ellipse cx="50" cy="85" rx="22" ry="6" fill="#1e293b" />
            </svg>
          )}

          {level === 3 && (
            /* Level 3: Thriving Grove */
            <svg viewBox="0 0 100 100" className="w-20 h-20 animate-pulse-subtle">
              <path d="M50 88 L50 45" stroke="#78350f" strokeWidth="8" strokeLinecap="round" />
              <path d="M50 60 Q35 50 28 42" stroke="#78350f" strokeWidth="4" strokeLinecap="round" fill="none" />
              <path d="M50 55 Q65 48 72 40" stroke="#78350f" strokeWidth="4" strokeLinecap="round" fill="none" />
              <circle cx="50" cy="32" r="20" fill="#10b981" />
              <circle cx="32" cy="40" r="15" fill="#14b8a6" />
              <circle cx="68" cy="40" r="15" fill="#059669" />
              <circle cx="50" cy="20" r="12" fill="#34d399" />
            </svg>
          )}

          {level === 4 && (
            /* Level 4: Biome Guardian */
            <svg viewBox="0 0 100 100" className="w-20 h-20 animate-pulse-subtle">
              <circle cx="50" cy="50" r="38" fill="none" stroke="#8b5cf6" strokeWidth="2" strokeDasharray="4 2" />
              <circle cx="50" cy="50" r="32" fill="#064e3b" />
              <path d="M50 90 L50 40" stroke="#92400e" strokeWidth="7" strokeLinecap="round" />
              <circle cx="50" cy="36" r="22" fill="#10b981" />
              <circle cx="34" cy="42" r="16" fill="#059669" />
              <circle cx="66" cy="42" r="16" fill="#14b8a6" />
              <polygon points="50,12 55,22 45,22" fill="#fbbf24" />
            </svg>
          )}

          {level >= 5 && (
            /* Level 5: Planetary Biosphere */
            <svg viewBox="0 0 100 100" className="w-22 h-22 animate-float">
              {/* Planetary sphere */}
              <circle cx="50" cy="50" r="32" fill="#0284c7" />
              {/* Continents */}
              <path d="M35 40 Q40 32 50 35 Q58 38 52 48 Q44 54 35 40 Z" fill="#10b981" />
              <path d="M42 60 Q52 58 60 65 Q55 75 42 70 Z" fill="#059669" />
              {/* Atmosphere ring */}
              <circle cx="50" cy="50" r="36" fill="none" stroke="#38bdf8" strokeWidth="2" opacity="0.6" />
              {/* Orbital ecological ring */}
              <ellipse cx="50" cy="50" rx="44" ry="14" fill="none" stroke="#f59e0b" strokeWidth="2" transform="rotate(-25 50 50)" />
            </svg>
          )}
        </div>

        {/* Ambient floating firefly stars */}
        <span className="absolute top-2 right-4 w-1.5 h-1.5 rounded-full bg-emerald-400 animate-ping"></span>
        <span className="absolute bottom-3 left-3 w-1.5 h-1.5 rounded-full bg-cyan-400 animate-ping" style={{ animationDelay: '1s' }}></span>
      </div>

      <div className="space-y-1 mt-2">
        <h3 className="text-base font-bold font-heading text-white flex items-center justify-center gap-1.5">
          <span>{currentStage.title}</span>
          <Sparkles className="w-3.5 h-3.5" style={{ color: currentStage.primaryColor }} />
        </h3>
        <p className="text-xs text-slate-300 max-w-xs">{currentStage.desc}</p>
      </div>

      <div className="w-full pt-3 mt-3 border-t border-white/5 flex items-center justify-around text-xs text-slate-400">
        <span className="flex items-center gap-1">
          <Shield className="w-3.5 h-3.5 text-indigo-400" /> Tier {level}
        </span>
        <span className="text-slate-600">•</span>
        <span className="flex items-center gap-1">
          <Zap className="w-3.5 h-3.5 text-amber-400 fill-amber-400" /> Live Aura
        </span>
      </div>
    </div>
  );
};
