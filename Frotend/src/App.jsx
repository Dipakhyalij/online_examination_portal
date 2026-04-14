import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import './App.css';

// Import Components
import Navbar from './components/Navbar';
import Footer from './components/Footer';

// Import Pages
import Login from './pages/Login';
import Register from './pages/Register';
import Dashboard from './pages/Dashboard';
import ExamList from './pages/ExamList';
import TakeExam from './pages/TakeExam';
import Result from './pages/Result';
import AdminDashboard from './pages/AdminDashboard';
import CreateExam from './pages/CreateExam';
import AddQuestions from './pages/AddQuestions';

// Helper functions
const isAuthenticated = () => {
  return localStorage.getItem('token') !== null;
};

const getUserRole = () => {
  return localStorage.getItem('userRole');
};

// Protected Route Component
const ProtectedRoute = ({ children, allowedRole }) => {
  if (!isAuthenticated()) {
    return <Navigate to="/login" replace />;
  }
  
  if (allowedRole && getUserRole() !== allowedRole) {
    return <Navigate to="/dashboard" replace />;
  }
  
  return children;
};

function App() {
  return (
    <Router>
      <div className="App">
        <Navbar />
        <main className="main-content">
          <div className="content-container">
            <Routes>
              {/* Public Routes */}
              <Route path="/login" element={<Login />} />
              <Route path="/register" element={<Register />} />
              
              {/* Student Routes - Protected */}
              <Route path="/dashboard" element={
                <ProtectedRoute>
                  <Dashboard />
                </ProtectedRoute>
              } />
              <Route path="/exams" element={
                <ProtectedRoute>
                  <ExamList />
                </ProtectedRoute>
              } />
              <Route path="/take-exam/:examId" element={
                <ProtectedRoute>
                  <TakeExam />
                </ProtectedRoute>
              } />
              <Route path="/result/:resultId" element={
                <ProtectedRoute>
                  <Result />
                </ProtectedRoute>
              } />
              
              {/* Admin Routes - Protected with Admin Role */}
              <Route path="/admin" element={
                <ProtectedRoute allowedRole="admin">
                  <AdminDashboard />
                </ProtectedRoute>
              } />
              <Route path="/create-exam" element={
                <ProtectedRoute allowedRole="admin">
                  <CreateExam />
                </ProtectedRoute>
              } />
              <Route path="/add-questions/:examId" element={
                <ProtectedRoute allowedRole="admin">
                  <AddQuestions />
                </ProtectedRoute>
              } />
              
              {/* Default Route */}
              <Route path="/" element={<Navigate to="/login" replace />} />
            </Routes>
          </div>
        </main>
        <Footer />
      </div>
    </Router>
  );
}

export default App;