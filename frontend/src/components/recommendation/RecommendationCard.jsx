import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Sparkles, ArrowRight, BookOpen, Gamepad2, HelpCircle, Camera } from 'lucide-react';

export const RecommendationCard = ({ recommendation }) => {
  const navigate = useNavigate();

  if (!recommendation) {
    return (
      <div className="glass-panel p-6 border-dashed border-white/10 flex items-center justify-center text-slate-400 text-sm">
        <Sparkles className="w-4 h-4 mr-2 text-emerald-400 animate-spin" />
        Synthesizing your personalized digital twin trajectory...
      </div>
    );
  }

  const { recommended_action, topic_name, reason_text, topic_id, target_id } = recommendation;

  const actionMeta = {
    lesson: {
      label: 'Recommended Lesson',
      icon: BookOpen,
      color: 'from-emerald-600 to-teal-600',
      btnText: 'Start Lesson',
      path: '/learn',
    },
    game: {
      label: 'Decision Scenario Challenge',
      icon: Gamepad2,
      color: 'from-teal-600 to-cyan-600',
      btnText: 'Play Scenario',
      path: '/games',
    },
    quiz: {
      label: 'Adaptive AI Assessment',
      icon: HelpCircle,
      color: 'from-cyan-600 to-blue-600',
      btnText: 'Take Quiz',
      path: '/quiz',
    },
    activity: {
      label: 'Real-World Sustainability Action',
      icon: Camera,
      color: 'from-amber-600 to-emerald-600',
      btnText: 'Submit Proof',
      path: '/activities',
    },
  };

  const currentMeta = actionMeta[recommended_action] || actionMeta.lesson;
  const Icon = currentMeta.icon;

  const handleAction = () => {
    navigate(currentMeta.path, { state: { targetTopicId: topic_id, targetId: target_id } });
  };

  return (
    <div className="glass-panel p-6 relative overflow-hidden border-emerald-500/30 shadow-lg shadow-emerald-950/30">
      {/* Background ambient glow */}
      <div className="absolute -top-16 -right-16 w-48 h-48 bg-emerald-500/10 rounded-full blur-3xl pointer-events-none"></div>

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-2 max-w-xl">
          <div className="flex items-center gap-2">
            <span className="badge-tag bg-emerald-500/20 text-emerald-300 border border-emerald-500/40">
              <Sparkles className="w-3 h-3 text-emerald-400 animate-pulse" />
              Agentic Loop • Next Best Action
            </span>
            {topic_name && (
              <span className="badge-tag bg-white/5 text-slate-300 border border-white/10">
                {topic_name}
              </span>
            )}
          </div>

          <div className="flex items-start gap-3 mt-2">
            <div className={`p-2.5 rounded-xl bg-gradient-to-br ${currentMeta.color} text-white shadow-md shadow-emerald-500/20`}>
              <Icon className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-bold font-heading text-white">{currentMeta.label}</h3>
              <p className="text-xs text-slate-300 leading-relaxed mt-1">
                {reason_text}
              </p>
            </div>
          </div>
        </div>

        <button
          onClick={handleAction}
          className="btn-primary self-start sm:self-center shrink-0 text-xs py-2.5 px-5"
        >
          <span>{currentMeta.btnText}</span>
          <ArrowRight className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
};
