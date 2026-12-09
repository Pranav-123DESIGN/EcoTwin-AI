import React, { useState, useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { modulesApi } from '../api/api';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { soundFx } from '../utils/audioFx';
import confetti from 'canvas-confetti';
import {
  BookOpen,
  CheckCircle2,
  Sparkles,
  ArrowRight,
  Clock,
  Award,
  Layers,
  X
} from 'lucide-react';

export const LearningModulesPage = () => {
  const location = useLocation();
  const { refreshTwin } = useAuth();
  const toast = useToast();
  
  const [topics, setTopics] = useState([]);
  const [modules, setModules] = useState([]);
  const [selectedTopicId, setSelectedTopicId] = useState(null);
  const [activeModule, setActiveModule] = useState(null);
  const [completing, setCompleting] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [tRes, mRes] = await Promise.all([
          modulesApi.getTopics(),
          modulesApi.getModules(),
        ]);
        setTopics(tRes.data);
        setModules(mRes.data);

        if (location.state?.targetTopicId) {
          setSelectedTopicId(location.state.targetTopicId);
        }
        if (location.state?.targetId) {
          const target = mRes.data.find((m) => m.id === location.state.targetId);
          if (target) setActiveModule(target);
        }
      } catch (err) {
        console.error('Error fetching modules:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [location.state]);

  const handleTopicFilter = async (topicId) => {
    soundFx.playTap();
    setSelectedTopicId(topicId);
    try {
      const res = await modulesApi.getModules(topicId || undefined);
      setModules(res.data);
    } catch (err) {
      console.error(err);
    }
  };

  const handleCompleteModule = async (moduleId) => {
    if (!moduleId || completing) return;
    setCompleting(true);
    try {
      const res = await modulesApi.completeModule(moduleId, { post_test_score: 95.0 });
      const pointsEarned = res.data?.points_earned ?? 0;

      soundFx.playSuccess();
      confetti({
        particleCount: 80,
        spread: 70,
        origin: { y: 0.6 }
      });

      if (pointsEarned > 0) {
        toast.points(pointsEarned, `Completed "${activeModule?.title || 'Lesson'}" & updated Knowledge score!`);
      } else {
        toast.success('Lesson Reviewed', `"${activeModule?.title || 'Lesson'}" marked completed. (Points already earned)`);
      }

      setModules((prev) =>
        prev.map((m) => (m.id === moduleId ? { ...m, completed: true } : m))
      );
      if (activeModule?.id === moduleId) {
        setActiveModule((prev) => ({ ...prev, completed: true }));
      }
      
      // Immediately refresh digital twin telemetry to synchronize points & knowledge scores
      await refreshTwin();
    } catch (err) {
      console.error('Failed to mark lesson complete:', err);
      const errMsg = err.response?.data?.detail || 'Failed to complete lesson. Please try again.';
      toast.error('Completion Error', errMsg);
    } finally {
      setCompleting(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="w-8 h-8 border-2 border-emerald-500 border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6 pb-20 md:pb-12">
      {/* Header Banner */}
      <div className="p-6 rounded-3xl bg-gradient-to-r from-[#F0F9FF] to-[#E0F2FE] border border-[#BAE6FD] shadow-xs">
        <div className="flex items-center gap-2 mb-2">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-white text-[#0284C7] border border-[#7DD3FC]">
            <Layers className="w-3.5 h-3.5 text-[#0284C7]" />
            Curated Knowledge Base
          </span>
        </div>
        <h1 className="text-2xl sm:text-3xl font-bold font-heading text-[#16352A] flex items-center gap-2.5">
          <BookOpen className="w-7 h-7 text-[#0284C7]" />
          Curated Environmental Modules
        </h1>
        <p className="text-xs sm:text-sm text-[#527064] mt-1 max-w-2xl">
          Master foundational sustainability concepts across 5 specialized disciplines. Completing lessons feeds directly into your Knowledge (K) score.
        </p>
      </div>

      {/* Topic Filter Tabs */}
      <div className="flex flex-wrap gap-2 pt-1">
        <button
          onClick={() => handleTopicFilter(null)}
          className={`px-4 py-2 rounded-2xl text-xs font-semibold transition shadow-2xs ${
            selectedTopicId === null
              ? 'bg-[#0284C7] text-white shadow-md shadow-sky-500/20'
              : 'bg-white text-[#527064] border border-[#DCE9E1] hover:border-[#0284C7] hover:text-[#16352A]'
          }`}
        >
          All Topics ({modules.length})
        </button>
        {topics.map((t) => (
          <button
            key={t.id}
            onClick={() => handleTopicFilter(t.id)}
            className={`px-4 py-2 rounded-2xl text-xs font-semibold transition shadow-2xs ${
              selectedTopicId === t.id
                ? 'bg-[#0284C7] text-white shadow-md shadow-sky-500/20'
                : 'bg-white text-[#527064] border border-[#DCE9E1] hover:border-[#0284C7] hover:text-[#16352A]'
            }`}
          >
            {t.name}
          </button>
        ))}
      </div>

      {/* Modules Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {modules.map((module) => {
          const isWaste = module.topic_name?.toLowerCase().includes('waste');
          const isWater = module.topic_name?.toLowerCase().includes('water');
          const isEnergy = module.topic_name?.toLowerCase().includes('energy');
          const isClimate = module.topic_name?.toLowerCase().includes('climate');
          const isBio = module.topic_name?.toLowerCase().includes('biodiversity');

          const badgeStyle = isWaste
            ? 'bg-amber-50 text-amber-700 border-amber-200'
            : isWater
            ? 'bg-sky-50 text-sky-700 border-sky-200'
            : isEnergy
            ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
            : isClimate
            ? 'bg-rose-50 text-rose-700 border-rose-200'
            : isBio
            ? 'bg-purple-50 text-purple-700 border-purple-200'
            : 'bg-slate-50 text-slate-700 border-slate-200';

          return (
            <div
              key={module.id}
              className={`bg-white rounded-3xl p-6 border transition-all flex flex-col justify-between shadow-xs hover:shadow-md hover:border-[#0284C7] ${
                module.completed ? 'border-[#86EFAC] bg-gradient-to-b from-[#F0FDF4]/30 to-white' : 'border-[#DCE9E1]'
              }`}
            >
              <div className="space-y-3.5">
                <div className="flex items-center justify-between">
                  <span className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold border ${badgeStyle}`}>
                    {module.topic_name}
                  </span>
                  <div className="flex items-center gap-2">
                    <span className="text-[10px] font-semibold text-[#527064] uppercase tracking-wider capitalize px-2 py-0.5 rounded-md bg-[#F1F5F3]">
                      {module.difficulty}
                    </span>
                    {module.completed && (
                      <span className="flex items-center gap-1 text-[11px] text-[#16A34A] font-semibold px-2 py-0.5 rounded-full bg-emerald-50 border border-emerald-200">
                        <CheckCircle2 className="w-3.5 h-3.5" /> Completed
                      </span>
                    )}
                  </div>
                </div>

                <h3 className="text-base sm:text-lg font-bold font-heading text-[#16352A] leading-snug">
                  {module.title}
                </h3>

                {module.ai_summary && (
                  <div className="p-3.5 rounded-2xl bg-[#F0F9FF] border border-[#BAE6FD] text-xs text-[#16352A] space-y-1.5">
                    <div className="flex items-center gap-1.5 text-[11px] font-bold text-[#0284C7] uppercase tracking-wider">
                      <Sparkles className="w-3.5 h-3.5" /> Gemini Key Takeaways
                    </div>
                    <p className="text-[11px] text-[#527064] whitespace-pre-line leading-relaxed">
                      {module.ai_summary}
                    </p>
                  </div>
                )}
              </div>

              <div className="pt-4 mt-4 border-t border-[#DCE9E1] flex items-center justify-between">
                <span className="text-xs font-medium text-[#527064] flex items-center gap-1.5">
                  <Award className="w-4 h-4 text-[#D97706]" />
                  <span>+10 Knowledge Pts</span>
                </span>
                <button
                  onClick={() => {
                    soundFx.playTap();
                    setActiveModule(module);
                  }}
                  className={`text-xs py-2 px-4 rounded-xl font-semibold flex items-center gap-1.5 transition ${
                    module.completed
                      ? 'bg-[#ECFDF5] text-[#16A34A] border border-[#A7F3D0] hover:bg-[#D1FAE5]'
                      : 'bg-[#0284C7] text-white hover:bg-[#0369A1] shadow-xs'
                  }`}
                >
                  <span>{module.completed ? 'Review Lesson' : 'Open Lesson'}</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {/* Reader Modal */}
      {activeModule && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#16352A]/40 backdrop-blur-sm animate-fade-in">
          <div className="bg-white rounded-3xl w-full max-w-2xl max-h-[85vh] overflow-y-auto p-6 sm:p-8 space-y-6 relative border border-[#DCE9E1] shadow-2xl">
            <button
              onClick={() => setActiveModule(null)}
              className="absolute top-5 right-5 p-2 rounded-xl bg-[#F5F9F6] text-[#527064] hover:text-[#16352A] hover:bg-[#E2ECE6] transition-colors"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="space-y-2">
              <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-semibold bg-[#F0F9FF] text-[#0284C7] border border-[#BAE6FD]">
                {activeModule.topic_name}
              </span>
              <h2 className="text-xl sm:text-2xl font-bold font-heading text-[#16352A]">
                {activeModule.title}
              </h2>
            </div>

            {/* AI Summary Box */}
            {activeModule.ai_summary && (
              <div className="p-4 rounded-2xl bg-[#F0F9FF] border border-[#BAE6FD]">
                <div className="flex items-center gap-1.5 text-xs font-bold text-[#0284C7] uppercase tracking-wider mb-2">
                  <Sparkles className="w-4 h-4" /> AI Takeaways
                </div>
                <p className="text-xs text-[#527064] whitespace-pre-line leading-relaxed">
                  {activeModule.ai_summary}
                </p>
              </div>
            )}

            {/* Main Text Content */}
            <div className="text-xs sm:text-sm text-[#16352A] leading-relaxed whitespace-pre-line bg-[#F5F9F6] p-5 rounded-2xl border border-[#DCE9E1]">
              {activeModule.content_text}
            </div>

            {/* Footer Action */}
            <div className="pt-4 border-t border-[#DCE9E1] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <span className="text-xs text-[#527064]">
                Completing triggers the Agentic loop to analyze your twin.
              </span>
              <button
                onClick={() => handleCompleteModule(activeModule.id)}
                disabled={completing || activeModule.completed}
                className="px-5 py-2.5 rounded-xl bg-[#0284C7] hover:bg-[#0369A1] text-white font-semibold text-xs flex items-center justify-center gap-1.5 shadow-xs disabled:opacity-50 transition"
              >
                {activeModule.completed ? (
                  <>
                    <CheckCircle2 className="w-4 h-4 text-[#86EFAC]" />
                    <span>Lesson Completed</span>
                  </>
                ) : completing ? (
                  'Updating Twin...'
                ) : (
                  <>
                    <CheckCircle2 className="w-4 h-4" />
                    <span>Complete & Earn 10 Pts</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
