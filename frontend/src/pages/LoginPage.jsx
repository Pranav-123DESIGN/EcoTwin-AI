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
    <div className="min-h-screen flex items-center justify-center p-4 py-8">
      <div className="w-full max-w-md space-y-5">
        {/* Header */}
        <div className="text-center space-y-2">
          <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-gradient-to-tr from-emerald-600 to-teal-400 p-0.5 shadow-xl shadow-emerald-500/20 mb-1">
            <div className="w-full h-full bg-slate-950 rounded-[14px] flex items-center justify-center">
              <Leaf className="w-7 h-7 text-emerald-400" />
            </div>
          </div>
          <h1 className="text-2xl font-bold font-heading text-white">Welcome to EcoTwin AI</h1>
          <p className="text-xs text-slate-400">
            Sign in to access your autonomous environmental digital twin
          </p>
        </div>

        {/* Tab Switcher: Direct Student Login vs Google SSO */}
        <div className="flex items-center p-1 bg-slate-950/80 border border-white/10 rounded-2xl">
          <button
            type="button"
            onClick={() => {
              soundFx.playTap();
              setAuthMode('credentials');
            }}
            className={`flex-1 py-2 rounded-xl text-xs font-semibold flex items-center justify-center gap-1.5 transition ${
              authMode === 'credentials'
                ? 'bg-emerald-500 text-slate-950 shadow-md shadow-emerald-500/20'
                : 'text-slate-400 hover:text-white'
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
                ? 'bg-emerald-500 text-slate-950 shadow-md shadow-emerald-500/20'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            <Globe className="w-3.5 h-3.5" />
            Google / SSO
          </button>
        </div>

        {/* Main Panel */}
        {authMode === 'credentials' ? (
          <div className="glass-panel p-6 sm:p-7 space-y-4 border-emerald-500/30">
            {/* Quick 1-Click Demo Banner */}
            <div
              onClick={handleQuickDemoStudent}
              className="p-3 rounded-xl bg-gradient-to-r from-emerald-950/50 via-teal-950/30 to-slate-900 border border-emerald-500/30 cursor-pointer hover:border-emerald-400 transition flex items-center justify-between group"
            >
              <div className="flex items-center gap-2.5">
                <div className="w-7 h-7 rounded-lg bg-emerald-500/20 flex items-center justify-center text-emerald-400">
                  <Zap className="w-4 h-4" />
                </div>
                <div>
                  <p className="text-xs font-bold text-emerald-300">1-Click Demo Student Access</p>
                  <p className="text-[11px] text-slate-400">student@1gmail.com • 12345678</p>
                </div>
              </div>
              <ArrowRight className="w-4 h-4 text-emerald-400 group-hover:translate-x-0.5 transition" />
            </div>

            {/* Error Message */}
            {error && (
              <div className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-300 text-xs">
                {error}
              </div>
            )}

            {/* Form */}
            <form onSubmit={handleCredentialsSubmit} className="space-y-3.5">
              {isRegistering && (
                <div>
                  <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1">
                    Your Full Name
                  </label>
                  <div className="relative">
                    <User className="absolute left-3.5 top-3 w-4 h-4 text-slate-500" />
                    <input
                      type="text"
                      required
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="e.g. Aria Sharma"
                      className="input-field pl-10 text-xs"
                    />
                  </div>
                </div>
              )}

              <div>
                <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1">
                  Student Email
                </label>
                <div className="relative">
                  <Mail className="absolute left-3.5 top-3 w-4 h-4 text-slate-500" />
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="student@ecotwin.ai"
                    className="input-field pl-10 text-xs"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1">
                  Password
                </label>
                <div className="relative">
                  <Lock className="absolute left-3.5 top-3 w-4 h-4 text-slate-500" />
                  <input
                    type="password"
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    className="input-field pl-10 text-xs"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="btn-primary w-full py-2.5 text-xs mt-2 flex items-center justify-center gap-1.5 shadow-lg shadow-emerald-500/20"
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
            <div className="pt-2 text-center text-xs text-slate-400 border-t border-white/5">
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
                    className="text-emerald-400 font-semibold hover:underline"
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
                    className="text-emerald-400 font-semibold hover:underline"
                  >
                    Create Free Student Account
                  </button>
                </p>
              )}
            </div>
          </div>
        ) : (
          /* Google / Clerk SSO Panel */
          <div className="flex flex-col items-center justify-center">
            <SignIn routing="hash" />
          </div>
        )}

        {/* Footer Link to Teacher Login */}
        <div className="text-center space-y-1 pt-1">
          <p className="text-xs text-slate-400">
            Are you a faculty member or instructor?{' '}
            <Link to="/teacher/login" className="text-indigo-400 font-semibold hover:underline">
              Instructor Portal →
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
};
