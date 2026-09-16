import React, { useState } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { useAuth } from './context/AuthContext';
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

export const App = () => {
  const { user, digitalTwin, isAuthenticated, loading } = useAuth();
  const [isSimulatorOpen, setIsSimulatorOpen] = useState(false);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#F5F9F6]">
        <div className="w-8 h-8 border-2 border-emerald-600 border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  return (
    <ToastProvider>
      <div className="min-h-screen flex flex-col bg-[#F5F9F6] text-[#16352A] selection:bg-emerald-600 selection:text-white">
        <Navbar onOpenSimulator={() => setIsSimulatorOpen(true)} />

        <div className="flex-1 flex max-w-7xl w-full mx-auto">

          {isAuthenticated && <Sidebar />}

          <main className={`flex-1 p-4 sm:p-6 lg:p-8 ${isAuthenticated ? 'overflow-y-auto' : ''}`}>
            <Routes>
              {/* Root Route Redirect */}
              <Route
                path="/"
                element={
                  isAuthenticated ? (
                    user?.role === 'teacher' ? (
                      <Navigate to="/teacher/dashboard" replace />
                    ) : (
                      digitalTwin?.interests?.length === 0 ? (
                        <Navigate to="/onboarding" replace />
                      ) : (
                        <Navigate to="/dashboard" replace />
                      )
                    )
                  ) : (
                    <Navigate to="/login" replace />
                  )
                }
              />

              {/* Public Auth Routes */}
              <Route
                path="/login"
                element={
                  isAuthenticated ? (
                    <Navigate to={user?.role === 'teacher' ? '/teacher/dashboard' : (digitalTwin?.interests?.length === 0 ? '/onboarding' : '/dashboard')} replace />
                  ) : (
                    <LoginPage />
                  )
                }
              />
              <Route
                path="/teacher/login"
                element={
                  isAuthenticated ? (
                    <Navigate to={user?.role === 'teacher' ? '/teacher/dashboard' : '/dashboard'} replace />
                  ) : (
                    <TeacherLoginPage />
                  )
                }
              />
              <Route
                path="/teacher/register"
                element={
                  isAuthenticated ? (
                    <Navigate to={user?.role === 'teacher' ? '/teacher/dashboard' : '/dashboard'} replace />
                  ) : (
                    <TeacherRegisterPage />
                  )
                }
              />
              <Route
                path="/onboarding"
                element={
                  isAuthenticated && user?.role === 'student' ? (
                    digitalTwin?.interests?.length > 0 ? (
                      <Navigate to="/dashboard" replace />
                    ) : (
                      <OnboardingPage />
                    )
                  ) : (
                    <Navigate to="/login" replace />
                  )
                }
              />

              {/* Student Protected Routes */}
              <Route
                path="/dashboard"
                element={
                  <ProtectedRoute allowedRole="student">
                    <DashboardPage />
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

              {/* Fallback */}
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </main>
        </div>

        {/* Global Floating AI Eco Mentor Drawer */}
        <FloatingMentorDrawer />

        {/* Global What-If Simulator Modal */}
        <EcoSimulatorModal
          isOpen={isSimulatorOpen}
          onClose={() => setIsSimulatorOpen(false)}
          currentTwin={digitalTwin}
        />

        {/* Mobile Bottom App Navigation */}
        <MobileBottomNav />
      </div>
    </ToastProvider>
  );
};
