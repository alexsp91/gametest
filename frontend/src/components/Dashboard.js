import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import axios from 'axios';

const Dashboard = () => {
  const [stats, setStats] = useState({
    totalQuizzes: 0,
    averageScore: 0,
    bestScore: 0
  });
  const [loading, setLoading] = useState(true);
  
  const navigate = useNavigate();
  const { isGuest } = useAuth();

  useEffect(() => {
    if (!isGuest) {
      fetchStats();
    } else {
      setLoading(false);
    }
  }, [isGuest]);

  const fetchStats = async () => {
    try {
      const response = await axios.get('/api/quiz/history?limit=100');
      const sessions = response.data.sessions;
      
      if (sessions.length > 0) {
        const totalQuizzes = sessions.length;
        const totalScore = sessions.reduce((sum, session) => sum + session.score, 0);
        const averageScore = Math.round(totalScore / totalQuizzes);
        const bestScore = Math.max(...sessions.map(session => session.score));
        
        setStats({
          totalQuizzes,
          averageScore,
          bestScore
        });
      }
    } catch (error) {
      console.error('Error fetching stats:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleStartQuiz = () => {
    navigate('/quiz');
  };

  if (loading) {
    return (
      <div className="loading-screen">
        <div className="loader">
          <div className="loader-ring"></div>
          <div className="loader-ring"></div>
          <div className="loader-ring"></div>
        </div>
        <p>Loading dashboard...</p>
      </div>
    );
  }

  return (
    <div className="dashboard">
      <div className="dashboard-hero">
        <h1 className="dashboard-title">Ready to Test Your Knowledge?</h1>
        <p className="dashboard-subtitle">
          Challenge yourself with our interactive quiz game
        </p>
        <button
          onClick={handleStartQuiz}
          className="btn btn-primary btn-large"
        >
          <span>🚀 Start Quiz</span>
        </button>
      </div>

      {!isGuest && (
        <div className="stats-grid">
          <div className="stat-card">
            <div className="stat-icon">📊</div>
            <div className="stat-number">{stats.totalQuizzes}</div>
            <div className="stat-label">Quizzes Completed</div>
          </div>
          <div className="stat-card">
            <div className="stat-icon">⭐</div>
            <div className="stat-number">{stats.averageScore}</div>
            <div className="stat-label">Average Score</div>
          </div>
          <div className="stat-card">
            <div className="stat-icon">🏆</div>
            <div className="stat-number">{stats.bestScore}</div>
            <div className="stat-label">Best Score</div>
          </div>
        </div>
      )}
      
      {isGuest && (
        <div className="guest-banner">
          <div className="guest-banner-content">
            <span className="guest-icon">👤</span>
            <div>
              <strong>Playing as Guest</strong>
              <p>Your stats and history won't be saved. Register to track your progress!</p>
            </div>
            <button 
              onClick={() => navigate('/register')} 
              className="btn btn-primary"
            >
              Register Now
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default Dashboard;



