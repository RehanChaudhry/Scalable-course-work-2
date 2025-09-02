import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';

const Navbar = () => {
  const { user, isAuthenticated, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <nav style={navStyle}>
      <div style={containerStyle}>
        <Link to='/' style={logoStyle}>
          VideoShare
        </Link>

        <div style={navLinksStyle}>
          {isAuthenticated ? (
            <>
              <span style={userInfoStyle}>
                Welcome, {user?.username} ({user?.role})
              </span>
              {user?.role === 'creator' && (
                <Link to='/upload' style={linkStyle}>
                  Upload Video
                </Link>
              )}
              <button onClick={handleLogout} style={buttonStyle}>
                Logout
              </button>
            </>
          ) : (
            <>
              <Link to='/login' style={linkStyle}>
                Login
              </Link>
              <Link to='/register' style={linkStyle}>
                Register
              </Link>
            </>
          )}
        </div>
      </div>
    </nav>
  );
};

const navStyle = {
  backgroundColor: '#2c3e50',
  color: 'white',
  padding: '1rem 0',
  boxShadow: '0 2px 4px rgba(0,0,0,0.1)',
};

const containerStyle = {
  maxWidth: '1200px',
  margin: '0 auto',
  padding: '0 1rem',
  display: 'flex',
  justifyContent: 'space-between',
  alignItems: 'center',
};

const logoStyle = {
  fontSize: '1.5rem',
  fontWeight: 'bold',
  color: 'white',
  textDecoration: 'none',
};

const navLinksStyle = {
  display: 'flex',
  alignItems: 'center',
  gap: '1rem',
};

const linkStyle = {
  color: 'white',
  textDecoration: 'none',
  padding: '0.5rem 1rem',
  borderRadius: '4px',
  transition: 'background-color 0.2s',
};

const buttonStyle = {
  backgroundColor: '#e74c3c',
  color: 'white',
  border: 'none',
  padding: '0.5rem 1rem',
  borderRadius: '4px',
  cursor: 'pointer',
  transition: 'background-color 0.2s',
};

const userInfoStyle = {
  fontSize: '0.9rem',
  opacity: 0.8,
};

export default Navbar;


