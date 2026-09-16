import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { twinApi, gamificationApi } from '../api/api';
import { soundFx } from '../utils/audioFx';
import { EcoImpactGauge } from '../components/ecoScore/EcoImpactGauge';
import { TwinBiosphereAvatar } from '../components/ecoScore/TwinBiosphereAvatar';
import { RecommendationCard } from '../components/recommendation/RecommendationCard';
import { LevelProgressBar } from '../components/gamification/LevelProgressBar';
import { BadgeGrid } from '../components/gamification/BadgeGrid';
import { TopicMasteryRadar } from '../components/charts/TopicMasteryRadar';
import { EcoSimulatorModal } from '../components/ecoScore/EcoSimulatorModal';
import {
  Sparkles,
  BookOpen,
  Gamepad2,
  HelpCircle,
  Camera,
  AlertTriangle,
  CheckCircle2,
  Sliders,
  RefreshCw,
  Radar as RadarIcon
} from 'lucide-react';

export const DashboardPage = () => {
  const { user, digitalTwin, refreshTwin } = useAuth();
  const toast = useToast();
  const [recommendation, setRecommendation] = useState(null);
  const [badges, setBadges] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [isSimulatorOpen, setIsSimulatorOpen] = useState(false);

  const fetchDashboardData = async () => {
    try {
      const [recRes, badgesRes] = await Promise.all([
        twinApi.getRecommendation(),
        gamificationApi.getBadges(),
      ]);
      setRecommendation(recRes.data);
      setBadges(badgesRes.data);
      await refreshTwin();
    } catch (err) {
      console.error('Error fetching dashboard data:', err);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const handleManualRefresh = async () => {
    soundFx.playTap();
    setRefreshing(true);
    await fetchDashboardData();
    toast.info('Twin Synchronized', 'Latest telemetry and scores refreshed from backend');
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="flex flex-col items-center gap-3">
          <div className="w-8 h-8 border-2 border-emerald-500 border-t-transparent rounded-full animate-spin"></div>
          <span className="text-xs text-slate-400">Synchronizing Digital Twin...</span>
        </div>
      </div>
    );
  }

  const knowledge = digitalTwin?.knowledge_json || {};
  const weakTopics = digitalTwin?.weak_topics || [];
  const strongTopics = digitalTwin?.strong_topics || [];

  return (
    <div className="space-y-6 pb-20 md:pb-12">
      {/* Top Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold font-heading text-white flex items-center gap-2">
            Welcome back, {user?.name?.split(' ')[0]} 👋
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            Your Environmental Digital Twin is live and dynamically learning from your sustainability actions.
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            onClick={() => {
              soundFx.playTap();
              setIsSimulatorOpen(true);
            }}
            className="btn-secondary text-xs py-2 px-3.5 flex items-center gap-1.5 border-teal-500/30 text-teal-300 hover:border-teal-400"
          >
            <Sliders className="w-3.5 h-3.5 text-teal-400" />
            <span>What-If Simulator</span>
          </button>

          <button
            onClick={handleManualRefresh}
            disabled={refreshing}
            className="btn-secondary text-xs py-2 px-3 flex items-center gap-1.5"
            title="Refresh Digital Twin Telemetry"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${refreshing ? 'animate-spin' : ''}`} />
            <span className="hidden sm:inline">Sync</span>
          </button>
        </div>
      </div>

      {/* Autonomous Next Best Action Card */}
      <RecommendationCard recommendation={recommendation} />

      {/* Hero Visual Section: Living Twin Avatar + Eco Impact Gauge */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        {/* Living Biosphere Avatar Card */}
        <div className="lg:col-span-4 flex">
          <div className="w-full">
            <TwinBiosphereAvatar
              level={digitalTwin?.level || 1}
              ecoScore={digitalTwin?.eco_impact_score || 50}
              name={user?.name}
            />
          </div>
        </div>

        {/* Eco Impact Composite Gauge Card */}
        <div className="lg:col-span-8 flex">
          <div className="w-full">
            <EcoImpactGauge
              score={digitalTwin?.eco_impact_score || 0}
              knowledge={knowledge}
              consistency={digitalTwin?.consistency_score || 50}
              engagement={digitalTwin?.engagement_score || 0}
            />
          </div>
        </div>
      </div>

      {/* Interactive Analytics & Fast Action Section */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left: 5-Topic Mastery Radar Chart */}
        <div className="lg:col-span-7 glass-panel p-6 space-y-3">
          <div className="flex items-center justify-between border-b border-white/5 pb-3">
            <div>
              <h3 className="text-sm font-bold font-heading text-white flex items-center gap-2">
                <RadarIcon className="w-4 h-4 text-emerald-400" />
                5-Topic Mastery Radar (K)
              </h3>
              <p className="text-xs text-slate-400 mt-0.5">
                Multi-dimensional proficiency mapped against the 75% benchmark
              </p>
            </div>
            <span className="text-[11px] font-semibold text-emerald-400">
              Avg K: {Math.round(Object.values(knowledge).reduce((a, b) => a + b, 0) / Math.max(1, Object.keys(knowledge).length))}%
            </span>
          </div>

          <TopicMasteryRadar knowledge={knowledge} />
        </div>

        {/* Right: Gamification Level & Shortcuts */}
        <div className="lg:col-span-5 space-y-6">
          <LevelProgressBar
            points={digitalTwin?.points || 0}
            level={digitalTwin?.level || 1}
          />

          {/* Quick Action Grid */}
          <div className="glass-panel p-5">
            <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-3">
              Fast Track Learning
            </h3>
            <div className="grid grid-cols-2 gap-2.5">
              <Link
                to="/learn"
                onClick={() => soundFx.playTap()}
                className="p-3.5 rounded-xl bg-slate-900/60 border border-white/5 hover:border-emerald-500/30 hover:bg-emerald-950/20 transition group text-left"
              >
                <BookOpen className="w-4 h-4 text-emerald-400 mb-1.5 group-hover:scale-110 transition-transform" />
                <p className="text-xs font-bold text-slate-200">Modules</p>
                <p className="text-[10px] text-slate-500">5 Curriculums</p>
              </Link>

              <Link
                to="/games"
                onClick={() => soundFx.playTap()}
                className="p-3.5 rounded-xl bg-slate-900/60 border border-white/5 hover:border-teal-500/30 hover:bg-teal-950/20 transition group text-left"
              >
                <Gamepad2 className="w-4 h-4 text-teal-400 mb-1.5 group-hover:scale-110 transition-transform" />
                <p className="text-xs font-bold text-slate-200">Scenarios</p>
                <p className="text-[10px] text-slate-500">Decision Sandbox</p>
              </Link>

              <Link
                to="/quiz"
                onClick={() => soundFx.playTap()}
                className="p-3.5 rounded-xl bg-slate-900/60 border border-white/5 hover:border-cyan-500/30 hover:bg-cyan-950/20 transition group text-left"
              >
                <HelpCircle className="w-4 h-4 text-cyan-400 mb-1.5 group-hover:scale-110 transition-transform" />
                <p className="text-xs font-bold text-slate-200">AI Quiz</p>
                <p className="text-[10px] text-slate-500">Adaptive Test</p>
              </Link>

              <Link
                to="/activities"
                onClick={() => soundFx.playTap()}
                className="p-3.5 rounded-xl bg-slate-900/60 border border-white/5 hover:border-amber-500/30 hover:bg-amber-950/20 transition group text-left"
              >
                <Camera className="w-4 h-4 text-amber-400 mb-1.5 group-hover:scale-110 transition-transform" />
                <p className="text-xs font-bold text-slate-200">Real Action</p>
                <p className="text-[10px] text-slate-500">Upload Proof</p>
              </Link>
            </div>
          </div>
        </div>
      </div>

      {/* Topic Mastery Distribution Pills */}
      <div className="glass-panel p-6">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h3 className="text-sm font-bold font-heading text-white">
              Domain Telemetry Breakdown
            </h3>
            <p className="text-xs text-slate-400">
              Live proficiency tracked across all 5 core environmental dimensions
            </p>
          </div>
          <span className="text-xs text-slate-500">
            {weakTopics.length > 0 ? (
              <span className="text-amber-400 font-medium flex items-center gap-1">
                <AlertTriangle className="w-3.5 h-3.5" />
                {weakTopics.length} Focus Area{weakTopics.length > 1 ? 's' : ''} Identified
              </span>
            ) : (
              <span className="text-emerald-400 font-medium flex items-center gap-1">
                <CheckCircle2 className="w-3.5 h-3.5" />
                Balanced Mastery!
              </span>
            )}
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-5 gap-3.5">
          {Object.entries(knowledge).map(([topicName, scoreVal]) => {
            const isWeak = scoreVal < 50;
            const isStrong = scoreVal >= 75;
            return (
              <div
                key={topicName}
                className={`p-3.5 rounded-xl border transition ${
                  isWeak
                    ? 'bg-amber-950/25 border-amber-500/40 shadow-glow-amber'
                    : isStrong
                    ? 'bg-emerald-950/25 border-emerald-500/40 shadow-glow-emerald'
                    : 'bg-slate-900/40 border-white/5'
                }`}
              >
                <div className="flex items-center justify-between text-xs mb-2">
                  <span className="font-semibold text-slate-200 truncate">{topicName}</span>
                  <span
                    className={`font-bold ${
                      isWeak ? 'text-amber-400' : isStrong ? 'text-emerald-400' : 'text-teal-400'
                    }`}
                  >
                    {scoreVal}%
                  </span>
                </div>

                <div className="h-1.5 w-full bg-slate-800 rounded-full overflow-hidden mb-2">
                  <div
                    className={`h-full rounded-full transition-all duration-500 ${
                      isWeak
                        ? 'bg-amber-500'
                        : isStrong
                        ? 'bg-emerald-500'
                        : 'bg-teal-500'
                    }`}
                    style={{ width: `${scoreVal}%` }}
                  ></div>
                </div>

                <p className="text-[10px] text-slate-400 capitalize">
                  {isWeak ? '⚠️ Focus needed (<50%)' : isStrong ? '🌟 Mastered (≥75%)' : '📈 Intermediate (50-75%)'}
                </p>
              </div>
            );
          })}
        </div>
      </div>

      {/* Badges Overview Section */}
      <div className="glass-panel p-6">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h3 className="text-sm font-bold font-heading text-white">Earned Badges & Quests</h3>
            <p className="text-xs text-slate-400">Gamified milestones evaluated by the decision engine</p>
          </div>
          <Link
            to="/profile"
            onClick={() => soundFx.playTap()}
            className="text-xs text-emerald-400 font-semibold hover:underline"
          >
            View All Badges →
          </Link>
        </div>

        <BadgeGrid badges={badges.slice(0, 4)} />
      </div>

      {/* What-If Simulator Sandbox Modal */}
      <EcoSimulatorModal
        isOpen={isSimulatorOpen}
        onClose={() => setIsSimulatorOpen(false)}
        currentTwin={digitalTwin}
      />
    </div>
  );
};
