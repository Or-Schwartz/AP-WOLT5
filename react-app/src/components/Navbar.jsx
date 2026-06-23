import { useState, useRef, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import './Navbar.css';

export default function Navbar({ onSearch }) {
  const { user, logoutUser } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const navigate = useNavigate();

  const [searchQuery, setSearchQuery] = useState('');
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const dropdownRef = useRef(null);
  const searchRef   = useRef(null);

  //Close dropdown when clicking outside
  useEffect(() => {
    const handler = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  //The Debounce Magic for Live Search
  useEffect(() => {
    //Set a timer to execute the search after 300ms of inactivity
    const delayDebounceFn = setTimeout(() => {
      if (onSearch) {
        onSearch(searchQuery.trim());
      }
    }, 300);

    //clears the timer if the user types again before 300ms pass
    return () => clearTimeout(delayDebounceFn);
  }, [searchQuery, onSearch]); 

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    //We can keep this so if the user explicitly presses Enter, it still works instantly
    if (onSearch) onSearch(searchQuery.trim());
  };

  const handleLogout = () => {
    logoutUser();
    setDropdownOpen(false);
    navigate('/login');
  };

  const getInitials = () => {
    if (!user?.displayName) return '?';
    return user.displayName.charAt(0).toUpperCase();
  };

  return (
    <nav className="navbar">
      <div className="navbar-inner container">
        <Link to="/" className="navbar-logo">
          <span className="logo-dot" />
          wolt
        </Link>

        <form className="navbar-search" onSubmit={handleSearchSubmit}>
          <span className="search-icon">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
              <circle cx="11" cy="11" r="8"/><path d="m21 21-4.35-4.35"/>
            </svg>
          </span>
          <input
            ref={searchRef}
            type="text"
            className="navbar-search-input"
            placeholder="Search restaurants or dishes…"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
          {searchQuery && (
            <button
              type="button"
              className="search-clear"
              onClick={() => { 
                setSearchQuery(''); 
                if (onSearch) onSearch(''); 
              }}
            >
              ✕
            </button>
          )}
        </form>

        <div className="navbar-actions">
          {user?.role === 'restaurant_owner' && (
            <Link to="/owner/add-restaurant" className="btn btn-ghost" style={{ marginRight: '12px' }}>
              Add Restaurant
            </Link>
          )}

          <button
            className="btn-icon theme-toggle"
            onClick={toggleTheme}
            title={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`}
          >
            {theme === 'dark' ? (
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <circle cx="12" cy="12" r="5"/>
                <line x1="12" y1="1" x2="12" y2="3"/><line x1="12" y1="21" x2="12" y2="23"/>
                <line x1="4.22" y1="4.22" x2="5.64" y2="5.64"/><line x1="18.36" y1="18.36" x2="19.78" y2="19.78"/>
                <line x1="1" y1="12" x2="3" y2="12"/><line x1="21" y1="12" x2="23" y2="12"/>
                <line x1="4.22" y1="19.78" x2="5.64" y2="18.36"/><line x1="18.36" y1="5.64" x2="19.78" y2="4.22"/>
              </svg>
            ) : (
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/>
              </svg>
            )}
          </button>

          {user ? (
            <div className="navbar-user" ref={dropdownRef}>
              <button
                className="user-trigger"
                onClick={() => setDropdownOpen(prev => !prev)}
              >
                {user.profilePicture ? (
                  <img src={user.profilePicture} alt={user.displayName} className="avatar" />
                ) : (
                  <span className="avatar-placeholder">{getInitials()}</span>
                )}
                <span className="user-display-name">{user.displayName}</span>
                <svg
                  className={`chevron ${dropdownOpen ? 'open' : ''}`}
                  width="14" height="14" viewBox="0 0 24 24"
                  fill="none" stroke="currentColor" strokeWidth="2.5"
                  strokeLinecap="round" strokeLinejoin="round"
                >
                  <polyline points="6 9 12 15 18 9"/>
                </svg>
              </button>

              {dropdownOpen && (
                <div className="user-dropdown">
                  <div className="dropdown-header">
                    {user.profilePicture ? (
                      <img src={user.profilePicture} alt="" className="avatar" style={{ width: 44, height: 44 }} />
                    ) : (
                      <span className="avatar-placeholder" style={{ width: 44, height: 44, fontSize: '1.1rem' }}>
                        {getInitials()}
                      </span>
                    )}
                    <div>
                      <div className="dropdown-name">{user.displayName}</div>
                      <div className="dropdown-username">@{user.username}</div>
                    </div>
                  </div>
                  <div className="dropdown-divider" />
                  <button className="dropdown-item" onClick={() => { navigate('/'); setDropdownOpen(false); }}>
                    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <path d="m3 9 9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><polyline points="9 22 9 12 15 12 15 22"/>
                    </svg>
                    Home
                  </button>
                  {user.role === 'customer' && (
                    <>
                      <div className="dropdown-divider" />
                      <button className="dropdown-item" onClick={() => { navigate('/orders'); setDropdownOpen(false); }}>
                        <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                          <path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z"/><line x1="3" y1="6" x2="21" y2="6"/><path d="M16 10a4 4 0 0 1-8 0"/>
                        </svg>
                        My Orders
                      </button>
                    </>
                  )}
                  <div className="dropdown-divider" />
                  <button className="dropdown-item danger" onClick={handleLogout}>
                    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" y1="12" x2="9" y2="12"/>
                    </svg>
                    Sign out
                  </button>
                </div>
              )}
            </div>
          ) : (
            <div className="navbar-auth-links">
              <Link to="/login" className="btn btn-ghost" style={{ padding: '8px 18px', fontSize: '0.9rem' }}>
                Sign in
              </Link>
              <Link to="/register" className="btn btn-primary" style={{ padding: '8px 18px', fontSize: '0.9rem' }}>
                Register
              </Link>
            </div>
          )}
        </div>
      </div>
    </nav>
  );
}