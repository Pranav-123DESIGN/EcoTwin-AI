import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Sparkles, ArrowRight, BookOpen, Gamepad2, HelpCircle, Camera } from 'lucide-react';

export const RecommendationCard = ({ recommendation }) => {
  const navigate = useNavigate();

  if (!recommendation) {
    return (
      <div className="card-base p-6 border-dashed border-[#DCE9E1] bg-white flex items-center justify-center text-[#527064] text-sm rounded-2xl">
        <Sparkles className="w-4 h-4 mr-2 text-emerald-600 animate-spin" />
        Synthesizing your personalized digital twin trajectory...
      </div>
    );
  }

  const { recommended_action, topic_name, reason_text, topic_id, target_id } = recommendation;

  const actionMeta = {
    lesson: {
      label: 'Recommended Lesson',
      icon: BookOpen,
      iconBg: 'bg-emerald-100 text-emerald-700',
      btnText: 'Start Lesson',
      path: '/learn',
    },
    game: {
      label: 'Decision Scenario Challenge',
      icon: Gamepad2,
      iconBg: 'bg-purple-100 text-purple-700',
      btnText: 'Play Scenario',
      path: '/games',
    },
    quiz: {
      label: 'Adaptive AI Assessment',
      icon: HelpCircle,
      iconBg: 'bg-amber-100 text-amber-700',
      btnText: 'Take Quiz',
      path: '/quiz',
    },
    activity: {
      label: 'Real-World Sustainability Action',
      icon: Camera,
      iconBg: 'bg-teal-100 text-teal-700',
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
    <div className="card-base p-6 relative overflow-hidden bg-gradient-to-br from-white via-[#F7FCF9] to-[#F0FDF4] border border-emerald-200 shadow-sm rounded-2xl">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-5">
        <div className="space-y-3 max-w-xl">
          <div className="flex flex-wrap items-center gap-2">
            <span className="badge-tag bg-emerald-100/80 text-emerald-800 border border-emerald-300 shadow-xs">
              <Sparkles className="w-3 h-3 text-emerald-600 animate-pulse" />
              Next Best Action
            </span>
            {topic_name && (
              <span className="badge-tag bg-white text-[#527064] border border-[#DCE9E1] shadow-xs">
                {topic_name}
              </span>
            )}
          </div>

          <div className="flex items-start gap-3.5">
            <div className={`p-3 rounded-2xl ${currentMeta.iconBg} shrink-0 shadow-xs`}>
              <Icon className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-bold font-heading text-[#16352A]">{currentMeta.label}</h3>
              <p className="text-xs text-[#527064] leading-relaxed mt-1">
                {reason_text}
              </p>
            </div>
          </div>
        </div>

        <button
          onClick={handleAction}
          className="btn-primary self-start sm:self-center shrink-0 text-xs py-2.5 px-5 rounded-xl shadow-sm"
        >
          <span>{currentMeta.btnText}</span>
          <ArrowRight className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
};
