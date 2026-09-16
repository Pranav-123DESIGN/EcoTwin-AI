import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { teacherApi } from '../../api/api';
import { soundFx } from '../../utils/audioFx';
import { ClassWeakTopicsBar } from '../../components/charts/ClassWeakTopicsBar';
import {
  BarChart3,
  Users,
  CheckSquare,
  TrendingUp,
  AlertTriangle,
  Award,
  Zap,
  ExternalLink,
  Search,
  BookOpen
} from 'lucide-react';

export const TeacherDashboardPage = () => {
  const [data, setData] = useState(null);
  const [pendingStudents, setPendingStudents] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [loading, setLoading] = useState(true);

  const fetchPendingStudents = async () => {
    try {
      const res = await teacherApi.getPendingStudents();
      setPendingStudents(res.data);
    } catch (err) {
      console.error('Failed to load pending students:', err);
    }
  };

  useEffect(() => {
    const fetchDashboard = async () => {
      try {
        const res = await teacherApi.getDashboard();
        setData(res.data);
        await fetchPendingStudents();
      } catch (err) {
        console.error('Failed to load teacher dashboard:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchDashboard();
  }, []);

  const handleApprove = async (id) => {
    soundFx.playSuccess();
    // Optimistically remove from pending list
    setPendingStudents(prev => prev.filter(s => s.id !== id));
    try {
      await teacherApi.approveStudent(id);
      await fetchPendingStudents();
    } catch (err) {
      console.error('Failed to approve student', err);
      await fetchPendingStudents();
      alert('Failed to approve student. Please try again.');
    }
  };

  const handleReject = async (id) => {
    soundFx.playTap();
    // Optimistically remove from pending list
    setPendingStudents(prev => prev.filter(s => s.id !== id));
    try {
      await teacherApi.rejectStudent(id);
      await fetchPendingStudents();
    } catch (err) {
      console.error('Failed to reject student', err);
      await fetchPendingStudents();
      alert('Failed to reject student. Please try again.');
    }
  };


  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="w-8 h-8 border-2 border-indigo-500 border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  const {
    total_students = 0,
    avg_eco_impact = 0,
    pending_activities_count = 0,
    weak_topic_distribution = {},
    top_students = [],
  } = data || {};

  const filteredStudents = top_students.filter((s) =>
    s.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="space-y-6 pb-20 md:pb-12">
      {/* Header Banner */}
      <div className="p-6 rounded-3xl bg-gradient-to-r from-[#EEF2FF] to-[#E0E7FF] border border-[#C7D2FE] shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-white text-indigo-700 border border-indigo-200 mb-2 shadow-2xs">
            <BarChart3 className="w-3.5 h-3.5 text-indigo-600" />
            <span>Faculty Command Deck</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold font-heading text-[#16352A] flex items-center gap-2.5">
            Instructor Analytics Console
          </h1>
          <p className="text-xs sm:text-sm text-[#527064] mt-1 max-w-2xl">
            Real-time cohort telemetry and weak-topic diagnostics aggregated from student digital twins.
          </p>
        </div>

        <Link
          to="/teacher/review"
          onClick={() => soundFx.playTap()}
          className="py-2.5 px-4 rounded-xl text-xs font-semibold bg-indigo-600 hover:bg-indigo-700 text-white flex items-center gap-2 shadow-xs transition"
        >
          <CheckSquare className="w-4 h-4" />
          <span>Review Submissions ({pending_activities_count})</span>
        </Link>
      </div>

      {/* Aggregate KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
        <div className="bg-white rounded-3xl p-6 space-y-2 border border-[#DCE9E1] shadow-xs">
          <div className="flex items-center justify-between text-[#527064]">
            <span className="text-xs font-semibold uppercase tracking-wider">Total Enrolled</span>
            <Users className="w-4 h-4 text-indigo-600" />
          </div>
          <p className="text-3xl font-extrabold font-heading text-[#16352A]">{total_students}</p>
          <p className="text-[11px] text-[#527064]">Active student digital twins</p>
        </div>

        <div className="bg-white rounded-3xl p-6 space-y-2 border border-[#DCE9E1] shadow-xs">
          <div className="flex items-center justify-between text-[#527064]">
            <span className="text-xs font-semibold uppercase tracking-wider">Cohort Avg Eco Impact</span>
            <TrendingUp className="w-4 h-4 text-[#059669]" />
          </div>
          <p className="text-3xl font-extrabold font-heading text-[#059669]">{avg_eco_impact}/100</p>
          <p className="text-[11px] text-[#527064]">Class-wide composite metric</p>
        </div>

        <div className="bg-white rounded-3xl p-6 space-y-2 border border-[#DCE9E1] shadow-xs">
          <div className="flex items-center justify-between text-[#527064]">
            <span className="text-xs font-semibold uppercase tracking-wider">Pending Action Proofs</span>
            <CheckSquare className="w-4 h-4 text-[#D97706]" />
          </div>
          <p className="text-3xl font-extrabold font-heading text-[#D97706]">
            {pending_activities_count}
          </p>
          <p className="text-[11px] text-[#527064]">Awaiting instructor verification</p>
        </div>
      </div>

      {/* Pending Account Approvals */}
      {pendingStudents.length > 0 && (
        <div className="bg-white rounded-3xl p-6 sm:p-7 border border-[#C7D2FE] shadow-xs space-y-4">
          <h3 className="text-sm font-bold font-heading text-[#16352A] flex items-center gap-2">
            <Users className="w-4 h-4 text-indigo-600" />
            Pending Student Registrations ({pendingStudents.length})
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
            {pendingStudents.map(student => (
              <div key={student.id} className="bg-[#F5F9F6] p-4 rounded-2xl border border-[#DCE9E1] flex flex-col justify-between">
                <div>
                  <p className="font-bold text-[#16352A] text-sm">{student.name}</p>
                  <p className="text-xs text-[#527064]">{student.email}</p>
                  <p className="text-[10px] text-[#527064] mt-1">Joined: {new Date(student.created_at).toLocaleDateString()}</p>
                </div>
                <div className="mt-4 flex gap-2">
                  <button 
                    onClick={() => handleApprove(student.id)}
                    className="py-1.5 px-3 rounded-xl bg-[#16A34A] hover:bg-[#15803D] text-white text-xs font-semibold flex-1 justify-center shadow-xs transition"
                  >
                    Approve
                  </button>
                  <button 
                    onClick={() => handleReject(student.id)}
                    className="py-1.5 px-3 rounded-xl bg-rose-50 text-[#DC2626] hover:bg-rose-100 transition text-xs font-semibold flex-1 justify-center border border-rose-200"
                  >
                    Reject
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Analytics Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left: Interactive Bar Chart for Weak-Topic Distribution */}
        <div className="lg:col-span-7 bg-white rounded-3xl p-6 space-y-4 border border-[#DCE9E1] shadow-xs">
          <div className="flex items-center justify-between border-b border-[#DCE9E1] pb-3">
            <div>
              <h3 className="text-sm font-bold font-heading text-[#16352A] flex items-center gap-2">
                <AlertTriangle className="w-4 h-4 text-[#D97706]" />
                Cohort Weak-Topic Diagnostics (&lt;50% Mastery)
              </h3>
              <p className="text-xs text-[#527064] mt-0.5">
                Identifies curriculum modules where targeted intervention will produce highest impact
              </p>
            </div>
          </div>

          <ClassWeakTopicsBar
            distribution={weak_topic_distribution}
            totalStudents={total_students}
          />
        </div>

        {/* Right: Top Performing Students & Search */}
        <div className="lg:col-span-5 bg-white rounded-3xl p-6 space-y-4 border border-[#DCE9E1] shadow-xs">
          <div className="flex items-center justify-between border-b border-[#DCE9E1] pb-3">
            <h3 className="text-sm font-bold font-heading text-[#16352A] flex items-center gap-2">
              <Award className="w-4 h-4 text-[#D97706]" />
              Student Performance Standings
            </h3>
            <span className="text-xs text-[#527064]">Live Telemetry</span>
          </div>

          {/* Search box */}
          <div className="relative">
            <Search className="absolute left-3 top-2.5 w-3.5 h-3.5 text-[#527064]" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Filter by student name..."
              className="input-field text-xs pl-9 py-2 bg-[#F5F9F6] border-[#DCE9E1] focus:bg-white"
            />
          </div>

          <div className="divide-y divide-[#DCE9E1] max-h-72 overflow-y-auto pr-1">
            {filteredStudents.map((student) => (
              <div
                key={student.student_id}
                className="py-3 flex items-center justify-between hover:bg-[#F5F9F6] px-2 rounded-xl transition"
              >
                <div className="flex items-center gap-3">
                  <span className="w-6 text-center text-xs font-bold text-[#D97706]">
                    #{student.rank}
                  </span>
                  <div>
                    <Link
                      to={`/teacher/student/${student.student_id}`}
                      onClick={() => soundFx.playTap()}
                      className="text-xs font-bold text-[#16352A] hover:text-indigo-600 flex items-center gap-1"
                    >
                      <span>{student.name}</span>
                      <ExternalLink className="w-3 h-3 text-[#527064]" />
                    </Link>
                    <p className="text-[10px] text-[#527064]">Level {student.level} Eco Scout</p>
                  </div>
                </div>

                <div className="text-right">
                  <span className="text-xs font-bold text-[#D97706] flex items-center gap-1 font-heading">
                    <Zap className="w-3 h-3 fill-[#D97706]" /> {student.points} pts
                  </span>
                  <p className="text-[10px] text-[#059669] font-medium">{student.eco_impact_score}/100 Impact</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
