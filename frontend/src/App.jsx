import React, { useState } from 'react';
import { Routes, Route, Navigate, Link, useLocation } from 'react-router-dom';
import { useAuth } from './context/AuthContext';
import { getStoredAuth, isAuthRoutePath } from './api/client';
import { ToastProvider } from './context/ToastContext';
import { Navbar } from './components/layout/Navbar';
import { Sidebar } from './components/layout/Sidebar';
import { MobileBottomNav } from './components/layout/MobileBottomNav';
import { ProtectedRoute } from './components/layout/ProtectedRoute';
import { FloatingMentorDrawer } from './components/mentor/FloatingMentorDrawer';
import { EcoSimulatorModal } from './components/ecoScore/EcoSimulatorModal';

import { LoginPage } from './pages/LoginPage';
import { OnboardingPage } from './pages/OnboardingPage';
import { DashboardPage } from './pages/DashboardPage';
import { LearningModulesPage } from './pages/LearningModulesPage';
import { GamesPage } from './pages/GamesPage';
import { QuizPage } from './pages/QuizPage';
import { ActivitiesPage } from './pages/ActivitiesPage';
import { ChallengesPage } from './pages/ChallengesPage';
import { LeaderboardPage } from './pages/LeaderboardPage';
import { ProfilePage } from './pages/ProfilePage';
import { MentorChatPage } from './pages/MentorChatPage';

import { TeacherDashboardPage } from './pages/teacher/TeacherDashboardPage';
import { ActivityReviewPage } from './pages/teacher/ActivityReviewPage';
import { StudentDetailPage } from './pages/teacher/StudentDetailPage';
import { TeacherLoginPage } from './pages/teacher/TeacherLoginPage';
import { TeacherRegisterPage } from './pages/teacher/TeacherRegisterPage';

const UnknownRouteFallback = ({ isAuthenticated, user }) => {
  const homePath =
    isAuthenticated && user?.role === 'teacher'
      ? '/teacher/dashboard'
      : isAuthenticated && user?.role === 'student'
      ? '/student/dashboard'
      : '/login';

  const homeLabel =
    isAuthenticated && user?.role === 'teacher'
      ? 'Return to Teacher Dashboard'
      : isAuthenticated && user?.role === 'student'
      ? 'Return to Student Dashboard'
      : 'Go to Student Login';

  return (
    <div className="min-h-[60vh] flex items-center justify-center p-4">
      <div className="w-full max-w-md bg-white rounded-3xl p-8 border border-[#DCE9E1] shadow-xs text-center space-y-4">
        <span className="inline-block px-3 py-1 rounded-full text-[11px] font-bold bg-[#F5F9F6] text-[#527064] border border-[#DCE9E1]">
          404 • Route Not Found
        </span>
        <h1 className="text-xl font-bold font-heading text-[#16352A]">Page Not Found</h1>
        <p className="text-xs text-[#527064]">
          The URL you requested does not match any Student or Faculty route.
        </p>
        <Link
          to={homePath}
          className="inline-flex items-center justify-center px-5 py-2.5 rounded-xl bg-[#16A34A] hover:bg-[#15803D] text-white text-xs font-semibold transition shadow-xs"
        >
          {homeLabel}
        </Link>
      </div>
    </div>
  );
};

export const App = () => {
  const { user, digitalTwin, isAuthenticated, loading } = useAuth();
  const [isSimulatorOpen, setIsSimulatorOpen] = useState(false);
  const location = useLocation();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#F5F9F6]">
        <div className="w-8 h-8 border-2 border-emerald-600 border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  const isAuthPage = isAuthRoutePath(location.pathname);
  const hasStudentSession = isAuthenticated && user?.role === 'student' && !!getStoredAuth('student');
  const hasTeacherSession = isAuthenticated && user?.role === 'teacher' && !!getStoredAuth('teacher');

  const showAppNavigation = isAuthenticated && !isAuthPage;

  return (
    <ToastProvider>
      <div className="min-h-screen flex flex-col bg-[#F5F9F6] text-[#16352A] selection:bg-emerald-600 selection:text-white">
        <Navbar onOpenSimulator={() => setIsSimulatorOpen(true)} />

        <div className="flex-1 flex max-w-7xl w-full mx-auto">
          {showAppNavigation && <Sidebar />}

          <main className={`flex-1 p-4 sm:p-6 lg:p-8 ${showAppNavigation ? 'overflow-y-auto' : ''}`}>
            <Routes>
              {/* Root Route Redirect */}
              <Route
                path="/"
                element={
                  hasTeacherSession ? (
                    <Navigate to="/teacher/dashboard" replace />
                  ) : hasStudentSession ? (
                    digitalTwin?.interests?.length === 0 ? (
                      <Navigate to="/onboarding" replace />
                    ) : (
                      <Navigate to="/student/dashboard" replace />
                    )
                  ) : (
                    <Navigate to="/login" replace />
                  )
                }
              />

              {/* Independent Student Auth Route */}
              <Route
                path="/login"
                element={
                  hasStudentSession ? (
                    digitalTwin?.interests?.length === 0 ? (
                      <Navigate to="/onboarding" replace />
                    ) : (
                      <Navigate to="/student/dashboard" replace />
                    )
                  ) : (
                    <LoginPage />
                  )
                }
              />

              {/* Independent Teacher Auth Routes */}
              <Route
                path="/teacher/login"
                element={
                  hasTeacherSession ? (
                    <Navigate to="/teacher/dashboard" replace />
                  ) : (
                    <TeacherLoginPage />
                  )
                }
              />
              <Route
                path="/teacher/register"
                element={
                  hasTeacherSession ? (
                    <Navigate to="/teacher/dashboard" replace />
                  ) : (
                    <TeacherRegisterPage />
                  )
                }
              />

              {/* Student Onboarding */}
              <Route
                path="/onboarding"
                element={
                  <ProtectedRoute allowedRole="student">
                    {digitalTwin?.interests?.length > 0 ? (
                      <Navigate to="/student/dashboard" replace />
                    ) : (
                      <OnboardingPage />
                    )}
                  </ProtectedRoute>
                }
              />

              {/* Student Protected Routes */}
              <Route
                path="/student/dashboard"
                element={
                  <ProtectedRoute allowedRole="student">
                    <DashboardPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/dashboard"
                element={
                  <ProtectedRoute allowedRole="student">
                    <Navigate to="/student/dashboard" replace />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/learn"
                element={
                  <ProtectedRoute allowedRole="student">
                    <LearningModulesPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/modules"
                element={
                  <ProtectedRoute allowedRole="student">
                    <LearningModulesPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/games"
                element={
                  <ProtectedRoute allowedRole="student">
                    <GamesPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/quiz"
                element={
                  <ProtectedRoute allowedRole="student">
                    <QuizPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/activities"
                element={
                  <ProtectedRoute allowedRole="student">
                    <ActivitiesPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/challenges"
                element={
                  <ProtectedRoute allowedRole="student">
                    <ChallengesPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/leaderboard"
                element={
                  <ProtectedRoute allowedRole="student">
                    <LeaderboardPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/profile"
                element={
                  <ProtectedRoute allowedRole="student">
                    <ProfilePage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/mentor"
                element={
                  <ProtectedRoute allowedRole="student">
                    <MentorChatPage />
                  </ProtectedRoute>
                }
              />

              {/* Teacher Protected Routes */}
              <Route
                path="/teacher/dashboard"
                element={
                  <ProtectedRoute allowedRole="teacher">
                    <TeacherDashboardPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/teacher/review"
                element={
                  <ProtectedRoute allowedRole="teacher">
                    <ActivityReviewPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/teacher/student/:id"
                element={
                  <ProtectedRoute allowedRole="teacher">
                    <StudentDetailPage />
                  </ProtectedRoute>
                }
              />

              {/* Role-safe Unknown Route Fallback */}
              <Route
                path="*"
                element={<UnknownRouteFallback isAuthenticated={isAuthenticated} user={user} />}
              />
            </Routes>
          </main>
        </div>

        {/* Global Floating AI Eco Mentor Drawer */}
        {showAppNavigation && <FloatingMentorDrawer />}

        {/* Global What-If Simulator Modal */}
        <EcoSimulatorModal
          isOpen={isSimulatorOpen}
          onClose={() => setIsSimulatorOpen(false)}
          currentTwin={digitalTwin}
        />

        {/* Mobile Bottom App Navigation */}
        {showAppNavigation && <MobileBottomNav />}
      </div>
    </ToastProvider>
  );
};
