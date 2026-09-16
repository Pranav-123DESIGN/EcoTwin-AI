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
    setCompleting(true);
    try {
      await modulesApi.completeModule(moduleId, { post_test_score: 95.0 });
      soundFx.playSuccess();
      confetti({
        particleCount: 80,
        spread: 70,
        origin: { y: 0.6 }
      });
      toast.points(10, `Completed "${activeModule?.title || 'Lesson'}" & updated Knowledge score!`);
      setModules((prev) =>
        prev.map((m) => (m.id === moduleId ? { ...m, completed: true } : m))
      );
      if (activeModule?.id === moduleId) {
        setActiveModule((prev) => ({ ...prev, completed: true }));
      }
      await refreshTwin();
    } catch (err) {
      console.error('Failed to mark lesson complete:', err);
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
      {/* Header */}
      <div>
        <h1 className="text-2xl sm:text-3xl font-bold font-heading text-white flex items-center gap-2">
          <BookOpen className="w-7 h-7 text-emerald-400" />
          Curated Environmental Modules
        </h1>
        <p className="text-xs text-slate-400 mt-1">
          Master foundational sustainability concepts across 5 specialized disciplines. Completing lessons feeds directly into your Knowledge (K) score.
        </p>
      </div>

      {/* Topic Filter Tabs */}
      <div className="flex flex-wrap gap-2 pt-1">
        <button
          onClick={() => handleTopicFilter(null)}
          className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold transition ${
            selectedTopicId === null
              ? 'bg-emerald-500 text-slate-950 shadow-md shadow-emerald-500/30'
              : 'bg-slate-900/60 text-slate-400 border border-white/5 hover:border-white/20'
          }`}
        >
          All Topics ({modules.length})
        </button>
        {topics.map((t) => (
          <button
            key={t.id}
            onClick={() => handleTopicFilter(t.id)}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold transition ${
              selectedTopicId === t.id
                ? 'bg-emerald-500 text-slate-950 shadow-md shadow-emerald-500/30'
                : 'bg-slate-900/60 text-slate-400 border border-white/5 hover:border-white/20'
            }`}
          >
            {t.name}
          </button>
        ))}
      </div>

      {/* Modules Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {modules.map((module) => (
          <div
            key={module.id}
            className={`glass-panel p-6 flex flex-col justify-between transition-all hover:border-emerald-500/40 ${
              module.completed ? 'border-emerald-500/30 bg-emerald-950/10' : ''
            }`}
          >
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="badge-tag bg-white/5 text-slate-300 border border-white/10">
                  {module.topic_name}
                </span>
                <div className="flex items-center gap-2">
                  <span className="text-[10px] font-semibold text-slate-500 uppercase tracking-wider capitalize">
                    {module.difficulty}
                  </span>
                  {module.completed && (
                    <span className="flex items-center gap-1 text-[11px] text-emerald-400 font-semibold">
                      <CheckCircle2 className="w-3.5 h-3.5" /> Completed
                    </span>
                  )}
                </div>
              </div>

              <h3 className="text-base sm:text-lg font-bold font-heading text-white">{module.title}</h3>

              {module.ai_summary && (
                <div className="p-3.5 rounded-xl bg-emerald-950/20 border border-emerald-500/20 text-xs text-slate-300 space-y-1">
                  <div className="flex items-center gap-1.5 text-[11px] font-bold text-emerald-400 uppercase tracking-wider">
                    <Sparkles className="w-3.5 h-3.5" /> Gemini Key Takeaways
                  </div>
                  <p className="text-[11px] text-slate-300 whitespace-pre-line leading-relaxed">
                    {module.ai_summary}
                  </p>
                </div>
              )}
            </div>

            <div className="pt-4 mt-3 border-t border-white/5 flex items-center justify-between">
              <span className="text-[11px] text-slate-400 flex items-center gap-1">
                <Award className="w-3.5 h-3.5 text-amber-400" /> +10 Knowledge Pts
              </span>
              <button
                onClick={() => {
                  soundFx.playTap();
                  setActiveModule(module);
                }}
                className="btn-primary text-xs py-2 px-4"
              >
                <span>{module.completed ? 'Review Lesson' : 'Open Lesson'}</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Reader Modal */}
      {activeModule && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md">
          <div className="glass-panel w-full max-w-2xl max-h-[85vh] overflow-y-auto p-6 sm:p-8 space-y-6 relative border-emerald-500/30">
            <button
              onClick={() => setActiveModule(null)}
              className="absolute top-5 right-5 p-2 rounded-xl bg-white/5 text-slate-400 hover:text-white"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="space-y-2">
              <span className="badge-tag bg-emerald-500/10 text-emerald-400 border border-emerald-500/30">
                {activeModule.topic_name}
              </span>
              <h2 className="text-xl sm:text-2xl font-bold font-heading text-white">
                {activeModule.title}
              </h2>
            </div>

            {/* AI Summary Box */}
            {activeModule.ai_summary && (
              <div className="p-4 rounded-xl bg-gradient-to-r from-emerald-950/40 to-slate-900 border border-emerald-500/30">
                <div className="flex items-center gap-1.5 text-xs font-bold text-emerald-400 uppercase tracking-wider mb-2">
                  <Sparkles className="w-4 h-4" /> AI Takeaways
                </div>
                <p className="text-xs text-slate-200 whitespace-pre-line leading-relaxed">
                  {activeModule.ai_summary}
                </p>
              </div>
            )}

            {/* Main Text Content */}
            <div className="prose prose-invert text-xs sm:text-sm text-slate-300 leading-relaxed whitespace-pre-line bg-slate-900/40 p-4 rounded-xl border border-white/5">
              {activeModule.content_text}
            </div>

            {/* Footer Action */}
            <div className="pt-4 border-t border-white/10 flex items-center justify-between">
              <span className="text-xs text-slate-400">
                Completing triggers the Agentic loop to analyze your twin.
              </span>
              <button
                onClick={() => handleCompleteModule(activeModule.id)}
                disabled={completing || activeModule.completed}
                className="btn-primary text-xs py-2.5 px-5"
              >
                {activeModule.completed ? (
                  <>
                    <CheckCircle2 className="w-4 h-4" />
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
