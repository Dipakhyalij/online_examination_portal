import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { examAPI, userAPI } from '../services/api';
import './AdminDashboard.css';

const AdminDashboard = () => {
  const [stats, setStats] = useState({
    totalExams: 0,
    totalStudents: 0,
    totalQuestions: 0,
    activeExams: 0
  });
  
  const [recentExams, setRecentExams] = useState([]);
  const [recentStudents, setRecentStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    setLoading(true);
    setError('');
    try {
      // ✅ Fetch real exams from backend
      const examsResponse = await examAPI.getAllExams();
      const allExams = examsResponse.data || [];
      
      // Calculate stats from real data
      const totalExams = allExams.length;
      const activeExams = allExams.filter(exam => exam.status === 'active').length;
      const totalQuestions = allExams.reduce((sum, exam) => sum + (exam.totalQuestions || 0), 0);
      
      // Get recent exams (last 5)
      const recentExamsList = allExams.slice(0, 5).map(exam => ({
        id: exam._id,
        title: exam.title,
        questions: exam.totalQuestions || 0,
        status: exam.status,
        date: new Date(exam.createdAt).toLocaleDateString()
      }));
      
      // ✅ Fetch users from backend
      try {
        const usersResponse = await userAPI.getAllUsers();
        const allUsers = usersResponse.data || [];
        const totalStudents = allUsers.filter(user => user.role === 'student').length;
        
        // Get recent students (last 5)
        const recentStudentsList = allUsers
          .filter(user => user.role === 'student')
          .slice(0, 5)
          .map(student => ({
            id: student._id,
            name: student.name,
            email: student.email,
            examsTaken: 0, // You can calculate this from results
            joinDate: new Date(student.createdAt).toLocaleDateString()
          }));
        
        setRecentStudents(recentStudentsList);
        setStats({
          totalExams,
          totalStudents,
          totalQuestions,
          activeExams
        });
      } catch (userErr) {
        console.error('Error fetching users:', userErr);
        setStats({
          totalExams,
          totalStudents: 0,
          totalQuestions,
          activeExams
        });
      }
      
      setRecentExams(recentExamsList);
      
    } catch (error) {
      console.error('Error fetching dashboard data:', error);
      setError(error.response?.data?.message || 'Failed to fetch dashboard data');
    } finally {
      setLoading(false);
    }
  };

  const getStatusBadgeClass = (status) => {
    const classes = {
      active: 'active',
      draft: 'draft',
      completed: 'completed',
      upcoming: 'upcoming'
    };
    return classes[status] || 'draft';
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
    <div className="admin-dashboard">
      <div className="dashboard-header">
        <h1>Admin Dashboard</h1>
        <div className="header-actions">
          <Link to="/create-exam" className="btn-primary">
            + Create New Exam
          </Link>
        </div>
      </div>

      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-icon">📝</div>
          <div className="stat-info">
            <h3>Total Exams</h3>
            <p className="stat-value">{stats.totalExams}</p>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon">👥</div>
          <div className="stat-info">
            <h3>Total Students</h3>
            <p className="stat-value">{stats.totalStudents}</p>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon">❓</div>
          <div className="stat-info">
            <h3>Total Questions</h3>
            <p className="stat-value">{stats.totalQuestions}</p>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon">⚡</div>
          <div className="stat-info">
            <h3>Active Exams</h3>
            <p className="stat-value">{stats.activeExams}</p>
          </div>
        </div>
      </div>

      <div className="dashboard-sections">
        <div className="section recent-exams">
          <div className="section-header">
            <h2>Recent Exams</h2>
            <Link to="/exams" className="view-all">View All</Link>
          </div>
          <div className="table-responsive">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Exam Title</th>
                  <th>Questions</th>
                  <th>Status</th>
                  <th>Date</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {recentExams.length === 0 ? (
                  <tr>
                    <td colSpan="5" className="no-data">No exams found. Create your first exam!</td>
                  </tr>
                ) : (
                  recentExams.map(exam => (
                    <tr key={exam.id}>
                      <td>{exam.title}</td>
                      <td>{exam.questions}</td>
                      <td>
                        <span className={`status-badge ${getStatusBadgeClass(exam.status)}`}>
                          {exam.status}
                        </span>
                       </td>
                       <td>{exam.date}</td>
                       <td>
                        <Link to={`/add-questions/${exam.id}`} className="action-link">
                          Add Questions
                        </Link>
                        <Link to={`/edit-exam/${exam.id}`} className="action-link">
                          Edit
                        </Link>
                       </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>

        <div className="section recent-students">
          <div className="section-header">
            <h2>Recent Students</h2>
            <Link to="/students" className="view-all">View All</Link>
          </div>
          <div className="table-responsive">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Email</th>
                  <th>Exams Taken</th>
                  <th>Joined</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {recentStudents.length === 0 ? (
                  <tr>
                    <td colSpan="5" className="no-data">No students registered yet.</td>
                  </tr>
                ) : (
                  recentStudents.map(student => (
                    <tr key={student.id}>
                      <td>{student.name}</td>
                      <td>{student.email}</td>
                      <td>{student.examsTaken}</td>
                      <td>{student.joinDate}</td>
                      <td>
                        <Link to={`/student/${student.id}`} className="action-link">
                          View
                        </Link>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;