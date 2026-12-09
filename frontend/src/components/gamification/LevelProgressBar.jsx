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
    // Do not show 100% until actual threshold is reached
    const rawProgress = (gained / range) * 100;
    progress = points >= nextLevelInfo.min 
      ? 100 
      : Math.min(99, Math.max(0, Math.floor(rawProgress)));
    pointsNeeded = Math.max(0, nextLevelInfo.min - points);
  }

  return (
    <div className="card-base p-6 space-y-4 bg-white border border-[#DCE9E1] rounded-2xl shadow-sm">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3.5">
          <div className="w-12 h-12 rounded-2xl bg-emerald-100 flex items-center justify-center text-emerald-700 shadow-xs shrink-0">
            <Award className="w-6 h-6" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-xs font-bold text-emerald-700 uppercase tracking-wider">
                Level {level}
              </span>
              <span className="text-[#DCE9E1]">•</span>
              <h3 className="text-sm font-bold text-[#16352A] font-heading">{currentLevelInfo.name}</h3>
            </div>
            <p className="text-xs text-[#527064] mt-0.5">
              {nextLevelInfo 
                ? `${pointsNeeded} ${pointsNeeded === 1 ? 'point' : 'points'} until Level ${level + 1} (${nextLevelInfo.name})` 
                : 'Maximum level achieved!'}
            </p>
          </div>
        </div>

        <div className="text-right">
          <span className="flex items-center justify-end gap-1 text-base font-bold text-amber-600 font-heading">
            <Zap className="w-4 h-4 fill-amber-500 text-amber-500" />
            {points}
          </span>
          <span className="text-[10px] text-[#7A998B] uppercase tracking-wider font-semibold">
            Total Points
          </span>
        </div>
      </div>

      {/* Progress Bar */}
      <div className="space-y-1.5">
        <div className="h-2.5 w-full bg-[#E2ECE6] rounded-full overflow-hidden p-0.5">
          <div
            className="h-full rounded-full bg-gradient-to-r from-emerald-600 to-teal-500 transition-all duration-700"
            style={{ width: `${progress}%` }}
          ></div>
        </div>
        <div className="flex justify-between text-[11px] text-[#7A998B] font-medium">
          <span>{currentLevelInfo.min} pts</span>
          <span className="text-[#527064] font-semibold">{progress}% towards next rank</span>
          <span>{nextLevelInfo ? `${nextLevelInfo.min} pts` : 'Max'}</span>
        </div>
      </div>
    </div>
  );
};
