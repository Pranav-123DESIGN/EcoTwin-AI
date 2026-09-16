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
          <h1 className="text-2xl sm:text-3xl font-bold font-heading text-white flex items-center gap-3">
            <span className="p-2 rounded-xl bg-indigo-500/10 border border-indigo-500/20 text-indigo-400">
              <CheckSquare className="w-6 h-6" />
            </span>
            Action Proof Verification Queue
          </h1>
          <p className="text-xs sm:text-sm text-slate-400 mt-1.5 max-w-2xl">
            Human-in-the-loop teacher verification of photographic proofs. Approving awards <strong className="text-emerald-300">+25 points</strong> and elevates the student's Real-World (<strong className="text-emerald-300">R</strong>) Eco Impact index.
          </p>
        </div>

        {/* Status Filter */}
        <div className="flex items-center gap-1 bg-slate-900/90 p-1.5 rounded-2xl border border-white/10 text-xs self-start sm:self-auto shadow-inner">
          {['pending', 'approved', 'rejected'].map((s) => (
            <button
              key={s}
              onClick={() => {
                try { soundFx.playTap(); } catch (e) {}
                setFilterStatus(s);
              }}
              className={`px-3.5 py-1.5 rounded-xl capitalize transition font-medium ${
                filterStatus === s
                  ? 'bg-indigo-500/20 text-indigo-300 font-semibold border border-indigo-500/30 shadow-sm'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              {s}
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <div className="flex items-center justify-center min-h-[50vh]">
          <div className="w-9 h-9 border-2 border-indigo-500 border-t-transparent rounded-full animate-spin"></div>
        </div>
      ) : activities.length === 0 ? (
        <div className="glass-panel p-12 text-center text-slate-400 text-xs space-y-2.5">
          <CheckCircle2 className="w-9 h-9 text-emerald-400 mx-auto opacity-70" />
          <p className="font-semibold text-slate-200 text-sm">Verification queue is completely clear!</p>
          <p>No student submissions currently match the '{filterStatus}' filter.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {activities.map((act) => (
            <div
              key={act.id}
              className="glass-panel p-6 flex flex-col justify-between space-y-4 border-white/10 hover:border-indigo-500/30 transition-all duration-300"
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="badge-tag bg-indigo-500/10 text-indigo-300 border border-indigo-500/30 font-semibold">
                    {act.topic_name}
                  </span>
                  <span className="text-[11px] text-slate-400 flex items-center gap-1">
                    <Clock className="w-3.5 h-3.5" />
                    {new Date(act.submitted_at).toLocaleDateString(undefined, {
                      month: 'short',
                      day: 'numeric',
                      year: 'numeric'
                    })}
                  </span>
                </div>

                <div>
                  <h3 className="text-base font-bold font-heading text-white">{act.title}</h3>
                  <p className="text-xs text-indigo-300 font-semibold mt-0.5">
                    Submitted by: {act.student_name}
                  </p>
                </div>

                <div className="text-xs text-slate-300 leading-relaxed bg-slate-900/70 p-3.5 rounded-xl border border-white/5 space-y-1">
                  <span className="text-[10px] uppercase font-bold text-slate-400 block tracking-wider">
                    Student Narrative:
                  </span>
                  <p>"{act.description}"</p>
                </div>

                {act.proof_url && (
                  <div className="pt-1 flex items-center gap-2">
                    <button
                      onClick={() => setPreviewImage(`${API_HOST}${act.proof_url}`)}
                      className="inline-flex items-center gap-1.5 text-xs text-emerald-400 hover:text-emerald-300 bg-emerald-950/40 hover:bg-emerald-950/70 px-3 py-1.5 rounded-xl border border-emerald-500/30 transition shadow-sm"
                    >
                      <Eye className="w-3.5 h-3.5" />
                      <span>Inspect Photo Proof</span>
                    </button>
                    <a
                      href={`${API_HOST}${act.proof_url}`}
                      target="_blank"
                      rel="noreferrer"
                      className="p-1.5 text-slate-400 hover:text-white rounded-lg hover:bg-white/5 transition"
                      title="Open in new tab"
                    >
                      <ExternalLink className="w-3.5 h-3.5" />
                    </a>
                  </div>
                )}
              </div>


              {/* Review Actions (if pending) */}
              {act.status === 'pending' ? (
                <div className="pt-3 border-t border-white/5 space-y-3">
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
                        className="text-[10px] px-2 py-0.5 rounded-md bg-white/5 hover:bg-white/10 text-slate-300 border border-white/10 transition"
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
                    className="input-field text-xs py-2 w-full"
                  />

                  <div className="flex gap-2">
                    <button
                      onClick={() => handleReview(act, 'approved')}
                      disabled={processingId === act.id}
                      className="btn-primary flex-1 text-xs py-2.5 bg-gradient-to-r from-emerald-600 to-teal-600 hover:brightness-110 shadow-sm"
                    >
                      <CheckCircle2 className="w-4 h-4 mr-1.5" />
                      Approve (+25 Pts)
                    </button>
                    <button
                      onClick={() => handleReview(act, 'rejected')}
                      disabled={processingId === act.id}
                      className="btn-secondary text-xs py-2.5 px-4 hover:border-rose-500/40 hover:text-rose-300"
                    >
                      <XCircle className="w-4 h-4 mr-1.5" />
                      Reject
                    </button>
                  </div>
                </div>
              ) : (
                <div className="pt-3 border-t border-white/5 text-xs flex justify-between items-center text-slate-400">
                  <span className="capitalize font-semibold text-slate-300 flex items-center gap-1.5">
                    {act.status === 'approved' ? (
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                    ) : (
                      <XCircle className="w-3.5 h-3.5 text-rose-400" />
                    )}
                    Status: {act.status}
                  </span>
                  {act.feedback && <span className="text-[11px] truncate max-w-xs italic text-slate-300">"{act.feedback}"</span>}
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {/* Lightbox Modal for Photo Proof */}
      {previewImage && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-fade-in">
          <div className="relative max-w-2xl w-full glass-panel p-4 border border-white/20 shadow-2xl">
            <div className="flex items-center justify-between pb-3 border-b border-white/10 mb-3">
              <span className="text-xs font-bold text-white uppercase tracking-wider flex items-center gap-1.5">
                <ShieldCheck className="w-4 h-4 text-emerald-400" />
                Submitted Photographic Evidence
              </span>
              <button
                onClick={() => setPreviewImage(null)}
                className="p-1 rounded-lg text-slate-400 hover:text-white hover:bg-white/10 transition"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="rounded-xl overflow-hidden bg-slate-950 flex items-center justify-center max-h-[70vh]">
              <img
                src={previewImage}
                alt="Photographic evidence"
                className="max-h-[68vh] w-auto object-contain rounded-lg"
                onError={(e) => {
                  e.target.style.display = 'none';
                  e.target.parentElement.innerHTML = '<p class="p-8 text-xs text-slate-400">Unable to preview image directly. You can inspect it via the direct link.</p>';
                }}
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
