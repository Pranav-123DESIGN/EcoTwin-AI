import React, { useState } from 'react';
import { BookOpen, Gamepad2, Compass, Camera, Flame, Info, X, CheckCircle2 } from 'lucide-react';

export const EcoImpactGauge = ({ 
  score = 0, 
  knowledge = {}, 
  consistency = 50, 
  engagement = 0,
  kScore,
  gScore,
  cScore,
  rScore,
  sScore 
}) => {
  const [showFormulaModal, setShowFormulaModal] = useState(false);
  const numericScore = Number(score) || 0;
  const formattedScore = numericScore.toFixed(1).replace(/\.0$/, '');
  const cleanScore = Math.min(100, Math.max(0, numericScore));
  
  // SVG circular arc calculation
  const radius = 68;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (cleanScore / 100) * circumference;

  // Derive component values
  const kScores = Object.values(knowledge || {});
  const avgK = kScore !== undefined ? Math.round(kScore) : (kScores.length > 0 ? Math.round(kScores.reduce((a, b) => a + b, 0) / kScores.length) : 40);
  const cleanG = gScore !== undefined ? Math.round(gScore) : Math.min(100, engagement + 10);
  const cleanC = cScore !== undefined ? Math.round(cScore) : Math.min(100, Math.round(cleanScore * 0.9));
  const cleanR = rScore !== undefined ? Math.round(rScore) : Math.min(100, Math.round(cleanScore * 0.8));
  const cleanS = sScore !== undefined ? Math.round(sScore) : Math.round(consistency);

  const components = [
    { label: 'Knowledge (K)', weight: '30%', weightNum: 0.30, val: avgK, icon: BookOpen, color: 'from-emerald-600 to-teal-600', contribution: (0.30 * avgK).toFixed(1) },
    { label: 'Games (G)', weight: '20%', weightNum: 0.20, val: cleanG, icon: Gamepad2, color: 'from-purple-600 to-indigo-600', contribution: (0.20 * cleanG).toFixed(1) },
    { label: 'Challenges (C)', weight: '20%', weightNum: 0.20, val: cleanC, icon: Compass, color: 'from-amber-500 to-yellow-600', contribution: (0.20 * cleanC).toFixed(1) },
    { label: 'Real Actions (R)', weight: '20%', weightNum: 0.20, val: cleanR, icon: Camera, color: 'from-teal-600 to-emerald-600', contribution: (0.20 * cleanR).toFixed(1) },
    { label: 'Consistency (S)', weight: '10%', weightNum: 0.10, val: cleanS, icon: Flame, color: 'from-orange-500 to-rose-500', contribution: (0.10 * cleanS).toFixed(1) },
  ];

  return (
    <div className="card-base p-6 bg-white border border-[#DCE9E1] rounded-2xl shadow-sm relative">
      <div className="flex items-center justify-between mb-4">
        <div>
          <h2 className="text-lg font-bold font-heading text-[#16352A] flex items-center gap-2">
            Eco Impact Score
            <button
              onClick={() => setShowFormulaModal(true)}
              className="p-1 rounded-full text-[#7A998B] hover:text-[#16352A] hover:bg-[#F0FDF4] transition"
              title="View Deterministic Formula Composition Details"
            >
              <Info className="w-4 h-4 text-[#16A34A]" />
            </button>
          </h2>
          <p className="text-xs text-[#527064]">Deterministic composite index of your environmental digital twin</p>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={() => setShowFormulaModal(true)}
            className="hidden sm:inline-flex items-center gap-1 text-[11px] font-semibold px-2.5 py-1 rounded-lg bg-[#F0FDF4] text-[#16A34A] border border-[#BBF7D0] hover:bg-[#DCFCE7] transition"
          >
            <Info className="w-3 h-3" />
            Formula Details
          </button>
          <span className="badge-tag bg-emerald-50 text-emerald-800 border border-emerald-200">
            Live Twin
          </span>
        </div>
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
                {formattedScore}
              </span>
              <span className="text-[11px] font-semibold text-[#7A998B] uppercase tracking-wider">
                out of 100
              </span>
            </div>
          </div>

          <p className="text-center text-xs text-[#527064] mt-2">
            {numericScore >= 75 ? (
              <span className="text-emerald-700 font-semibold">🌿 Planetary Steward: Outstanding impact!</span>
            ) : numericScore >= 50 ? (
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

      {/* Eco Impact Formula Details Modal */}
      {showFormulaModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#16352A]/40 backdrop-blur-sm animate-fade-in">
          <div className="bg-white rounded-3xl w-full max-w-lg p-6 sm:p-7 space-y-5 border border-[#DCE9E1] shadow-2xl relative">
            <button
              onClick={() => setShowFormulaModal(false)}
              className="absolute top-5 right-5 p-2 rounded-xl bg-[#F5F9F6] text-[#527064] hover:text-[#16352A] hover:bg-[#E2ECE6] transition-colors"
            >
              <X className="w-5 h-5" />
            </button>

            <div>
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-[#ECFDF5] text-[#16A34A] border border-[#A7F3D0] mb-2">
                Deterministic Engine
              </span>
              <h3 className="text-xl font-bold font-heading text-[#16352A]">
                Eco Impact Score Breakdown
              </h3>
              <p className="text-xs text-[#527064] mt-1">
                Formula: <span className="font-mono font-semibold text-[#16352A]">0.30·K + 0.20·G + 0.20·C + 0.20·R + 0.10·S</span>
              </p>
            </div>

            <div className="overflow-hidden border border-[#DCE9E1] rounded-2xl">
              <table className="w-full text-left text-xs">
                <thead className="bg-[#F8FAF9] border-b border-[#DCE9E1] text-[#527064] font-semibold">
                  <tr>
                    <th className="p-3">Component</th>
                    <th className="p-3">Score</th>
                    <th className="p-3">Weight</th>
                    <th className="p-3 text-right">Contribution</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E2ECE6]">
                  {components.map((c) => (
                    <tr key={c.label} className="hover:bg-[#F0FDF4]/50">
                      <td className="p-3 font-medium text-[#16352A] flex items-center gap-2">
                        <c.icon className="w-3.5 h-3.5 text-[#16A34A]" />
                        {c.label}
                      </td>
                      <td className="p-3 font-semibold">{c.val}%</td>
                      <td className="p-3 text-[#527064]">{c.weight}</td>
                      <td className="p-3 text-right font-bold text-[#16A34A]">+{c.contribution}</td>
                    </tr>
                  ))}
                </tbody>
                <tfoot className="bg-[#F0FDF4] border-t-2 border-[#BBF7D0]">
                  <tr>
                    <td colSpan="3" className="p-3 font-bold text-[#16352A]">
                      Total Composite Eco Impact Score
                    </td>
                    <td className="p-3 text-right font-extrabold text-sm text-[#16A34A]">
                      {formattedScore} / 100
                    </td>
                  </tr>
                </tfoot>
              </table>
            </div>

            <div className="flex justify-end pt-2">
              <button
                onClick={() => setShowFormulaModal(false)}
                className="btn-primary text-xs py-2 px-5"
              >
                <CheckCircle2 className="w-4 h-4 mr-1" />
                Close Details
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
