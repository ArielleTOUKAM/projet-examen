import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../store/AuthContext';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { 
  faFolder, 
  faUser, 
  faSignOutAlt, 
  faBars, 
  faTimes,
  faHome,
  faChartBar
} from '@fortawesome/free-solid-svg-icons';

const Sidebar = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [isOpen, setIsOpen] = useState(false);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const isActive = (path) => location.pathname === path;

  const toggleSidebar = () => {
    setIsOpen(!isOpen);
  };

  return (
    <>
      {/* Toggle Button (Mobile) */}
      <button className="sidebar-toggle" onClick={toggleSidebar}>
        <FontAwesomeIcon icon={isOpen ? faTimes : faBars} />
      </button>

      {/* Sidebar */}
      <aside className={`sidebar ${isOpen ? 'open' : ''}`}>
        {/* Header */}
        <div className="sidebar-header">
          <Link to="/projects" className="sidebar-brand">
            <div className="brand-icon">TaskGest</div>
          </Link>
        </div>

        {/* Navigation */}
        <nav className="sidebar-nav">
          <Link
            to="/dashboard"
            className={`nav-item ${isActive('/dashboard') ? 'active' : ''}`}
            onClick={() => setIsOpen(false)}
          >
            <FontAwesomeIcon icon={faChartBar} className="nav-icon" />
            <span>Dashboard</span>
          </Link>

          <Link
            to="/projects"
            className={`nav-item ${isActive('/projects') ? 'active' : ''}`}
            onClick={() => setIsOpen(false)}
          >
            <FontAwesomeIcon icon={faFolder} className="nav-icon" />
            <span>Projects</span>
          </Link>

          <Link
            to="/profile"
            className={`nav-item ${isActive('/profile') ? 'active' : ''}`}
            onClick={() => setIsOpen(false)}
          >
            <FontAwesomeIcon icon={faUser} className="nav-icon" />
            <span>Profile</span>
          </Link>
        </nav>

        {/* User Info */}
        <div className="sidebar-footer">
          <div className="user-info">
            <div className="user-avatar">
              {user?.nom?.charAt(0).toUpperCase() || 'U'}
            </div>
            <div className="user-details">
              <p className="user-name">{user?.nom}</p>
              <p className="user-role">{user?.role}</p>
            </div>
          </div>
          <button className="logout-btn" onClick={handleLogout} title="Logout">
            <FontAwesomeIcon icon={faSignOutAlt} />
          </button>
        </div>
      </aside>

      {/* Overlay (Mobile) */}
      {isOpen && <div className="sidebar-overlay" onClick={toggleSidebar}></div>}
    </>
  );
};

export default Sidebar;
