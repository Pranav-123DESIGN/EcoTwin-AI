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
  const [twinData, setTwinData] = useState(digitalTwin);
  const [recommendation, setRecommendation] = useState(null);
  const [badges, setBadges] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [isSimulatorOpen, setIsSimulatorOpen] = useState(false);

  const fetchDashboardData = async () => {
    try {
      const [recRes, badgesRes, freshTwin] = await Promise.all([
        twinApi.getRecommendation().catch(() => ({ data: null })),
        gamificationApi.getBadges().catch(() => ({ data: [] })),
        refreshTwin(),
      ]);
      if (recRes?.data) setRecommendation(recRes.data);
      if (badgesRes?.data) setBadges(badgesRes.data);
      if (freshTwin) setTwinData(freshTwin);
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

  useEffect(() => {
    if (digitalTwin) {
      setTwinData(digitalTwin);
    }
  }, [digitalTwin]);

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

  const activeTwin = twinData || digitalTwin;
  const knowledge = activeTwin?.knowledge_json || {};
  const weakTopics = activeTwin?.weak_topics || [];
  const strongTopics = activeTwin?.strong_topics || [];

  const knowledgeScores = Object.values(knowledge);
  const masteryRange = knowledgeScores.length > 0 
    ? Math.max(...knowledgeScores) - Math.min(...knowledgeScores) 
    : 0;
  const isMasteryBalanced = masteryRange <= 25 && weakTopics.length === 0;

  return (
    <div className="space-y-6 pb-20 md:pb-12">
      {/* Top Banner Hero */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-6 rounded-3xl bg-gradient-to-r from-[#F0FDF4] to-[#DCFCE7] border border-[#BBF7D0] shadow-xs">
        <div>
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-white text-[#16A34A] border border-[#86EFAC] mb-2 shadow-2xs">
            <Sparkles className="w-3.5 h-3.5 text-[#16A34A]" />
            <span>Digital Twin Online & Telemetry Active</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold font-heading text-[#16352A] flex items-center gap-2">
            Welcome back, {user?.name?.split(' ')[0] || 'Pranav'} 🌱
          </h1>
          <p className="text-xs sm:text-sm text-[#527064] mt-1">
            Your Environmental Digital Twin is live and dynamically learning from your sustainability actions.
          </p>
        </div>

        <div className="flex items-center gap-2.5 shrink-0">
          <button
            onClick={() => {
              soundFx.playTap();
              setIsSimulatorOpen(true);
            }}
            className="px-4 py-2.5 rounded-xl bg-white hover:bg-[#F5F9F6] border border-[#86EFAC] text-[#16A34A] font-semibold text-xs flex items-center gap-1.5 shadow-xs transition-colors"
          >
            <Sliders className="w-3.5 h-3.5 text-[#16A34A]" />
            <span>What-If Simulator</span>
          </button>

          <button
            onClick={handleManualRefresh}
            disabled={refreshing}
            className="px-3.5 py-2.5 rounded-xl bg-white hover:bg-[#F5F9F6] border border-[#DCE9E1] text-[#16352A] font-semibold text-xs flex items-center gap-1.5 shadow-xs transition-colors"
            title="Refresh Digital Twin Telemetry"
          >
            <RefreshCw className={`w-3.5 h-3.5 text-[#16A34A] ${refreshing ? 'animate-spin' : ''}`} />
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
              level={activeTwin?.level || 1}
              ecoScore={activeTwin?.eco_impact_score || 50}
              score={activeTwin?.eco_impact_score}
              name={user?.name}
            />
          </div>
        </div>

        {/* Eco Impact Composite Gauge Card */}
        <div className="lg:col-span-8 flex">
          <div className="w-full">
            <EcoImpactGauge
              score={activeTwin?.eco_impact_score || 0}
              knowledge={knowledge}
              consistency={activeTwin?.consistency_score || 50}
              engagement={activeTwin?.engagement_score || 0}
              kScore={activeTwin?.k_score}
              gScore={activeTwin?.g_score}
              cScore={activeTwin?.c_score}
              rScore={activeTwin?.r_score}
              sScore={activeTwin?.s_score || activeTwin?.consistency_score}
            />
          </div>
        </div>
      </div>

      {/* Interactive Analytics & Fast Action Section */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left: 5-Topic Mastery Radar Chart */}
        <div className="lg:col-span-7 bg-white rounded-3xl p-6 border border-[#DCE9E1] shadow-xs space-y-4">
          <div className="flex items-center justify-between border-b border-[#DCE9E1] pb-3">
            <div>
              <h3 className="text-sm font-bold font-heading text-[#16352A] flex items-center gap-2">
                <RadarIcon className="w-4 h-4 text-[#16A34A]" />
                5-Topic Mastery Radar (K)
              </h3>
              <p className="text-xs text-[#527064] mt-0.5">
                Multi-dimensional proficiency mapped against the 75% benchmark
              </p>
            </div>
            <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-[#ECFDF5] text-[#16A34A] border border-[#A7F3D0]">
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
          <div className="bg-white rounded-3xl p-5 border border-[#DCE9E1] shadow-xs">
            <h3 className="text-xs font-bold text-[#527064] uppercase tracking-wider mb-3">
              Fast Track Learning
            </h3>
            <div className="grid grid-cols-2 gap-2.5">
              <Link
                to="/learn"
                onClick={() => soundFx.playTap()}
                className="p-3.5 rounded-2xl bg-[#F0F9FF] border border-[#BAE6FD] hover:border-[#0284C7] hover:shadow-xs transition group text-left"
              >
                <BookOpen className="w-4 h-4 text-[#0284C7] mb-1.5 group-hover:scale-110 transition-transform" />
                <p className="text-xs font-bold text-[#16352A]">Modules</p>
                <p className="text-[10px] text-[#527064]">5 Curriculums</p>
              </Link>

              <Link
                to="/games"
                onClick={() => soundFx.playTap()}
                className="p-3.5 rounded-2xl bg-[#F5F3FF] border border-[#DDD6FE] hover:border-[#7C3AED] hover:shadow-xs transition group text-left"
              >
                <Gamepad2 className="w-4 h-4 text-[#7C3AED] mb-1.5 group-hover:scale-110 transition-transform" />
                <p className="text-xs font-bold text-[#16352A]">Scenarios</p>
                <p className="text-[10px] text-[#527064]">Decision Sandbox</p>
              </Link>

              <Link
                to="/quiz"
                onClick={() => soundFx.playTap()}
                className="p-3.5 rounded-2xl bg-[#FFFBEB] border border-[#FDE68A] hover:border-[#D97706] hover:shadow-xs transition group text-left"
              >
                <HelpCircle className="w-4 h-4 text-[#D97706] mb-1.5 group-hover:scale-110 transition-transform" />
                <p className="text-xs font-bold text-[#16352A]">AI Quiz</p>
                <p className="text-[10px] text-[#527064]">Adaptive Test</p>
              </Link>

              <Link
                to="/activities"
                onClick={() => soundFx.playTap()}
                className="p-3.5 rounded-2xl bg-[#ECFDF5] border border-[#A7F3D0] hover:border-[#059669] hover:shadow-xs transition group text-left"
              >
                <Camera className="w-4 h-4 text-[#059669] mb-1.5 group-hover:scale-110 transition-transform" />
                <p className="text-xs font-bold text-[#16352A]">Real Action</p>
                <p className="text-[10px] text-[#527064]">Upload Proof</p>
              </Link>
            </div>
          </div>
        </div>
      </div>

      {/* Topic Mastery Distribution Pills */}
      <div className="bg-white rounded-3xl p-6 border border-[#DCE9E1] shadow-xs">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h3 className="text-sm font-bold font-heading text-[#16352A]">
              Domain Telemetry Breakdown
            </h3>
            <p className="text-xs text-[#527064]">
              Live proficiency tracked across all 5 core environmental dimensions
            </p>
          </div>
          <span className="text-xs">
            {!isMasteryBalanced ? (
              <span className="text-[#D97706] font-semibold flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-amber-50 border border-amber-200">
                <AlertTriangle className="w-3.5 h-3.5" />
                Focus Needed (Spread: {masteryRange}%)
              </span>
            ) : (
              <span className="text-[#16A34A] font-semibold flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-emerald-50 border border-emerald-200">
                <CheckCircle2 className="w-3.5 h-3.5" />
                Balanced Mastery! (Spread: {masteryRange}%)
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
                className={`p-4 rounded-2xl border transition ${
                  isWeak
                    ? 'bg-[#FFFBEB] border-[#FDE68A]'
                    : isStrong
                    ? 'bg-[#F0FDF4] border-[#BBF7D0]'
                    : 'bg-[#F8FAF9] border-[#DCE9E1]'
                }`}
              >
                <div className="flex items-center justify-between text-xs mb-2">
                  <span className="font-semibold text-[#16352A] truncate">{topicName}</span>
                  <span
                    className={`font-bold ${
                      isWeak ? 'text-[#D97706]' : isStrong ? 'text-[#16A34A]' : 'text-[#0284C7]'
                    }`}
                  >
                    {scoreVal}%
                  </span>
                </div>

                <div className="h-2 w-full bg-[#E2ECE6] rounded-full overflow-hidden mb-2">
                  <div
                    className={`h-full rounded-full transition-all duration-500 ${
                      isWeak
                        ? 'bg-[#D97706]'
                        : isStrong
                        ? 'bg-[#16A34A]'
                        : 'bg-[#0284C7]'
                    }`}
                    style={{ width: `${scoreVal}%` }}
                  ></div>
                </div>

                <p className="text-[10px] text-[#527064] capitalize">
                  {isWeak ? '⚠️ Focus needed (<50%)' : isStrong ? '🌟 Mastered (≥75%)' : '📈 Intermediate (50-75%)'}
                </p>
              </div>
            );
          })}
        </div>
      </div>

      {/* Badges Overview Section */}
      <div className="bg-white rounded-3xl p-6 border border-[#DCE9E1] shadow-xs">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h3 className="text-sm font-bold font-heading text-[#16352A]">Earned Badges & Quests</h3>
            <p className="text-xs text-[#527064]">Gamified milestones evaluated by the decision engine</p>
          </div>
          <Link
            to="/profile"
            onClick={() => soundFx.playTap()}
            className="text-xs text-[#16A34A] font-semibold hover:underline"
          >
            View All Badges →
          </Link>
        </div>

        <BadgeGrid badges={badges.slice(0, 4)} knowledge={knowledge} />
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
