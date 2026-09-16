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
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold font-heading text-white flex items-center gap-2">
            <BarChart3 className="w-7 h-7 text-indigo-400" />
            Instructor Analytics Console
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            Real-time cohort telemetry and weak-topic diagnostics aggregated from student digital twins.
          </p>
        </div>

        <Link
          to="/teacher/review"
          onClick={() => soundFx.playTap()}
          className="btn-primary text-xs py-2.5 px-4 flex items-center gap-2 bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 shadow-lg shadow-indigo-950/40"
        >
          <CheckSquare className="w-4 h-4" />
          <span>Review Submissions ({pending_activities_count})</span>
        </Link>
      </div>

      {/* Aggregate KPI Cards with Neon Gradient Accents */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="glass-panel p-6 space-y-2 border-indigo-500/30 bg-gradient-to-b from-indigo-950/20 to-transparent">
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-xs font-semibold uppercase tracking-wider">Total Enrolled</span>
            <Users className="w-4 h-4 text-indigo-400" />
          </div>
          <p className="text-3xl font-extrabold font-heading text-white">{total_students}</p>
          <p className="text-[11px] text-slate-400">Active student digital twins</p>
        </div>

        <div className="glass-panel p-6 space-y-2 border-teal-500/30 bg-gradient-to-b from-teal-950/20 to-transparent">
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-xs font-semibold uppercase tracking-wider">Cohort Avg Eco Impact</span>
            <TrendingUp className="w-4 h-4 text-teal-400" />
          </div>
          <p className="text-3xl font-extrabold font-heading text-teal-400">{avg_eco_impact}/100</p>
          <p className="text-[11px] text-slate-400">Class-wide composite metric</p>
        </div>

        <div className="glass-panel p-6 space-y-2 border-amber-500/30 bg-gradient-to-b from-amber-950/20 to-transparent">
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-xs font-semibold uppercase tracking-wider">Pending Action Proofs</span>
            <CheckSquare className="w-4 h-4 text-amber-400" />
          </div>
          <p className="text-3xl font-extrabold font-heading text-amber-400">
            {pending_activities_count}
          </p>
          <p className="text-[11px] text-slate-400">Awaiting instructor verification</p>
        </div>
      </div>

      {/* Pending Account Approvals */}
      {pendingStudents.length > 0 && (
        <div className="glass-panel p-6 border-indigo-500/50">
          <h3 className="text-sm font-bold font-heading text-white flex items-center gap-2 mb-4">
            <Users className="w-4 h-4 text-indigo-400" />
            Pending Student Approvals ({pendingStudents.length})
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
            {pendingStudents.map(student => (
              <div key={student.id} className="bg-slate-900/50 p-4 rounded-xl border border-white/10 flex flex-col justify-between">
                <div>
                  <p className="font-bold text-slate-200">{student.name}</p>
                  <p className="text-xs text-slate-400">{student.email}</p>
                  <p className="text-[10px] text-slate-500 mt-1">Joined: {new Date(student.created_at).toLocaleDateString()}</p>
                </div>
                <div className="mt-4 flex gap-2">
                  <button 
                    onClick={() => handleApprove(student.id)}
                    className="btn-primary py-1.5 px-3 text-xs flex-1 justify-center"
                  >
                    Approve
                  </button>
                  <button 
                    onClick={() => handleReject(student.id)}
                    className="py-1.5 px-3 text-xs flex-1 justify-center rounded-xl bg-red-500/10 text-red-500 hover:bg-red-500/20 transition-all font-medium border border-red-500/20"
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
        <div className="lg:col-span-7 glass-panel p-6 space-y-4">
          <div className="flex items-center justify-between border-b border-white/5 pb-3">
            <div>
              <h3 className="text-sm font-bold font-heading text-white flex items-center gap-2">
                <AlertTriangle className="w-4 h-4 text-amber-400" />
                Cohort Weak-Topic Diagnostics (&lt;50% Mastery)
              </h3>
              <p className="text-xs text-slate-400 mt-0.5">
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
        <div className="lg:col-span-5 glass-panel p-6 space-y-4">
          <div className="flex items-center justify-between border-b border-white/5 pb-3">
            <h3 className="text-sm font-bold font-heading text-white flex items-center gap-2">
              <Award className="w-4 h-4 text-amber-400" />
              Student Performance Standings
            </h3>
            <span className="text-xs text-slate-500">Live Telemetry</span>
          </div>

          {/* Search box */}
          <div className="relative">
            <Search className="absolute left-3 top-2.5 w-3.5 h-3.5 text-slate-500" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Filter by student name..."
              className="input-field text-xs pl-9 py-2"
            />
          </div>

          <div className="divide-y divide-white/5 max-h-72 overflow-y-auto pr-1">
            {filteredStudents.map((student) => (
              <div
                key={student.student_id}
                className="py-3 flex items-center justify-between hover:bg-white/5 px-2 rounded-lg transition"
              >
                <div className="flex items-center gap-3">
                  <span className="w-5 text-center text-xs font-bold text-amber-400">
                    #{student.rank}
                  </span>
                  <div>
                    <Link
                      to={`/teacher/student/${student.student_id}`}
                      onClick={() => soundFx.playTap()}
                      className="text-xs font-bold text-slate-200 hover:text-indigo-400 flex items-center gap-1"
                    >
                      <span>{student.name}</span>
                      <ExternalLink className="w-3 h-3 text-slate-500" />
                    </Link>
                    <p className="text-[10px] text-slate-400">Level {student.level} Eco Scout</p>
                  </div>
                </div>

                <div className="text-right">
                  <span className="text-xs font-bold text-amber-400 flex items-center gap-1 font-heading">
                    <Zap className="w-3 h-3 fill-amber-400" /> {student.points} pts
                  </span>
                  <p className="text-[10px] text-teal-400">{student.eco_impact_score}/100 Impact</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
