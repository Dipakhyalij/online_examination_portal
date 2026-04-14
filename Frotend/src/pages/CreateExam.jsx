import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { examAPI } from '../services/api';
import './CreateExam.css';

const CreateExam = () => {
  const navigate = useNavigate();
  
  const [examData, setExamData] = useState({
    title: '',
    subject: '',
    description: '',
    duration: 60,
    scheduledDate: '',
    scheduledTime: '',
    status: 'draft'
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleChange = (e) => {
    const { name, value } = e.target;
    setExamData({
      ...examData,
      [name]: value
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      // Validate form
      if (!examData.title || !examData.subject || !examData.duration) {
        throw new Error('Please fill in all required fields');
      }

      // ✅ Call actual backend API to create exam
      const response = await examAPI.createExam({
        title: examData.title,
        subject: examData.subject,
        description: examData.description,
        duration: parseInt(examData.duration),
        scheduledDate: examData.scheduledDate || null,
        scheduledTime: examData.scheduledTime || null,
        status: examData.status
      });

      console.log('Exam created successfully:', response.data);
      
      const examId = response.data._id;
      
      // Navigate to add questions page with the actual exam ID from database
      navigate(`/add-questions/${examId}`);

    } catch (err) {
      console.error('Create exam error:', err);
      setError(err.response?.data?.message || err.message || 'Failed to create exam');
      setLoading(false);
    }
  };

  return (
    <div className="create-exam-container">
      <h1>Create New Exam</h1>
      
      {error && <div className="error-message">{error}</div>}
      
      <form onSubmit={handleSubmit} className="create-exam-form">
        <div className="form-section">
          <h2>Basic Information</h2>
          
          <div className="form-group">
            <label htmlFor="title">Exam Title *</label>
            <input
              type="text"
              id="title"
              name="title"
              value={examData.title}
              onChange={handleChange}
              required
              placeholder="e.g., Mathematics Final Exam"
            />
          </div>

          <div className="form-group">
            <label htmlFor="subject">Subject *</label>
            <input
              type="text"
              id="subject"
              name="subject"
              value={examData.subject}
              onChange={handleChange}
              required
              placeholder="e.g., Mathematics"
            />
          </div>

          <div className="form-group">
            <label htmlFor="description">Description</label>
            <textarea
              id="description"
              name="description"
              value={examData.description}
              onChange={handleChange}
              rows="4"
              placeholder="Enter exam description..."
            />
          </div>
        </div>

        <div className="form-section">
          <h2>Exam Settings</h2>
          
          <div className="form-row">
            <div className="form-group">
              <label htmlFor="duration">Duration (minutes) *</label>
              <input
                type="number"
                id="duration"
                name="duration"
                value={examData.duration}
                onChange={handleChange}
                required
                min="1"
                max="480"
              />
            </div>
          </div>
        </div>

        <div className="form-section">
          <h2>Scheduling</h2>
          
          <div className="form-row">
            <div className="form-group">
              <label htmlFor="scheduledDate">Exam Date</label>
              <input
                type="date"
                id="scheduledDate"
                name="scheduledDate"
                value={examData.scheduledDate}
                onChange={handleChange}
              />
            </div>

            <div className="form-group">
              <label htmlFor="scheduledTime">Exam Time</label>
              <input
                type="time"
                id="scheduledTime"
                name="scheduledTime"
                value={examData.scheduledTime}
                onChange={handleChange}
              />
            </div>

            <div className="form-group">
              <label htmlFor="status">Status</label>
              <select
                id="status"
                name="status"
                value={examData.status}
                onChange={handleChange}
              >
                <option value="draft">Draft</option>
                <option value="active">Active</option>
                <option value="scheduled">Scheduled</option>
              </select>
            </div>
          </div>
        </div>

        <div className="form-actions">
          <button 
            type="button" 
            className="btn-cancel"
            onClick={() => navigate('/admin')}
          >
            Cancel
          </button>
          <button 
            type="submit" 
            className="btn-next"
            disabled={loading}
          >
            {loading ? 'Creating...' : 'Next: Add Questions'}
          </button>
        </div>
      </form>
    </div>
  );
};

export default CreateExam;