import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { Leaf, Lock, Mail, ArrowRight } from 'lucide-react';

export const TeacherLoginPage = () => {
  const [email, setEmail] = useState('faculty@1gmail.com');
  const [password, setPassword] = useState('faculty1234');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const { login } = useAuth();
  const navigate = useNavigate();

  const handleLogin = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const user = await login(email, password);
      if (user.role === 'teacher') {
        navigate('/teacher/dashboard');
      } else {
        navigate('/dashboard');
      }
    } catch (err) {
      setError(err.response?.data?.detail || 'Login failed. Please check credentials.');
    } finally {
      setLoading(false);
    }
  };

  const handleQuickDemoFaculty = async () => {
    setEmail('faculty@1gmail.com');
    setPassword('faculty1234');
    setError('');
    setLoading(true);
    try {
      await login('faculty@1gmail.com', 'faculty1234');
      navigate('/teacher/dashboard');
    } catch (err) {
      setError('Could not connect to faculty profile.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4 bg-[#F5F9F6]">
      <div className="w-full max-w-md space-y-6">
        {/* Header */}
        <div className="text-center space-y-2">
          <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-gradient-to-tr from-indigo-600 to-blue-500 p-0.5 shadow-md shadow-indigo-500/10 mb-2">
            <div className="w-full h-full bg-white rounded-[14px] flex items-center justify-center">
              <Leaf className="w-7 h-7 text-indigo-600" />
            </div>
          </div>
          <h1 className="text-2xl font-bold font-heading text-[#16352A]">Instructor Login</h1>
          <p className="text-xs sm:text-sm text-[#527064]">Sign in to your EcoTwin AI dashboard</p>
        </div>

        {/* Card */}
        <div className="bg-white rounded-3xl p-6 sm:p-8 border border-[#DCE9E1] shadow-xs">
          {/* Quick 1-Click Demo Faculty Banner */}
          <div
            onClick={handleQuickDemoFaculty}
            className="p-3.5 mb-5 rounded-2xl bg-[#EEF2FF] border border-[#C7D2FE] cursor-pointer hover:border-indigo-500 transition flex items-center justify-between group shadow-2xs"
          >
            <div>
              <p className="text-xs font-bold text-indigo-900">1-Click Demo Faculty Access</p>
              <p className="text-[11px] text-indigo-700">faculty@1gmail.com • faculty1234</p>
            </div>
            <ArrowRight className="w-4 h-4 text-indigo-600 group-hover:translate-x-0.5 transition" />
          </div>

          {error && (
            <div className="mb-5 p-3.5 rounded-2xl bg-rose-50 border border-rose-200 text-[#DC2626] text-xs">
              {error}
            </div>
          )}

          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-[#16352A] uppercase tracking-wider mb-1.5">
                Email Address
              </label>
              <div className="relative">
                <Mail className="absolute left-3.5 top-3 w-4 h-4 text-[#527064]" />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="faculty@1gmail.com"
                  className="input-field pl-10 text-xs bg-[#F5F9F6] border-[#DCE9E1] focus:bg-white"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#16352A] uppercase tracking-wider mb-1.5">
                Password
              </label>
              <div className="relative">
                <Lock className="absolute left-3.5 top-3 w-4 h-4 text-[#527064]" />
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="input-field pl-10 text-xs bg-[#F5F9F6] border-[#DCE9E1] focus:bg-white"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 mt-2 rounded-xl text-xs font-semibold bg-indigo-600 hover:bg-indigo-700 text-white flex items-center justify-center gap-1.5 shadow-xs disabled:opacity-50 transition"
            >
              {loading ? 'Signing in...' : 'Sign In'}
              <ArrowRight className="w-4 h-4 ml-1" />
            </button>
          </form>
        </div>

        {/* Footer */}
        <p className="text-center text-xs text-[#527064]">
          Need an instructor account?{' '}
          <Link to="/teacher/register" className="text-indigo-600 font-semibold hover:underline">
            Register Here
          </Link>
        </p>
        
        <p className="text-center text-xs text-[#527064] mt-1">
          Are you a student?{' '}
          <Link to="/login" className="text-[#16A34A] font-semibold hover:underline">
            Go to Student Login
          </Link>
        </p>
      </div>
    </div>
  );
};
