import React, { useState, useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { gamesApi, modulesApi } from '../api/api';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { soundFx } from '../utils/audioFx';
import confetti from 'canvas-confetti';
import {
  Gamepad2,
  Sparkles,
  Award,
  ArrowRight,
  CheckCircle2,
  XCircle,
  RotateCcw,
  Zap,
  HelpCircle,
  AlertTriangle,
  BookOpen,
  Trophy,
  Target,
  ChevronRight,
  Filter,
  MessageSquare
} from 'lucide-react';

export const GamesPage = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { refreshTwin } = useAuth();
  const toast = useToast();

  const [topics, setTopics] = useState([]);
  const [selectedTopicId, setSelectedTopicId] = useState(null);
  const [difficulty, setDifficulty] = useState('intermediate');

  // Round State
  const [loadingRound, setLoadingRound] = useState(false);
  const [questions, setQuestions] = useState([]);
  const [currentIndex, setCurrentIndex] = useState(0);

  // Per-question in-flight decision state
  const [selectedOption, setSelectedOption] = useState(null); // 'A', 'B', 'C', or 'D'
  const [answeredMap, setAnsweredMap] = useState({}); // { [qIndex]: { selectedOption, isCorrect } }
  
  // Submission & Summary Report State
  const [submittingRound, setSubmittingRound] = useState(false);
  const [roundCompleted, setRoundCompleted] = useState(false);
  const [roundResult, setRoundResult] = useState(null);
  const [reviewFilter, setReviewFilter] = useState('all'); // 'all', 'mistakes', 'correct'

  useEffect(() => {
    const fetchTopics = async () => {
      try {
        const res = await modulesApi.getTopics();
        setTopics(res.data);
        const initialTopicId = location.state?.targetTopicId || res.data[0]?.id;
        setSelectedTopicId(initialTopicId);
        if (initialTopicId) {
          loadGameRound(initialTopicId, 'intermediate');
        }
      } catch (err) {
        console.error('Error fetching topics:', err);
      }
    };
    fetchTopics();
  }, [location.state]);

  const loadGameRound = async (topicId, diff) => {
    setLoadingRound(true);
    setQuestions([]);
    setCurrentIndex(0);
    setSelectedOption(null);
    setAnsweredMap({});
    setRoundCompleted(false);
    setRoundResult(null);
    setReviewFilter('all');

    try {
      const res = await gamesApi.getGameRound(topicId, diff);
      setQuestions(res.data.questions || []);
    } catch (err) {
      console.error('Error loading game round:', err);
      toast.error('Failed to load scenarios. Please try again.');
    } finally {
      setLoadingRound(false);
    }
  };

  const handleTopicChange = (topicId) => {
    soundFx.playTap();
    setSelectedTopicId(topicId);
    loadGameRound(topicId, difficulty);
  };

  const handleDifficultyChange = (diff) => {
    soundFx.playTap();
    setDifficulty(diff);
    if (selectedTopicId) {
      loadGameRound(selectedTopicId, diff);
    }
  };

  const currentQuestion = questions[currentIndex] || null;
  const currentAnswer = answeredMap[currentIndex] || null;
  const isAnswered = Boolean(currentAnswer);

  const handleOptionSelect = (optionLetter) => {
    if (isAnswered) return; // Locked once answered
    setSelectedOption(optionLetter);

    const isCorrect = optionLetter.toUpperCase() === currentQuestion.correct_option.toUpperCase();
    
    if (isCorrect) {
      soundFx.playSuccess();
    } else {
      soundFx.playDecision();
    }

    setAnsweredMap((prev) => ({
      ...prev,
      [currentIndex]: {
        selectedOption: optionLetter,
        isCorrect,
      },
    }));
  };

  const handleNextQuestion = () => {
    soundFx.playTap();
    if (currentIndex + 1 < questions.length) {
      setCurrentIndex((prev) => prev + 1);
      setSelectedOption(null);
    } else {
      // All 10 questions answered -> Submit round
      finalizeRound();
    }
  };

  const finalizeRound = async () => {
    setSubmittingRound(true);
    try {
      const answersPayload = questions.map((q, idx) => ({
        game_id: q.id,
        selected_option: answeredMap[idx]?.selectedOption || 'A',
      }));

      const res = await gamesApi.submitGameRound(selectedTopicId, difficulty, answersPayload);
      setRoundResult(res.data);
      setRoundCompleted(true);

      if (res.data.score_percentage >= 70) {
        soundFx.playSuccess();
        confetti({
          particleCount: 80,
          spread: 70,
          origin: { y: 0.6 },
        });
      }

      toast.points(
        res.data.points_earned,
        `Round Completed! Score: ${res.data.correct_count}/${res.data.total_questions} (${res.data.score_percentage}%)`
      );

      await refreshTwin();
    } catch (err) {
      console.error('Error submitting round:', err);
      toast.error('Failed to submit scenario round. Please retry.');
    } finally {
      setSubmittingRound(false);
    }
  };

  const activeTopic = topics.find((t) => t.id === selectedTopicId);
  const correctCountSoFar = Object.values(answeredMap).filter((a) => a.isCorrect).length;

  return (
    <div className="space-y-6 pb-20 md:pb-12 max-w-5xl mx-auto">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold font-heading text-white flex items-center gap-2.5">
            <Gamepad2 className="w-8 h-8 text-teal-400" />
            AI Scenario Decision Sandbox
          </h1>
          <p className="text-xs sm:text-sm text-slate-400 mt-1">
            Solve 10 real-world planetary dilemmas per subject. Always non-repeating scenarios with precision mistake analysis.
          </p>
        </div>

        {/* Global Stats or Level Indicator */}
        <div className="flex items-center gap-2 bg-slate-900/80 border border-teal-500/20 px-3.5 py-1.5 rounded-xl self-start sm:self-auto">
          <Award className="w-4 h-4 text-amber-400" />
          <span className="text-xs text-slate-300 font-medium">
            10 Questions • Up to <strong className="text-amber-400">+30 Pts</strong>
          </span>
        </div>
      </div>

      {/* Topic Switcher & Difficulty Controls */}
      <div className="flex flex-wrap items-center justify-between gap-3 p-3.5 sm:p-4 rounded-2xl glass-panel">
        <div className="flex flex-wrap gap-1.5 sm:gap-2">
          {topics.map((t) => (
            <button
              key={t.id}
              onClick={() => handleTopicChange(t.id)}
              className={`px-3 sm:px-4 py-1.5 sm:py-2 rounded-xl text-xs font-semibold transition ${
                selectedTopicId === t.id
                  ? 'bg-teal-500 text-slate-950 shadow-md shadow-teal-500/20'
                  : 'bg-white/5 text-slate-400 hover:text-white hover:bg-white/10'
              }`}
            >
              {t.name}
            </button>
          ))}
        </div>

        {/* Difficulty Pill */}
        <div className="flex items-center gap-1 bg-slate-950/80 p-1 rounded-xl border border-white/10 text-xs">
          {['beginner', 'intermediate', 'advanced'].map((d) => (
            <button
              key={d}
              onClick={() => handleDifficultyChange(d)}
              className={`px-2.5 py-1 rounded-lg capitalize transition text-[11px] font-medium ${
                difficulty === d ? 'bg-teal-500/20 text-teal-300 font-semibold' : 'text-slate-400 hover:text-white'
              }`}
            >
              {d}
            </button>
          ))}
        </div>
      </div>

      {/* Main Sandbox Stage */}
      {loadingRound ? (
        <div className="glass-panel p-12 sm:p-16 flex flex-col items-center justify-center text-center space-y-4">
          <div className="relative">
            <Sparkles className="w-10 h-10 text-teal-400 animate-spin" />
            <div className="absolute inset-0 blur-lg bg-teal-400/20 -z-10 rounded-full" />
          </div>
          <div>
            <h3 className="text-base font-semibold text-slate-100">
              Generating 10 Fresh Scenarios for {activeTopic?.name}...
            </h3>
            <p className="text-xs text-slate-400 mt-1">
              Selecting unattempted dilemmas with Gemini 1.5 Flash • Zero duplicate questions
            </p>
          </div>
        </div>
      ) : roundCompleted && roundResult ? (
        /* ==========================================================
           ROUND SUMMARY & PRECISION MISTAKE REVIEW SCREEN
           ========================================================== */
        <div className="space-y-6">
          {/* Performance Hero Card */}
          <div className="glass-panel p-6 sm:p-8 border-teal-500/30 bg-gradient-to-br from-slate-900/90 via-teal-950/30 to-slate-900/90 text-center space-y-5">
            <div className="inline-flex items-center justify-center p-3 rounded-full bg-teal-500/10 border border-teal-500/30">
              {roundResult.score_percentage >= 70 ? (
                <Trophy className="w-10 h-10 text-amber-400 animate-bounce" />
              ) : (
                <Target className="w-10 h-10 text-teal-400" />
              )}
            </div>

            <div>
              <span className="badge-tag bg-teal-500/10 text-teal-300 border border-teal-500/30 mb-2">
                {activeTopic?.name} • {difficulty.toUpperCase()} ROUND COMPLETE
              </span>
              <h2 className="text-2xl sm:text-3xl font-bold font-heading text-white mt-2">
                {roundResult.score_percentage >= 90
                  ? 'Outstanding Planetary Leadership! 🌍'
                  : roundResult.score_percentage >= 70
                  ? 'Great Environmental Decision-Making! 🌱'
                  : 'Valuable Learning Session — Review Mistakes Below! 📚'}
              </h2>
              <p className="text-xs sm:text-sm text-slate-300 mt-1 max-w-xl mx-auto">
                {roundResult.mistakes_count === 0
                  ? 'Flawless execution! You made the optimal sustainable decision across all 10 real-world scenarios.'
                  : `You made ${roundResult.correct_count} optimal decisions and have ${roundResult.mistakes_count} mistake${
                      roundResult.mistakes_count > 1 ? 's' : ''
                    } to review for precision mastery.`}
              </p>
            </div>

            {/* Metrics Ribbon */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 max-w-2xl mx-auto pt-2">
              <div className="p-3.5 rounded-xl bg-slate-950/60 border border-white/5">
                <span className="text-[11px] uppercase tracking-wider text-slate-400">Score</span>
                <p className="text-xl sm:text-2xl font-bold text-white font-heading">
                  {roundResult.correct_count}/{roundResult.total_questions}
                </p>
                <span className="text-[10px] text-teal-400 font-semibold">{roundResult.score_percentage}%</span>
              </div>

              <div className="p-3.5 rounded-xl bg-slate-950/60 border border-white/5">
                <span className="text-[11px] uppercase tracking-wider text-slate-400">Mistakes</span>
                <p className="text-xl sm:text-2xl font-bold text-rose-400 font-heading">
                  {roundResult.mistakes_count}
                </p>
                <span className="text-[10px] text-slate-400">Items to study</span>
              </div>

              <div className="p-3.5 rounded-xl bg-slate-950/60 border border-white/5">
                <span className="text-[11px] uppercase tracking-wider text-slate-400">Points</span>
                <p className="text-xl sm:text-2xl font-bold text-amber-400 font-heading">
                  +{roundResult.points_earned}
                </p>
                <span className="text-[10px] text-slate-400">Eco Points</span>
              </div>

              <div className="p-3.5 rounded-xl bg-slate-950/60 border border-white/5">
                <span className="text-[11px] uppercase tracking-wider text-slate-400">Eco Impact</span>
                <p className="text-xl sm:text-2xl font-bold text-emerald-400 font-heading">
                  {roundResult.new_eco_impact_score}
                </p>
                <span className="text-[10px] text-slate-400">Twin Score /100</span>
              </div>
            </div>

            {/* Action Bar */}
            <div className="flex flex-wrap items-center justify-center gap-3 pt-3">
              <button
                onClick={() => loadGameRound(selectedTopicId, difficulty)}
                className="btn-primary py-2.5 px-5 text-xs flex items-center gap-2 shadow-lg shadow-teal-500/20"
              >
                <RotateCcw className="w-4 h-4" />
                Play 10 New Scenarios (Always Fresh)
              </button>

              <button
                onClick={() => navigate('/mentor')}
                className="btn-secondary py-2.5 px-4 text-xs flex items-center gap-2"
              >
                <MessageSquare className="w-4 h-4 text-teal-400" />
                Discuss Mistakes with Eco Mentor
              </button>
            </div>
          </div>

          {/* Precision Mistake Study Guide */}
          <div className="glass-panel p-6 sm:p-8 space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-white/10 pb-4">
              <div>
                <h3 className="text-base sm:text-lg font-bold font-heading text-white flex items-center gap-2">
                  <BookOpen className="w-5 h-5 text-teal-400" />
                  Precision Learning & Mistake Breakdown
                </h3>
                <p className="text-xs text-slate-400 mt-0.5">
                  Detailed analysis of all 10 scenarios. Understand exactly why choices are right or wrong.
                </p>
              </div>

              {/* Filter Pills */}
              <div className="flex items-center gap-1.5 bg-slate-900/80 p-1 rounded-xl border border-white/10 text-xs">
                <button
                  onClick={() => setReviewFilter('all')}
                  className={`px-3 py-1 rounded-lg transition text-xs font-medium ${
                    reviewFilter === 'all'
                      ? 'bg-teal-500 text-slate-950 font-semibold'
                      : 'text-slate-400 hover:text-white'
                  }`}
                >
                  All (10)
                </button>
                <button
                  onClick={() => setReviewFilter('mistakes')}
                  className={`px-3 py-1 rounded-lg transition text-xs font-medium flex items-center gap-1 ${
                    reviewFilter === 'mistakes'
                      ? 'bg-rose-500 text-white font-semibold'
                      : 'text-slate-400 hover:text-white'
                  }`}
                >
                  <XCircle className="w-3.5 h-3.5" /> Mistakes ({roundResult.mistakes_count})
                </button>
                <button
                  onClick={() => setReviewFilter('correct')}
                  className={`px-3 py-1 rounded-lg transition text-xs font-medium flex items-center gap-1 ${
                    reviewFilter === 'correct'
                      ? 'bg-emerald-500 text-slate-950 font-semibold'
                      : 'text-slate-400 hover:text-white'
                  }`}
                >
                  <CheckCircle2 className="w-3.5 h-3.5" /> Correct ({roundResult.correct_count})
                </button>
              </div>
            </div>

            {/* List of Scenarios & Explanations */}
            <div className="space-y-5">
              {roundResult.review
                ?.filter((item) => {
                  if (reviewFilter === 'mistakes') return !item.is_correct;
                  if (reviewFilter === 'correct') return item.is_correct;
                  return true;
                })
                .map((item) => (
                  <div
                    key={item.game_id}
                    className={`p-5 rounded-2xl border transition ${
                      item.is_correct
                        ? 'bg-emerald-950/20 border-emerald-500/30'
                        : 'bg-rose-950/20 border-rose-500/40'
                    }`}
                  >
                    {/* Item Header */}
                    <div className="flex items-center justify-between gap-3 mb-3">
                      <span className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                        Question {item.question_number} of 10
                      </span>

                      {item.is_correct ? (
                        <span className="badge-tag bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 flex items-center gap-1">
                          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" /> Correct Decision
                        </span>
                      ) : (
                        <span className="badge-tag bg-rose-500/20 text-rose-300 border border-rose-500/40 flex items-center gap-1">
                          <XCircle className="w-3.5 h-3.5 text-rose-400" /> Mistake to Study
                        </span>
                      )}
                    </div>

                    {/* Dilemma Text */}
                    <p className="text-xs sm:text-sm font-semibold text-slate-100 leading-relaxed mb-4">
                      {item.scenario_text}
                    </p>

                    {/* 4 Options Grid */}
                    <div className="space-y-2 mb-4">
                      {item.options?.map((opt, optIdx) => {
                        const optLetter = String.fromCharCode(65 + optIdx);
                        const isStudentChoice = item.selected_option?.trim().startsWith(optLetter);
                        const isCorrectChoice = item.correct_option?.trim().toUpperCase() === optLetter;

                        let optClass = 'bg-slate-900/50 border-white/5 text-slate-300';
                        if (isCorrectChoice) {
                          optClass = 'bg-emerald-950/40 border-emerald-500/60 text-emerald-100 font-medium';
                        } else if (isStudentChoice && !item.is_correct) {
                          optClass = 'bg-rose-950/40 border-rose-500/60 text-rose-200 line-through';
                        }

                        return (
                          <div
                            key={optIdx}
                            className={`p-3 rounded-xl border flex items-start justify-between gap-3 text-xs ${optClass}`}
                          >
                            <div className="flex items-start gap-2.5">
                              <span
                                className={`w-5 h-5 rounded flex items-center justify-center text-[10px] font-bold shrink-0 ${
                                  isCorrectChoice
                                    ? 'bg-emerald-500 text-slate-950'
                                    : isStudentChoice
                                    ? 'bg-rose-500 text-white'
                                    : 'bg-white/10 text-slate-400'
                                }`}
                              >
                                {optLetter}
                              </span>
                              <p className="leading-relaxed">{opt.replace(/^[A-D]\.\s*/, '')}</p>
                            </div>

                            {/* Badge */}
                            {isCorrectChoice && (
                              <span className="text-[10px] font-bold text-emerald-400 shrink-0 bg-emerald-500/10 px-2 py-0.5 rounded border border-emerald-500/30">
                                Correct Solution
                              </span>
                            )}
                            {isStudentChoice && !isCorrectChoice && (
                              <span className="text-[10px] font-bold text-rose-400 shrink-0 bg-rose-500/10 px-2 py-0.5 rounded border border-rose-500/30">
                                Your Choice
                              </span>
                            )}
                          </div>
                        );
                      })}
                    </div>

                    {/* Detailed Educational Rationale / Mistake Guidance */}
                    <div className="p-4 rounded-xl bg-slate-900/70 border border-white/10 space-y-1.5">
                      <div className="flex items-center gap-1.5 text-xs font-bold text-teal-400 uppercase tracking-wider">
                        <Sparkles className="w-3.5 h-3.5 text-teal-400" />
                        Environmental Scientific Rationale & Impact
                      </div>
                      <p className="text-xs text-slate-300 leading-relaxed">
                        {item.explanation}
                      </p>
                    </div>
                  </div>
                ))}
            </div>
          </div>
        </div>
      ) : currentQuestion ? (
        /* ==========================================================
           ACTIVE 10-QUESTION GAMEPLAY STAGE
           ========================================================== */
        <div className="glass-panel p-6 sm:p-8 space-y-6 border-teal-500/30">
          {/* Top Progress Ribbon */}
          <div className="space-y-2">
            <div className="flex items-center justify-between text-xs">
              <span className="badge-tag bg-teal-500/10 text-teal-300 border border-teal-500/30">
                {currentQuestion.topic_name} • {currentQuestion.difficulty.toUpperCase()} SCENARIO {currentIndex + 1} OF {questions.length}
              </span>

              <div className="flex items-center gap-3">
                <span className="text-slate-400 font-medium">
                  Current Score:{' '}
                  <strong className="text-emerald-400">
                    {correctCountSoFar}/{questions.length}
                  </strong>
                </span>
                <span className="badge-tag bg-amber-500/10 text-amber-300 border border-amber-500/30 flex items-center gap-1">
                  <Award className="w-3 h-3 text-amber-400" /> +3 Pts / Decision
                </span>
              </div>
            </div>

            {/* 10-Step Visual Progress Bar */}
            <div className="w-full bg-slate-900/80 rounded-full h-2 overflow-hidden border border-white/5">
              <div
                className="bg-gradient-to-r from-teal-500 to-emerald-400 h-full transition-all duration-300 rounded-full"
                style={{
                  width: `${((currentIndex + (isAnswered ? 1 : 0)) / questions.length) * 100}%`,
                }}
              />
            </div>
          </div>

          {/* Environmental Dilemma Prompt */}
          <div className="p-5 sm:p-6 rounded-2xl bg-gradient-to-br from-slate-900 via-teal-950/40 to-slate-900 border border-teal-500/20 shadow-inner">
            <h3 className="text-xs font-bold text-teal-400 uppercase tracking-wider mb-2 flex items-center gap-2">
              <HelpCircle className="w-4 h-4 text-teal-400" />
              The Environmental Dilemma #{currentIndex + 1}
            </h3>
            <p className="text-sm sm:text-base font-medium text-slate-100 leading-relaxed">
              {currentQuestion.scenario_text}
            </p>
          </div>

          {/* Exactly 4 Choices: A, B, C, D */}
          <div className="space-y-3">
            <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider flex items-center justify-between">
              <span>Choose your response:</span>
              <span className="text-[11px] text-slate-500 font-normal">
                {isAnswered ? 'Decision evaluated' : 'Select 1 of 4 options'}
              </span>
            </p>

            <div className="grid grid-cols-1 gap-3">
              {currentQuestion.options?.map((optionText, idx) => {
                const optionLetter = String.fromCharCode(65 + idx);
                const isSelected = isAnswered && currentAnswer?.selectedOption === optionLetter;
                const isCorrect = optionLetter.toUpperCase() === currentQuestion.correct_option.toUpperCase();

                let cardStyle =
                  'bg-slate-900/40 border-white/10 text-slate-300 hover:border-teal-500/40 hover:bg-slate-900/80';
                let badgeStyle = 'bg-white/10 text-slate-400';

                if (isAnswered) {
                  if (isCorrect) {
                    cardStyle =
                      'bg-emerald-950/40 border-emerald-500 text-emerald-100 shadow-md shadow-emerald-500/15';
                    badgeStyle = 'bg-emerald-500 text-slate-950';
                  } else if (isSelected && !isCorrect) {
                    cardStyle =
                      'bg-rose-950/40 border-rose-500 text-rose-200 shadow-md shadow-rose-500/15';
                    badgeStyle = 'bg-rose-500 text-white';
                  } else {
                    cardStyle = 'bg-slate-900/20 border-white/5 text-slate-500 opacity-60';
                  }
                }

                return (
                  <div
                    key={idx}
                    onClick={() => handleOptionSelect(optionLetter)}
                    className={`p-4 rounded-xl border transition duration-200 ${cardStyle} ${
                      isAnswered ? 'pointer-events-none' : 'cursor-pointer'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-start gap-3">
                        <span
                          className={`w-6 h-6 rounded-lg flex items-center justify-center text-xs font-bold shrink-0 ${badgeStyle}`}
                        >
                          {optionLetter}
                        </span>
                        <p className="text-xs sm:text-sm font-medium leading-relaxed pt-0.5">
                          {optionText.replace(/^[A-D]\.\s*/, '')}
                        </p>
                      </div>

                      {/* State Icons */}
                      {isAnswered && isCorrect && (
                        <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0 mt-0.5" />
                      )}
                      {isAnswered && isSelected && !isCorrect && (
                        <XCircle className="w-5 h-5 text-rose-400 shrink-0 mt-0.5" />
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Immediate Precision Consequence & Mistake Review Card */}
          {isAnswered && (
            <div
              className={`p-5 rounded-xl border transition animate-fade-in space-y-3 ${
                currentAnswer?.isCorrect
                  ? 'bg-gradient-to-r from-emerald-950/40 via-teal-950/40 to-slate-900 border-emerald-500/40'
                  : 'bg-gradient-to-r from-rose-950/40 via-slate-900 to-rose-950/30 border-rose-500/40'
              }`}
            >
              <div className="flex items-center justify-between">
                <span
                  className={`badge-tag flex items-center gap-1.5 ${
                    currentAnswer?.isCorrect
                      ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40'
                      : 'bg-rose-500/20 text-rose-300 border border-rose-500/40'
                  }`}
                >
                  {currentAnswer?.isCorrect ? (
                    <>
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                      Optimal Sustainable Decision (+3 Pts)
                    </>
                  ) : (
                    <>
                      <AlertTriangle className="w-3.5 h-3.5 text-rose-400" />
                      Mistake Analysis & Correction
                    </>
                  )}
                </span>

                <span className="text-xs font-medium text-slate-400">
                  Correct Answer:{' '}
                  <strong className="text-emerald-400 font-bold">Option {currentQuestion.correct_option}</strong>
                </span>
              </div>

              <div>
                <h4 className="text-xs font-bold text-slate-300 uppercase tracking-wider mb-1">
                  {currentAnswer?.isCorrect
                    ? 'Environmental Impact Assessment'
                    : 'Why this decision was suboptimal:'}
                </h4>
                <p className="text-xs sm:text-sm text-slate-200 leading-relaxed">
                  {currentQuestion.explanation}
                </p>
              </div>

              {/* Navigation to Next Question or Final Submission */}
              <div className="pt-2 flex justify-end">
                <button
                  onClick={handleNextQuestion}
                  disabled={submittingRound}
                  className="btn-primary py-2.5 px-6 text-xs flex items-center gap-1.5 shadow-lg shadow-teal-500/20"
                >
                  {submittingRound
                    ? 'Computing Round Evaluation...'
                    : currentIndex + 1 < questions.length
                    ? `Next Scenario (${currentIndex + 2}/${questions.length})`
                    : 'Finish Round & View Precision Analysis'}
                  <ArrowRight className="w-4 h-4 ml-1" />
                </button>
              </div>
            </div>
          )}
        </div>
      ) : (
        /* Empty / No Scenarios Fallback */
        <div className="glass-panel p-12 text-center space-y-4">
          <HelpCircle className="w-10 h-10 text-slate-500 mx-auto" />
          <h3 className="text-base font-semibold text-slate-300">No scenarios found</h3>
          <p className="text-xs text-slate-500">Try switching difficulty or selecting a different subject.</p>
          <button
            onClick={() => loadGameRound(selectedTopicId, difficulty)}
            className="btn-primary py-2 px-4 text-xs mx-auto"
          >
            Regenerate Round
          </button>
        </div>
      )}
    </div>
  );
};
