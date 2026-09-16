import React, { useState, useEffect } from 'react';
import { teacherApi } from '../../api/api';
import { useToast } from '../../context/ToastContext';
import { soundFx } from '../../utils/audioFx';
import {
  CheckSquare,
  CheckCircle2,
  XCircle,
  FileText,
  Clock,
  ExternalLink,
  MessageSquare,
  Eye,
  X,
  Sparkles,
  ShieldCheck,
  AlertCircle
} from 'lucide-react';

export const ActivityReviewPage = () => {
  const toast = useToast();
  const [activities, setActivities] = useState([]);
  const [filterStatus, setFilterStatus] = useState('pending');
  const [feedbackInputs, setFeedbackInputs] = useState({});
  const [processingId, setProcessingId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [previewImage, setPreviewImage] = useState(null);

  const fetchQueue = async (status) => {
    setLoading(true);
    try {
      const res = await teacherApi.getReviewQueue(status);
      setActivities(res.data);
    } catch (err) {
      console.error('Failed to load review queue:', err);
      toast.error('Data Error', 'Failed to retrieve verification queue.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchQueue(filterStatus);
  }, [filterStatus]);

  const API_HOST = import.meta.env.VITE_API_URL 
    ? import.meta.env.VITE_API_URL.replace('/api/v1', '') 
    : `http://${window.location.hostname}:8000`;

  const handleReview = async (act, status) => {
    setProcessingId(act.id);
    try {
      soundFx.playTap();
    } catch (e) {}
    
    const feedback = feedbackInputs[act.id] || '';
    
    // Optimistically remove card from current view
    setActivities((prev) => prev.filter((a) => a.id !== act.id));
    
    try {
      await teacherApi.reviewActivity(act.id, status, feedback);
      if (status === 'approved') {
        try { soundFx.playSuccess(); } catch (e) {}
        toast.success('Action Verified & Approved!', `Awarded +25 Pts to ${act.student_name}.`);
      } else {
        toast.info('Submission Rejected', `Feedback sent to ${act.student_name}.`);
      }
    } catch (err) {
      console.error('Error reviewing activity:', err);
      // Revert optimistic update on error
      setActivities((prev) => [act, ...prev]);
      toast.error('Review Error', 'Could not record review action. Please try again.');
    } finally {
      setProcessingId(null);
    }
  };

  const applyQuickFeedback = (id, text) => {
    try {
      soundFx.playTap();
    } catch (e) {}
    setFeedbackInputs((prev) => ({ ...prev, [id]: text }));
  };

  return (
    <div className="space-y-6 pb-12">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold font-heading text-[#16352A] flex items-center gap-3">
            <span className="p-2.5 rounded-2xl bg-indigo-50 border border-indigo-200 text-indigo-700 shadow-sm">
              <CheckSquare className="w-6 h-6" />
            </span>
            Action Proof Verification Queue
          </h1>
          <p className="text-xs sm:text-sm text-[#527064] mt-1.5 max-w-2xl font-medium">
            Human-in-the-loop teacher verification of photographic proofs. Approving awards <strong className="text-emerald-700 font-semibold">+25 points</strong> and elevates the student's Real-World (<strong className="text-emerald-700 font-semibold">R</strong>) Eco Impact index.
          </p>
        </div>

        {/* Status Filter */}
        <div className="flex items-center gap-1 bg-white p-1.5 rounded-2xl border border-[#DCE9E1] text-xs self-start sm:self-auto shadow-sm">
          {['pending', 'approved', 'rejected'].map((s) => (
            <button
              key={s}
              onClick={() => {
                try { soundFx.playTap(); } catch (e) {}
                setFilterStatus(s);
              }}
              className={`px-3.5 py-1.5 rounded-xl capitalize transition font-semibold ${
                filterStatus === s
                  ? 'bg-indigo-50 text-indigo-700 border border-indigo-200 shadow-xs'
                  : 'text-[#527064] hover:text-[#16352A] hover:bg-[#F5F9F6]'
              }`}
            >
              {s}
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <div className="flex items-center justify-center min-h-[50vh]">
          <div className="w-9 h-9 border-2 border-indigo-600 border-t-transparent rounded-full animate-spin"></div>
        </div>
      ) : activities.length === 0 ? (
        <div className="bg-white rounded-3xl p-12 text-center text-[#527064] text-xs space-y-3 border border-[#DCE9E1] shadow-[0_4px_20px_rgba(20,80,50,0.06)]">
          <div className="w-14 h-14 rounded-2xl bg-emerald-50 text-emerald-600 border border-emerald-200 flex items-center justify-center mx-auto shadow-sm">
            <CheckCircle2 className="w-7 h-7" />
          </div>
          <p className="font-bold text-[#16352A] text-base">Verification queue is completely clear!</p>
          <p className="max-w-md mx-auto">No student submissions currently match the <span className="font-semibold text-indigo-700">'{filterStatus}'</span> filter.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {activities.map((act) => (
            <div
              key={act.id}
              className="bg-white rounded-3xl p-6 flex flex-col justify-between space-y-4 border border-[#DCE9E1] hover:border-indigo-300 hover:shadow-[0_8px_30px_rgba(20,80,50,0.08)] transition-all duration-300"
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-indigo-50 text-indigo-700 border border-indigo-200">
                    <Sparkles className="w-3 h-3 text-indigo-500" />
                    {act.topic_name}
                  </span>
                  <span className="text-[11px] text-[#527064] font-medium flex items-center gap-1">
                    <Clock className="w-3.5 h-3.5 text-[#527064]" />
                    {new Date(act.submitted_at).toLocaleDateString(undefined, {
                      month: 'short',
                      day: 'numeric',
                      year: 'numeric'
                    })}
                  </span>
                </div>

                <div>
                  <h3 className="text-base font-bold font-heading text-[#16352A]">{act.title}</h3>
                  <p className="text-xs text-indigo-700 font-semibold mt-0.5">
                    Submitted by: {act.student_name}
                  </p>
                </div>

                <div className="text-xs text-[#16352A] leading-relaxed bg-[#F5F9F6] p-4 rounded-2xl border border-[#DCE9E1] space-y-1">
                  <span className="text-[10px] uppercase font-bold text-[#527064] block tracking-wider">
                    Student Narrative:
                  </span>
                  <p className="font-medium italic">"{act.description}"</p>
                </div>

                {act.proof_url && (
                  <div className="pt-1 flex items-center gap-2">
                    <button
                      onClick={() => setPreviewImage(`${API_HOST}${act.proof_url}`)}
                      className="inline-flex items-center gap-1.5 text-xs text-emerald-800 hover:text-emerald-900 bg-emerald-50 hover:bg-emerald-100 px-3.5 py-1.5 rounded-xl border border-emerald-200 font-semibold transition shadow-xs"
                    >
                      <Eye className="w-3.5 h-3.5" />
                      <span>Inspect Photo Proof</span>
                    </button>
                    <a
                      href={`${API_HOST}${act.proof_url}`}
                      target="_blank"
                      rel="noreferrer"
                      className="p-1.5 text-[#527064] hover:text-[#16352A] rounded-xl hover:bg-[#ECF5EF] transition border border-transparent hover:border-[#DCE9E1]"
                      title="Open in new tab"
                    >
                      <ExternalLink className="w-3.5 h-3.5" />
                    </a>
                  </div>
                )}
              </div>

              {/* Review Actions (if pending) */}
              {act.status === 'pending' ? (
                <div className="pt-3 border-t border-[#DCE9E1] space-y-3">
                  {/* Quick feedback tags */}
                  <div className="flex flex-wrap gap-1.5">
                    {[
                      'Inspiring campus initiative! 🌟',
                      'Clear before/after evidence verified. ✅',
                      'Great real-world impact! 🌿',
                    ].map((tag) => (
                      <button
                        key={tag}
                        onClick={() => applyQuickFeedback(act.id, tag)}
                        className="text-[10px] font-medium px-2.5 py-1 rounded-lg bg-[#F5F9F6] hover:bg-[#ECF5EF] text-[#527064] hover:text-[#16352A] border border-[#DCE9E1] transition"
                      >
                        {tag}
                      </button>
                    ))}
                  </div>

                  <input
                    type="text"
                    value={feedbackInputs[act.id] || ''}
                    onChange={(e) =>
                      setFeedbackInputs({ ...feedbackInputs, [act.id]: e.target.value })
                    }
                    placeholder="Encouraging feedback or reason for review..."
                    className="w-full text-xs py-2.5 px-3.5 rounded-xl border border-[#DCE9E1] bg-[#F5F9F6] focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500/30 text-[#16352A] placeholder-[#527064]/60 transition"
                  />

                  <div className="flex gap-2">
                    <button
                      onClick={() => handleReview(act, 'approved')}
                      disabled={processingId === act.id}
                      className="flex-1 text-xs py-2.5 px-4 rounded-xl font-semibold text-white bg-emerald-600 hover:bg-emerald-700 active:scale-[0.99] transition shadow-sm flex items-center justify-center disabled:opacity-50"
                    >
                      <CheckCircle2 className="w-4 h-4 mr-1.5" />
                      Approve (+25 Pts)
                    </button>
                    <button
                      onClick={() => handleReview(act, 'rejected')}
                      disabled={processingId === act.id}
                      className="text-xs py-2.5 px-4 rounded-xl font-semibold text-rose-700 bg-rose-50 hover:bg-rose-100 border border-rose-200 active:scale-[0.99] transition flex items-center justify-center disabled:opacity-50"
                    >
                      <XCircle className="w-4 h-4 mr-1.5" />
                      Reject
                    </button>
                  </div>
                </div>
              ) : (
                <div className="pt-3 border-t border-[#DCE9E1] text-xs flex justify-between items-center text-[#527064]">
                  <span className="capitalize font-semibold flex items-center gap-1.5">
                    {act.status === 'approved' ? (
                      <span className="inline-flex items-center gap-1 text-emerald-700 font-bold bg-emerald-50 px-2.5 py-0.5 rounded-lg border border-emerald-200">
                        <CheckCircle2 className="w-3.5 h-3.5" /> Approved
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 text-rose-700 font-bold bg-rose-50 px-2.5 py-0.5 rounded-lg border border-rose-200">
                        <XCircle className="w-3.5 h-3.5" /> Rejected
                      </span>
                    )}
                  </span>
                  {act.feedback && <span className="text-[11px] truncate max-w-xs italic text-[#527064] font-medium">"{act.feedback}"</span>}
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {/* Lightbox Modal for Photo Proof */}
      {previewImage && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-fade-in">
          <div className="relative max-w-2xl w-full bg-white rounded-3xl p-5 border border-[#DCE9E1] shadow-2xl">
            <div className="flex items-center justify-between pb-3 border-b border-[#DCE9E1] mb-3">
              <span className="text-xs font-bold text-[#16352A] uppercase tracking-wider flex items-center gap-2">
                <div className="p-1 rounded-lg bg-emerald-50 text-emerald-600 border border-emerald-200">
                  <ShieldCheck className="w-4 h-4" />
                </div>
                Submitted Photographic Evidence
              </span>
              <button
                onClick={() => setPreviewImage(null)}
                className="p-1.5 rounded-xl text-[#527064] hover:text-[#16352A] hover:bg-[#F5F9F6] border border-transparent hover:border-[#DCE9E1] transition"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="rounded-2xl overflow-hidden bg-[#F5F9F6] border border-[#DCE9E1] flex items-center justify-center max-h-[70vh]">
              <img
                src={previewImage}
                alt="Photographic evidence"
                className="max-h-[68vh] w-auto object-contain rounded-xl"
                onError={(e) => {
                  e.target.style.display = 'none';
                  e.target.parentElement.innerHTML = '<p class="p-8 text-xs text-[#527064]">Unable to preview image directly. You can inspect it via the direct link.</p>';
                }}
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
