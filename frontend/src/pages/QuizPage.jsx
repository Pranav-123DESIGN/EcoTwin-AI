import React, { useState, useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { quizApi, modulesApi } from '../api/api';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { soundFx } from '../utils/audioFx';
import confetti from 'canvas-confetti';
import {
  HelpCircle,
  Sparkles,
  CheckCircle2,
  XCircle,
  ArrowRight,
  Award,
  RotateCcw,
  Clock
} from 'lucide-react';

export const QuizPage = () => {
  const location = useLocation();
  const { refreshTwin } = useAuth();
  const toast = useToast();

  const [topics, setTopics] = useState([]);
  const [selectedTopicId, setSelectedTopicId] = useState(null);
  const [difficulty, setDifficulty] = useState('beginner');
  const [questions, setQuestions] = useState([]);
  const [answers, setAnswers] = useState({});
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    const init = async () => {
      try {
        const res = await modulesApi.getTopics();
        setTopics(res.data);
        const topicId = location.state?.targetTopicId || res.data[0]?.id;
        setSelectedTopicId(topicId);
        if (topicId) {
          generateQuiz(topicId, 'beginner');
        }
      } catch (err) {
        console.error('Error fetching quiz topics:', err);
      }
    };
    init();
  }, [location.state]);

  const generateQuiz = async (topicId, diff) => {
    setLoading(true);
    setQuestions([]);
    setAnswers({});
    setResult(null);
    try {
      const res = await quizApi.generateQuiz(topicId, diff);
      setQuestions(res.data);
    } catch (err) {
      console.error('Failed to generate quiz questions:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleOptionSelect = (questionId, optionLetter) => {
    if (result) return;
    soundFx.playTap();
    setAnswers((prev) => ({ ...prev, [String(questionId)]: optionLetter }));
  };

  const handleSubmitQuiz = async () => {
    if (Object.keys(answers).length < questions.length) {
      alert('Please answer all 5 questions before submitting!');
      return;
    }
    setSubmitting(true);
    try {
      const res = await quizApi.submitQuiz(selectedTopicId, answers);
      setResult(res.data);
      if (res.data.score >= 80) {
        soundFx.playLevelUp();
        confetti({ particleCount: 90, spread: 70, origin: { y: 0.6 } });
      } else {
        soundFx.playSuccess();
      }
      toast.points(res.data.points_earned, `Scored ${res.data.score}% (${res.data.correct_count}/5 correct)`);
      await refreshTwin();
    } catch (err) {
      console.error('Error submitting quiz:', err);
    } finally {
      setSubmitting(false);
    }
  };

  const activeTopic = topics.find((t) => t.id === selectedTopicId);

  return (
    <div className="space-y-6 pb-20 md:pb-12">
      {/* Header Banner */}
      <div className="p-6 rounded-3xl bg-gradient-to-r from-[#FFFBEB] to-[#FEF3C7] border border-[#FDE68A] shadow-xs">
        <div className="flex items-center gap-2 mb-2">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-white text-[#D97706] border border-[#FCD34D]">
            <HelpCircle className="w-3.5 h-3.5 text-[#D97706]" />
            Dynamic Knowledge Assessment
          </span>
        </div>
        <h1 className="text-2xl sm:text-3xl font-bold font-heading text-[#16352A] flex items-center gap-2.5">
          Adaptive AI Quiz Generator
        </h1>
        <p className="text-xs sm:text-sm text-[#527064] mt-1 max-w-2xl">
          Dynamic non-repeating questions powered by Gemini 1.5 Flash. Test your understanding and target student weak subtopics.
        </p>
      </div>

      {/* Topic and Difficulty Selectors */}
      <div className="flex flex-wrap items-center justify-between gap-3 p-4 rounded-3xl bg-white border border-[#DCE9E1] shadow-xs">
        <div className="flex flex-wrap gap-2">
          {topics.map((t) => (
            <button
              key={t.id}
              onClick={() => {
                soundFx.playTap();
                setSelectedTopicId(t.id);
                generateQuiz(t.id, difficulty);
              }}
              className={`px-3.5 py-1.5 rounded-2xl text-xs font-semibold transition ${
                selectedTopicId === t.id
                  ? 'bg-[#D97706] text-white shadow-md shadow-amber-500/20'
                  : 'bg-[#F5F9F6] text-[#527064] hover:text-[#16352A] hover:bg-[#E2ECE6]'
              }`}
            >
              {t.name}
            </button>
          ))}
        </div>

        {/* Difficulty Selector */}
        <div className="flex items-center gap-1 bg-[#F5F9F6] p-1.5 rounded-2xl border border-[#DCE9E1] text-xs">
          {['beginner', 'intermediate', 'advanced'].map((d) => (
            <button
              key={d}
              onClick={() => {
                soundFx.playTap();
                setDifficulty(d);
                if (selectedTopicId) generateQuiz(selectedTopicId, d);
              }}
              className={`px-3 py-1 rounded-xl capitalize transition text-[11px] font-semibold ${
                difficulty === d ? 'bg-[#D97706] text-white shadow-xs' : 'text-[#527064] hover:text-[#16352A]'
              }`}
            >
              {d}
            </button>
          ))}
        </div>
      </div>

      {/* Quiz Body */}
      {loading ? (
        <div className="bg-white rounded-3xl p-12 border border-[#DCE9E1] shadow-xs flex flex-col items-center justify-center text-center space-y-3">
          <Sparkles className="w-8 h-8 text-[#D97706] animate-spin" />
          <p className="text-sm font-bold text-[#16352A]">
            Synthesizing 5 Non-Repeating Questions for {activeTopic?.name}...
          </p>
          <p className="text-xs text-[#527064]">Excluding previously served questions</p>
        </div>
      ) : questions.length > 0 ? (
        <div className="space-y-6">
          {/* Result Overview Banner if submitted */}
          {result && (
            <div className="p-6 rounded-3xl bg-gradient-to-r from-[#FFFBEB] to-[#FEF3C7] border border-[#FDE68A] shadow-xs flex flex-col sm:flex-row items-center justify-between gap-4">
              <div>
                <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-semibold bg-white text-[#D97706] border border-[#FCD34D]">
                  Quiz Completed
                </span>
                <h3 className="text-xl font-bold font-heading text-[#16352A] mt-2">
                  You scored {result.score}% ({result.correct_count}/{result.total_questions} correct)
                </h3>
                <p className="text-xs text-[#527064] mt-0.5">
                  Earned <strong className="text-[#D97706]">+{result.points_earned} Points</strong> • Eco Impact Score updated to{' '}
                  <strong className="text-[#16A34A]">{result.new_eco_impact_score}/100</strong>
                </p>
              </div>

              <button
                onClick={() => {
                  soundFx.playTap();
                  generateQuiz(selectedTopicId, difficulty);
                }}
                className="px-4 py-2.5 rounded-xl bg-[#D97706] hover:bg-[#B45309] text-white font-semibold text-xs flex items-center gap-1.5 shadow-xs shrink-0 transition"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Next Question Set</span>
              </button>
            </div>
          )}

          {/* Question Cards */}
          <div className="space-y-4">
            {questions.map((q, qIndex) => {
              const selectedOpt = answers[String(q.id)];
              const isSubmitted = !!result;
              const correctOpt = result?.correct_answers?.[String(q.id)];
              const explanation = result?.explanations?.[String(q.id)];

              return (
                <div
                  key={q.id}
                  className={`bg-white rounded-3xl p-6 space-y-4 border transition-all shadow-xs ${
                    isSubmitted
                      ? selectedOpt === correctOpt
                        ? 'border-[#86EFAC] bg-gradient-to-b from-[#F0FDF4]/30 to-white'
                        : 'border-[#FECACA] bg-gradient-to-b from-[#FEF2F2]/30 to-white'
                      : 'border-[#DCE9E1]'
                  }`}
                >
                  <div className="flex items-start justify-between gap-3">
                    <h3 className="text-sm sm:text-base font-bold text-[#16352A] font-heading leading-snug">
                      <span className="text-[#D97706] mr-2">Q{qIndex + 1}.</span>
                      {q.question_text}
                    </h3>
                    <span className="px-2.5 py-0.5 rounded-md bg-[#F1F5F3] text-[10px] font-semibold text-[#527064] uppercase tracking-wider shrink-0 capitalize">
                      {q.difficulty}
                    </span>
                  </div>

                  {/* 4 Options Grid */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {q.options?.map((opt, optIndex) => {
                      const optLetter = String.fromCharCode(65 + optIndex);
                      const isSelected = selectedOpt === optLetter;

                      let optStyle = 'bg-white border-[#DCE9E1] text-[#16352A] hover:border-[#D97706] hover:bg-[#FFFBEB]/30';

                      if (isSubmitted) {
                        if (optLetter === correctOpt) {
                          optStyle = 'bg-[#ECFDF5] border-[#16A34A] text-[#16352A] font-semibold';
                        } else if (isSelected && optLetter !== correctOpt) {
                          optStyle = 'bg-[#FEF2F2] border-[#DC2626] text-[#DC2626]';
                        } else {
                          optStyle = 'bg-white border-[#E2ECE6] text-[#527064] opacity-50';
                        }
                      } else if (isSelected) {
                        optStyle = 'bg-[#FFFBEB] border-[#D97706] text-[#16352A] font-semibold shadow-xs';
                      }

                      return (
                        <div
                          key={optIndex}
                          onClick={() => handleOptionSelect(q.id, optLetter)}
                          className={`p-4 rounded-2xl border text-xs sm:text-sm transition flex items-center justify-between cursor-pointer ${optStyle} ${
                            isSubmitted ? 'pointer-events-none' : ''
                          }`}
                        >
                          <span className="leading-relaxed">{opt}</span>
                          {isSubmitted && optLetter === correctOpt && (
                            <CheckCircle2 className="w-4 h-4 text-[#16A34A] shrink-0 ml-2" />
                          )}
                          {isSubmitted && isSelected && optLetter !== correctOpt && (
                            <XCircle className="w-4 h-4 text-[#DC2626] shrink-0 ml-2" />
                          )}
                        </div>
                      );
                    })}
                  </div>

                  {/* Explanation drawer if submitted */}
                  {isSubmitted && explanation && (
                    <div className="p-4 rounded-2xl bg-[#F5F9F6] border border-[#DCE9E1] text-xs text-[#16352A] space-y-1">
                      <span className="font-bold text-[#D97706] uppercase tracking-wider text-[10px]">
                        Educational Rationale
                      </span>
                      <p className="text-[#527064] leading-relaxed">{explanation}</p>
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          {/* Submit Action */}
          {!result && (
            <div className="flex justify-end pt-2">
              <button
                onClick={handleSubmitQuiz}
                disabled={submitting || Object.keys(answers).length < questions.length}
                className="px-6 py-3 rounded-xl bg-[#D97706] hover:bg-[#B45309] text-white font-semibold text-xs flex items-center gap-1.5 shadow-xs disabled:opacity-50 transition"
              >
                {submitting ? 'Evaluating Responses...' : 'Submit Answers & Update Twin'}
                <ArrowRight className="w-4 h-4 ml-1" />
              </button>
            </div>
          )}
        </div>
      ) : null}
    </div>
  );
};
