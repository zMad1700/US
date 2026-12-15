import React from 'react';
import { NavLink, useLocation, useNavigate } from 'react-router-dom';
import { ArrowLeft, Home } from 'lucide-react';
import './TopNav.css';

export default function TopNav({ onReturnToGate }) {
  const navigate = useNavigate();
  const location = useLocation();

  const handleBack = () => {
    const historyIdx = window.history.state?.idx ?? 0;
    if (historyIdx > 0) {
      navigate(-1);
    } else if (location.pathname !== '/') {
      navigate('/');
    } else if (onReturnToGate) {
      onReturnToGate();
    }
  };

  return (
    <header className="topnav-bar">
      <div className="topnav-inner">
        <div className="topnav-icon-dock">
          <button
            type="button"
            className="topnav-icon-btn"
            onClick={handleBack}
            aria-label="Go back"
            title="Back"
          >
            <ArrowLeft size={18} />
          </button>

          <NavLink
            to="/"
            end
            className={({ isActive }) =>
              `topnav-icon-btn ${isActive ? 'is-active' : ''}`
            }
            onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
            aria-label="Home"
            title="Home"
          >
            <Home size={18} />
          </NavLink>
        </div>
      </div>
    </header>
  );
}
