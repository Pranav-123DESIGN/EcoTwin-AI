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
        className="inline-flex items-center gap-2 text-xs font-semibold text-[#527064] hover:text-[#16352A] transition group bg-white px-4 py-2 rounded-xl border border-[#DCE9E1] shadow-xs w-fit"
      >
        <ArrowLeft className="w-4 h-4 group-hover:-translate-x-0.5 transition" />
        <span>Return to Class Telemetry & Analytics</span>
      </Link>

      {/* Header Profile Card */}
      <div className="bg-white rounded-3xl p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-6 border border-[#DCE9E1] shadow-[0_4px_20px_rgba(20,80,50,0.06)]">
        <div className="flex items-center gap-5">
          <div className="w-16 h-16 rounded-2xl bg-indigo-50 border border-indigo-200 flex items-center justify-center text-indigo-600 shadow-sm shrink-0">
            <User className="w-8 h-8" />
          </div>
          <div>
            <div className="flex items-center gap-2.5">
              <h1 className="text-xl sm:text-2xl font-bold font-heading text-[#16352A]">{student.name}</h1>
              <span className="px-2.5 py-0.5 rounded-full bg-indigo-50 text-indigo-700 border border-indigo-200 text-[10px] font-bold">
                Student Record #{student.id}
              </span>
            </div>
            <p className="text-xs text-[#527064] font-medium flex items-center gap-1.5 mt-1">
              <Mail className="w-3.5 h-3.5 text-[#527064]" /> {student.email}
            </p>
            <div className="flex items-center gap-2 mt-3">
              <span className="px-3 py-1 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 text-xs font-bold">
                Level {digital_twin.level}
              </span>
              <span className="px-3 py-1 rounded-full bg-amber-50 text-amber-700 border border-amber-200 text-xs font-bold flex items-center gap-1">
                <Zap className="w-3.5 h-3.5 fill-amber-500 text-amber-500" /> {digital_twin.points} Points
              </span>
              {weakTopics.length > 0 && (
                <span className="px-3 py-1 rounded-full bg-rose-50 text-rose-700 border border-rose-200 flex items-center gap-1 text-[11px] font-semibold">
                  <AlertTriangle className="w-3 h-3" /> Focus Needed: {weakTopics[0]}
                </span>
              )}
            </div>
          </div>
        </div>

        <div className="flex sm:flex-col items-start sm:items-end justify-between sm:justify-center border-t sm:border-t-0 sm:border-l border-[#DCE9E1] pt-4 sm:pt-0 sm:pl-8">
          <span className="text-[11px] text-[#527064] uppercase tracking-wider font-bold">
            Eco Impact Score
          </span>
          <p className="text-4xl font-extrabold font-heading text-emerald-700">
            {digital_twin.eco_impact_score}<span className="text-xl text-[#527064]">/100</span>
          </p>
          <span className="text-[11px] text-[#527064] font-medium mt-0.5">Target: 70+ for Mastery</span>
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
        <div className="bg-white rounded-2xl p-5 space-y-1 border border-[#DCE9E1] hover:border-emerald-300 hover:shadow-sm transition">
          <span className="text-xs text-[#527064] flex items-center gap-1.5 font-semibold">
            <BookOpen className="w-4 h-4 text-emerald-600" /> Lessons Completed
          </span>
          <p className="text-2xl font-bold font-heading text-[#16352A]">{counts.lessons_completed}</p>
        </div>

        <div className="bg-white rounded-2xl p-5 space-y-1 border border-[#DCE9E1] hover:border-sky-300 hover:shadow-sm transition">
          <span className="text-xs text-[#527064] flex items-center gap-1.5 font-semibold">
            <HelpCircle className="w-4 h-4 text-sky-600" /> Quizzes Taken
          </span>
          <p className="text-2xl font-bold font-heading text-[#16352A]">{counts.quizzes_taken}</p>
        </div>

        <div className="bg-white rounded-2xl p-5 space-y-1 border border-[#DCE9E1] hover:border-purple-300 hover:shadow-sm transition">
          <span className="text-xs text-[#527064] flex items-center gap-1.5 font-semibold">
            <Gamepad2 className="w-4 h-4 text-purple-600" /> Games Simulated
          </span>
          <p className="text-2xl font-bold font-heading text-[#16352A]">{counts.games_played}</p>
        </div>

        <div className="bg-white rounded-2xl p-5 space-y-1 border border-[#DCE9E1] hover:border-amber-300 hover:shadow-sm transition">
          <span className="text-xs text-[#527064] flex items-center gap-1.5 font-semibold">
            <Camera className="w-4 h-4 text-amber-600" /> Real Actions Approved
          </span>
          <p className="text-2xl font-bold font-heading text-[#16352A]">
            {counts.activities_approved} <span className="text-xs text-[#527064] font-medium">/ {counts.activities_submitted}</span>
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
