import React, { useState } from 'react';
import { X, Sparkles, Sliders, ArrowUpRight, CheckCircle2 } from 'lucide-react';

export const EcoSimulatorModal = ({ isOpen, onClose, currentTwin }) => {
  if (!isOpen) return null;

  const initialK = Math.round(
    Object.values(currentTwin?.knowledge_json || {}).reduce((a, b) => a + b, 0) /
      Math.max(1, Object.keys(currentTwin?.knowledge_json || {}).length)
  ) || 40;

  const [simK, setSimK] = useState(initialK);
  const [simG, setSimG] = useState(Math.round(currentTwin?.engagement_score || 30));
  const [simC, setSimC] = useState(60);
  const [simR, setSimR] = useState(40);
  const [simS, setSimS] = useState(Math.round(currentTwin?.consistency_score || 50));

  // Compute simulated Eco Impact Score
  const simulatedScore = Math.round(
    (0.30 * simK) + (0.20 * simG) + (0.20 * simC) + (0.20 * simR) + (0.10 * simS)
  );

  const baselineScore = Math.round(currentTwin?.eco_impact_score || 0);
  const delta = simulatedScore - baselineScore;

  const controls = [
    { label: 'Knowledge (K)', weight: '30%', val: simK, setter: setSimK, desc: 'Average lesson and quiz scores' },
    { label: 'Scenario Decisions (G)', weight: '20%', val: simG, setter: setSimG, desc: 'Average scenario challenge rating' },
    { label: 'Quests Completed (C)', weight: '20%', val: simC, setter: setSimC, desc: 'Percentage of active quests fulfilled' },
    { label: 'Real Actions (R)', weight: '20%', val: simR, setter: setSimR, desc: 'Verified real-world action approvals' },
    { label: 'Consistency Streak (S)', weight: '10%', val: simS, setter: setSimS, desc: 'Regularity of daily engagement' },
  ];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md">
      <div className="glass-panel w-full max-w-xl p-6 sm:p-8 space-y-6 relative border-emerald-500/30">
        <button
          onClick={onClose}
          className="absolute top-5 right-5 p-2 rounded-xl bg-white/5 text-slate-400 hover:text-white"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <span className="badge-tag bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 text-[10px]">
              <Sparkles className="w-3 h-3 text-emerald-400" />
              Formula Sandbox
            </span>
          </div>
          <h2 className="text-xl font-bold font-heading text-white">
            What-If Eco Impact Simulator
          </h2>
          <p className="text-xs text-slate-400">
            Adjust hypothetical performance metrics to see how closing learning loops amplifies your Digital Twin score.
          </p>
        </div>

        {/* Live Simulated Result Banner */}
        <div className="p-5 rounded-2xl bg-gradient-to-r from-emerald-950/40 via-slate-900 to-teal-950/40 border border-emerald-500/30 flex items-center justify-between">
          <div>
            <span className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider block">
              Simulated Eco Impact Score
            </span>
            <div className="flex items-baseline gap-2 mt-1">
              <span className="text-3xl sm:text-4xl font-extrabold font-heading text-white">
                {simulatedScore}
              </span>
              <span className="text-xs text-slate-400">/100</span>
            </div>
          </div>

          <div className="text-right">
            <span
              className={`inline-flex items-center gap-1 text-xs font-bold px-3 py-1 rounded-full border ${
                delta >= 0
                  ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/30'
                  : 'bg-rose-500/20 text-rose-300 border-rose-500/30'
              }`}
            >
              <ArrowUpRight className="w-3.5 h-3.5" />
              {delta >= 0 ? `+${delta}` : delta} pts from live
            </span>
            <span className="text-[10px] text-slate-500 block mt-1">Live baseline: {baselineScore}/100</span>
          </div>
        </div>

        {/* Sliders */}
        <div className="space-y-4">
          {controls.map((item) => (
            <div key={item.label} className="space-y-1.5">
              <div className="flex justify-between text-xs">
                <span className="font-semibold text-slate-200">
                  {item.label} <span className="text-[10px] text-slate-500 font-normal">({item.weight})</span>
                </span>
                <span className="font-bold text-emerald-400 font-heading">{item.val}%</span>
              </div>

              <input
                type="range"
                min="0"
                max="100"
                value={item.val}
                onChange={(e) => item.setter(Number(e.target.value))}
                className="w-full accent-emerald-500 cursor-pointer h-2 bg-slate-800 rounded-lg"
              />
              <p className="text-[10px] text-slate-500">{item.desc}</p>
            </div>
          ))}
        </div>

        <div className="pt-3 border-t border-white/10 flex justify-end">
          <button onClick={onClose} className="btn-primary text-xs py-2 px-5">
            <CheckCircle2 className="w-4 h-4 mr-1" />
            Apply Insights & Close
          </button>
        </div>
      </div>
    </div>
  );
};
