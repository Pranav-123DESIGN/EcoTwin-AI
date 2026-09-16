import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { teacherApi } from '../../api/api';
import { EcoImpactGauge } from '../../components/ecoScore/EcoImpactGauge';
import { TwinBiosphereAvatar } from '../../components/ecoScore/TwinBiosphereAvatar';
import { TopicMasteryRadar } from '../../components/charts/TopicMasteryRadar';
import {
  User,
  ArrowLeft,
  BookOpen,
  HelpCircle,
  Gamepad2,
  Camera,
  Award,
  Cpu,
  AlertTriangle,
  Mail,
  Zap,
  Activity,
  Flame,
  CheckCircle2
} from 'lucide-react';

export const StudentDetailPage = () => {
  const { id } = useParams();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchStudent = async () => {
      try {
        const res = await teacherApi.getStudentDetails(id);
        setData(res.data);
      } catch (err) {
        console.error('Error fetching student details:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchStudent();
  }, [id]);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="w-9 h-9 border-2 border-indigo-500 border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  if (!data) {
    return <div className="p-8 text-center text-slate-400">Student record not found.</div>;
  }

  const { student, digital_twin, counts } = data;
  const knowledge = digital_twin.knowledge_json || {};
  const weakTopics = digital_twin.weak_topics || [];

  return (
    <div className="space-y-6 pb-12">
      {/* Back link */}
      <Link
        to="/teacher/dashboard"
        className="inline-flex items-center gap-2 text-xs text-slate-400 hover:text-white transition group"
      >
        <ArrowLeft className="w-4 h-4 group-hover:-translate-x-0.5 transition" />
        <span>Return to Class Telemetry & Analytics</span>
      </Link>

      {/* Header Profile Card */}
      <div className="glass-panel p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-6 border-indigo-500/20">
        <div className="flex items-center gap-5">
          <div className="w-16 h-16 rounded-2xl bg-indigo-950/80 border border-indigo-500/30 flex items-center justify-center text-indigo-400 shadow-xl shadow-indigo-950/40 shrink-0">
            <User className="w-8 h-8" />
          </div>
          <div>
            <div className="flex items-center gap-2.5">
              <h1 className="text-xl sm:text-2xl font-bold font-heading text-white">{student.name}</h1>
              <span className="badge-tag bg-indigo-500/20 text-indigo-300 border border-indigo-500/30 text-[10px] py-0.5">
                Student Record #{student.id}
              </span>
            </div>
            <p className="text-xs text-slate-400 flex items-center gap-1.5 mt-1">
              <Mail className="w-3.5 h-3.5 text-slate-500" /> {student.email}
            </p>
            <div className="flex items-center gap-2 mt-3">
              <span className="badge-tag bg-indigo-500/15 text-indigo-300 border border-indigo-500/30 font-semibold">
                Level {digital_twin.level}
              </span>
              <span className="badge-tag bg-amber-500/15 text-amber-300 border border-amber-500/30 font-semibold flex items-center gap-1">
                <Zap className="w-3 h-3 fill-amber-400" /> {digital_twin.points} Points
              </span>
              {weakTopics.length > 0 && (
                <span className="badge-tag bg-rose-500/15 text-rose-300 border border-rose-500/30 flex items-center gap-1 text-[11px]">
                  <AlertTriangle className="w-3 h-3" /> Focus Needed: {weakTopics[0]}
                </span>
              )}
            </div>
          </div>
        </div>

        <div className="flex sm:flex-col items-start sm:items-end justify-between sm:justify-center border-t sm:border-t-0 sm:border-l border-white/10 pt-4 sm:pt-0 sm:pl-8">
          <span className="text-[11px] text-slate-400 uppercase tracking-wider font-bold">
            Eco Impact Score
          </span>
          <p className="text-4xl font-extrabold font-heading text-teal-400">
            {digital_twin.eco_impact_score}<span className="text-xl text-slate-500">/100</span>
          </p>
          <span className="text-[11px] text-slate-500 mt-0.5">Target: 70+ for Mastery</span>
        </div>
      </div>

      {/* Living Biosphere Avatar */}
      <TwinBiosphereAvatar
        score={digital_twin.eco_impact_score}
        level={digital_twin.level}
        points={digital_twin.points}
        showDetails={true}
      />

      {/* Interaction Telemetry Counters */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <div className="glass-panel p-4 space-y-1 hover:border-emerald-500/30 transition">
          <span className="text-xs text-slate-400 flex items-center gap-1.5 font-medium">
            <BookOpen className="w-4 h-4 text-emerald-400" /> Lessons Completed
          </span>
          <p className="text-2xl font-bold font-heading text-white">{counts.lessons_completed}</p>
        </div>

        <div className="glass-panel p-4 space-y-1 hover:border-cyan-500/30 transition">
          <span className="text-xs text-slate-400 flex items-center gap-1.5 font-medium">
            <HelpCircle className="w-4 h-4 text-cyan-400" /> Quizzes Taken
          </span>
          <p className="text-2xl font-bold font-heading text-white">{counts.quizzes_taken}</p>
        </div>

        <div className="glass-panel p-4 space-y-1 hover:border-teal-500/30 transition">
          <span className="text-xs text-slate-400 flex items-center gap-1.5 font-medium">
            <Gamepad2 className="w-4 h-4 text-teal-400" /> Games Simulated
          </span>
          <p className="text-2xl font-bold font-heading text-white">{counts.games_played}</p>
        </div>

        <div className="glass-panel p-4 space-y-1 hover:border-amber-500/30 transition">
          <span className="text-xs text-slate-400 flex items-center gap-1.5 font-medium">
            <Camera className="w-4 h-4 text-amber-400" /> Real Actions Approved
          </span>
          <p className="text-2xl font-bold font-heading text-white">
            {counts.activities_approved} <span className="text-xs text-slate-500">/ {counts.activities_submitted}</span>
          </p>
        </div>
      </div>

      {/* Radar Chart & Topic Scores */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-5">
          <TopicMasteryRadar knowledgeScores={knowledge} />
        </div>

        <div className="lg:col-span-7">
          <EcoImpactGauge
            score={digital_twin.eco_impact_score}
            knowledge={digital_twin.knowledge_json}
            consistency={digital_twin.consistency_score}
            engagement={digital_twin.engagement_score}
          />
        </div>
      </div>
    </div>
  );
};
