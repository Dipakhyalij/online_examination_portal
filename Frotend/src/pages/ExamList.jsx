import React, { useState, useEffect } from 'react';
import { examAPI } from '../services/api';
import './ExamList.css';
import { Link } from 'react-router-dom'; 

const ExamList = () => {
  const [exams, setExams] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [filter, setFilter] = useState('all');

  useEffect(() => {
    fetchExams();
  }, []);

  const fetchExams = async () => {
    setLoading(true);
    setError('');
    try {
      const response = await examAPI.getAllExams();
      console.log('Exams from backend:', response.data);
      setExams(response.data);
    } catch (error) {
      console.error('Error fetching exams:', error);
      setError(error.response?.data?.message || 'Failed to fetch exams');
    } finally {
      setLoading(false);
    }
  };

  const filteredExams = exams.filter(exam => {
    if (filter === 'all') return true;
    const examStatus = exam.status === 'active' ? 'available' : exam.status;
    return examStatus === filter;
  });

  const getStatusBadge = (status) => {
    const displayStatus = status === 'active' ? 'available' : status;
    const badges = {
      available: 'badge-success',
      active: 'badge-success',
      completed: 'badge-secondary',
      upcoming: 'badge-warning',
      draft: 'badge-secondary'
    };
    return badges[displayStatus] || 'badge-primary';
  };

  const getDisplayStatus = (status) => {
    if (status === 'active') return 'available';
    return status;
  };

  if (loading) return <div className="loading">Loading exams...</div>;

  if (error) {
    return (
      <div className="error-container">
        <div className="error">{error}</div>
        <button onClick={fetchExams} className="retry-btn">Retry</button>
      </div>
    );
  }

  return (
    <div className="exam-list-container">
      <div className="exam-list-header">
        <h1>Available Examinations</h1>
        <div className="filter-section">
          <label>Filter by:</label>
          <select
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
            className="filter-select"
          >
            <option value="all">All Exams</option>
            <option value="available">Available</option>
            <option value="upcoming">Upcoming</option>
            <option value="completed">Completed</option>
          </select>
        </div>
      </div>

      <div className="exams-grid">
        {filteredExams.length === 0 ? (
          <p className="no-exams">No exams found.</p>
        ) : (
          filteredExams.map(exam => {
            const isActive = exam.status === 'active' || exam.status === 'available';

            return (
              <div key={exam._id} className="exam-card">
                <div className="exam-card-header">
                  <h3>{exam.title}</h3>
                  <span className={`status-badge ${getStatusBadge(exam.status)}`}>
                    {getDisplayStatus(exam.status)}
                  </span>
                </div>

                <p className="exam-description">{exam.description}</p>

                <div className="exam-details">
                  <div className="detail-item">
                    <span className="detail-label">Subject:</span>
                    <span className="detail-value">{exam.subject}</span>
                  </div>
                  <div className="detail-item">
                    <span className="detail-label">Duration:</span>
                    <span className="detail-value">{exam.duration} minutes</span>
                  </div>
                  <div className="detail-item">
                    <span className="detail-label">Questions:</span>
                    <span className="detail-value">{exam.totalQuestions || 0}</span>
                  </div>
                  <div className="detail-item">
                    <span className="detail-label">Total Marks:</span>
                    <span className="detail-value">{exam.totalMarks || 0}</span>
                  </div>
                </div>

                <div className="exam-card-footer">
                  {/* ✅ FIXED: <a href> → <Link to> */}
                  {isActive && (
                    <Link
                      to={`/take-exam/${exam._id}`}
                      className="btn-start"
                      style={{
                        display: 'block',
                        textAlign: 'center',
                        textDecoration: 'none',
                        cursor: 'pointer'
                      }}
                    >
                      Start Exam
                    </Link>
                  )}

                  {/* ✅ FIXED: <a href> → <Link to> */}
                  {exam.status === 'completed' && (
                    <Link
                      to={`/result/${exam._id}`}
                      className="btn-view"
                      style={{ display: 'block', textAlign: 'center', textDecoration: 'none' }}
                    >
                      View Result
                    </Link>
                  )}

                  {exam.status === 'upcoming' && (
                    <button className="btn-notify" disabled>
                      Not Available Yet
                    </button>
                  )}
                  {exam.status === 'draft' && (
                    <button className="btn-notify" disabled>
                      Draft - Not Published
                    </button>
                  )}
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
};

export default ExamList;