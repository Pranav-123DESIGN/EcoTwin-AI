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
      navigate('/student/dashboard');
    } catch (err) {
      setError(err.response?.data?.detail || 'Failed to update interests. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4 bg-[#F5F9F6]">
      <div className="w-full max-w-lg space-y-6">
        {/* Header */}
        <div className="text-center space-y-2">
          <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-gradient-to-tr from-[#16A34A] to-[#059669] p-0.5 shadow-md shadow-emerald-500/10 mb-2">
            <div className="w-full h-full bg-white rounded-[14px] flex items-center justify-center">
              <Leaf className="w-7 h-7 text-[#16A34A]" />
            </div>
          </div>
          <h1 className="text-2xl font-bold font-heading text-[#16352A]">
            Configure Your Digital Twin
          </h1>
          <p className="text-xs sm:text-sm text-[#527064]">
            Select your initial environmental focus areas to personalize your twin
          </p>
        </div>

        {/* Card */}
        <div className="bg-white rounded-3xl p-6 sm:p-8 border border-[#DCE9E1] shadow-xs">
          {error && (
            <div className="mb-5 p-3.5 rounded-2xl bg-rose-50 border border-rose-200 text-[#DC2626] text-xs">
              {error}
            </div>
          )}

          <div className="space-y-4">
            <p className="text-xs text-[#527064]">
              Choose the environmental areas you are most eager to explore:
            </p>

            <div className="space-y-2.5">
              {TOPICS.map((topic) => {
                const isSelected = selectedInterests.includes(topic.id);
                return (
                  <div
                    key={topic.id}
                    onClick={() => toggleInterest(topic.id)}
                    className={`p-4 rounded-2xl border cursor-pointer flex items-center justify-between transition ${
                      isSelected
                        ? 'border-[#16A34A] bg-[#F0FDF4] shadow-xs'
                        : 'border-[#DCE9E1] bg-white hover:border-[#16A34A]/40'
                    }`}
                  >
                    <div>
                      <p className="text-sm font-bold font-heading text-[#16352A]">{topic.id}</p>
                      <p className="text-[11px] text-[#527064] mt-0.5">{topic.desc}</p>
                    </div>
                    <div
                      className={`w-5 h-5 rounded-full flex items-center justify-center border ${
                        isSelected ? 'bg-[#16A34A] border-[#16A34A] text-white' : 'border-[#DCE9E1]'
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
                className="w-full py-3 rounded-xl bg-[#16A34A] hover:bg-[#15803D] text-white font-semibold text-xs shadow-xs disabled:opacity-50 transition"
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
