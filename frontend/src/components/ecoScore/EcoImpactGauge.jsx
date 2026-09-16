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
    { label: 'Knowledge (K)', weight: '30%', val: avgK, icon: BookOpen, color: 'from-emerald-600 to-teal-600' },
    { label: 'Games (G)', weight: '20%', val: Math.min(100, engagement + 10), icon: Gamepad2, color: 'from-purple-600 to-indigo-600' },
    { label: 'Challenges (C)', weight: '20%', val: Math.min(100, Math.round(cleanScore * 0.9)), icon: Compass, color: 'from-amber-500 to-yellow-600' },
    { label: 'Real Actions (R)', weight: '20%', val: Math.min(100, Math.round(cleanScore * 0.8)), icon: Camera, color: 'from-teal-600 to-emerald-600' },
    { label: 'Consistency (S)', weight: '10%', val: Math.round(consistency), icon: Flame, color: 'from-orange-500 to-rose-500' },
  ];

  return (
    <div className="card-base p-6 bg-white border border-[#DCE9E1] rounded-2xl shadow-sm">
      <div className="flex items-center justify-between mb-4">
        <div>
          <h2 className="text-lg font-bold font-heading text-[#16352A]">Eco Impact Score</h2>
          <p className="text-xs text-[#527064]">Deterministic composite index of your environmental digital twin</p>
        </div>
        <span className="badge-tag bg-emerald-50 text-emerald-800 border border-emerald-200">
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
                className="text-[#E2ECE6]"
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
                  <stop offset="0%" stopColor="#16A34A" />
                  <stop offset="50%" stopColor="#0D9488" />
                  <stop offset="100%" stopColor="#0284C7" />
                </linearGradient>
              </defs>
            </svg>

            {/* Inner Score Label */}
            <div className="absolute flex flex-col items-center justify-center text-center">
              <span className="text-4xl font-extrabold font-heading text-[#16352A] tracking-tight">
                {cleanScore}
              </span>
              <span className="text-[11px] font-semibold text-[#7A998B] uppercase tracking-wider">
                out of 100
              </span>
            </div>
          </div>

          <p className="text-center text-xs text-[#527064] mt-2">
            {cleanScore >= 75 ? (
              <span className="text-emerald-700 font-semibold">🌿 Planetary Steward: Outstanding impact!</span>
            ) : cleanScore >= 50 ? (
              <span className="text-teal-700 font-semibold">🌱 Eco Practitioner: Growing consistency.</span>
            ) : (
              <span className="text-amber-700 font-semibold">🍃 Eco Apprentice: Ready for more action!</span>
            )}
          </p>
        </div>

        {/* Breakdown bars */}
        <div className="md:col-span-7 space-y-3.5">
          <p className="text-[11px] font-semibold text-[#7A998B] uppercase tracking-wider">
            Weighted Composition (0.3K + 0.2G + 0.2C + 0.2R + 0.1S)
          </p>
          {components.map((comp) => {
            const Icon = comp.icon;
            return (
              <div key={comp.label} className="space-y-1">
                <div className="flex items-center justify-between text-xs">
                  <span className="flex items-center gap-1.5 text-[#16352A] font-medium">
                    <Icon className="w-3.5 h-3.5 text-[#527064]" />
                    {comp.label} <span className="text-[10px] text-[#7A998B] font-normal">({comp.weight})</span>
                  </span>
                  <span className="font-semibold text-[#16352A]">{comp.val}%</span>
                </div>
                <div className="h-2 w-full bg-[#E2ECE6] rounded-full overflow-hidden">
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
