import React from 'react';
import { Award, Zap } from 'lucide-react';

const LEVEL_THRESHOLDS = [
  { level: 1, name: 'Eco Apprentice', min: 0, max: 100 },
  { level: 2, name: 'Eco Scout', min: 101, max: 300 },
  { level: 3, name: 'Eco Guardian', min: 301, max: 700 },
  { level: 4, name: 'Eco Champion', min: 701, max: 1200 },
  { level: 5, name: 'Planetary Legend', min: 1201, max: 999999 },
];

export const LevelProgressBar = ({ points = 0, level = 1 }) => {
  const currentLevelInfo = LEVEL_THRESHOLDS.find((l) => l.level === level) || LEVEL_THRESHOLDS[0];
  const nextLevelInfo = LEVEL_THRESHOLDS.find((l) => l.level === level + 1);

  let progress = 100;
  let pointsNeeded = 0;

  if (nextLevelInfo) {
    const range = nextLevelInfo.min - currentLevelInfo.min;
    const gained = points - currentLevelInfo.min;
    progress = Math.min(100, Math.max(0, Math.round((gained / range) * 100)));
    pointsNeeded = Math.max(0, nextLevelInfo.min - points);
  }

  return (
    <div className="glass-panel p-6 space-y-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-emerald-500 to-teal-400 p-0.5 shadow-lg shadow-emerald-500/20">
            <div className="w-full h-full bg-slate-950 rounded-[14px] flex items-center justify-center">
              <Award className="w-6 h-6 text-emerald-400" />
            </div>
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-xs font-bold text-emerald-400 uppercase tracking-wider">
                Level {level}
              </span>
              <span className="text-slate-500">•</span>
              <h3 className="text-sm font-bold text-white font-heading">{currentLevelInfo.name}</h3>
            </div>
            <p className="text-xs text-slate-400 mt-0.5">
              {nextLevelInfo ? `${pointsNeeded} points until Level ${level + 1} (${nextLevelInfo.name})` : 'Maximum level achieved!'}
            </p>
          </div>
        </div>

        <div className="text-right">
          <span className="flex items-center justify-end gap-1 text-base font-bold text-amber-400 font-heading">
            <Zap className="w-4 h-4 fill-amber-400" />
            {points}
          </span>
          <span className="text-[10px] text-slate-500 uppercase tracking-wider font-semibold">
            Total Points
          </span>
        </div>
      </div>

      {/* Progress bar */}
      <div className="space-y-1.5">
        <div className="h-2.5 w-full bg-slate-800 rounded-full overflow-hidden p-0.5">
          <div
            className="h-full rounded-full bg-gradient-to-r from-emerald-500 via-teal-400 to-cyan-400 transition-all duration-700 shadow-sm shadow-emerald-500/50"
            style={{ width: `${progress}%` }}
          ></div>
        </div>
        <div className="flex justify-between text-[11px] text-slate-500 font-medium">
          <span>{currentLevelInfo.min} pts</span>
          <span>{progress}% towards next rank</span>
          <span>{nextLevelInfo ? `${nextLevelInfo.min} pts` : 'Max'}</span>
        </div>
      </div>
    </div>
  );
};
