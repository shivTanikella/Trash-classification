import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { AuthProvider } from './contexts/AuthContext';
import { LocationProvider } from './contexts/LocationContext';
import CameraTab from './components/CameraTab';
import CollectionTab from './components/CollectionTab';
import MapTab from './components/MapTab';
import Login from './components/Login';
import Navbar from './components/Navbar';
import './App.css';

function App() {
  const [activeTab, setActiveTab] = useState('camera');
  const [isAuthenticated, setIsAuthenticated] = useState(false);

  const renderTabContent = () => {
    switch (activeTab) {
      case 'camera':
        return <CameraTab />;
      case 'collection':
        return <CollectionTab />;
      case 'map':
        return <MapTab />;
      default:
        return <CameraTab />;
    }
  };

  if (!isAuthenticated) {
    return (
      <AuthProvider>
        <Login onLogin={() => setIsAuthenticated(true)} />
      </AuthProvider>
    );
  }

  return (
    <AuthProvider>
      <LocationProvider>
        <Router>
          <div className="App">
            <Navbar activeTab={activeTab} setActiveTab={setActiveTab} />
            <main className="main-content">
              {renderTabContent()}
            </main>
          </div>
        </Router>
      </LocationProvider>
    </AuthProvider>
  );
}

export default App;
