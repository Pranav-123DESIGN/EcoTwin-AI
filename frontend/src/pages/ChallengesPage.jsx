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
    <div className="space-y-6 pb-20 md:pb-12">
      {/* Header Banner */}
      <div className="p-6 rounded-3xl bg-gradient-to-r from-[#FEFCE8] to-[#FEF3C7] border border-[#FDE047] shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-white text-[#CA8A04] border border-[#FACC15] mb-2 shadow-2xs">
            <Flame className="w-3.5 h-3.5 text-[#CA8A04] fill-[#CA8A04]" />
            <span>Consistency & Micro-Habits</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold font-heading text-[#16352A] flex items-center gap-2.5">
            Sustainability Quests & Micro-Actions
          </h1>
          <p className="text-xs sm:text-sm text-[#527064] mt-1 max-w-2xl">
            Complete daily and weekly campus eco-missions to boost your Challenge Completion (<strong className="text-[#CA8A04]">C</strong>) telemetry index and earn reward points.
          </p>
        </div>

        {/* Quest Summary Badge */}
        <div className="flex items-center gap-3 self-start md:self-auto bg-white border border-[#FDE047] px-4 py-2.5 rounded-2xl shadow-2xs">
          <div className="flex items-center gap-2">
            <ShieldCheck className="w-5 h-5 text-[#16A34A]" />
            <div>
              <span className="text-[10px] uppercase text-[#527064] font-bold tracking-wider block">Progress</span>
              <span className="text-sm font-bold text-[#16352A] font-heading">{completedCount}/{challenges.length} Done</span>
            </div>
          </div>
          <div className="h-6 w-px bg-[#DCE9E1]"></div>
          <div>
            <span className="text-[10px] uppercase text-[#527064] font-bold tracking-wider block">Available</span>
            <span className="text-sm font-bold text-[#D97706] font-heading">+{totalPointsAvailable} pts</span>
          </div>
        </div>
      </div>

      {/* Filter Tabs */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1 text-xs">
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
            className={`px-4 py-2 rounded-2xl font-semibold transition whitespace-nowrap shadow-2xs ${
              selectedFilter === tab.key
                ? 'bg-[#CA8A04] text-white shadow-md shadow-yellow-500/20'
                : 'bg-white text-[#527064] border border-[#DCE9E1] hover:border-[#CA8A04] hover:text-[#16352A]'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Challenge Cards Grid */}
      {filteredChallenges.length === 0 ? (
        <div className="bg-white rounded-3xl p-12 text-center text-[#527064] text-xs space-y-2 border border-[#DCE9E1]">
          <CheckCircle2 className="w-8 h-8 text-[#16A34A] mx-auto opacity-70" />
          <p className="font-bold text-[#16352A]">No quests found matching this filter.</p>
          <p>Check back later or select another tab!</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {filteredChallenges.map((challenge) => (
            <div
              key={challenge.id}
              className={`bg-white rounded-3xl p-6 flex flex-col justify-between transition-all duration-300 border shadow-xs hover:shadow-md ${
                challenge.completed
                  ? 'border-[#86EFAC] bg-gradient-to-b from-[#F0FDF4]/30 to-white'
                  : 'border-[#DCE9E1]'
              }`}
            >
              <div className="space-y-3.5">
                <div className="flex items-center justify-between">
                  <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-[#F5F9F6] text-[#16352A] border border-[#DCE9E1]">
                    {challenge.topic_name}
                  </span>

                  <div className="flex items-center gap-2">
                    <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-[#FEFCE8] text-[#CA8A04] border border-[#FEF08A] capitalize">
                      <Calendar className="w-3 h-3" /> {challenge.frequency}
                    </span>
                    {challenge.completed && (
                      <span className="flex items-center gap-1 text-[11px] font-semibold text-[#16A34A] bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded-full">
                        <CheckCircle2 className="w-3 h-3" /> Done
                      </span>
                    )}
                  </div>
                </div>

                <h3 className="text-base font-bold font-heading text-[#16352A] tracking-wide">
                  {challenge.title}
                </h3>
                <p className="text-xs text-[#527064] leading-relaxed">
                  {challenge.description}
                </p>
              </div>

              <div className="pt-4 mt-5 border-t border-[#DCE9E1] flex items-center justify-between">
                <span className="text-xs font-bold text-[#D97706] flex items-center gap-1.5">
                  <Zap className="w-4 h-4 fill-[#D97706] text-[#D97706]" />
                  +{challenge.points_reward} Points Reward
                </span>

                <button
                  onClick={() => handleComplete(challenge)}
                  disabled={challenge.completed || completingId === challenge.id}
                  className={`text-xs py-2 px-4 rounded-xl font-semibold transition flex items-center gap-1.5 shadow-xs ${
                    challenge.completed
                      ? 'bg-emerald-50 text-[#16A34A] border border-emerald-200 cursor-default'
                      : 'bg-[#CA8A04] hover:bg-[#A16207] text-white shadow-xs'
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
