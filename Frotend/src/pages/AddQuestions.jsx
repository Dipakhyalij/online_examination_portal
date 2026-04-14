import React, { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { questionAPI } from '../services/api';
import './AddQuestions.css';

const AddQuestions = () => {
  const { examId } = useParams();
  const navigate = useNavigate();
  
  const [questions, setQuestions] = useState([
    {
      id: 1,
      question: '',  // ✅ Changed from 'text' to 'question'
      options: ['', '', '', ''],
      correctAnswer: 0,  // ✅ Changed from 'correctOption' to 'correctAnswer'
      marks: 1,
      type: 'multiple-choice'
    }
  ]);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const addQuestion = () => {
    const newQuestion = {
      id: questions.length + 1,
      question: '',
      options: ['', '', '', ''],
      correctAnswer: 0,
      marks: 1,
      type: 'multiple-choice'
    };
    setQuestions([...questions, newQuestion]);
  };

  const removeQuestion = (id) => {
    if (questions.length === 1) {
      setError('Exam must have at least one question');
      return;
    }
    setQuestions(questions.filter(q => q.id !== id));
  };

  const handleQuestionChange = (id, field, value) => {
    const updatedQuestions = questions.map(q => {
      if (q.id === id) {
        return { ...q, [field]: value };
      }
      return q;
    });
    setQuestions(updatedQuestions);
  };

  const handleOptionChange = (questionId, optionIndex, value) => {
    const updatedQuestions = questions.map(q => {
      if (q.id === questionId) {
        const newOptions = [...q.options];
        newOptions[optionIndex] = value;
        return { ...q, options: newOptions };
      }
      return q;
    });
    setQuestions(updatedQuestions);
  };

  const calculateTotalMarks = () => {
    return questions.reduce((sum, q) => sum + (parseInt(q.marks) || 0), 0);
  };

  const validateQuestions = () => {
    for (const q of questions) {
      if (!q.question.trim()) {  // ✅ Changed from q.text to q.question
        setError('Question text cannot be empty');
        return false;
      }
      if (q.options.some(opt => !opt.trim())) {
        setError('All options must be filled');
        return false;
      }
      if (!q.marks || q.marks < 1) {
        setError('Marks must be at least 1');
        return false;
      }
    }
    return true;
  };

  // Save questions to backend API with correct field names
  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    if (!validateQuestions()) {
      return;
    }

    setLoading(true);

    try {
      // Save each question to the backend with correct field names
      for (const question of questions) {
        const questionData = {
          question: question.question,  // ✅ Changed from text to question
          options: question.options,
          correctAnswer: question.correctAnswer,  // ✅ Changed from correctOption to correctAnswer
          marks: question.marks,
          type: question.type
        };
        
        const response = await questionAPI.addQuestion(examId, questionData);
        console.log('Question saved:', response.data);
      }
      
      setSuccess(`Successfully added ${questions.length} questions!`);
      
      setTimeout(() => {
        navigate('/admin');
      }, 2000);

    } catch (err) {
      console.error('Error saving questions:', err);
      setError(err.response?.data?.message || 'Failed to save questions. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="add-questions-container">
      <div className="page-header">
        <h1>Add Questions</h1>
        <p>Exam ID: {examId}</p>
      </div>

      {error && <div className="error-message">{error}</div>}
      {success && <div className="success-message">{success}</div>}

      <form onSubmit={handleSubmit} className="questions-form">
        {questions.map((question, index) => (
          <div key={question.id} className="question-card">
            <div className="question-header">
              <h3>Question {index + 1}</h3>
              {questions.length > 1 && (
                <button 
                  type="button"
                  onClick={() => removeQuestion(question.id)}
                  className="remove-question-btn"
                >
                  ✕
                </button>
              )}
            </div>

            <div className="form-group">
              <label>Question Text</label>
              <textarea
                value={question.question}  // ✅ Changed from question.text
                onChange={(e) => handleQuestionChange(question.id, 'question', e.target.value)}
                placeholder="Enter your question here..."
                rows="3"
                required
              />
            </div>

            <div className="options-section">
              <label>Options</label>
              {question.options.map((option, optIndex) => (
                <div key={optIndex} className="option-input-group">
                  <input
                    type="text"
                    value={option}
                    onChange={(e) => handleOptionChange(question.id, optIndex, e.target.value)}
                    placeholder={`Option ${optIndex + 1}`}
                    required
                  />
                  <input
                    type="radio"
                    name={`correct-${question.id}`}
                    checked={question.correctAnswer === optIndex}  // ✅ Changed from correctOption
                    onChange={() => handleQuestionChange(question.id, 'correctAnswer', optIndex)}
                  />
                  <span className="correct-label">Correct</span>
                </div>
              ))}
            </div>

            <div className="question-footer">
              <div className="form-group marks-input">
                <label>Marks</label>
                <input
                  type="number"
                  value={question.marks}
                  onChange={(e) => handleQuestionChange(question.id, 'marks', parseInt(e.target.value) || 1)}
                  min="1"
                  max="10"
                  required
                />
              </div>
            </div>
          </div>
        ))}

        <div className="form-actions">
          <button 
            type="button" 
            onClick={addQuestion}
            className="btn-add"
          >
            + Add Another Question
          </button>

          <div className="summary">
            <p>Total Questions: {questions.length}</p>
            <p>Total Marks: {calculateTotalMarks()}</p>
          </div>

          <div className="action-buttons">
            <button 
              type="button" 
              onClick={() => navigate('/create-exam')}
              className="btn-back"
            >
              Back
            </button>
            <button 
              type="submit" 
              className="btn-save"
              disabled={loading}
            >
              {loading ? 'Saving...' : 'Save Exam'}
            </button>
          </div>
        </div>
      </form>
    </div>
  );
};

export default AddQuestions;