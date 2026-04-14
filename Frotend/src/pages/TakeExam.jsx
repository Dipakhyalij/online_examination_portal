import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { examAPI, resultAPI } from '../services/api';
import QuestionCard from '../components/QuestionCard';
import Timer from '../components/Timer';
import './TakeExam.css';

const TakeExam = () => {
  const { examId } = useParams();
  const navigate = useNavigate();

  console.log('🔍 Exam ID from URL:', examId);

  const [exam, setExam] = useState(null);
  const [questions, setQuestions] = useState([]);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [answers, setAnswers] = useState({});
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!examId) {
      setError('No exam ID provided');
      setLoading(false);
      return;
    }
    fetchExamData();
  }, [examId]);

  const fetchExamData = async () => {
    setLoading(true);
    setError('');
    try {
      console.log('📡 Fetching exam with ID:', examId);
      
      const response = await examAPI.getExamById(examId);
      console.log('✅ API Response:', response.data);
      
      // ✅ Handle backend response format: { exam: {...}, questions: [...] }
      let examData, questionsData;
      
      if (response.data.exam) {
        // Format: { exam: {...}, questions: [...] }
        examData = response.data.exam;
        questionsData = response.data.questions || [];
      } else if (response.data._id) {
        // Format: { ...exam, questions: [...] }
        examData = response.data;
        questionsData = response.data.questions || [];
      } else {
        examData = response.data;
        questionsData = [];
      }
      
      console.log('📚 Exam Title:', examData?.title);
      console.log('❓ Questions Count:', questionsData.length);
      
      setExam(examData);
      setQuestions(questionsData);
      
      if (questionsData.length === 0) {
        setError('No questions found for this exam. Please add questions first.');
      }
      
    } catch (error) {
      console.error('❌ Error:', error);
      setError(error.response?.data?.message || 'Failed to load exam');
    } finally {
      setLoading(false);
    }
  };

  const handleOptionSelect = (questionId, optionIndex) => {
    setAnswers({
      ...answers,
      [questionId]: optionIndex
    });
  };

  const handleNext = () => {
    if (currentQuestionIndex < questions.length - 1) {
      setCurrentQuestionIndex(currentQuestionIndex + 1);
    }
  };

  const handlePrevious = () => {
    if (currentQuestionIndex > 0) {
      setCurrentQuestionIndex(currentQuestionIndex - 1);
    }
  };

  const handleTimeUp = () => {
    alert('Time is up! Submitting your exam...');
    handleSubmit();
  };

  const handleSubmit = async () => {
    setShowConfirm(false);
    setSubmitting(true);

    try {
      const answersArray = Object.keys(answers).map(questionId => ({
        questionId,
        selectedOption: answers[questionId]
      }));

      const response = await resultAPI.submitExam(examId, answersArray);
      console.log('✅ Submission response:', response.data);
      
      navigate(`/result/${response.data._id}`);
    } catch (error) {
      console.error('❌ Submit error:', error);
      setError(error.response?.data?.message || 'Failed to submit exam');
      setSubmitting(false);
    }
  };

  // Helper to get question ID
  const getQuestionId = (q) => q._id || q.id;

  if (loading) {
    return (
      <div className="loading">
        <div>Loading exam...</div>
        <div className="loading-spinner"></div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="error-container">
        <div className="error">{error}</div>
        <button onClick={fetchExamData} className="retry-btn">Retry</button>
        <button onClick={() => navigate('/exams')} className="back-btn">Back to Exams</button>
      </div>
    );
  }

  if (!exam) {
    return (
      <div className="error-container">
        <div className="error">Exam not found</div>
        <button onClick={() => navigate('/exams')} className="back-btn">Back to Exams</button>
      </div>
    );
  }

  if (questions.length === 0) {
    return (
      <div className="error-container">
        <div className="error">This exam has no questions yet.</div>
        <button onClick={() => navigate('/exams')} className="back-btn">Back to Exams</button>
      </div>
    );
  }

  const currentQuestion = questions[currentQuestionIndex];
  const progress = ((currentQuestionIndex + 1) / questions.length) * 100;
  const answeredCount = Object.keys(answers).length;

  return (
    <div className="take-exam-container">
      <div className="exam-header">
        <h1>{exam.title}</h1>
        <Timer 
          initialMinutes={exam.duration} 
          onTimeUp={handleTimeUp}
        />
      </div>

      <div className="exam-progress">
        <div className="progress-bar">
          <div 
            className="progress-fill" 
            style={{ width: `${progress}%` }}
          ></div>
        </div>
        <div className="progress-stats">
          <span>Question {currentQuestionIndex + 1} of {questions.length}</span>
          <span>Answered: {answeredCount}/{questions.length}</span>
        </div>
      </div>

      <div className="question-section">
        <QuestionCard
          question={currentQuestion}
          questionNumber={currentQuestionIndex + 1}
          totalQuestions={questions.length}
          selectedOption={answers[getQuestionId(currentQuestion)]}
          onOptionSelect={handleOptionSelect}
        />
      </div>

      <div className="navigation-buttons">
        <button 
          onClick={handlePrevious}
          disabled={currentQuestionIndex === 0}
          className="nav-btn prev-btn"
        >
          ← Previous
        </button>

        {currentQuestionIndex === questions.length - 1 ? (
          <button 
            onClick={() => setShowConfirm(true)}
            className="nav-btn submit-btn"
            disabled={submitting}
          >
            {submitting ? 'Submitting...' : 'Submit Exam'}
          </button>
        ) : (
          <button 
            onClick={handleNext}
            className="nav-btn next-btn"
          >
            Next →
          </button>
        )}
      </div>

      <div className="question-navigator">
        <h3>Quick Navigation</h3>
        <div className="question-grid">
          {questions.map((q, index) => {
            const qId = getQuestionId(q);
            return (
              <button
                key={qId}
                className={`question-dot ${index === currentQuestionIndex ? 'active' : ''} 
                           ${answers[qId] !== undefined ? 'answered' : ''}`}
                onClick={() => setCurrentQuestionIndex(index)}
              >
                {index + 1}
              </button>
            );
          })}
        </div>
      </div>

      {showConfirm && (
        <div className="modal-overlay">
          <div className="modal-content">
            <h3>Submit Exam?</h3>
            <p>Are you sure you want to submit your exam?</p>
            <p>Questions answered: {answeredCount} / {questions.length}</p>
            {answeredCount < questions.length && (
              <p className="warning-text">
                ⚠️ You have {questions.length - answeredCount} unanswered questions!
              </p>
            )}
            <div className="modal-buttons">
              <button onClick={() => setShowConfirm(false)} className="cancel-btn">
                Cancel
              </button>
              <button onClick={handleSubmit} className="confirm-btn">
                Yes, Submit
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default TakeExam;