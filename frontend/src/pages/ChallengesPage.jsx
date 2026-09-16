import React, { useState, useEffect } from 'react';
import { challengesApi } from '../api/api';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { soundFx } from '../utils/audioFx';
import confetti from 'canvas-confetti';
import { Compass, CheckCircle2, Award, Calendar, Zap, Sparkles, Filter, ShieldCheck, Flame } from 'lucide-react';

export const ChallengesPage = () => {
  const { refreshTwin } = useAuth();
  const toast = useToast();
  const [challenges, setChallenges] = useState([]);
  const [completingId, setCompletingId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [selectedFilter, setSelectedFilter] = useState('all');

  const fetchChallenges = async () => {
    try {
      const res = await challengesApi.getActiveChallenges();
      setChallenges(res.data);
    } catch (err) {
      console.error('Error fetching challenges:', err);
      toast.error('Network Error', 'Failed to load daily challenges.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchChallenges();
  }, []);

  const handleComplete = async (challenge) => {
    setCompletingId(challenge.id);
    soundFx.playClick();
    try {
      await challengesApi.completeChallenge(challenge.id);
      confetti({
        particleCount: 80,
        spread: 70,
        origin: { y: 0.6 },
        colors: ['#10b981', '#06b6d4', '#f59e0b', '#3b82f6'],
      });
      soundFx.playSuccess();
      toast.points(`+${challenge.points_reward} Points`, `Quest Fulfilled: "${challenge.title}"`);
      
      setChallenges((prev) =>
        prev.map((c) => (c.id === challenge.id ? { ...c, completed: true } : c))
      );
      await refreshTwin();
    } catch (err) {
      console.error('Failed to complete challenge:', err);
      toast.error('Action Failed', 'Could not record challenge completion.');
    } finally {
      setCompletingId(null);
    }
  };

  const completedCount = challenges.filter((c) => c.completed).length;
  const totalPointsAvailable = challenges.reduce((acc, c) => acc + (c.completed ? 0 : c.points_reward), 0);

  const filteredChallenges = challenges.filter((c) => {
    if (selectedFilter === 'all') return true;
    if (selectedFilter === 'completed') return c.completed;
    if (selectedFilter === 'pending') return !c.completed;
    return c.frequency?.toLowerCase() === selectedFilter;
  });

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="w-9 h-9 border-2 border-emerald-500 border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6 pb-12">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold font-heading text-white flex items-center gap-3">
            <span className="p-2 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-400">
              <Compass className="w-6 h-6" />
            </span>
            Sustainability Quests & Micro-Actions
          </h1>
          <p className="text-xs sm:text-sm text-slate-400 mt-1.5 max-w-2xl">
            Complete daily and weekly campus eco-missions to boost your Challenge Completion (<strong className="text-emerald-300">C</strong>) telemetry index and earn reward points.
          </p>
        </div>

        {/* Quest Summary Badge */}
        <div className="flex items-center gap-3 self-start md:self-auto bg-slate-900/80 border border-white/10 px-4 py-2.5 rounded-2xl shadow-inner">
          <div className="flex items-center gap-2">
            <ShieldCheck className="w-5 h-5 text-emerald-400" />
            <div>
              <span className="text-[10px] uppercase text-slate-400 font-bold tracking-wider block">Progress</span>
              <span className="text-sm font-bold text-white font-heading">{completedCount}/{challenges.length} Done</span>
            </div>
          </div>
          <div className="h-6 w-px bg-white/10"></div>
          <div>
            <span className="text-[10px] uppercase text-slate-400 font-bold tracking-wider block">Available</span>
            <span className="text-sm font-bold text-amber-400 font-heading">+{totalPointsAvailable} pts</span>
          </div>
        </div>
      </div>

      {/* Filter Tabs */}
      <div className="flex items-center gap-1.5 overflow-x-auto pb-1 text-xs">
        {[
          { key: 'all', label: 'All Quests' },
          { key: 'pending', label: 'Active Quests' },
          { key: 'completed', label: 'Completed' },
          { key: 'daily', label: 'Daily' },
          { key: 'weekly', label: 'Weekly' },
        ].map((tab) => (
          <button
            key={tab.key}
            onClick={() => {
              soundFx.playClick();
              setSelectedFilter(tab.key);
            }}
            className={`px-3.5 py-1.5 rounded-xl font-medium transition whitespace-nowrap ${
              selectedFilter === tab.key
                ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 font-semibold shadow-sm'
                : 'text-slate-400 hover:text-white hover:bg-white/5 border border-transparent'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Challenge Cards Grid */}
      {filteredChallenges.length === 0 ? (
        <div className="glass-panel p-12 text-center text-slate-400 text-xs space-y-2">
          <CheckCircle2 className="w-8 h-8 text-emerald-400 mx-auto opacity-70" />
          <p className="font-semibold text-slate-200">No quests found matching this filter.</p>
          <p>Check back later or select another tab!</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filteredChallenges.map((challenge) => (
            <div
              key={challenge.id}
              className={`glass-panel p-6 flex flex-col justify-between transition-all duration-300 hover:border-emerald-500/30 ${
                challenge.completed
                  ? 'border-emerald-500/30 bg-emerald-950/15 shadow-sm'
                  : 'hover:shadow-lg hover:shadow-emerald-950/20'
              }`}
            >
              <div className="space-y-3.5">
                <div className="flex items-center justify-between">
                  <span className="badge-tag bg-white/5 text-slate-300 border border-white/10 font-medium">
                    {challenge.topic_name}
                  </span>

                  <div className="flex items-center gap-2">
                    <span className="badge-tag bg-cyan-500/10 text-cyan-300 border border-cyan-500/20 capitalize flex items-center gap-1">
                      <Calendar className="w-3 h-3" /> {challenge.frequency}
                    </span>
                    {challenge.completed && (
                      <span className="flex items-center gap-1 text-[11px] font-semibold text-emerald-400 bg-emerald-950/40 border border-emerald-500/30 px-2 py-0.5 rounded-full">
                        <CheckCircle2 className="w-3 h-3" /> Done
                      </span>
                    )}
                  </div>
                </div>

                <h3 className="text-base font-bold font-heading text-white tracking-wide">
                  {challenge.title}
                </h3>
                <p className="text-xs text-slate-300 leading-relaxed">
                  {challenge.description}
                </p>
              </div>

              <div className="pt-4 mt-5 border-t border-white/5 flex items-center justify-between">
                <span className="text-xs font-bold text-amber-400 flex items-center gap-1.5">
                  <Zap className="w-4 h-4 fill-amber-400 text-amber-400" />
                  +{challenge.points_reward} Points Reward
                </span>

                <button
                  onClick={() => handleComplete(challenge)}
                  disabled={challenge.completed || completingId === challenge.id}
                  className={`text-xs py-2 px-4 rounded-xl font-semibold transition flex items-center gap-1.5 shadow-sm ${
                    challenge.completed
                      ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 cursor-default'
                      : 'btn-primary bg-gradient-to-r from-emerald-500 to-teal-500 hover:brightness-110 active:scale-95'
                  }`}
                >
                  {challenge.completed ? (
                    <>
                      <CheckCircle2 className="w-3.5 h-3.5" /> Quest Fulfilled
                    </>
                  ) : completingId === challenge.id ? (
                    'Validating...'
                  ) : (
                    <>
                      <Sparkles className="w-3.5 h-3.5" /> Mark Completed
                    </>
                  )}
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
