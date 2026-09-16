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
      {/* Header */}
      <div>
        <h1 className="text-2xl sm:text-3xl font-bold font-heading text-white flex items-center gap-2">
          <HelpCircle className="w-7 h-7 text-cyan-400" />
          Adaptive AI Quiz Generator
        </h1>
        <p className="text-xs text-slate-400 mt-1">
          Dynamic non-repeating questions powered by Gemini 1.5 Flash. Test your understanding and target student weak subtopics.
        </p>
      </div>

      {/* Topic and Difficulty Selectors */}
      <div className="flex flex-wrap items-center justify-between gap-3 p-4 rounded-xl glass-panel">
        <div className="flex flex-wrap gap-2">
          {topics.map((t) => (
            <button
              key={t.id}
              onClick={() => {
                soundFx.playTap();
                setSelectedTopicId(t.id);
                generateQuiz(t.id, difficulty);
              }}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold transition ${
                selectedTopicId === t.id
                  ? 'bg-cyan-500 text-slate-950 shadow-md shadow-cyan-500/20'
                  : 'bg-white/5 text-slate-400 hover:text-white hover:bg-white/10'
              }`}
            >
              {t.name}
            </button>
          ))}
        </div>

        {/* Difficulty Selector */}
        <div className="flex items-center gap-1.5 bg-slate-900/80 p-1 rounded-xl border border-white/10 text-xs">
          {['beginner', 'intermediate', 'advanced'].map((d) => (
            <button
              key={d}
              onClick={() => {
                soundFx.playTap();
                setDifficulty(d);
                if (selectedTopicId) generateQuiz(selectedTopicId, d);
              }}
              className={`px-2.5 py-1 rounded-lg capitalize transition text-[11px] font-medium ${
                difficulty === d ? 'bg-cyan-500/20 text-cyan-300 font-semibold' : 'text-slate-400 hover:text-white'
              }`}
            >
              {d}
            </button>
          ))}
        </div>
      </div>

      {/* Quiz Body */}
      {loading ? (
        <div className="glass-panel p-12 flex flex-col items-center justify-center text-center space-y-3">
          <Sparkles className="w-8 h-8 text-cyan-400 animate-spin" />
          <p className="text-sm font-semibold text-slate-200">
            Synthesizing 5 Non-Repeating Questions for {activeTopic?.name}...
          </p>
          <p className="text-xs text-slate-500">Excluding previously served questions</p>
        </div>
      ) : questions.length > 0 ? (
        <div className="space-y-6">
          {/* Result Overview Banner if submitted */}
          {result && (
            <div className="p-6 rounded-2xl glass-panel border-cyan-500/30 bg-gradient-to-r from-cyan-950/30 via-slate-900 to-slate-950 flex flex-col sm:flex-row items-center justify-between gap-4">
              <div>
                <span className="badge-tag bg-cyan-500/20 text-cyan-300 border border-cyan-500/40">
                  Quiz Completed
                </span>
                <h3 className="text-xl font-bold font-heading text-white mt-1">
                  You scored {result.score}% ({result.correct_count}/{result.total_questions} correct)
                </h3>
                <p className="text-xs text-slate-400 mt-0.5">
                  Earned <strong className="text-amber-400">+{result.points_earned} Points</strong> • Eco Impact Score updated to{' '}
                  <strong className="text-cyan-400">{result.new_eco_impact_score}/100</strong>
                </p>
              </div>

              <button
                onClick={() => {
                  soundFx.playTap();
                  generateQuiz(selectedTopicId, difficulty);
                }}
                className="btn-primary text-xs py-2.5 px-4 flex items-center gap-1.5 shrink-0"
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
                  className={`glass-panel p-6 space-y-4 transition-all ${
                    isSubmitted
                      ? selectedOpt === correctOpt
                        ? 'border-emerald-500/40 bg-emerald-950/10'
                        : 'border-rose-500/40 bg-rose-950/10'
                      : ''
                  }`}
                >
                  <div className="flex items-start justify-between gap-3">
                    <h3 className="text-sm sm:text-base font-bold text-white font-heading leading-snug">
                      <span className="text-cyan-400 mr-2">Q{qIndex + 1}.</span>
                      {q.question_text}
                    </h3>
                    <span className="badge-tag bg-white/5 text-slate-400 border border-white/10 shrink-0 capitalize">
                      {q.difficulty}
                    </span>
                  </div>

                  {/* 4 Options Grid */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    {q.options?.map((opt, optIndex) => {
                      const optLetter = String.fromCharCode(65 + optIndex);
                      const isSelected = selectedOpt === optLetter;

                      let optStyle = 'bg-slate-900/40 border-white/10 text-slate-300 hover:border-white/20';

                      if (isSubmitted) {
                        if (optLetter === correctOpt) {
                          optStyle = 'bg-emerald-950/60 border-emerald-500 text-emerald-200 font-semibold shadow-glow-emerald';
                        } else if (isSelected && optLetter !== correctOpt) {
                          optStyle = 'bg-rose-950/60 border-rose-500 text-rose-200';
                        } else {
                          optStyle = 'bg-slate-900/20 border-white/5 text-slate-500';
                        }
                      } else if (isSelected) {
                        optStyle = 'bg-cyan-950/50 border-cyan-500 text-white shadow-glow-cyan';
                      }

                      return (
                        <div
                          key={optIndex}
                          onClick={() => handleOptionSelect(q.id, optLetter)}
                          className={`p-3.5 rounded-xl border text-xs sm:text-sm transition flex items-center justify-between cursor-pointer ${optStyle} ${
                            isSubmitted ? 'pointer-events-none' : ''
                          }`}
                        >
                          <span>{opt}</span>
                          {isSubmitted && optLetter === correctOpt && (
                            <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 ml-2" />
                          )}
                          {isSubmitted && isSelected && optLetter !== correctOpt && (
                            <XCircle className="w-4 h-4 text-rose-400 shrink-0 ml-2" />
                          )}
                        </div>
                      );
                    })}
                  </div>

                  {/* Explanation drawer if submitted */}
                  {isSubmitted && explanation && (
                    <div className="p-3.5 rounded-xl bg-slate-900/90 border border-white/10 text-xs text-slate-300 space-y-1">
                      <span className="font-bold text-cyan-400 uppercase tracking-wider text-[10px]">
                        Educational Rationale
                      </span>
                      <p className="text-slate-300 leading-relaxed">{explanation}</p>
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
                className="btn-primary text-xs py-3 px-6"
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
