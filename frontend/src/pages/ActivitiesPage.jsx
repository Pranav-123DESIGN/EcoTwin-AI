import React, { useState, useEffect } from 'react';
import client from '../api/client';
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
      {/* Header Banner */}
      <div className="p-6 rounded-3xl bg-gradient-to-r from-[#ECFDF5] to-[#D1FAE5] border border-[#A7F3D0] shadow-xs">
        <div className="flex items-center gap-2 mb-2">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-white text-[#059669] border border-[#6EE7B7]">
            <Camera className="w-3.5 h-3.5 text-[#059669]" />
            Verifiable Planetary Impact
          </span>
        </div>
        <h1 className="text-2xl sm:text-3xl font-bold font-heading text-[#16352A] flex items-center gap-2.5">
          Real-World Action Verification
        </h1>
        <p className="text-xs sm:text-sm text-[#527064] mt-1 max-w-2xl">
          Bridge theory and practical impact. Submit verifiable photographic or documented proof of sustainability actions in your community.
        </p>
      </div>

      {/* 6-Step Visual Workflow */}
      <div className="bg-white rounded-3xl p-5 border border-[#DCE9E1] shadow-xs">
        <h3 className="text-xs font-bold uppercase tracking-wider text-[#527064] mb-3">
          Verification Lifecycle (6 Steps)
        </h3>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5 text-center text-xs">
          {[
            { step: '1', title: 'Choose Action', desc: 'Select environmental topic' },
            { step: '2', title: 'Describe', desc: 'Detail direct outcome' },
            { step: '3', title: 'Upload Proof', desc: 'Add photo or doc' },
            { step: '4', title: 'Submit', desc: 'Send to review pool' },
            { step: '5', title: 'Teacher Review', desc: 'Faculty evaluates evidence' },
            { step: '6', title: 'Twin Updated', desc: '+25 Pts & score boost' },
          ].map((item, idx) => (
            <div key={idx} className="p-3 rounded-2xl bg-[#F5F9F6] border border-[#DCE9E1] flex flex-col items-center">
              <span className="w-6 h-6 rounded-full bg-[#059669] text-white font-bold text-xs flex items-center justify-center mb-1.5 shadow-2xs">
                {item.step}
              </span>
              <span className="font-bold text-[#16352A] text-xs">{item.title}</span>
              <span className="text-[10px] text-[#527064] mt-0.5">{item.desc}</span>
            </div>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left: Submission Form */}
        <div className="lg:col-span-6 bg-white rounded-3xl p-6 sm:p-8 space-y-5 border border-[#DCE9E1] shadow-xs">
          <div className="flex items-center justify-between border-b border-[#DCE9E1] pb-3">
            <h3 className="text-sm font-bold font-heading text-[#16352A]">
              Log Sustainability Action
            </h3>
            <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-[#ECFDF5] text-[#059669] border border-[#A7F3D0] flex items-center gap-1">
              <Award className="w-3.5 h-3.5" /> +25 Pts upon Teacher Approval
            </span>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-[#16352A] uppercase tracking-wider mb-1.5">
                Topic Category
              </label>
              <select
                value={topicId}
                onChange={(e) => setTopicId(e.target.value)}
                className="input-field cursor-pointer bg-[#F5F9F6] border-[#DCE9E1] focus:bg-white"
                required
              >
                {topics.map((t) => (
                  <option key={t.id} value={t.id} className="bg-white text-[#16352A]">
                    {t.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#16352A] uppercase tracking-wider mb-1.5">
                Action Title
              </label>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g. Set up 3-bin segregation at campus cafeteria"
                className="input-field bg-[#F5F9F6] border-[#DCE9E1] focus:bg-white"
                required
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#16352A] uppercase tracking-wider mb-1.5">
                Detailed Description of Action Taken
              </label>
              <textarea
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                rows={3}
                placeholder="Describe what you did, who was involved, and the direct ecological outcome achieved..."
                className="input-field bg-[#F5F9F6] border-[#DCE9E1] focus:bg-white"
                required
              />
            </div>

            {/* Proof Upload Area */}
            <div>
              <label className="block text-xs font-semibold text-[#16352A] uppercase tracking-wider mb-1.5">
                Proof Document / Photo
              </label>
              <div className="border-2 border-dashed border-[#DCE9E1] rounded-2xl p-6 text-center hover:border-[#059669] transition bg-[#F5F9F6]/60">
                <input
                  type="file"
                  id="proof-upload"
                  accept="image/*,.pdf,.mp4"
                  onChange={handleFileChange}
                  className="hidden"
                />
                <label htmlFor="proof-upload" className="cursor-pointer block">
                  <Upload className="w-8 h-8 text-[#059669] mx-auto mb-2" />
                  <span className="text-xs font-semibold text-[#059669] hover:underline">
                    {proofFile ? proofFile.name : 'Upload verification photo or document'}
                  </span>
                  <p className="text-[10px] text-[#527064] mt-1">
                    PNG, JPG, WEBP, or PDF (max 10MB)
                  </p>
                </label>

                {previewUrl && (
                  <div className="mt-4 relative inline-block">
                    <img
                      src={previewUrl}
                      alt="Proof Preview"
                      className="w-36 h-24 object-cover rounded-xl border border-[#DCE9E1] shadow-xs"
                    />
                  </div>
                )}
              </div>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full py-3 rounded-xl bg-[#059669] hover:bg-[#047857] text-white font-semibold text-xs shadow-xs disabled:opacity-50 transition"
            >
              {submitting ? 'Submitting to Teacher Queue...' : 'Submit Action for Review'}
            </button>
          </form>
        </div>

        {/* Right: Submission History */}
        <div className="lg:col-span-6 space-y-4">
          <div className="bg-white rounded-3xl p-6 sm:p-8 space-y-4 border border-[#DCE9E1] shadow-xs">
            <h3 className="text-sm font-bold font-heading text-[#16352A]">
              My Verified Submissions ({activities.length})
            </h3>
            <p className="text-xs text-[#527064]">
              Approved activities contribute 20% to your Real-World (R) Eco Impact index.
            </p>

            {activities.length === 0 ? (
              <div className="p-8 text-center border border-dashed border-[#DCE9E1] rounded-2xl text-[#527064] text-xs bg-[#F5F9F6]">
                No activities logged yet. Take action in your community and submit your first verification proof!
              </div>
            ) : (
              <div className="space-y-3 max-h-[520px] overflow-y-auto pr-1">
                {activities.map((act) => (
                  <div
                    key={act.id}
                    className="p-4 rounded-2xl bg-[#F5F9F6] border border-[#DCE9E1] space-y-2.5 transition hover:border-[#059669]"
                  >
                    <div className="flex items-center justify-between">
                      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-white text-[#16352A] border border-[#DCE9E1]">
                        {act.topic_name}
                      </span>

                      {act.status === 'approved' ? (
                        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-emerald-50 text-[#16A34A] border border-emerald-200">
                          <CheckCircle2 className="w-3 h-3" /> Approved (+25 Pts)
                        </span>
                      ) : act.status === 'rejected' ? (
                        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-rose-50 text-[#DC2626] border border-rose-200">
                          <XCircle className="w-3 h-3" /> Rejected
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-amber-50 text-[#D97706] border border-amber-200">
                          <Clock className="w-3 h-3" /> Pending Review
                        </span>
                      )}
                    </div>

                    <h4 className="text-sm font-bold text-[#16352A] font-heading">{act.title}</h4>
                    <p className="text-xs text-[#527064] leading-relaxed">{act.description}</p>

                    {act.proof_url && (
                      <div className="pt-1">
                        <a
                          href={act.proof_url.startsWith('http') ? act.proof_url : `${client.defaults.baseURL.replace(/\/api\/v1\/?$/, '')}${act.proof_url}`}
                          target="_blank"
                          rel="noreferrer"
                          className="text-[11px] text-[#059669] hover:underline flex items-center gap-1 font-semibold"
                        >
                          <FileText className="w-3 h-3" /> View Submitted Proof
                        </a>
                      </div>
                    )}

                    {act.feedback && (
                      <div className="p-3 rounded-xl bg-white border border-[#DCE9E1] text-[11px] text-[#16352A]">
                        <span className="font-semibold text-[#527064] block mb-0.5">Instructor Feedback:</span>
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
