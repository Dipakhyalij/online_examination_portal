import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { resultAPI } from '../services/api';
import './Result.css';

const Result = () => {
  const { resultId } = useParams();
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchResult();
  }, [resultId]);

  const fetchResult = async () => {
    setLoading(true);
    setError('');
    try {
      // ✅ Fetch real result from backend API
      const response = await resultAPI.getResultById(resultId);
      console.log('Result from backend:', response.data);
      setResult(response.data);
    } catch (error) {
      console.error('Error fetching result:', error);
      setError(error.response?.data?.message || 'Failed to fetch result');
    } finally {
      setLoading(false);
    }
  };

  const getGrade = (percentage) => {
    if (percentage >= 90) return { grade: 'A+', class: 'grade-excellent' };
    if (percentage >= 80) return { grade: 'A', class: 'grade-excellent' };
    if (percentage >= 70) return { grade: 'B+', class: 'grade-good' };
    if (percentage >= 60) return { grade: 'B', class: 'grade-good' };
    if (percentage >= 50) return { grade: 'C', class: 'grade-average' };
    if (percentage >= 40) return { grade: 'D', class: 'grade-average' };
    return { grade: 'F', class: 'grade-poor' };
  };

  const formatDate = (dateString) => {
    if (!dateString) return 'N/A';
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  if (loading) {
    return <div className="loading">Loading result...</div>;
  }

  if (error) {
    return (
      <div className="error-container">
        <div className="error">{error}</div>
        <button onClick={fetchResult} className="retry-btn">Retry</button>
        <Link to="/dashboard" className="back-btn">Back to Dashboard</Link>
      </div>
    );
  }

  if (!result) {
    return <div className="error">Result not found</div>;
  }

  const grade = getGrade(result.percentage || 0);

  return (
    <div className="result-container">
      <div className="result-header">
        <h1>Exam Result</h1>
        <p className="exam-title">{result.examId?.title || 'Exam'}</p>
      </div>

      <div className="result-card">
        <div className="student-info">
          <h3>Student Information</h3>
          <p><strong>Name:</strong> {result.userId?.name || 'Student'}</p>
          <p><strong>Email:</strong> {result.userId?.email || 'N/A'}</p>
          <p><strong>Exam Date:</strong> {formatDate(result.submittedAt || result.createdAt)}</p>
        </div>

        <div className="score-circle">
          <div className={`circle-progress ${grade.class}`}>
            <span className="percentage">{Math.round(result.percentage || 0)}%</span>
            <span className="grade">{grade.grade}</span>
          </div>
        </div>

        <div className="score-details">
          <div className="score-item">
            <span className="label">Total Marks:</span>
            <span className="value">{result.totalMarks || 0}</span>
          </div>
          <div className="score-item">
            <span className="label">Marks Obtained:</span>
            <span className="value highlight">{result.obtainedMarks || 0}</span>
          </div>
          <div className="score-item">
            <span className="label">Percentage:</span>
            <span className="value">{Math.round(result.percentage || 0)}%</span>
          </div>
        </div>

        {result.rank && (
          <div className="rank-section">
            <h3>Ranking</h3>
            <div className="rank-info">
              <span className="rank">Rank: #{result.rank}</span>
            </div>
          </div>
        )}

        <div className="result-actions">
          <Link to="/dashboard" className="btn-primary">
            Go to Dashboard
          </Link>
          <Link to="/exams" className="btn-secondary">
            Take Another Exam
          </Link>
          <button 
            onClick={() => window.print()} 
            className="btn-outline"
          >
            Download Result
          </button>
        </div>
      </div>
    </div>
  );
};

export default Result;