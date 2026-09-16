import React, { useState, useEffect } from 'react';
import { activitiesApi, modulesApi } from '../api/api';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { soundFx } from '../utils/audioFx';
import {
  Camera,
  Upload,
  Clock,
  CheckCircle2,
  XCircle,
  FileText,
  Sparkles,
  Award
} from 'lucide-react';

export const ActivitiesPage = () => {
  const { digitalTwin } = useAuth();
  const toast = useToast();
  const [activities, setActivities] = useState([]);
  const [topics, setTopics] = useState([]);
  const [topicId, setTopicId] = useState('');
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [proofFile, setProofFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [loading, setLoading] = useState(true);

  const fetchActivities = async () => {
    try {
      const [actRes, topRes] = await Promise.all([
        activitiesApi.getMyActivities(),
        modulesApi.getTopics(),
      ]);
      setActivities(actRes.data);
      setTopics(topRes.data);
      if (topRes.data.length > 0 && !topicId) {
        setTopicId(topRes.data[0].id);
      }
    } catch (err) {
      console.error('Error fetching activities:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchActivities();
  }, []);

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      soundFx.playTap();
      setProofFile(file);
      setPreviewUrl(URL.createObjectURL(file));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!topicId || !description.trim()) {
      alert('Please fill out all required fields');
      return;
    }
    setSubmitting(true);
    try {
      const formData = new FormData();
      formData.append('topic_id', topicId);
      formData.append('title', title || 'Real-World Sustainability Action');
      formData.append('description', description);
      if (proofFile) {
        formData.append('proof_file', proofFile);
      }

      await activitiesApi.submitActivity(formData);
      soundFx.playSuccess();
      toast.success('Action Proof Submitted!', 'Added to instructor verification queue.');
      setTitle('');
      setDescription('');
      setProofFile(null);
      setPreviewUrl('');
      await fetchActivities();
    } catch (err) {
      console.error('Failed to submit activity:', err);
      alert(err.response?.data?.detail || 'Submission failed');
    } finally {
      setSubmitting(false);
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
          <Camera className="w-7 h-7 text-amber-400" />
          Real-World Action Verification
        </h1>
        <p className="text-xs text-slate-400 mt-1">
          Bridge theory and practical impact. Submit verifiable photographic or documented proof of sustainability actions in your community.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left: Submission Form */}
        <div className="lg:col-span-6 glass-panel p-6 sm:p-8 space-y-5 border-amber-500/20">
          <div className="flex items-center justify-between border-b border-white/5 pb-3">
            <h3 className="text-sm font-bold font-heading text-white">
              Log Sustainability Action
            </h3>
            <span className="text-[11px] font-semibold text-amber-400 flex items-center gap-1">
              <Award className="w-3.5 h-3.5" /> +25 Pts upon Teacher Approval
            </span>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1.5">
                Topic Category
              </label>
              <select
                value={topicId}
                onChange={(e) => setTopicId(e.target.value)}
                className="input-field cursor-pointer"
                required
              >
                {topics.map((t) => (
                  <option key={t.id} value={t.id} className="bg-slate-900 text-white">
                    {t.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1.5">
                Action Title
              </label>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g. Set up 3-bin segregation at campus cafeteria"
                className="input-field"
                required
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1.5">
                Detailed Description of Action Taken
              </label>
              <textarea
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                rows={3}
                placeholder="Describe what you did, who was involved, and the direct ecological outcome achieved..."
                className="input-field"
                required
              />
            </div>

            {/* Proof Upload Area */}
            <div>
              <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1.5">
                Proof Document / Photo
              </label>
              <div className="border-2 border-dashed border-white/15 rounded-xl p-5 text-center hover:border-emerald-500/40 transition bg-slate-900/30">
                <input
                  type="file"
                  id="proof-upload"
                  accept="image/*,.pdf,.mp4"
                  onChange={handleFileChange}
                  className="hidden"
                />
                <label htmlFor="proof-upload" className="cursor-pointer block">
                  <Upload className="w-6 h-6 text-slate-400 mx-auto mb-1.5" />
                  <span className="text-xs font-semibold text-emerald-400 hover:underline">
                    {proofFile ? proofFile.name : 'Upload verification photo or document'}
                  </span>
                  <p className="text-[10px] text-slate-500 mt-1">
                    PNG, JPG, WEBP, or PDF (max 10MB)
                  </p>
                </label>

                {previewUrl && (
                  <div className="mt-3 relative inline-block">
                    <img
                      src={previewUrl}
                      alt="Proof Preview"
                      className="w-36 h-24 object-cover rounded-lg border border-white/20 shadow-lg"
                    />
                  </div>
                )}
              </div>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="btn-primary w-full py-3 text-xs shadow-glow-amber"
            >
              {submitting ? 'Submitting to Teacher Queue...' : 'Submit Action for Review'}
            </button>
          </form>
        </div>

        {/* Right: Submission History */}
        <div className="lg:col-span-6 space-y-4">
          <div className="glass-panel p-6 sm:p-8 space-y-4">
            <h3 className="text-sm font-bold font-heading text-white">
              My Verified Submissions ({activities.length})
            </h3>
            <p className="text-xs text-slate-400">
              Approved activities contribute 20% to your Real-World (R) Eco Impact index.
            </p>

            {activities.length === 0 ? (
              <div className="p-8 text-center border border-dashed border-white/10 rounded-xl text-slate-400 text-xs">
                No activities logged yet. Take action in your community and submit your first verification proof!
              </div>
            ) : (
              <div className="space-y-3 max-h-[520px] overflow-y-auto pr-1">
                {activities.map((act) => (
                  <div
                    key={act.id}
                    className="p-4 rounded-xl bg-slate-900/60 border border-white/10 space-y-2.5 transition hover:border-white/20"
                  >
                    <div className="flex items-center justify-between">
                      <span className="badge-tag bg-white/5 text-slate-300 border border-white/10">
                        {act.topic_name}
                      </span>

                      {act.status === 'approved' ? (
                        <span className="badge-tag bg-emerald-500/20 text-emerald-400 border border-emerald-500/40">
                          <CheckCircle2 className="w-3 h-3" /> Approved (+25 Pts)
                        </span>
                      ) : act.status === 'rejected' ? (
                        <span className="badge-tag bg-rose-500/20 text-rose-400 border border-rose-500/40">
                          <XCircle className="w-3 h-3" /> Rejected
                        </span>
                      ) : (
                        <span className="badge-tag bg-amber-500/20 text-amber-300 border border-amber-500/40">
                          <Clock className="w-3 h-3" /> Pending Review
                        </span>
                      )}
                    </div>

                    <h4 className="text-sm font-bold text-white font-heading">{act.title}</h4>
                    <p className="text-xs text-slate-300 leading-relaxed">{act.description}</p>

                    {act.proof_url && (
                      <div className="pt-1">
                        <a
                          href={`http://192.168.29.30:8000${act.proof_url}`}
                          target="_blank"
                          rel="noreferrer"
                          className="text-[11px] text-emerald-400 hover:underline flex items-center gap-1"
                        >
                          <FileText className="w-3 h-3" /> View Submitted Proof
                        </a>
                      </div>
                    )}

                    {act.feedback && (
                      <div className="p-2.5 rounded-lg bg-slate-950 border border-white/10 text-[11px] text-slate-300">
                        <span className="font-semibold text-slate-400 block mb-0.5">Instructor Feedback:</span>
                        {act.feedback}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
