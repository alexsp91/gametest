import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';

const Header = () => {
  const { user, logout, isGuest } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <header className="header">
      <div className="header-container">
        <Link to="/" className="logo">
          <span className="logo-icon">🧠</span>
          <span className="logo-text">QuizMaster</span>
        </Link>
        
        <nav className="nav">
          {user ? (
            <>
              <Link to="/dashboard" className="nav-link">
                Dashboard
              </Link>
              <Link to="/leaderboard" className="nav-link">
                Leaderboard
              </Link>
              <div className="user-menu">
                <span className="user-badge">
                  {isGuest ? '👤 Guest' : user.email}
                </span>
                <button onClick={handleLogout} className="btn-logout">
                  {isGuest ? 'Exit' : 'Logout'}
                </button>
              </div>
            </>
          ) : (
            <>
              <Link to="/leaderboard" className="nav-link">
                Leaderboard
              </Link>
              <Link to="/login" className="nav-link nav-link-primary">
                Login
              </Link>
              <Link to="/register" className="btn btn-primary">
                Sign Up
              </Link>
            </>
          )}
        </nav>
      </div>
    </header>
  );
};

export default Header;



