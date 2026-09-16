import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { twinApi } from '../api/api';
import { Leaf, CheckCircle2 } from 'lucide-react';

const TOPICS = [
  { id: 'Waste Management', desc: 'Recycling, segregation & circular economies' },
  { id: 'Water Conservation', desc: 'Harvesting, domestic audits & wastewater reuse' },
  { id: 'Energy Conservation', desc: 'Vampire power, LEDs & passive efficiency' },
  { id: 'Climate Change', desc: 'Emissions, carbon sinks & planetary boundaries' },
  { id: 'Biodiversity', desc: 'Ecosystems, native pollinators & rewilding' },
];

export const OnboardingPage = () => {
  const [selectedInterests, setSelectedInterests] = useState([]);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const { refreshTwin } = useAuth();
  const navigate = useNavigate();

  const toggleInterest = (topic) => {
    setSelectedInterests((prev) =>
      prev.includes(topic) ? prev.filter((t) => t !== topic) : [...prev, topic]
    );
  };

  const handleSubmit = async () => {
    if (selectedInterests.length === 0) {
      setError('Please select at least one interest to continue.');
      return;
    }
    setError('');
    setLoading(true);
    try {
      await twinApi.updateInterests(selectedInterests);
      await refreshTwin();
      navigate('/dashboard');
    } catch (err) {
      setError(err.response?.data?.detail || 'Failed to update interests. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4 bg-slate-950">
      <div className="w-full max-w-lg space-y-6">
        {/* Header */}
        <div className="text-center space-y-2">
          <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-gradient-to-tr from-emerald-600 to-teal-400 p-0.5 shadow-xl shadow-emerald-500/20 mb-2">
            <div className="w-full h-full bg-slate-950 rounded-[14px] flex items-center justify-center">
              <Leaf className="w-7 h-7 text-emerald-400" />
            </div>
          </div>
          <h1 className="text-2xl font-bold font-heading text-white">
            Configure Your Digital Twin
          </h1>
          <p className="text-xs text-slate-400">
            Select your initial environmental focus areas to personalize your twin
          </p>
        </div>

        {/* Card */}
        <div className="glass-panel p-8">
          {error && (
            <div className="mb-5 p-3 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-300 text-xs">
              {error}
            </div>
          )}

          <div className="space-y-4">
            <p className="text-xs text-slate-300">
              Choose the environmental areas you are most eager to explore:
            </p>

            <div className="space-y-2.5">
              {TOPICS.map((topic) => {
                const isSelected = selectedInterests.includes(topic.id);
                return (
                  <div
                    key={topic.id}
                    onClick={() => toggleInterest(topic.id)}
                    className={`p-3.5 rounded-xl border cursor-pointer flex items-center justify-between transition ${
                      isSelected
                        ? 'border-emerald-500 bg-emerald-950/40 text-white shadow-sm shadow-emerald-500/10'
                        : 'border-white/10 bg-slate-900/40 text-slate-400 hover:border-white/20'
                    }`}
                  >
                    <div>
                      <p className="text-sm font-bold font-heading text-slate-200">{topic.id}</p>
                      <p className="text-[11px] text-slate-400 mt-0.5">{topic.desc}</p>
                    </div>
                    <div
                      className={`w-5 h-5 rounded-full flex items-center justify-center border ${
                        isSelected ? 'bg-emerald-500 border-emerald-400 text-slate-950' : 'border-white/20'
                      }`}
                    >
                      {isSelected && <CheckCircle2 className="w-3.5 h-3.5" />}
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="pt-3">
              <button
                type="button"
                onClick={handleSubmit}
                disabled={loading}
                className="btn-primary w-full text-xs py-3"
              >
                {loading ? 'Initializing Twin...' : 'Launch Digital Twin'}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
