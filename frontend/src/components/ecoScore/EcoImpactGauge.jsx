import React from 'react';
import { BookOpen, Gamepad2, Compass, Camera, Flame } from 'lucide-react';

export const EcoImpactGauge = ({ score = 0, knowledge = {}, consistency = 50, engagement = 0 }) => {
  const cleanScore = Math.min(100, Math.max(0, Math.round(score)));
  
  // SVG circular arc calculation
  const radius = 68;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (cleanScore / 100) * circumference;

  // Derive component estimates for visualization
  const kScores = Object.values(knowledge || {});
  const avgK = kScores.length > 0 ? Math.round(kScores.reduce((a, b) => a + b, 0) / kScores.length) : 40;

  const components = [
    { label: 'Knowledge (K)', weight: '30%', val: avgK, icon: BookOpen, color: 'from-emerald-500 to-teal-400' },
    { label: 'Games (G)', weight: '20%', val: Math.min(100, engagement + 10), icon: Gamepad2, color: 'from-teal-500 to-cyan-400' },
    { label: 'Challenges (C)', weight: '20%', val: Math.min(100, Math.round(cleanScore * 0.9)), icon: Compass, color: 'from-cyan-500 to-blue-400' },
    { label: 'Real Actions (R)', weight: '20%', val: Math.min(100, Math.round(cleanScore * 0.8)), icon: Camera, color: 'from-amber-500 to-emerald-400' },
    { label: 'Consistency (S)', weight: '10%', val: Math.round(consistency), icon: Flame, color: 'from-rose-500 to-amber-400' },
  ];

  return (
    <div className="glass-panel p-6">
      <div className="flex items-center justify-between mb-4">
        <div>
          <h2 className="text-lg font-bold font-heading text-white">Eco Impact Score</h2>
          <p className="text-xs text-slate-400">Deterministic composite index of your environmental digital twin</p>
        </div>
        <span className="badge-tag bg-emerald-500/10 text-emerald-400 border border-emerald-500/30">
          Live Twin
        </span>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
        {/* SVG Circular Gauge */}
        <div className="md:col-span-5 flex flex-col items-center justify-center p-4">
          <div className="relative w-44 h-44 flex items-center justify-center">
            <svg className="w-full h-full transform -rotate-90" viewBox="0 0 160 160">
              {/* Track */}
              <circle
                cx="80"
                cy="80"
                r={radius}
                className="text-slate-800"
                strokeWidth="12"
                stroke="currentColor"
                fill="transparent"
              />
              {/* Progress Arc */}
              <circle
                cx="80"
                cy="80"
                r={radius}
                stroke="url(#ecoGradient)"
                strokeWidth="12"
                strokeDasharray={circumference}
                strokeDashoffset={strokeDashoffset}
                strokeLinecap="round"
                fill="transparent"
                style={{ transition: 'stroke-dashoffset 1s ease-in-out' }}
              />
              <defs>
                <linearGradient id="ecoGradient" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#10b981" />
                  <stop offset="50%" stopColor="#14b8a6" />
                  <stop offset="100%" stopColor="#06b6d4" />
                </linearGradient>
              </defs>
            </svg>

            {/* Inner Score Label */}
            <div className="absolute flex flex-col items-center justify-center text-center">
              <span className="text-4xl font-extrabold font-heading text-white tracking-tight">
                {cleanScore}
              </span>
              <span className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider">
                out of 100
              </span>
            </div>
          </div>

          <p className="text-center text-xs text-slate-400 mt-2">
            {cleanScore >= 75 ? (
              <span className="text-emerald-400 font-medium">🌿 Planetary Steward: Outstanding impact!</span>
            ) : cleanScore >= 50 ? (
              <span className="text-teal-400 font-medium">🌱 Eco Practitioner: Growing consistency.</span>
            ) : (
              <span className="text-amber-400 font-medium">🍃 Eco Apprentice: Ready for more action!</span>
            )}
          </p>
        </div>

        {/* Breakdown bars */}
        <div className="md:col-span-7 space-y-3.5">
          <p className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider">
            Weighted Composition (0.3K + 0.2G + 0.2C + 0.2R + 0.1S)
          </p>
          {components.map((comp) => {
            const Icon = comp.icon;
            return (
              <div key={comp.label} className="space-y-1">
                <div className="flex items-center justify-between text-xs">
                  <span className="flex items-center gap-1.5 text-slate-300 font-medium">
                    <Icon className="w-3.5 h-3.5 text-slate-400" />
                    {comp.label} <span className="text-[10px] text-slate-500 font-normal">({comp.weight})</span>
                  </span>
                  <span className="font-semibold text-slate-200">{comp.val}%</span>
                </div>
                <div className="h-1.5 w-full bg-slate-800 rounded-full overflow-hidden">
                  <div
                    className={`h-full rounded-full bg-gradient-to-r ${comp.color} transition-all duration-700`}
                    style={{ width: `${comp.val}%` }}
                  ></div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
