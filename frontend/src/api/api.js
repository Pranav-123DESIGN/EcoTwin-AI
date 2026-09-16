import client from './client';

export const authApi = {
  login: (data) => client.post('/auth/login', data),
  clerkLogin: (data) => client.post('/auth/clerk-login', data),
  register: (data) => client.post('/auth/register', data),
  getMe: () => client.get('/auth/me'),
};

export const twinApi = {
  getTwin: () => client.get('/twin/me'),
  getRecommendation: () => client.get('/twin/recommendation'),
  updateInterests: (interests) => client.put('/twin/interests', { interests }),
};

export const modulesApi = {
  getTopics: () => client.get('/topics'),
  getModules: (topicId) => client.get('/modules', { params: { topic_id: topicId } }),
  getModuleById: (id) => client.get(`/modules/${id}`),
  completeModule: (id, data) => client.post(`/modules/${id}/complete`, data),
};

export const gamesApi = {
  generateGame: (topicId, difficulty = 'intermediate') => 
    client.post('/games/generate', { topic_id: topicId, difficulty }),
  attemptGame: (gameId, choiceIndex) => 
    client.post(`/games/${gameId}/attempt`, { choice_index: choiceIndex }),
  getGameRound: (topicId, difficulty = 'intermediate') =>
    client.get('/games/round', { params: { topic_id: topicId, difficulty } }),
  submitGameRound: (topicId, difficulty, answers) =>
    client.post('/games/submit-round', { topic_id: topicId, difficulty, answers }),
};

export const quizApi = {
  generateQuiz: (topicId, difficulty = 'beginner') => 
    client.post('/quiz/generate', { topic_id: topicId, difficulty }),
  submitQuiz: (topicId, answers) => 
    client.post('/quiz/submit', { topic_id: topicId, answers }),
};

export const activitiesApi = {
  submitActivity: (formData) => 
    client.post('/activities', formData, {
      headers: { 'Content-Type': 'multipart/form-data' }
    }),
  getMyActivities: () => client.get('/activities/me'),
};

export const challengesApi = {
  getActiveChallenges: () => client.get('/challenges/active'),
  completeChallenge: (id) => client.post(`/challenges/${id}/complete`),
};

export const gamificationApi = {
  getBadges: () => client.get('/badges/me'),
  getLeaderboard: (scope = 'global') => client.get('/leaderboard', { params: { scope } }),
};

export const mentorApi = {
  sendMessage: (message) => client.post('/mentor/chat', { message }),
  getHistory: () => client.get('/mentor/history'),
};

export const teacherApi = {
  getDashboard: () => client.get('/teacher/dashboard'),
  getReviewQueue: (status = 'pending') => client.get('/teacher/activities', { params: { status } }),
  reviewActivity: (id, status, feedback) => 
    client.patch(`/teacher/activities/${id}`, { status, feedback }),
  getStudentDetails: (id) => client.get(`/teacher/students/${id}`),
  getPendingStudents: () => client.get('/teacher/pending-students'),
  approveStudent: (id) => client.put(`/teacher/approve-student/${id}`),
  rejectStudent: (id) => client.delete(`/teacher/reject-student/${id}`),
};
