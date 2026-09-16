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
    <div className="space-y-6 pb-20 md:pb-12">
      {/* Header Banner */}
      <div className="p-6 rounded-3xl bg-gradient-to-r from-[#FFF7ED] to-[#FFEDD5] border border-[#FED7AA] shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-white text-[#EA580C] border border-[#FDBA74] mb-2 shadow-2xs">
            <Trophy className="w-3.5 h-3.5 text-[#EA580C]" />
            <span>Planetary Hall of Fame</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold font-heading text-[#16352A] flex items-center gap-2.5">
            EcoTwin Leaderboard & Honors
          </h1>
          <p className="text-xs sm:text-sm text-[#527064] mt-1 max-w-2xl">
            Real-time environmental ranking driven by multi-modal learning loops, sustainability quizzes, and teacher-verified campus actions.
          </p>
        </div>

        {/* Scope Pill */}
        <div className="flex items-center gap-1 bg-white p-1.5 rounded-2xl border border-[#FED7AA] text-xs self-start sm:self-auto shadow-2xs">
          <button
            onClick={() => handleScopeChange('global')}
            className={`px-3.5 py-1.5 rounded-xl transition font-semibold ${
              scope === 'global'
                ? 'bg-[#EA580C] text-white shadow-xs'
                : 'text-[#527064] hover:text-[#16352A]'
            }`}
          >
            Global Arena
          </button>
          <button
            onClick={() => handleScopeChange('class')}
            className={`px-3.5 py-1.5 rounded-xl transition font-semibold ${
              scope === 'class'
                ? 'bg-[#EA580C] text-white shadow-xs'
                : 'text-[#527064] hover:text-[#16352A]'
            }`}
          >
            Class Cohort
          </button>
        </div>
      </div>

      {loading ? (
        <div className="flex items-center justify-center min-h-[50vh]">
          <div className="w-9 h-9 border-2 border-[#EA580C] border-t-transparent rounded-full animate-spin"></div>
        </div>
      ) : (
        <div className="space-y-6">
          {/* Top 3 Celebratory Podium */}
          {top3.length > 0 && (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-5 pt-4 items-end">
              {/* Rank 2 - Silver */}
              {top3[1] && (
                <div className="bg-white rounded-3xl p-6 flex flex-col items-center text-center order-2 md:order-1 border border-[#DCE9E1] shadow-xs hover:shadow-md transition">
                  <div className="relative mb-3">
                    <div className="w-16 h-16 rounded-2xl bg-gradient-to-tr from-slate-200 to-slate-50 border-2 border-slate-300 flex items-center justify-center shadow-xs text-slate-700 font-bold font-heading text-xl">
                      #2
                    </div>
                    <span className="absolute -bottom-2 -right-2 p-1 rounded-full bg-white border border-slate-300 text-slate-500 shadow-xs">
                      <Medal className="w-4 h-4 text-slate-400" />
                    </span>
                  </div>
                  <span className="inline-flex items-center px-2.5 py-0.5 rounded-full bg-slate-100 text-slate-700 border border-slate-200 mb-1 text-[10px] font-semibold">
                    Silver Guardian
                  </span>
                  <h3 className="text-base font-bold text-[#16352A] font-heading">{top3[1].name}</h3>
                  <p className="text-xs text-[#16A34A] font-semibold mt-0.5">Level {top3[1].level}</p>
                  
                  <div className="flex items-center gap-1.5 text-sm text-[#D97706] font-bold mt-2.5 font-heading">
                    <Zap className="w-4 h-4 fill-[#D97706]" /> {top3[1].points} pts
                  </div>
                  <div className="mt-3 pt-2.5 border-t border-[#DCE9E1] w-full flex justify-between text-[11px] text-[#527064]">
                    <span>Impact Score:</span>
                    <strong className="text-[#059669]">{top3[1].eco_impact_score}/100</strong>
                  </div>
                </div>
              )}

              {/* Rank 1 - Gold Champion */}
              {top3[0] && (
                <div className="bg-gradient-to-b from-[#FFFBEB] to-white rounded-3xl p-6 sm:p-8 flex flex-col items-center text-center order-1 md:order-2 border-2 border-[#FDE047] shadow-lg relative hover:scale-[1.02] transition">
                  <div className="absolute -top-3.5 px-3.5 py-1 rounded-full bg-gradient-to-r from-[#EA580C] to-[#F59E0B] text-white text-[10px] font-extrabold uppercase tracking-wider shadow-sm flex items-center gap-1">
                    <Crown className="w-3.5 h-3.5" /> Planetary Leader
                  </div>
                  
                  <div className="relative mb-3 mt-2">
                    <div className="w-20 h-20 rounded-3xl bg-gradient-to-tr from-amber-400 via-yellow-300 to-amber-100 border-2 border-amber-300 flex items-center justify-center shadow-md text-amber-950">
                      <Trophy className="w-10 h-10 text-amber-900" />
                    </div>
                    <span className="absolute -bottom-2 -right-2 p-1.5 rounded-full bg-white border border-amber-400 text-amber-500 shadow-xs">
                      <Crown className="w-4 h-4 text-amber-500 fill-amber-500" />
                    </span>
                  </div>

                  <span className="inline-flex items-center px-3 py-0.5 rounded-full bg-amber-100 text-amber-800 border border-amber-200 mb-1 text-[10px] font-bold">
                    Gold Grandmaster
                  </span>
                  <h3 className="text-lg font-bold text-[#16352A] font-heading">{top3[0].name}</h3>
                  <p className="text-xs text-[#16A34A] font-semibold mt-0.5">Level {top3[0].level}</p>

                  <div className="flex items-center gap-1.5 text-base text-[#D97706] font-extrabold mt-2.5 font-heading">
                    <Zap className="w-5 h-5 fill-[#D97706]" /> {top3[0].points} pts
                  </div>

                  <div className="mt-3.5 pt-3 border-t border-amber-200 w-full flex justify-between text-xs text-[#527064]">
                    <span>Eco Impact Score:</span>
                    <strong className="text-[#059669] font-bold">{top3[0].eco_impact_score}/100</strong>
                  </div>
                </div>
              )}

              {/* Rank 3 - Bronze */}
              {top3[2] && (
                <div className="bg-white rounded-3xl p-6 flex flex-col items-center text-center order-3 border border-[#DCE9E1] shadow-xs hover:shadow-md transition">
                  <div className="relative mb-3">
                    <div className="w-16 h-16 rounded-2xl bg-gradient-to-tr from-amber-200 to-amber-50 border-2 border-amber-300 flex items-center justify-center shadow-xs text-amber-900 font-bold font-heading text-xl">
                      #3
                    </div>
                    <span className="absolute -bottom-2 -right-2 p-1 rounded-full bg-white border border-amber-400 text-amber-600 shadow-xs">
                      <Medal className="w-4 h-4 text-amber-600" />
                    </span>
                  </div>
                  <span className="inline-flex items-center px-2.5 py-0.5 rounded-full bg-orange-50 text-orange-700 border border-orange-200 mb-1 text-[10px] font-semibold">
                    Bronze Guardian
                  </span>
                  <h3 className="text-base font-bold text-[#16352A] font-heading">{top3[2].name}</h3>
                  <p className="text-xs text-[#16A34A] font-semibold mt-0.5">Level {top3[2].level}</p>

                  <div className="flex items-center gap-1.5 text-sm text-[#D97706] font-bold mt-2.5 font-heading">
                    <Zap className="w-4 h-4 fill-[#D97706]" /> {top3[2].points} pts
                  </div>
                  <div className="mt-3 pt-2.5 border-t border-[#DCE9E1] w-full flex justify-between text-[11px] text-[#527064]">
                    <span>Impact Score:</span>
                    <strong className="text-[#059669]">{top3[2].eco_impact_score}/100</strong>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Ranking Table with Quick Search */}
          <div className="bg-white rounded-3xl border border-[#DCE9E1] overflow-hidden shadow-xs">
            <div className="p-5 border-b border-[#DCE9E1] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h3 className="text-xs font-bold text-[#527064] uppercase tracking-wider flex items-center gap-2">
                  <TrendingUp className="w-4 h-4 text-[#EA580C]" />
                  Full Standings ({leaderboard.length} Students)
                </h3>
              </div>

              {/* Search Bar */}
              <div className="relative w-full sm:w-64">
                <Search className="w-3.5 h-3.5 text-[#527064] absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  placeholder="Search classmate..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="input-field text-xs pl-9 py-2 w-full bg-[#F5F9F6] border-[#DCE9E1] focus:bg-white"
                />
              </div>
            </div>

            <div className="divide-y divide-[#DCE9E1]">
              {filteredList.length === 0 ? (
                <div className="p-8 text-center text-xs text-[#527064]">
                  No students found matching "{searchQuery}".
                </div>
              ) : (
                filteredList.map((entry) => (
                  <div
                    key={entry.student_id}
                    className="px-6 py-4 flex items-center justify-between hover:bg-[#F5F9F6] transition"
                  >
                    <div className="flex items-center gap-4">
                      <span
                        className={`w-7 h-7 rounded-xl flex items-center justify-center text-xs font-bold font-heading ${
                          entry.rank === 1
                            ? 'bg-[#FEF3C7] text-[#D97706] border border-[#FCD34D]'
                            : entry.rank === 2
                            ? 'bg-[#F1F5F9] text-slate-700 border border-slate-200'
                            : entry.rank === 3
                            ? 'bg-[#FFEDD5] text-[#EA580C] border border-[#FED7AA]'
                            : 'bg-[#F5F9F6] text-[#527064] border border-[#DCE9E1]'
                        }`}
                      >
                        #{entry.rank}
                      </span>

                      <div className="flex items-center gap-3">
                        <div className="w-9 h-9 rounded-full bg-[#F5F9F6] border border-[#DCE9E1] flex items-center justify-center text-[#527064]">
                          <User className="w-4 h-4" />
                        </div>
                        <div>
                          <p className="text-xs sm:text-sm font-semibold text-[#16352A]">{entry.name}</p>
                          <p className="text-[10px] text-[#527064]">Level {entry.level} Scout</p>
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-6">
                      <div className="text-right hidden sm:block">
                        <p className="text-xs font-semibold text-[#059669]">
                          {entry.eco_impact_score}/100
                        </p>
                        <p className="text-[10px] text-[#527064]">Eco Impact</p>
                      </div>

                      <div className="text-right min-w-[70px]">
                        <span className="text-xs sm:text-sm font-bold text-[#D97706] flex items-center justify-end gap-1 font-heading">
                          <Zap className="w-3.5 h-3.5 fill-[#D97706]" /> {entry.points}
                        </span>
                        <span className="text-[10px] text-[#527064]">Points</span>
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
