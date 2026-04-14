import React, { useState, useEffect } from 'react';
import './Timer.css';

const Timer = ({ initialMinutes, onTimeUp }) => {
  const [timeLeft, setTimeLeft] = useState(initialMinutes * 60); // Convert to seconds

  useEffect(() => {
    // Exit if time is up
    if (timeLeft <= 0) {
      onTimeUp();
      return;
    }

    // Set up the timer
    const timerInterval = setInterval(() => {
      setTimeLeft(prevTime => prevTime - 1);
    }, 1000);

    // Clean up the interval on component unmount
    return () => clearInterval(timerInterval);
  }, [timeLeft, onTimeUp]);

  // Format time as MM:SS
  const formatTime = () => {
    const minutes = Math.floor(timeLeft / 60);
    const seconds = timeLeft % 60;
    return `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
  };

  // Calculate percentage of time left for progress bar
  const timePercentage = (timeLeft / (initialMinutes * 60)) * 100;

  // Determine timer color based on time left
  const getTimerColor = () => {
    if (timePercentage > 50) return 'green';
    if (timePercentage > 20) return 'orange';
    return 'red';
  };

  return (
    <div className="timer-container">
      <div className="timer-display">
        <span className="timer-label">Time Remaining:</span>
        <span className={`timer-value ${getTimerColor()}`}>
          {formatTime()}
        </span>
      </div>
      
      <div className="timer-progress-bar">
        <div 
          className={`timer-progress ${getTimerColor()}`}
          style={{ width: `${timePercentage}%` }}
        ></div>
      </div>

      {timeLeft <= 300 && ( // Show warning when less than 5 minutes left
        <div className="timer-warning">
          ⚠️ Hurry up! Less than 5 minutes remaining!
        </div>
      )}
    </div>
  );
};

export default Timer;