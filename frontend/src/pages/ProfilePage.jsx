import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { gamificationApi } from '../api/api';
import { LevelProgressBar } from '../components/gamification/LevelProgressBar';
import { BadgeGrid } from '../components/gamification/BadgeGrid';
import { TwinBiosphereAvatar } from '../components/ecoScore/TwinBiosphereAvatar';
import { TopicMasteryRadar } from '../components/charts/TopicMasteryRadar';
import { soundFx } from '../utils/audioFx';
import { User, Award, Zap, Mail, Calendar, Shield, Cpu, Flame, Target, Sparkles, Activity, CheckCircle2 } from 'lucide-react';

export const ProfilePage = () => {
  const { user, digitalTwin } = useAuth();
  const [badges, setBadges] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchBadges = async () => {
      try {
        const res = await gamificationApi.getBadges();
        setBadges(res.data);
      } catch (err) {
        console.error('Failed to load badges:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchBadges();
  }, []);

  const knowledge = digitalTwin?.knowledge_json || {};

  return (
    <div className="space-y-6 pb-20 md:pb-12">
      {/* Header Banner */}
      <div className="p-6 rounded-3xl bg-gradient-to-r from-[#F0FDFA] to-[#CCFBF1] border border-[#99F6E4] shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-white text-[#0F766E] border border-[#5EEAD4] mb-2 shadow-2xs">
            <Cpu className="w-3.5 h-3.5 text-[#0F766E]" />
            <span>Digital Twin Neural Center</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold font-heading text-[#16352A] flex items-center gap-2.5">
            Environmental Digital Twin Profile
          </h1>
          <p className="text-xs sm:text-sm text-[#527064] mt-1 max-w-2xl">
            Inspect the multi-agent telemetry, evolutionary biosphere stage, and weighted algorithmic parameters governing your autonomous twin.
          </p>
        </div>

        <div className="flex items-center gap-2 bg-white border border-[#99F6E4] px-4 py-2 rounded-2xl shadow-2xs">
          <Activity className="w-4 h-4 text-[#0F766E]" />
          <span className="text-xs font-bold text-[#16352A]">
            Twin Vitality: <strong className="text-[#0F766E]">{digitalTwin?.eco_impact_score >= 70 ? 'Thriving 🌱' : digitalTwin?.eco_impact_score >= 40 ? 'Growing 🌿' : 'Emerging 🌱'}</strong>
          </span>
        </div>
      </div>

      {/* Top Profile Card */}
      <div className="bg-white rounded-3xl p-6 sm:p-8 border border-[#DCE9E1] shadow-xs relative overflow-hidden">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-6">
          <div className="flex items-center gap-5">
            <div className="w-18 h-18 rounded-3xl bg-gradient-to-tr from-[#0F766E] to-[#14B8A6] p-0.5 shadow-sm shrink-0 flex items-center justify-center text-white">
              <User className="w-9 h-9" />
            </div>
            <div>
              <div className="flex items-center gap-2.5">
                <h2 className="text-xl sm:text-2xl font-bold font-heading text-[#16352A]">{user?.name}</h2>
                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-[#F0FDFA] text-[#0F766E] border border-[#99F6E4] text-[10px] font-semibold">
                  <CheckCircle2 className="w-3 h-3" /> Verified Student
                </span>
              </div>
              <p className="text-xs text-[#527064] flex items-center gap-1.5 mt-1">
                <Mail className="w-3.5 h-3.5 text-[#527064]" /> {user?.email}
              </p>
              <div className="flex flex-wrap items-center gap-2 mt-3">
                <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold bg-[#ECFDF5] text-[#16A34A] border border-[#A7F3D0]">
                  Level {digitalTwin?.level || 1}
                </span>
                <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-semibold bg-amber-50 text-[#D97706] border border-amber-200">
                  <Zap className="w-3.5 h-3.5 fill-[#D97706]" /> {digitalTwin?.points || 0} Points
                </span>
                <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold bg-[#F0FDFA] text-[#0F766E] border border-[#99F6E4]">
                  {badges.filter(b => b.is_earned).length} Badges Earned
                </span>
              </div>
            </div>
          </div>

          <div className="flex sm:flex-col items-start sm:items-end justify-between sm:justify-center border-t sm:border-t-0 sm:border-l border-[#DCE9E1] pt-4 sm:pt-0 sm:pl-8">
            <span className="text-[11px] text-[#527064] uppercase tracking-wider font-bold">
              Eco Impact Score
            </span>
            <div className="flex items-baseline gap-1 mt-0.5">
              <span className="text-4xl sm:text-5xl font-extrabold font-heading text-[#0F766E]">
                {digitalTwin?.eco_impact_score || 0}
              </span>
              <span className="text-base text-[#527064]">/100</span>
            </div>
            <span className="text-[11px] text-[#527064] mt-1">Autonomous Composite Index</span>
          </div>
        </div>
      </div>

      {/* Living Biosphere Avatar Showcase */}
      <TwinBiosphereAvatar
        score={digitalTwin?.eco_impact_score || 0}
        level={digitalTwin?.level || 1}
        points={digitalTwin?.points || 0}
        showDetails={true}
      />

      {/* Level Progress */}
      <LevelProgressBar
        points={digitalTwin?.points || 0}
        level={digitalTwin?.level || 1}
      />

      {/* Radar & Knowledge Telemetry */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Radar Chart */}
        <div className="lg:col-span-5 bg-white rounded-3xl p-6 border border-[#DCE9E1] shadow-xs">
          <div className="border-b border-[#DCE9E1] pb-3 mb-4">
            <h3 className="text-sm font-bold font-heading text-[#16352A] flex items-center gap-2">
              <Target className="w-4 h-4 text-[#0F766E]" />
              Mastery Radar Profile
            </h3>
            <p className="text-xs text-[#527064] mt-0.5">5-point sustainability dimension telemetry</p>
          </div>
          <TopicMasteryRadar knowledgeScores={knowledge} />
        </div>

        {/* Linear Topic Sliders & Behavioral Metrics */}
        <div className="lg:col-span-7 space-y-6">
          {/* Domain Knowledge Parameters */}
          <div className="bg-white rounded-3xl p-6 space-y-4 border border-[#DCE9E1] shadow-xs">
            <div className="flex items-center justify-between border-b border-[#DCE9E1] pb-3">
              <h3 className="text-sm font-bold font-heading text-[#16352A] flex items-center gap-2">
                <Cpu className="w-4 h-4 text-[#0F766E]" />
                Domain Knowledge Telemetry (K - 30%)
              </h3>
              <span className="text-xs text-[#527064] font-medium">5 Core Eco Fields</span>
            </div>

            <div className="space-y-3.5">
              {Object.entries(knowledge).map(([topic, score]) => (
                <div key={topic} className="space-y-1.5">
                  <div className="flex justify-between text-xs font-medium">
                    <span className="text-[#16352A] font-semibold">{topic}</span>
                    <span
                      className={
                        score < 50 ? 'text-[#D97706] font-bold' : score >= 75 ? 'text-[#16A34A] font-bold' : 'text-[#0284C7] font-bold'
                      }
                    >
                      {score}%
                    </span>
                  </div>
                  <div className="h-2 w-full bg-[#E2ECE6] rounded-full overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all duration-700 ${
                        score < 50
                          ? 'bg-[#D97706]'
                          : score >= 75
                          ? 'bg-[#16A34A]'
                          : 'bg-[#0284C7]'
                      }`}
                      style={{ width: `${score}%` }}
                    ></div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Behavioral Consistency & Formula Breakdown */}
          <div className="bg-white rounded-3xl p-6 space-y-5 border border-[#DCE9E1] shadow-xs">
            <div className="flex items-center justify-between border-b border-[#DCE9E1] pb-3">
              <h3 className="text-sm font-bold font-heading text-[#16352A] flex items-center gap-2">
                <Flame className="w-4 h-4 text-[#D97706]" />
                Engagement Telemetry & Weightings
              </h3>
              <span className="text-xs text-[#527064]">Autonomous Calibration</span>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="p-4 rounded-2xl bg-[#F5F9F6] border border-[#DCE9E1]">
                <span className="text-xs text-[#527064] block mb-1 font-semibold">Consistency (S - 10%)</span>
                <span className="text-xl font-bold font-heading text-[#D97706]">
                  {digitalTwin?.consistency_score || 50}%
                </span>
                <p className="text-[10px] text-[#527064] mt-1">Learning streak cadence</p>
              </div>

              <div className="p-4 rounded-2xl bg-[#F5F9F6] border border-[#DCE9E1]">
                <span className="text-xs text-[#527064] block mb-1 font-semibold">Engagement (G - 20%)</span>
                <span className="text-xl font-bold font-heading text-[#0F766E]">
                  {digitalTwin?.engagement_score || 0}%
                </span>
                <p className="text-[10px] text-[#527064] mt-1">Module & simulation velocity</p>
              </div>
            </div>

            {/* Declared Focus Interests */}
            <div>
              <h4 className="text-xs font-semibold text-[#527064] uppercase tracking-wider mb-2">
                Declared Focus Interests
              </h4>
              <div className="flex flex-wrap gap-1.5">
                {digitalTwin?.interests?.length > 0 ? (
                  digitalTwin.interests.map((interest) => (
                    <span
                      key={interest}
                      className="px-3 py-1 rounded-full text-xs font-semibold bg-[#F0FDFA] text-[#0F766E] border border-[#99F6E4]"
                    >
                      {interest}
                    </span>
                  ))
                ) : (
                  <span className="text-xs text-[#527064]">No specific topics selected</span>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Badges Matrix */}
      <div className="bg-white rounded-3xl p-6 sm:p-8 space-y-4 border border-[#DCE9E1] shadow-xs">
        <div>
          <h3 className="text-sm font-bold font-heading text-[#16352A] flex items-center gap-2">
            <Award className="w-4 h-4 text-[#D97706]" />
            Badges Matrix & Achievement Proofs
          </h3>
          <p className="text-xs text-[#527064] mt-0.5">
            Badges are evaluated automatically by the gamification engine after every validated eco-action.
          </p>
        </div>

        <BadgeGrid badges={badges} />
      </div>
    </div>
  );
};
