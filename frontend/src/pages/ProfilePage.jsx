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
    <div className="space-y-6 pb-12">
      {/* Header */}
      <div>
        <h1 className="text-2xl sm:text-3xl font-bold font-heading text-white flex items-center gap-3">
          <span className="p-2 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-400">
            <User className="w-6 h-6" />
          </span>
          Environmental Digital Twin Profile
        </h1>
        <p className="text-xs sm:text-sm text-slate-400 mt-1.5 max-w-2xl">
          Inspect the multi-agent telemetry, evolutionary biosphere stage, and weighted algorithmic parameters governing your autonomous twin.
        </p>
      </div>

      {/* Top Profile Card */}
      <div className="glass-panel p-6 sm:p-8 relative overflow-hidden">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-6">
          <div className="flex items-center gap-5">
            <div className="w-18 h-18 rounded-2xl bg-gradient-to-tr from-emerald-500 to-teal-400 p-0.5 shadow-xl shadow-emerald-500/20 shrink-0">
              <div className="w-full h-full bg-slate-950 rounded-[14px] flex items-center justify-center text-emerald-400">
                <User className="w-9 h-9" />
              </div>
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-xl sm:text-2xl font-bold font-heading text-white">{user?.name}</h2>
                <span className="badge-tag bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 text-[10px] py-0.5">
                  Verified Student
                </span>
              </div>
              <p className="text-xs text-slate-400 flex items-center gap-1.5 mt-1">
                <Mail className="w-3.5 h-3.5 text-slate-500" /> {user?.email}
              </p>
              <div className="flex items-center gap-2 mt-3">
                <span className="badge-tag bg-emerald-500/15 text-emerald-300 border border-emerald-500/30 font-semibold">
                  Level {digitalTwin?.level || 1}
                </span>
                <span className="badge-tag bg-amber-500/15 text-amber-300 border border-amber-500/30 font-semibold flex items-center gap-1">
                  <Zap className="w-3 h-3 fill-amber-400" /> {digitalTwin?.points || 0} Points
                </span>
                <span className="badge-tag bg-cyan-500/15 text-cyan-300 border border-cyan-500/30">
                  {badges.filter(b => b.is_earned).length} Badges Earned
                </span>
              </div>
            </div>
          </div>

          <div className="flex sm:flex-col items-start sm:items-end justify-between sm:justify-center border-t sm:border-t-0 sm:border-l border-white/10 pt-4 sm:pt-0 sm:pl-8">
            <span className="text-[11px] text-slate-400 uppercase tracking-wider font-bold">
              Eco Impact Score
            </span>
            <span className="text-4xl font-extrabold font-heading text-transparent bg-clip-text bg-gradient-to-r from-emerald-400 to-teal-300">
              {digitalTwin?.eco_impact_score || 0}<span className="text-xl text-slate-500">/100</span>
            </span>
            <span className="text-[11px] text-slate-500 mt-0.5">Autonomous Composite Index</span>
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
        <div className="lg:col-span-5">
          <TopicMasteryRadar knowledgeScores={knowledge} />
        </div>

        {/* Linear Topic Sliders & Behavioral Metrics */}
        <div className="lg:col-span-7 space-y-6">
          {/* Domain Knowledge Parameters */}
          <div className="glass-panel p-6 space-y-4">
            <div className="flex items-center justify-between border-b border-white/5 pb-3">
              <h3 className="text-sm font-bold font-heading text-white flex items-center gap-2">
                <Cpu className="w-4 h-4 text-emerald-400" />
                Domain Knowledge Telemetry (K - 30%)
              </h3>
              <span className="text-xs text-slate-400 font-medium">5 Core Eco Fields</span>
            </div>

            <div className="space-y-3.5">
              {Object.entries(knowledge).map(([topic, score]) => (
                <div key={topic} className="space-y-1.5">
                  <div className="flex justify-between text-xs font-medium">
                    <span className="text-slate-300">{topic}</span>
                    <span
                      className={
                        score < 50 ? 'text-amber-400 font-bold' : score >= 75 ? 'text-emerald-400 font-bold' : 'text-teal-400 font-bold'
                      }
                    >
                      {score}%
                    </span>
                  </div>
                  <div className="h-2 w-full bg-slate-800/80 rounded-full overflow-hidden p-0.5 border border-white/5">
                    <div
                      className={`h-full rounded-full transition-all duration-700 ${
                        score < 50
                          ? 'bg-gradient-to-r from-amber-600 to-amber-400'
                          : score >= 75
                          ? 'bg-gradient-to-r from-emerald-500 to-teal-400'
                          : 'bg-gradient-to-r from-cyan-500 to-teal-400'
                      }`}
                      style={{ width: `${score}%` }}
                    ></div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Behavioral Consistency & Formula Breakdown */}
          <div className="glass-panel p-6 space-y-5">
            <div className="flex items-center justify-between border-b border-white/5 pb-3">
              <h3 className="text-sm font-bold font-heading text-white flex items-center gap-2">
                <Flame className="w-4 h-4 text-amber-400" />
                Engagement Telemetry & Weightings
              </h3>
              <span className="text-xs text-slate-500">Autonomous Calibration</span>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="p-3.5 rounded-xl bg-slate-900/60 border border-white/5">
                <span className="text-[11px] text-slate-400 block mb-1">Consistency (S - 10%)</span>
                <span className="text-xl font-bold font-heading text-amber-400">
                  {digitalTwin?.consistency_score || 50}%
                </span>
                <p className="text-[10px] text-slate-500 mt-1">Learning streak cadence</p>
              </div>

              <div className="p-3.5 rounded-xl bg-slate-900/60 border border-white/5">
                <span className="text-[11px] text-slate-400 block mb-1">Engagement (G - 20%)</span>
                <span className="text-xl font-bold font-heading text-teal-400">
                  {digitalTwin?.engagement_score || 0}%
                </span>
                <p className="text-[10px] text-slate-500 mt-1">Module & simulation velocity</p>
              </div>
            </div>

            {/* Declared Focus Interests */}
            <div>
              <h4 className="text-xs font-semibold text-slate-300 uppercase tracking-wider mb-2">
                Declared Focus Interests
              </h4>
              <div className="flex flex-wrap gap-1.5">
                {digitalTwin?.interests?.length > 0 ? (
                  digitalTwin.interests.map((interest) => (
                    <span
                      key={interest}
                      className="badge-tag bg-emerald-500/10 text-emerald-300 border border-emerald-500/30"
                    >
                      {interest}
                    </span>
                  ))
                ) : (
                  <span className="text-xs text-slate-500">No specific topics selected</span>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Badges Matrix */}
      <div className="glass-panel p-6 space-y-4">
        <div>
          <h3 className="text-sm font-bold font-heading text-white flex items-center gap-2">
            <Award className="w-4 h-4 text-amber-400" />
            Badges Matrix & Achievement Proofs
          </h3>
          <p className="text-xs text-slate-400 mt-0.5">
            Badges are evaluated automatically by the gamification engine after every validated eco-action.
          </p>
        </div>

        <BadgeGrid badges={badges} />
      </div>
    </div>
  );
};
