import React from 'react';
import { useAuth } from '../contexts/AuthContext';
import { FaGoogle } from 'react-icons/fa';
import './Login.css';

function Login({ onLogin }) {
  const { signInWithGoogle } = useAuth();

  const handleGoogleSignIn = async () => {
    try {
      await signInWithGoogle();
      onLogin();
    } catch (error) {
      console.error('Error signing in:', error);
    }
  };

  return (
    <div className="login-container">
      <div className="login-card">
        <div className="login-header">
          <h1>🗑️ Trash Classification</h1>
          <p>Help Penn State become more sustainable by properly classifying your waste!</p>
        </div>
        
        <div className="login-content">
          <h2>Welcome to Penn State Trash Classification</h2>
          <p>Sign in with your Google account to start scanning and tracking your waste disposal habits.</p>
          
          <button 
            className="google-signin-btn"
            onClick={handleGoogleSignIn}
          >
            <FaGoogle className="google-icon" />
            Sign in with Google
          </button>
        </div>
        
        <div className="login-features">
          <h3>Features:</h3>
          <ul>
            <li>📸 Real-time camera scanning</li>
            <li>🗺️ Interactive campus map</li>
            <li>📊 Track your recycling progress</li>
            <li>🏢 Building-specific waste data</li>
          </ul>
        </div>
      </div>
    </div>
  );
}

export default Login;
