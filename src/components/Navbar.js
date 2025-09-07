import React from 'react';
import { useAuth } from '../contexts/AuthContext';
import { FaCamera, FaList, FaMap, FaSignOutAlt, FaUser } from 'react-icons/fa';
import './Navbar.css';

function Navbar({ activeTab, setActiveTab }) {
  const { currentUser, logout } = useAuth();

  const handleLogout = async () => {
    try {
      await logout();
    } catch (error) {
      console.error('Error signing out:', error);
    }
  };

  const tabs = [
    { id: 'camera', label: 'Camera', icon: FaCamera },
    { id: 'collection', label: 'Collection', icon: FaList },
    { id: 'map', label: 'Map', icon: FaMap }
  ];

  return (
    <nav className="navbar">
      <div className="navbar-brand">
        <h1>🗑️ Trash Classification</h1>
      </div>
      
      <div className="navbar-tabs">
        {tabs.map(tab => {
          const Icon = tab.icon;
          return (
            <button
              key={tab.id}
              className={`tab-button ${activeTab === tab.id ? 'active' : ''}`}
              onClick={() => setActiveTab(tab.id)}
            >
              <Icon className="tab-icon" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>
      
      <div className="navbar-user">
        <div className="user-info">
          <FaUser className="user-icon" />
          <span className="user-name">{currentUser?.displayName || 'User'}</span>
        </div>
        <button className="logout-btn" onClick={handleLogout}>
          <FaSignOutAlt />
        </button>
      </div>
    </nav>
  );
}

export default Navbar;
