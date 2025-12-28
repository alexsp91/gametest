import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';

const Results = () => {
  const { sessionId } = useParams();
  const navigate = useNavigate();
  
  const [session, setSession] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchSessionDetails();
  }, [sessionId]);

  const fetchSessionDetails = async () => {
    try {
      const response = await axios.get(`/api/quiz/history?limit=100`);
      const sessions = response.data.sessions;
      const currentSession = sessions.find(s => s.id === parseInt(sessionId));
      
      if (currentSession) {
        setSession(currentSession);
      } else {
        setError('Session not found');
      }
    } catch (error) {
      console.error('Error fetching session details:', error);
      setError('Failed to load results');
    } finally {
      setLoading(false);
    }
  };

  const getScoreMessage = (percentage) => {
    if (percentage >= 90) return "Outstanding! 🌟";
    if (percentage >= 80) return "Excellent! 🎉";
    if (percentage >= 70) return "Good job! 👍";
    if (percentage >= 60) return "Not bad! 😊";
    return "Keep practicing! 💪";
  };

  const getScoreColor = (percentage) => {
    if (percentage >= 80) return "#10b981";
    if (percentage >= 60) return "#f59e0b";
    return "#ef4444";
  };

  if (loading) {
    return (
      <div className="loading-screen">
        <div className="loader">
          <div className="loader-ring"></div>
          <div className="loader-ring"></div>
          <div className="loader-ring"></div>
        </div>
        <p>Loading results...</p>
      </div>
    );
  }

  if (error || !session) {
    return (
      <div className="container">
        <div className="card">
          <div className="alert alert-error">
            {error || 'Session not found'}
          </div>
          <button onClick={() => navigate('/dashboard')} className="btn btn-primary">
            Back to Dashboard
          </button>
        </div>
      </div>
    );
  }

  const percentage = Math.round((session.score / session.total_questions) * 100);

  return (
    <div className="results-container">
      <div className="results-card">
        <h1 className="results-title">Quiz Complete!</h1>
        
        <div 
          className="score-display"
          style={{ color: getScoreColor(percentage) }}
        >
          {session.score}/{session.total_questions}
        </div>
        
        <div 
          className="score-percentage"
          style={{ color: getScoreColor(percentage) }}
        >
          {percentage}%
        </div>
        
        <div className="score-message">
          {getScoreMessage(percentage)}
        </div>
        
        <div className="score-breakdown">
          <div className="breakdown-item">
            <div className="breakdown-label">Subject</div>
            <div className="breakdown-value">{session.subject_name || 'Mixed'}</div>
          </div>
          <div className="breakdown-item">
            <div className="breakdown-label">Score</div>
            <div className="breakdown-value">{session.score}</div>
          </div>
          <div className="breakdown-item">
            <div className="breakdown-label">Total Questions</div>
            <div className="breakdown-value">{session.total_questions}</div>
          </div>
        </div>
        
        <div className="results-actions">
          <button 
            onClick={() => navigate('/dashboard')} 
            className="btn btn-secondary"
          >
            Dashboard
          </button>
          <button 
            onClick={() => navigate('/leaderboard')} 
            className="btn btn-primary"
          >
            View Leaderboard
          </button>
        </div>
      </div>
    </div>
  );
};

export default Results;



