import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { resultAPI, examAPI } from '../services/api';
import './Dashboard.css';

const Dashboard = () => {
  const [userData, setUserData] = useState({
    name: localStorage.getItem('userName') || 'Student',
    totalExamsTaken: 0,
    averageScore: 0,
    pendingExams: 0
  });

  const [recentResults, setRecentResults] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    setLoading(true);
    setError('');
    try {
      // ✅ Fetch user's results from backend
      const resultsResponse = await resultAPI.getUserResults();
      const userResults = resultsResponse.data || [];
      
      // Calculate statistics from real data
      const totalExamsTaken = userResults.length;
      const averageScore = userResults.length > 0
        ? Math.round(userResults.reduce((sum, r) => sum + (r.percentage || 0), 0) / userResults.length)
        : 0;
      
      // Get pending exams (available exams not yet taken)
      let pendingExams = 0;
      try {
        const examsResponse = await examAPI.getAllExams();
        const allExams = examsResponse.data || [];
        const takenExamIds = userResults.map(r => r.examId?._id || r.examId);
        pendingExams = allExams.filter(exam => 
          exam.status === 'active' && !takenExamIds.includes(exam._id)
        ).length;
      } catch (examErr) {
        console.error('Error fetching exams:', examErr);
      }
      
      // Get recent results (last 5)
      const recentResultsList = userResults.slice(0, 5).map(result => ({
        id: result._id,
        examName: result.examId?.title || 'Unknown Exam',
        score: result.obtainedMarks || 0,
        totalMarks: result.totalMarks || 0,
        percentage: result.percentage || 0,
        date: new Date(result.submittedAt || result.createdAt).toLocaleDateString()
      }));
      
      setUserData({
        name: localStorage.getItem('userName') || 'Student',
        totalExamsTaken,
        averageScore,
        pendingExams
      });
      
      setRecentResults(recentResultsList);
      
    } catch (error) {
      console.error('Error fetching dashboard data:', error);
      setError(error.response?.data?.message || 'Failed to fetch dashboard data');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <div className="loading">Loading dashboard...</div>;
  }

  if (error) {
    return (
      <div className="error-container">
        <div className="error">{error}</div>
        <button onClick={fetchDashboardData} className="retry-btn">Retry</button>
      </div>
    );
  }

  return (
    <div className="dashboard-container">
      <div className="welcome-section">
        <h1>Welcome back, {userData.name}!</h1>
        <p>Here's your exam summary</p>
      </div>

      <div className="stats-grid">
        <div className="stat-card">
          <h3>Total Exams Taken</h3>
          <p className="stat-value">{userData.totalExamsTaken}</p>
        </div>
        <div className="stat-card">
          <h3>Average Score</h3>
          <p className="stat-value">{userData.averageScore}%</p>
        </div>
        <div className="stat-card">
          <h3>Pending Exams</h3>
          <p className="stat-value">{userData.pendingExams}</p>
        </div>
      </div>

      <div className="quick-actions">
        <h2>Quick Actions</h2>
        <div className="action-buttons">
          <Link to="/exams" className="action-btn primary">
            Take New Exam
          </Link>
          <Link to="/results" className="action-btn secondary">
            View All Results
          </Link>
        </div>
      </div>

      <div className="recent-results">
        <h2>Recent Exam Results</h2>
        <div className="results-table">
          {recentResults.length === 0 ? (
            <p className="no-results">No exams taken yet. Take your first exam!</p>
          ) : (
            <table>
              <thead>
                <tr>
                  <th>Exam Name</th>
                  <th>Score</th>
                  <th>Percentage</th>
                  <th>Date</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {recentResults.map(result => (
                  <tr key={result.id}>
                    <td>{result.examName}</td>
                    <td>{result.score}/{result.totalMarks}</td>
                    <td>
                      <span className={`percentage ${result.percentage >= 70 ? 'high' : result.percentage >= 50 ? 'medium' : 'low'}`}>
                        {result.percentage}%
                      </span>
                    </td>
                    <td>{result.date}</td>
                    <td>
                      <Link to={`/result/${result.id}`} className="view-link">
                        View Details
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </div>
  );
};

export default Dashboard;