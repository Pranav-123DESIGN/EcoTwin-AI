import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { SignIn } from '@clerk/clerk-react';
import { useAuth } from '../context/AuthContext';
import { soundFx } from '../utils/audioFx';
import {
  Leaf,
  Lock,
  Mail,
  User,
  ArrowRight,
  Sparkles,
  Zap,
  Globe,
  GraduationCap
} from 'lucide-react';

export const LoginPage = () => {
  const [authMode, setAuthMode] = useState('credentials'); // 'credentials' | 'google'
  const [isRegistering, setIsRegistering] = useState(false);

  // Form State
  const [name, setName] = useState('');
  const [email, setEmail] = useState('student@1gmail.com');
  const [password, setPassword] = useState('12345678');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const { login, register } = useAuth();
  const navigate = useNavigate();

  const handleCredentialsSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      soundFx.playDecision();
      if (isRegistering) {
        const newUser = await register(name || 'Eco Student', email, password, 'student', ['Waste Management', 'Water Conservation']);
        soundFx.playSuccess();
        navigate('/onboarding');
      } else {
        const loggedInUser = await login(email, password);
        soundFx.playSuccess();
        if (loggedInUser.role === 'teacher') {
          navigate('/teacher/dashboard');
        } else {
          navigate('/dashboard');
        }
      }
    } catch (err) {
      console.error('Login/Register error:', err);
      setError(
        err.response?.data?.detail ||
          (isRegistering
            ? 'Account registration failed. Please try a different email.'
            : 'Invalid credentials. Please verify your student email and password.')
      );
    } finally {
      setLoading(false);
    }
  };

  const handleQuickDemoStudent = async () => {
    soundFx.playTap();
    setEmail('student@1gmail.com');
    setPassword('12345678');
    setIsRegistering(false);
    setError('');
    setLoading(true);
    try {
      soundFx.playDecision();
      await login('student@1gmail.com', '12345678');
      soundFx.playSuccess();
      navigate('/dashboard');
    } catch (err) {
      console.error('Demo student login error:', err);
      setError('Could not connect to demo student profile.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4 py-12 bg-[#F5F9F6]">
      <div className="w-full max-w-md space-y-6">
        {/* Header */}
        <div className="text-center space-y-2">
          <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-gradient-to-tr from-[#16A34A] to-[#059669] p-0.5 shadow-md shadow-emerald-500/10 mb-1">
            <div className="w-full h-full bg-white rounded-[14px] flex items-center justify-center">
              <Leaf className="w-7 h-7 text-[#16A34A]" />
            </div>
          </div>
          <h1 className="text-2xl font-bold font-heading text-[#16352A]">Welcome to EcoTwin AI</h1>
          <p className="text-xs sm:text-sm text-[#527064]">
            Sign in to access your autonomous environmental digital twin
          </p>
        </div>

        {/* Tab Switcher: Direct Student Login vs Google SSO */}
        <div className="flex items-center p-1 bg-white border border-[#DCE9E1] rounded-2xl shadow-2xs">
          <button
            type="button"
            onClick={() => {
              soundFx.playTap();
              setAuthMode('credentials');
            }}
            className={`flex-1 py-2 rounded-xl text-xs font-semibold flex items-center justify-center gap-1.5 transition ${
              authMode === 'credentials'
                ? 'bg-[#16A34A] text-white shadow-xs'
                : 'text-[#527064] hover:text-[#16352A]'
            }`}
          >
            <GraduationCap className="w-3.5 h-3.5" />
            Student Account
          </button>

          <button
            type="button"
            onClick={() => {
              soundFx.playTap();
              setAuthMode('google');
            }}
            className={`flex-1 py-2 rounded-xl text-xs font-semibold flex items-center justify-center gap-1.5 transition ${
              authMode === 'google'
                ? 'bg-[#16A34A] text-white shadow-xs'
                : 'text-[#527064] hover:text-[#16352A]'
            }`}
          >
            <Globe className="w-3.5 h-3.5" />
            Google / SSO
          </button>
        </div>

        {/* Main Panel */}
        {authMode === 'credentials' ? (
          <div className="bg-white rounded-3xl p-6 sm:p-8 space-y-5 border border-[#DCE9E1] shadow-xs">
            {/* Quick 1-Click Demo Banner */}
            <div
              onClick={handleQuickDemoStudent}
              className="p-3.5 rounded-2xl bg-gradient-to-r from-[#F0FDF4] to-[#ECFDF5] border border-[#A7F3D0] cursor-pointer hover:border-[#16A34A] transition flex items-center justify-between group shadow-2xs"
            >
              <div className="flex items-center gap-2.5">
                <div className="w-7 h-7 rounded-xl bg-white flex items-center justify-center text-[#16A34A] shadow-2xs">
                  <Zap className="w-4 h-4 fill-[#16A34A]" />
                </div>
                <div>
                  <p className="text-xs font-bold text-[#16352A]">1-Click Demo Student Access</p>
                  <p className="text-[11px] text-[#527064]">student@1gmail.com • 12345678</p>
                </div>
              </div>
              <ArrowRight className="w-4 h-4 text-[#16A34A] group-hover:translate-x-0.5 transition" />
            </div>

            {/* Error Message */}
            {error && (
              <div className="p-3.5 rounded-2xl bg-rose-50 border border-rose-200 text-[#DC2626] text-xs">
                {error}
              </div>
            )}

            {/* Form */}
            <form onSubmit={handleCredentialsSubmit} className="space-y-4">
              {isRegistering && (
                <div>
                  <label className="block text-xs font-semibold text-[#16352A] uppercase tracking-wider mb-1.5">
                    Your Full Name
                  </label>
                  <div className="relative">
                    <User className="absolute left-3.5 top-3 w-4 h-4 text-[#527064]" />
                    <input
                      type="text"
                      required
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="e.g. Aria Sharma"
                      className="input-field pl-10 text-xs bg-[#F5F9F6] border-[#DCE9E1] focus:bg-white"
                    />
                  </div>
                </div>
              )}

              <div>
                <label className="block text-xs font-semibold text-[#16352A] uppercase tracking-wider mb-1.5">
                  Student Email
                </label>
                <div className="relative">
                  <Mail className="absolute left-3.5 top-3 w-4 h-4 text-[#527064]" />
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="student@1gmail.com"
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
                className="w-full py-3 rounded-xl bg-[#16A34A] hover:bg-[#15803D] text-white font-semibold text-xs mt-2 flex items-center justify-center gap-1.5 shadow-xs disabled:opacity-50 transition"
              >
                {loading ? (
                  <>
                    <Sparkles className="w-3.5 h-3.5 animate-spin" />
                    Authenticating Twin...
                  </>
                ) : isRegistering ? (
                  <>
                    Create Student Twin
                    <ArrowRight className="w-3.5 h-3.5" />
                  </>
                ) : (
                  <>
                    Sign In to Student Twin
                    <ArrowRight className="w-3.5 h-3.5" />
                  </>
                )}
              </button>
            </form>

            {/* Switch Sign In / Sign Up */}
            <div className="pt-2 text-center text-xs text-[#527064] border-t border-[#DCE9E1]">
              {isRegistering ? (
                <p>
                  Already have a student account?{' '}
                  <button
                    type="button"
                    onClick={() => {
                      soundFx.playTap();
                      setIsRegistering(false);
                      setError('');
                    }}
                    className="text-[#16A34A] font-semibold hover:underline"
                  >
                    Sign In Here
                  </button>
                </p>
              ) : (
                <p>
                  New to EcoTwin AI?{' '}
                  <button
                    type="button"
                    onClick={() => {
                      soundFx.playTap();
                      setIsRegistering(true);
                      setError('');
                    }}
                    className="text-[#16A34A] font-semibold hover:underline"
                  >
                    Create Free Student Account
                  </button>
                </p>
              )}
            </div>
          </div>
        ) : (
          /* Google / Clerk SSO Panel */
          <div className="flex flex-col items-center justify-center bg-white p-6 rounded-3xl border border-[#DCE9E1] shadow-xs">
            <SignIn routing="hash" />
          </div>
        )}

        {/* Footer Link to Teacher Login */}
        <div className="text-center space-y-1 pt-1">
          <p className="text-xs text-[#527064]">
            Are you a faculty member or instructor?{' '}
            <Link to="/teacher/login" className="text-[#0284C7] font-semibold hover:underline">
              Instructor Portal →
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
};
