import React, { useState } from 'react';
import { X, Sparkles, Sliders, ArrowUpRight, CheckCircle2, RotateCcw } from 'lucide-react';

export const EcoSimulatorModal = ({ isOpen, onClose, currentTwin }) => {
  if (!isOpen) return null;

  const initialK = Math.round(
    currentTwin?.k_score !== undefined
      ? currentTwin.k_score
      : (Object.values(currentTwin?.knowledge_json || {}).reduce((a, b) => a + b, 0) /
          Math.max(1, Object.keys(currentTwin?.knowledge_json || {}).length) || 40)
  );

  const initialG = Math.round(currentTwin?.g_score !== undefined ? currentTwin.g_score : (currentTwin?.engagement_score || 30));
  const initialC = Math.round(currentTwin?.c_score !== undefined ? currentTwin.c_score : 51);
  const initialR = Math.round(currentTwin?.r_score !== undefined ? currentTwin.r_score : 46);
  const initialS = Math.round(currentTwin?.s_score !== undefined ? currentTwin.s_score : (currentTwin?.consistency_score || 95));

  const [simK, setSimK] = useState(initialK);
  const [simG, setSimG] = useState(initialG);
  const [simC, setSimC] = useState(initialC);
  const [simR, setSimR] = useState(initialR);
  const [simS, setSimS] = useState(initialS);

  const handleReset = () => {
    setSimK(initialK);
    setSimG(initialG);
    setSimC(initialC);
    setSimR(initialR);
    setSimS(initialS);
  };

  // Compute simulated Eco Impact Score with 1 decimal precision
  const rawSimulated = (0.30 * simK) + (0.20 * simG) + (0.20 * simC) + (0.20 * simR) + (0.10 * simS);
  const simulatedScore = Number(rawSimulated.toFixed(1)).toString();

  const baselineScore = Number(currentTwin?.eco_impact_score || 0).toFixed(1).replace(/\.0$/, '');
  const delta = (rawSimulated - Number(baselineScore)).toFixed(1);

  const controls = [
    { label: 'Knowledge (K)', weight: '30%', val: simK, setter: setSimK, desc: 'Average lesson and quiz scores' },
    { label: 'Scenario Decisions (G)', weight: '20%', val: simG, setter: setSimG, desc: 'Average scenario challenge rating' },
    { label: 'Quests Completed (C)', weight: '20%', val: simC, setter: setSimC, desc: 'Percentage of active quests fulfilled' },
    { label: 'Real Actions (R)', weight: '20%', val: simR, setter: setSimR, desc: 'Verified real-world action approvals' },
    { label: 'Consistency Streak (S)', weight: '10%', val: simS, setter: setSimS, desc: 'Regularity of daily engagement' },
  ];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#16352A]/40 backdrop-blur-sm animate-fade-in">
      <div className="bg-white rounded-3xl w-full max-w-xl p-6 sm:p-8 space-y-6 relative border border-[#DCE9E1] shadow-2xl">
        <button
          onClick={onClose}
          className="absolute top-5 right-5 p-2 rounded-xl bg-[#F5F9F6] text-[#527064] hover:text-[#16352A] hover:bg-[#E2ECE6] transition-colors"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-[#ECFDF5] text-[#16A34A] border border-[#A7F3D0]">
              <Sparkles className="w-3.5 h-3.5 text-[#16A34A]" />
              Formula Sandbox
            </span>
          </div>
          <h2 className="text-xl font-bold font-heading text-[#16352A]">
            What-If Eco Impact Simulator
          </h2>
          <p className="text-xs text-[#527064]">
            Adjust hypothetical performance metrics to see how closing learning loops amplifies your Digital Twin score.
          </p>
        </div>

        {/* Live Simulated Result Banner */}
        <div className="p-5 rounded-2xl bg-gradient-to-r from-[#F0FDF4] to-[#ECFDF5] border border-[#A7F3D0] flex items-center justify-between shadow-sm">
          <div>
            <span className="text-[11px] font-semibold text-[#527064] uppercase tracking-wider block">
              Simulated Eco Impact Score
            </span>
            <div className="flex items-baseline gap-2 mt-1">
              <span className="text-3xl sm:text-4xl font-extrabold font-heading text-[#16352A]">
                {simulatedScore}
              </span>
              <span className="text-xs text-[#527064]">/100</span>
            </div>
          </div>

          <div className="text-right">
            <span
              className={`inline-flex items-center gap-1 text-xs font-bold px-3 py-1 rounded-full border ${
                delta >= 0
                  ? 'bg-white text-[#16A34A] border-[#86EFAC] shadow-xs'
                  : 'bg-rose-50 text-[#DC2626] border-rose-200 shadow-xs'
              }`}
            >
              <ArrowUpRight className="w-3.5 h-3.5" />
              {delta >= 0 ? `+${delta}` : delta} pts from live
            </span>
            <span className="text-[10px] text-[#527064] block mt-1">Live baseline: {baselineScore}/100</span>
          </div>
        </div>

        {/* Sliders */}
        <div className="space-y-4">
          {controls.map((item) => (
            <div key={item.label} className="space-y-1.5">
              <div className="flex justify-between text-xs">
                <span className="font-semibold text-[#16352A]">
                  {item.label} <span className="text-[10px] text-[#527064] font-normal">({item.weight})</span>
                </span>
                <span className="font-bold text-[#16A34A] font-heading">{item.val}%</span>
              </div>

              <input
                type="range"
                min="0"
                max="100"
                value={item.val}
                onChange={(e) => item.setter(Number(e.target.value))}
                className="w-full accent-[#16A34A] cursor-pointer h-2 bg-[#E2ECE6] rounded-lg"
              />
              <p className="text-[10px] text-[#527064]">{item.desc}</p>
            </div>
          ))}
        </div>

        <div className="pt-3 border-t border-[#DCE9E1] flex items-center justify-between">
          <button
            onClick={handleReset}
            className="px-3.5 py-2 rounded-xl bg-[#F5F9F6] hover:bg-[#E2ECE6] text-[#527064] hover:text-[#16352A] font-semibold text-xs flex items-center gap-1.5 transition-colors border border-[#DCE9E1]"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Reset Simulation
          </button>
          <button onClick={onClose} className="btn-primary text-xs py-2 px-5">
            <CheckCircle2 className="w-4 h-4 mr-1" />
            Apply Insights & Close
          </button>
        </div>
      </div>
    </div>
  );
};
