import React, { useState, useEffect } from 'react';
import axios from 'axios';

const Leaderboard = () => {
  const [leaderboard, setLeaderboard] = useState([]);
  const [subjects, setSubjects] = useState([]);
  const [selectedSubject, setSelectedSubject] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchSubjects();
    fetchLeaderboard();
  }, []);

  useEffect(() => {
    fetchLeaderboard();
  }, [selectedSubject]);

  const fetchSubjects = async () => {
    try {
      const response = await axios.get('/api/quiz/subjects');
      setSubjects(response.data.subjects);
    } catch (error) {
      console.error('Error fetching subjects:', error);
    }
  };

  const fetchLeaderboard = async () => {
    try {
      setLoading(true);
      const url = selectedSubject 
        ? `/api/quiz/leaderboard?subjectId=${selectedSubject}`
        : '/api/quiz/leaderboard';
      
      const response = await axios.get(url);
      setLeaderboard(response.data.leaderboard);
    } catch (error) {
      console.error('Error fetching leaderboard:', error);
      setError('Failed to load leaderboard');
    } finally {
      setLoading(false);
    }
  };

  const getRankIcon = (index) => {
    switch (index) {
      case 0: return '🥇';
      case 1: return '🥈';
      case 2: return '🥉';
      default: return `${index + 1}`;
    }
  };

  const getRankClass = (index) => {
    switch (index) {
      case 0: return 'rank-first';
      case 1: return 'rank-second';
      case 2: return 'rank-third';
      default: return '';
    }
  };

  if (loading) {
    return (
      <div className="loading-screen">
        <div className="loader">
          <div className="loader-ring"></div>
          <div className="loader-ring"></div>
          <div className="loader-ring"></div>
        </div>
        <p>Loading leaderboard...</p>
      </div>
    );
  }

  return (
    <div className="leaderboard-container">
      <div className="leaderboard-header">
        <h1 className="leaderboard-title">🏆 Leaderboard</h1>
        <p className="leaderboard-subtitle">Top performers across all quizzes</p>
      </div>

      <div className="leaderboard-filters">
        <select
          value={selectedSubject}
          onChange={(e) => setSelectedSubject(e.target.value)}
          className="form-input"
        >
          <option value="">All Subjects</option>
          {subjects.map((subject) => (
            <option key={subject.id} value={subject.id}>
              {subject.name}
            </option>
          ))}
        </select>
        <button onClick={fetchLeaderboard} className="btn btn-secondary">
          Refresh
        </button>
      </div>

      {error && (
        <div className="alert alert-error">
          {error}
        </div>
      )}

      <div className="leaderboard-list">
        {leaderboard.length === 0 ? (
          <div className="empty-state">
            <div className="empty-icon">📊</div>
            <h3>No scores yet</h3>
            <p>Be the first to take a quiz and appear on the leaderboard!</p>
          </div>
        ) : (
          leaderboard.map((entry, index) => (
            <div key={index} className={`leaderboard-item ${getRankClass(index)}`}>
              <div className="leaderboard-rank">
                {getRankIcon(index)}
              </div>
              <div className="leaderboard-info">
                <div className="leaderboard-email">
                  {entry.email}
                </div>
                <div className="leaderboard-stats">
                  {selectedSubject ? (
                    <>
                      Score: {entry.score}/{entry.total_questions}
                      {entry.completed_at && (
                        <> • {new Date(entry.completed_at).toLocaleDateString()}</>
                      )}
                    </>
                  ) : (
                    <>
                      Avg Score: {Math.round(entry.avg_score)} • 
                      Quizzes: {entry.total_quizzes}
                    </>
                  )}
                </div>
              </div>
              <div className="leaderboard-score">
                {selectedSubject ? entry.score : Math.round(entry.avg_score)}
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export default Leaderboard;



