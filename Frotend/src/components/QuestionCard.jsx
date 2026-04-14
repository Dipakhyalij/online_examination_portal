import React from 'react';
import './QuestionCard.css';

const QuestionCard = ({ 
  question, 
  questionNumber, 
  totalQuestions, 
  selectedOption, 
  onOptionSelect 
}) => {
  
  // Use _id for MongoDB or fallback to id
  const questionId = question._id || question.id;
  
  const handleOptionChange = (optionIndex) => {
    onOptionSelect(questionId, optionIndex);
  };

  return (
    <div className="question-card">
      <div className="question-header">
        <h3>Question {questionNumber} of {totalQuestions}</h3>
        <span className="question-marks">Marks: {question.marks || 1}</span>
      </div>

      {/* <div className="question-text">
        <p>{question.text}</p>
      </div> */}

      <div className="question-text">
  <p>{question.text || question.questionText || question.question || question.title || 'No question text found'}</p>
</div>

      <div className="options-container">
        {question.options && question.options.map((option, index) => (
          <div key={index} className="option-item">
            <label className="option-label">
              <input
                type="radio"
                name={`question-${questionId}`}
                value={index}
                checked={selectedOption === index}
                onChange={() => handleOptionChange(index)}
                className="option-input"
              />
              <span className="option-text">{option}</span>
            </label>
          </div>
        ))}
      </div>

      {question.imageUrl && (
        <div className="question-image">
          <img src={question.imageUrl} alt="Question reference" />
        </div>
      )}
    </div>
  );
};

export default QuestionCard;