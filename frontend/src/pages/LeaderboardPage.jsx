import React, { useState, useEffect } from 'react';
import { gamificationApi } from '../api/api';
import { soundFx } from '../utils/audioFx';
import { Trophy, Medal, Award, Zap, Flame, User, Search, Crown, Sparkles, TrendingUp } from 'lucide-react';

export const LeaderboardPage = () => {
  const [leaderboard, setLeaderboard] = useState([]);
  const [scope, setScope] = useState('global');
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    const fetchLeaderboard = async () => {
      setLoading(true);
      try {
        const res = await gamificationApi.getLeaderboard(scope);
        setLeaderboard(res.data);
      } catch (err) {
        console.error('Failed to load leaderboard:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchLeaderboard();
  }, [scope]);

  const handleScopeChange = (newScope) => {
    if (newScope !== scope) {
      soundFx.playClick();
      setScope(newScope);
    }
  };

  const top3 = leaderboard.slice(0, 3);
  const filteredList = leaderboard.filter((item) =>
    item.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="space-y-6 pb-12">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold font-heading text-white flex items-center gap-3">
            <span className="p-2 rounded-xl bg-amber-500/10 border border-amber-500/20 text-amber-400">
              <Trophy className="w-6 h-6" />
            </span>
            EcoTwin Leaderboard & Honors
          </h1>
          <p className="text-xs sm:text-sm text-slate-400 mt-1.5 max-w-2xl">
            Real-time environmental ranking driven by multi-modal learning loops, sustainability quizzes, and teacher-verified campus actions.
          </p>
        </div>

        {/* Scope Pill */}
        <div className="flex items-center gap-1 bg-slate-900/90 p-1.5 rounded-2xl border border-white/10 text-xs self-start sm:self-auto shadow-inner">
          <button
            onClick={() => handleScopeChange('global')}
            className={`px-3.5 py-1.5 rounded-xl transition font-medium ${
              scope === 'global'
                ? 'bg-emerald-500/20 text-emerald-300 font-semibold border border-emerald-500/30 shadow-sm'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            Global Arena
          </button>
          <button
            onClick={() => handleScopeChange('class')}
            className={`px-3.5 py-1.5 rounded-xl transition font-medium ${
              scope === 'class'
                ? 'bg-emerald-500/20 text-emerald-300 font-semibold border border-emerald-500/30 shadow-sm'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            Class Cohort
          </button>
        </div>
      </div>

      {loading ? (
        <div className="flex items-center justify-center min-h-[50vh]">
          <div className="w-9 h-9 border-2 border-emerald-500 border-t-transparent rounded-full animate-spin"></div>
        </div>
      ) : (
        <div className="space-y-6">
          {/* Top 3 Celebratory Podium */}
          {top3.length > 0 && (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-4">
              {/* Rank 2 - Silver */}
              {top3[1] && (
                <div className="glass-panel p-6 flex flex-col items-center text-center order-2 md:order-1 border-slate-400/30 bg-gradient-to-b from-slate-800/40 to-slate-900/60 mt-0 md:mt-6 hover:scale-[1.02] transition shadow-lg">
                  <div className="relative mb-3">
                    <div className="w-16 h-16 rounded-2xl bg-gradient-to-tr from-slate-400 to-slate-100 border-2 border-slate-300 flex items-center justify-center shadow-lg text-slate-900 font-bold font-heading text-xl">
                      #2
                    </div>
                    <span className="absolute -bottom-2 -right-2 p-1 rounded-full bg-slate-800 border border-slate-400 text-slate-200">
                      <Medal className="w-4 h-4 text-slate-300" />
                    </span>
                  </div>
                  <span className="badge-tag bg-slate-400/20 text-slate-300 border border-slate-400/30 mb-1 text-[10px]">
                    Silver Guardian
                  </span>
                  <h3 className="text-base font-bold text-white font-heading">{top3[1].name}</h3>
                  <p className="text-xs text-emerald-400 font-semibold mt-0.5">Level {top3[1].level}</p>
                  
                  <div className="flex items-center gap-1.5 text-sm text-amber-400 font-bold mt-2.5 font-heading">
                    <Zap className="w-4 h-4 fill-amber-400" /> {top3[1].points} pts
                  </div>
                  <div className="mt-3 pt-2.5 border-t border-white/5 w-full flex justify-between text-[11px] text-slate-400">
                    <span>Impact Score:</span>
                    <strong className="text-teal-300">{top3[1].eco_impact_score}/100</strong>
                  </div>
                </div>
              )}

              {/* Rank 1 - Gold Champion */}
              {top3[0] && (
                <div className="glass-panel p-6 flex flex-col items-center text-center order-1 md:order-2 border-amber-400/50 bg-gradient-to-b from-amber-950/30 via-slate-900/70 to-slate-900/90 shadow-2xl shadow-amber-950/40 relative hover:scale-[1.03] transition">
                  <div className="absolute -top-4 px-3 py-1 rounded-full bg-gradient-to-r from-amber-500 to-yellow-400 text-slate-950 text-[10px] font-extrabold uppercase tracking-wider shadow-lg flex items-center gap-1">
                    <Crown className="w-3.5 h-3.5" /> Planetary Leader
                  </div>
                  
                  <div className="relative mb-3 mt-1">
                    <div className="w-20 h-20 rounded-2xl bg-gradient-to-tr from-amber-400 via-yellow-300 to-amber-100 border-2 border-amber-300 flex items-center justify-center shadow-xl shadow-amber-500/30 text-slate-950">
                      <Trophy className="w-10 h-10 text-slate-950" />
                    </div>
                    <span className="absolute -bottom-2 -right-2 p-1.5 rounded-full bg-slate-900 border border-amber-400 text-amber-400 shadow-md">
                      <Crown className="w-4 h-4 text-amber-400 fill-amber-400" />
                    </span>
                  </div>

                  <span className="badge-tag bg-amber-400/20 text-amber-300 border border-amber-400/40 mb-1 text-[10px]">
                    Gold Grandmaster
                  </span>
                  <h3 className="text-lg font-bold text-white font-heading">{top3[0].name}</h3>
                  <p className="text-xs text-emerald-400 font-semibold mt-0.5">Level {top3[0].level}</p>

                  <div className="flex items-center gap-1.5 text-base text-amber-400 font-bold mt-2.5 font-heading">
                    <Zap className="w-5 h-5 fill-amber-400" /> {top3[0].points} pts
                  </div>

                  <div className="mt-3.5 pt-3 border-t border-amber-500/20 w-full flex justify-between text-xs text-slate-300">
                    <span>Eco Impact Score:</span>
                    <strong className="text-teal-300 font-bold">{top3[0].eco_impact_score}/100</strong>
                  </div>
                </div>
              )}

              {/* Rank 3 - Bronze */}
              {top3[2] && (
                <div className="glass-panel p-6 flex flex-col items-center text-center order-3 border-amber-700/40 bg-gradient-to-b from-amber-950/20 to-slate-900/60 mt-0 md:mt-10 hover:scale-[1.02] transition shadow-lg">
                  <div className="relative mb-3">
                    <div className="w-16 h-16 rounded-2xl bg-gradient-to-tr from-amber-700 to-amber-500 border-2 border-amber-600 flex items-center justify-center shadow-lg text-slate-950 font-bold font-heading text-xl">
                      #3
                    </div>
                    <span className="absolute -bottom-2 -right-2 p-1 rounded-full bg-slate-800 border border-amber-600 text-amber-500">
                      <Medal className="w-4 h-4 text-amber-500" />
                    </span>
                  </div>
                  <span className="badge-tag bg-amber-700/20 text-amber-400 border border-amber-700/30 mb-1 text-[10px]">
                    Bronze Guardian
                  </span>
                  <h3 className="text-base font-bold text-white font-heading">{top3[2].name}</h3>
                  <p className="text-xs text-emerald-400 font-semibold mt-0.5">Level {top3[2].level}</p>

                  <div className="flex items-center gap-1.5 text-sm text-amber-400 font-bold mt-2.5 font-heading">
                    <Zap className="w-4 h-4 fill-amber-400" /> {top3[2].points} pts
                  </div>
                  <div className="mt-3 pt-2.5 border-t border-white/5 w-full flex justify-between text-[11px] text-slate-400">
                    <span>Impact Score:</span>
                    <strong className="text-teal-300">{top3[2].eco_impact_score}/100</strong>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Ranking Table with Quick Search */}
          <div className="glass-panel overflow-hidden">
            <div className="p-4 border-b border-white/5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h3 className="text-xs font-bold text-slate-300 uppercase tracking-wider flex items-center gap-2">
                  <TrendingUp className="w-4 h-4 text-emerald-400" />
                  Full Standings ({leaderboard.length} Students)
                </h3>
              </div>

              {/* Search Bar */}
              <div className="relative w-full sm:w-64">
                <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  placeholder="Search classmate..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="input-field text-xs pl-9 py-1.5 w-full"
                />
              </div>
            </div>

            <div className="divide-y divide-white/5">
              {filteredList.length === 0 ? (
                <div className="p-8 text-center text-xs text-slate-400">
                  No students found matching "{searchQuery}".
                </div>
              ) : (
                filteredList.map((entry) => (
                  <div
                    key={entry.student_id}
                    className="px-6 py-3.5 flex items-center justify-between hover:bg-white/5 transition"
                  >
                    <div className="flex items-center gap-4">
                      <span
                        className={`w-7 h-7 rounded-lg flex items-center justify-center text-xs font-bold font-heading ${
                          entry.rank === 1
                            ? 'bg-amber-400 text-slate-950 shadow-md shadow-amber-400/20'
                            : entry.rank === 2
                            ? 'bg-slate-300 text-slate-950'
                            : entry.rank === 3
                            ? 'bg-amber-700 text-white'
                            : 'bg-white/5 text-slate-400 border border-white/10'
                        }`}
                      >
                        #{entry.rank}
                      </span>

                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-full bg-slate-800 border border-white/10 flex items-center justify-center text-slate-300">
                          <User className="w-4 h-4" />
                        </div>
                        <div>
                          <p className="text-xs sm:text-sm font-semibold text-white">{entry.name}</p>
                          <p className="text-[10px] text-slate-400">Level {entry.level} Scout</p>
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-6">
                      <div className="text-right hidden sm:block">
                        <p className="text-xs font-semibold text-teal-400">
                          {entry.eco_impact_score}/100
                        </p>
                        <p className="text-[10px] text-slate-500">Eco Impact</p>
                      </div>

                      <div className="text-right min-w-[70px]">
                        <span className="text-xs sm:text-sm font-bold text-amber-400 flex items-center justify-end gap-1 font-heading">
                          <Zap className="w-3.5 h-3.5 fill-amber-400" /> {entry.points}
                        </span>
                        <span className="text-[10px] text-slate-500">Points</span>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
