import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import AuthModal from './AuthModal';

const Navbar = ({ toggleTheme, theme }) => {
  const [menuActive, setMenuActive] = useState(false);
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/');
    setMenuActive(false);
  };

  return (
    <>
      <nav>
        <div className="nav-container">
          <Link to="/" className="brand" onClick={() => setMenuActive(false)}>CampusConnect</Link>
          <button 
            className="mobile-menu-btn"
            onClick={() => setMenuActive(!menuActive)}
          >
            ☰
          </button>
          <div className={`nav-links ${menuActive ? 'active' : ''}`}>
            <button 
              className="theme-toggle" 
              onClick={toggleTheme}
              title="Toggle Light/Dark Mode"
            >
              {theme === 'light' ? '🌙' : '🌓'}
            </button>
            
            <Link to="/" className="nav-item" onClick={() => setMenuActive(false)}>Events</Link>
            <Link to="/dashboard" className="nav-item" onClick={() => setMenuActive(false)}>My Dashboard</Link>
            
            {user && user.role === 'admin' && (
              <Link to="/admin" className="btn btn-secondary" onClick={() => setMenuActive(false)}>⚙️ Admin Portal</Link>
            )}

            {user ? (
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.8rem' }}>
                <span style={{ 
                  color: 'var(--text-muted)', 
                  fontSize: '0.9rem',
                  background: 'rgba(139,92,246,0.1)',
                  border: '1px solid rgba(139,92,246,0.3)',
                  padding: '0.3rem 0.8rem',
                  borderRadius: '20px'
                }}>
                  👤 {user.username}
                </span>
                <button className="btn btn-danger" onClick={handleLogout}>
                  Logout
                </button>
              </div>
            ) : (
              <button 
                id="navbar-login-btn"
                className="btn" 
                onClick={() => { setAuthModalOpen(true); setMenuActive(false); }}
              >
                🔑 Login / Sign Up
              </button>
            )}
          </div>
        </div>
      </nav>

      <AuthModal isOpen={authModalOpen} onClose={() => setAuthModalOpen(false)} />
    </>
  );
};

export default Navbar;
