import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';

export default function Navbar() {
  const { user, logout } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);

  const handleLogout = async () => {
    setOpen(false);
    await logout();
    navigate('/login');
  };

  const close = () => setOpen(false);

  return (
    <nav className="navbar">
      {open && <div className="navbar-overlay" onClick={close} />}
      <div className="navbar-inner">
        <Link to="/" className="navbar-brand" onClick={close}>
          <svg className="navbar-logo" viewBox="0 0 32 32" fill="none" xmlns="http://www.w3.org/2000/svg">
            <rect width="32" height="32" rx="8" fill="var(--accent)"/>
            <path d="M8 12h16M8 16h12M8 20h14" stroke="white" strokeWidth="2" strokeLinecap="round"/>
            <circle cx="24" cy="22" r="5" fill="var(--primary)"/>
            <path d="M22.5 22h3M24 20.5v3" stroke="white" strokeWidth="1.2" strokeLinecap="round"/>
          </svg>
          pasteVIN
        </Link>

        <div className="navbar-right">
          <button className="theme-toggle" onClick={toggleTheme} title="Toggle theme">
            {theme === 'light' ? '🌙' : '☀'}
          </button>

          <button className="navbar-toggle" onClick={() => setOpen(!open)} aria-label="Menu">
            <span className={`hamburger ${open ? 'open' : ''}`} />
          </button>

          {user ? (
            <div className={`navbar-links ${open ? 'show' : ''}`}>
              <Link to="/search" onClick={close}>Search</Link>
              <Link to="/vehicle-info" onClick={close}>Vehicle Info</Link>
              <Link to="/history" onClick={close}>History</Link>
              <Link to="/profile" onClick={close} className="navbar-credits">{user.credits} credits</Link>
              <button onClick={handleLogout} className="btn-logout">Logout</button>
            </div>
          ) : (
            <div className={`navbar-links ${open ? 'show' : ''}`}>
              <Link to="/login" onClick={close}>Login</Link>
              <Link to="/signup" onClick={close} className="btn-signup-nav">Sign Up</Link>
            </div>
          )}
        </div>
      </div>
    </nav>
  );
}
