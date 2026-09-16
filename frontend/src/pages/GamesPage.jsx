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
    <div className="space-y-6 pb-20 md:pb-12">
      {/* Header Banner */}
      <div className="p-6 rounded-3xl bg-gradient-to-r from-[#F5F3FF] to-[#EDE9FE] border border-[#DDD6FE] shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-white text-[#7C3AED] border border-[#C4B5FD] mb-2 shadow-2xs">
            <Gamepad2 className="w-3.5 h-3.5 text-[#7C3AED]" />
            <span>Interactive Decision Engine</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold font-heading text-[#16352A] flex items-center gap-2.5">
            AI Scenario Decision Sandbox
          </h1>
          <p className="text-xs sm:text-sm text-[#527064] mt-1 max-w-2xl">
            Solve 10 real-world planetary dilemmas per subject. Always non-repeating scenarios with precision mistake analysis.
          </p>
        </div>

        {/* Global Stats or Level Indicator */}
        <div className="flex items-center gap-2 bg-white border border-[#C4B5FD] px-4 py-2 rounded-2xl self-start sm:self-auto shadow-2xs">
          <Award className="w-4 h-4 text-[#D97706]" />
          <span className="text-xs text-[#16352A] font-semibold">
            10 Questions • Up to <strong className="text-[#D97706] font-bold">+30 Pts</strong>
          </span>
        </div>
      </div>

      {/* Topic Switcher & Difficulty Controls */}
      <div className="flex flex-wrap items-center justify-between gap-3 p-4 rounded-3xl bg-white border border-[#DCE9E1] shadow-xs">
        <div className="flex flex-wrap gap-1.5 sm:gap-2">
          {topics.map((t) => (
            <button
              key={t.id}
              onClick={() => handleTopicChange(t.id)}
              className={`px-3.5 sm:px-4 py-1.5 sm:py-2 rounded-2xl text-xs font-semibold transition ${
                selectedTopicId === t.id
                  ? 'bg-[#7C3AED] text-white shadow-md shadow-purple-500/20'
                  : 'bg-[#F5F9F6] text-[#527064] hover:text-[#16352A] hover:bg-[#E2ECE6]'
              }`}
            >
              {t.name}
            </button>
          ))}
        </div>

        {/* Difficulty Pill */}
        <div className="flex items-center gap-1 bg-[#F5F9F6] p-1.5 rounded-2xl border border-[#DCE9E1] text-xs">
          {['beginner', 'intermediate', 'advanced'].map((d) => (
            <button
              key={d}
              onClick={() => handleDifficultyChange(d)}
              className={`px-3 py-1 rounded-xl capitalize transition text-[11px] font-semibold ${
                difficulty === d ? 'bg-[#7C3AED] text-white shadow-xs' : 'text-[#527064] hover:text-[#16352A]'
              }`}
            >
              {d}
            </button>
          ))}
        </div>
      </div>

      {/* Main Sandbox Stage */}
      {loadingRound ? (
        <div className="bg-white rounded-3xl p-12 sm:p-16 border border-[#DCE9E1] shadow-xs flex flex-col items-center justify-center text-center space-y-4">
          <div className="relative">
            <Sparkles className="w-10 h-10 text-[#7C3AED] animate-spin" />
            <div className="absolute inset-0 blur-lg bg-purple-400/20 -z-10 rounded-full" />
          </div>
          <div>
            <h3 className="text-base font-bold text-[#16352A]">
              Generating 10 Fresh Scenarios for {activeTopic?.name}...
            </h3>
            <p className="text-xs text-[#527064] mt-1">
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
          <div className="bg-white rounded-3xl p-6 sm:p-8 border border-[#DDD6FE] shadow-sm text-center space-y-5">
            <div className="inline-flex items-center justify-center p-3 rounded-2xl bg-[#F5F3FF] border border-[#DDD6FE]">
              {roundResult.score_percentage >= 70 ? (
                <Trophy className="w-10 h-10 text-[#D97706] animate-bounce" />
              ) : (
                <Target className="w-10 h-10 text-[#7C3AED]" />
              )}
            </div>

            <div>
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-[#F5F3FF] text-[#7C3AED] border border-[#DDD6FE] mb-2">
                {activeTopic?.name} • {difficulty.toUpperCase()} ROUND COMPLETE
              </span>
              <h2 className="text-2xl sm:text-3xl font-bold font-heading text-[#16352A] mt-2">
                {roundResult.score_percentage >= 90
                  ? 'Outstanding Planetary Leadership! 🌍'
                  : roundResult.score_percentage >= 70
                  ? 'Great Environmental Decision-Making! 🌱'
                  : 'Valuable Learning Session — Review Mistakes Below! 📚'}
              </h2>
              <p className="text-xs sm:text-sm text-[#527064] mt-1 max-w-xl mx-auto">
                {roundResult.mistakes_count === 0
                  ? 'Flawless execution! You made the optimal sustainable decision across all 10 real-world scenarios.'
                  : `You made ${roundResult.correct_count} optimal decisions and have ${roundResult.mistakes_count} mistake${
                      roundResult.mistakes_count > 1 ? 's' : ''
                    } to review for precision mastery.`}
              </p>
            </div>

            {/* Metrics Ribbon */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 max-w-2xl mx-auto pt-2">
              <div className="p-4 rounded-2xl bg-[#F5F9F6] border border-[#DCE9E1]">
                <span className="text-[11px] uppercase tracking-wider text-[#527064] font-semibold">Score</span>
                <p className="text-xl sm:text-2xl font-extrabold text-[#16352A] font-heading mt-0.5">
                  {roundResult.correct_count}/{roundResult.total_questions}
                </p>
                <span className="text-[10px] text-[#7C3AED] font-semibold">{roundResult.score_percentage}%</span>
              </div>

              <div className="p-4 rounded-2xl bg-[#F5F9F6] border border-[#DCE9E1]">
                <span className="text-[11px] uppercase tracking-wider text-[#527064] font-semibold">Mistakes</span>
                <p className="text-xl sm:text-2xl font-extrabold text-[#DC2626] font-heading mt-0.5">
                  {roundResult.mistakes_count}
                </p>
                <span className="text-[10px] text-[#527064]">Items to study</span>
              </div>

              <div className="p-4 rounded-2xl bg-[#F5F9F6] border border-[#DCE9E1]">
                <span className="text-[11px] uppercase tracking-wider text-[#527064] font-semibold">Points</span>
                <p className="text-xl sm:text-2xl font-extrabold text-[#D97706] font-heading mt-0.5">
                  +{roundResult.points_earned}
                </p>
                <span className="text-[10px] text-[#527064]">Eco Points</span>
              </div>

              <div className="p-4 rounded-2xl bg-[#F5F9F6] border border-[#DCE9E1]">
                <span className="text-[11px] uppercase tracking-wider text-[#527064] font-semibold">Eco Impact</span>
                <p className="text-xl sm:text-2xl font-extrabold text-[#16A34A] font-heading mt-0.5">
                  {roundResult.new_eco_impact_score}
                </p>
                <span className="text-[10px] text-[#527064]">Twin Score /100</span>
              </div>
            </div>

            {/* Action Bar */}
            <div className="flex flex-wrap items-center justify-center gap-3 pt-3">
              <button
                onClick={() => loadGameRound(selectedTopicId, difficulty)}
                className="py-2.5 px-5 rounded-xl bg-[#7C3AED] hover:bg-[#6D28D9] text-white font-semibold text-xs flex items-center gap-2 shadow-xs transition"
              >
                <RotateCcw className="w-4 h-4" />
                Play 10 New Scenarios (Always Fresh)
              </button>

              <button
                onClick={() => navigate('/mentor')}
                className="py-2.5 px-4 rounded-xl bg-white hover:bg-[#F5F9F6] border border-[#DCE9E1] text-[#16352A] font-semibold text-xs flex items-center gap-2 shadow-xs transition"
              >
                <MessageSquare className="w-4 h-4 text-[#7C3AED]" />
                Discuss Mistakes with Eco Mentor
              </button>
            </div>
          </div>

          {/* Precision Mistake Study Guide */}
          <div className="bg-white rounded-3xl p-6 sm:p-8 border border-[#DCE9E1] shadow-xs space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[#DCE9E1] pb-4">
              <div>
                <h3 className="text-base sm:text-lg font-bold font-heading text-[#16352A] flex items-center gap-2">
                  <BookOpen className="w-5 h-5 text-[#7C3AED]" />
                  Precision Learning & Mistake Breakdown
                </h3>
                <p className="text-xs text-[#527064] mt-0.5">
                  Detailed analysis of all 10 scenarios. Understand exactly why choices are right or wrong.
                </p>
              </div>

              {/* Filter Pills */}
              <div className="flex items-center gap-1.5 bg-[#F5F9F6] p-1.5 rounded-2xl border border-[#DCE9E1] text-xs">
                <button
                  onClick={() => setReviewFilter('all')}
                  className={`px-3 py-1 rounded-xl transition text-xs font-semibold ${
                    reviewFilter === 'all'
                      ? 'bg-[#7C3AED] text-white shadow-xs'
                      : 'text-[#527064] hover:text-[#16352A]'
                  }`}
                >
                  All (10)
                </button>
                <button
                  onClick={() => setReviewFilter('mistakes')}
                  className={`px-3 py-1 rounded-xl transition text-xs font-semibold flex items-center gap-1 ${
                    reviewFilter === 'mistakes'
                      ? 'bg-[#DC2626] text-white shadow-xs'
                      : 'text-[#527064] hover:text-[#16352A]'
                  }`}
                >
                  <XCircle className="w-3.5 h-3.5" /> Mistakes ({roundResult.mistakes_count})
                </button>
                <button
                  onClick={() => setReviewFilter('correct')}
                  className={`px-3 py-1 rounded-xl transition text-xs font-semibold flex items-center gap-1 ${
                    reviewFilter === 'correct'
                      ? 'bg-[#16A34A] text-white shadow-xs'
                      : 'text-[#527064] hover:text-[#16352A]'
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
                        ? 'bg-[#F0FDF4] border-[#BBF7D0]'
                        : 'bg-[#FEF2F2] border-[#FECACA]'
                    }`}
                  >
                    {/* Item Header */}
                    <div className="flex items-center justify-between gap-3 mb-3">
                      <span className="text-xs font-bold uppercase tracking-wider text-[#527064] flex items-center gap-1.5">
                        Question {item.question_number} of 10
                      </span>

                      {item.is_correct ? (
                        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-emerald-100 text-[#16A34A] border border-emerald-200">
                          <CheckCircle2 className="w-3.5 h-3.5 text-[#16A34A]" /> Correct Decision
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-rose-100 text-[#DC2626] border border-rose-200">
                          <XCircle className="w-3.5 h-3.5 text-[#DC2626]" /> Mistake to Study
                        </span>
                      )}
                    </div>

                    {/* Dilemma Text */}
                    <p className="text-xs sm:text-sm font-bold text-[#16352A] leading-relaxed mb-4">
                      {item.scenario_text}
                    </p>

                    {/* 4 Options Grid */}
                    <div className="space-y-2 mb-4">
                      {item.options?.map((opt, optIdx) => {
                        const optLetter = String.fromCharCode(65 + optIdx);
                        const isStudentChoice = item.selected_option?.trim().startsWith(optLetter);
                        const isCorrectChoice = item.correct_option?.trim().toUpperCase() === optLetter;

                        let optClass = 'bg-white border-[#DCE9E1] text-[#16352A]';
                        if (isCorrectChoice) {
                          optClass = 'bg-[#ECFDF5] border-[#86EFAC] text-[#16352A] font-semibold';
                        } else if (isStudentChoice && !item.is_correct) {
                          optClass = 'bg-rose-50 border-rose-200 text-rose-800 line-through';
                        }

                        return (
                          <div
                            key={optIdx}
                            className={`p-3.5 rounded-xl border flex items-start justify-between gap-3 text-xs ${optClass}`}
                          >
                            <div className="flex items-start gap-2.5">
                              <span
                                className={`w-5 h-5 rounded-lg flex items-center justify-center text-[10px] font-bold shrink-0 ${
                                  isCorrectChoice
                                    ? 'bg-[#16A34A] text-white'
                                    : isStudentChoice
                                    ? 'bg-[#DC2626] text-white'
                                    : 'bg-[#F1F5F3] text-[#527064]'
                                }`}
                              >
                                {optLetter}
                              </span>
                              <p className="leading-relaxed">{opt.replace(/^[A-D]\.\s*/, '')}</p>
                            </div>

                            {/* Badge */}
                            {isCorrectChoice && (
                              <span className="text-[10px] font-bold text-[#16A34A] shrink-0 bg-white px-2 py-0.5 rounded-full border border-[#86EFAC]">
                                Correct Solution
                              </span>
                            )}
                            {isStudentChoice && !isCorrectChoice && (
                              <span className="text-[10px] font-bold text-[#DC2626] shrink-0 bg-white px-2 py-0.5 rounded-full border border-rose-300">
                                Your Choice
                              </span>
                            )}
                          </div>
                        );
                      })}
                    </div>

                    {/* Detailed Educational Rationale / Mistake Guidance */}
                    <div className="p-4 rounded-2xl bg-white border border-[#DCE9E1] space-y-1.5">
                      <div className="flex items-center gap-1.5 text-xs font-bold text-[#7C3AED] uppercase tracking-wider">
                        <Sparkles className="w-3.5 h-3.5 text-[#7C3AED]" />
                        Environmental Scientific Rationale & Impact
                      </div>
                      <p className="text-xs text-[#527064] leading-relaxed">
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
        <div className="bg-white rounded-3xl p-6 sm:p-8 space-y-6 border border-[#DDD6FE] shadow-sm">
          {/* Top Progress Ribbon */}
          <div className="space-y-3">
            <div className="flex items-center justify-between text-xs">
              <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-semibold bg-[#F5F3FF] text-[#7C3AED] border border-[#DDD6FE]">
                {currentQuestion.topic_name} • {currentQuestion.difficulty.toUpperCase()} SCENARIO {currentIndex + 1} OF {questions.length}
              </span>

              <div className="flex items-center gap-3">
                <span className="text-[#527064] font-medium">
                  Current Score:{' '}
                  <strong className="text-[#16A34A]">
                    {correctCountSoFar}/{questions.length}
                  </strong>
                </span>
                <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold bg-amber-50 text-[#D97706] border border-amber-200">
                  <Award className="w-3.5 h-3.5 text-[#D97706]" /> +3 Pts / Decision
                </span>
              </div>
            </div>

            {/* 10-Step Visual Progress Bar */}
            <div className="w-full bg-[#E2ECE6] rounded-full h-2.5 overflow-hidden">
              <div
                className="bg-gradient-to-r from-[#7C3AED] to-[#A855F7] h-full transition-all duration-300 rounded-full"
                style={{
                  width: `${((currentIndex + (isAnswered ? 1 : 0)) / questions.length) * 100}%`,
                }}
              />
            </div>
          </div>

          {/* Environmental Dilemma Prompt */}
          <div className="p-6 rounded-2xl bg-gradient-to-br from-[#F5F3FF] to-[#EDE9FE] border border-[#DDD6FE]">
            <h3 className="text-xs font-bold text-[#7C3AED] uppercase tracking-wider mb-2 flex items-center gap-2">
              <HelpCircle className="w-4 h-4 text-[#7C3AED]" />
              The Environmental Dilemma #{currentIndex + 1}
            </h3>
            <p className="text-sm sm:text-base font-semibold text-[#16352A] leading-relaxed">
              {currentQuestion.scenario_text}
            </p>
          </div>

          {/* Exactly 4 Choices: A, B, C, D */}
          <div className="space-y-3">
            <p className="text-xs font-semibold text-[#527064] uppercase tracking-wider flex items-center justify-between">
              <span>Choose your response:</span>
              <span className="text-[11px] text-[#527064] font-normal">
                {isAnswered ? 'Decision evaluated' : 'Select 1 of 4 options'}
              </span>
            </p>

            <div className="grid grid-cols-1 gap-3">
              {currentQuestion.options?.map((optionText, idx) => {
                const optionLetter = String.fromCharCode(65 + idx);
                const isSelected = isAnswered && currentAnswer?.selectedOption === optionLetter;
                const isCorrect = optionLetter.toUpperCase() === currentQuestion.correct_option.toUpperCase();

                let cardStyle =
                  'bg-white border-[#DCE9E1] text-[#16352A] hover:border-[#7C3AED] hover:bg-[#F5F3FF]/40 shadow-2xs';
                let badgeStyle = 'bg-[#F1F5F3] text-[#527064]';

                if (isAnswered) {
                  if (isCorrect) {
                    cardStyle =
                      'bg-[#ECFDF5] border-[#16A34A] text-[#16352A] shadow-xs';
                    badgeStyle = 'bg-[#16A34A] text-white';
                  } else if (isSelected && !isCorrect) {
                    cardStyle =
                      'bg-[#FEF2F2] border-[#DC2626] text-[#DC2626] shadow-xs';
                    badgeStyle = 'bg-[#DC2626] text-white';
                  } else {
                    cardStyle = 'bg-white border-[#E2ECE6] text-[#527064] opacity-50';
                  }
                }

                return (
                  <div
                    key={idx}
                    onClick={() => handleOptionSelect(optionLetter)}
                    className={`p-4 rounded-2xl border transition-all duration-200 ${cardStyle} ${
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
                        <CheckCircle2 className="w-5 h-5 text-[#16A34A] shrink-0 mt-0.5" />
                      )}
                      {isAnswered && isSelected && !isCorrect && (
                        <XCircle className="w-5 h-5 text-[#DC2626] shrink-0 mt-0.5" />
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
              className={`p-5 rounded-2xl border transition animate-fade-in space-y-3 ${
                currentAnswer?.isCorrect
                  ? 'bg-[#F0FDF4] border-[#BBF7D0]'
                  : 'bg-[#FEF2F2] border-[#FECACA]'
              }`}
            >
              <div className="flex items-center justify-between">
                <span
                  className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold border ${
                    currentAnswer?.isCorrect
                      ? 'bg-white text-[#16A34A] border-[#86EFAC]'
                      : 'bg-white text-[#DC2626] border-rose-300'
                  }`}
                >
                  {currentAnswer?.isCorrect ? (
                    <>
                      <CheckCircle2 className="w-3.5 h-3.5 text-[#16A34A]" />
                      Optimal Sustainable Decision (+3 Pts)
                    </>
                  ) : (
                    <>
                      <AlertTriangle className="w-3.5 h-3.5 text-[#DC2626]" />
                      Mistake Analysis & Correction
                    </>
                  )}
                </span>

                <span className="text-xs font-medium text-[#527064]">
                  Correct Answer:{' '}
                  <strong className="text-[#16A34A] font-bold">Option {currentQuestion.correct_option}</strong>
                </span>
              </div>

              <div>
                <h4 className="text-xs font-bold text-[#16352A] uppercase tracking-wider mb-1">
                  {currentAnswer?.isCorrect
                    ? 'Environmental Impact Assessment'
                    : 'Why this decision was suboptimal:'}
                </h4>
                <p className="text-xs sm:text-sm text-[#527064] leading-relaxed">
                  {currentQuestion.explanation}
                </p>
              </div>

              {/* Navigation to Next Question or Final Submission */}
              <div className="pt-2 flex justify-end">
                <button
                  onClick={handleNextQuestion}
                  disabled={submittingRound}
                  className="py-2.5 px-6 rounded-xl bg-[#7C3AED] hover:bg-[#6D28D9] text-white font-semibold text-xs flex items-center gap-1.5 shadow-xs transition"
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
        <div className="bg-white rounded-3xl p-12 text-center space-y-4 border border-[#DCE9E1]">
          <HelpCircle className="w-10 h-10 text-[#527064] mx-auto" />
          <h3 className="text-base font-semibold text-[#16352A]">No scenarios found</h3>
          <p className="text-xs text-[#527064]">Try switching difficulty or selecting a different subject.</p>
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
