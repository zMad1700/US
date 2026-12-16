import React from 'react';
import { NavLink, useLocation, useNavigate } from 'react-router-dom';
import { ArrowLeft, Home, MoonStar, Sun } from 'lucide-react';
import { useArchive } from '../context/ArchiveContext';
import './TopNav.css';

const scrollTopInstant = () => {
  if (typeof window === 'undefined') return;
  const html = document.documentElement;
  const prevBehavior = html.style.scrollBehavior;
  html.style.scrollBehavior = 'auto';
  window.scrollTo(0, 0);
  html.scrollTop = 0;
  document.body.scrollTop = 0;
  window.requestAnimationFrame(() => {
    window.scrollTo(0, 0);
    html.style.scrollBehavior = prevBehavior;
  });
};

export default function TopNav({ onReturnToGate }) {
  const navigate = useNavigate();
  const location = useLocation();
  const { isNightMode, toggleThemeMode } = useArchive();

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
            className={`topnav-mode-pill ${isNightMode ? 'is-night' : ''}`}
            onClick={(e) =>
              toggleThemeMode(e, () => {
                if (location.pathname !== '/') {
                  navigate('/');
                }
                scrollTopInstant();
              })
            }
            aria-pressed={isNightMode}
            aria-label={
              isNightMode ? 'Switch to Our Twilight Archive' : 'Switch to Our Midnight Archive'
            }
            title={isNightMode ? 'Switch to Our Twilight Archive' : 'Switch to Our Midnight Archive'}
          >
            {isNightMode ? <Sun size={15} /> : <MoonStar size={15} />}
            <span>{isNightMode ? 'Twilight' : 'Midnight'}</span>
          </button>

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
