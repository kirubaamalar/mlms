import axios from 'axios';

const API = axios.create({
  baseURL: 'http://localhost:5000',
  withCredentials: true,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Auth
export const login = (data) => API.post('/login', data);
export const register = (formData) =>
  API.post('/register', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  });
export const logout = () => API.post('/logout');
export const getMe = () => API.get('/auth/me');
export const updateProfile = (data) => API.put('/auth/profile', data);

// Dashboard
export const getDashboard = () => API.get('/dashboard');

// Expenses
export const addExpense = (data) => API.post('/expenses', data);
export const getTodayExpenses = () => API.get('/expenses/today');
export const getMonthExpenses = () => API.get('/expenses/month');
export const getCategorySummary = () => API.get('/expenses/category-summary');
export const getDailySummary = () => API.get('/expenses/daily-summary');
export const deleteExpense = (id) => API.delete(`/expenses/${id}`);

// Time Log
export const addTimeLog = (data) => API.post('/time-log', data);
export const getTodayTime = () => API.get('/time-log/today');
export const getWeeklyTime = () => API.get('/time-log/weekly');

// Meals
export const saveMeals = (data) => API.post('/meals', data);
export const getTodayMeals = () => API.get('/meals/today');

// Tasks
export const addTask = (data) => API.post('/tasks', data);
export const getTodayTasks = () => API.get('/tasks/today');
export const getTaskCompletion = () => API.get('/tasks/completion');
export const deleteTask = (id) => API.delete(`/tasks/${id}`);

// Analysis
export const getMonthlyAnalysis = () => API.get('/analysis/monthly');

// Notifications
export const checkNotifications = () => API.get('/notifications/check');

// Export
export const exportPDF = () =>
  API.get('/export/pdf', { responseType: 'blob' });

// Helper: get profile image URL
export const getProfileImageUrl = (filename) =>
  filename ? `http://localhost:5000/uploads/${filename}` : null;

export default API;
