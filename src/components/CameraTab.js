import React, { useState, useRef, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { useLocation } from '../contexts/LocationContext';
import { FaCamera, FaSpinner, FaCheckCircle, FaExclamationTriangle } from 'react-icons/fa';
import axios from 'axios';
import './CameraTab.css';

function CameraTab() {
  const { currentUser } = useAuth();
  const { userLocation, locationError } = useLocation();
  const videoRef = useRef(null);
  const canvasRef = useRef(null);
  const [stream, setStream] = useState(null);
  const [isScanning, setIsScanning] = useState(false);
  const [prediction, setPrediction] = useState(null);
  const [error, setError] = useState(null);
  const [cameraError, setCameraError] = useState(null);

  // Backend API URL - update this for production
  const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000';

  useEffect(() => {
    startCamera();
    return () => {
      if (stream) {
        stream.getTracks().forEach(track => track.stop());
      }
    };
  }, []);

  const startCamera = async () => {
    try {
      const mediaStream = await navigator.mediaDevices.getUserMedia({
        video: { 
          width: { ideal: 1280 },
          height: { ideal: 720 },
          facingMode: 'environment' // Use back camera on mobile
        }
      });
      setStream(mediaStream);
      if (videoRef.current) {
        videoRef.current.srcObject = mediaStream;
      }
      setCameraError(null);
    } catch (err) {
      console.error('Error accessing camera:', err);
      setCameraError('Unable to access camera. Please check permissions.');
    }
  };

  const captureImage = () => {
    const video = videoRef.current;
    const canvas = canvasRef.current;
    const context = canvas.getContext('2d');

    if (video && canvas) {
      canvas.width = video.videoWidth;
      canvas.height = video.videoHeight;
      context.drawImage(video, 0, 0);
      return canvas.toDataURL('image/jpeg', 0.8);
    }
    return null;
  };

  const handleScan = async () => {
    if (!userLocation) {
      setError('Location not available. Please enable location services.');
      return;
    }

    if (!currentUser) {
      setError('Please sign in to scan items.');
      return;
    }

    setIsScanning(true);
    setError(null);
    setPrediction(null);

    try {
      const imageData = captureImage();
      if (!imageData) {
        throw new Error('Failed to capture image');
      }

      const response = await axios.post(`${API_BASE_URL}/predict`, {
        image: imageData,
        latitude: userLocation.latitude,
        longitude: userLocation.longitude,
        user_id: currentUser.uid
      });

      setPrediction(response.data);
    } catch (err) {
      console.error('Error during scan:', err);
      setError(err.response?.data?.error || 'Failed to process image. Please try again.');
    } finally {
      setIsScanning(false);
    }
  };

  const getCategoryColor = (category) => {
    const colors = {
      paper: '#4CAF50',
      plastic: '#2196F3',
      metal: '#FF9800',
      glass: '#9C27B0',
      'e-waste': '#F44336',
      organic: '#8BC34A',
      drugs: '#E91E63',
      mixed: '#607D8B'
    };
    return colors[category] || '#607D8B';
  };

  const getCategoryIcon = (category) => {
    const icons = {
      paper: '📄',
      plastic: '🥤',
      metal: '🥫',
      glass: '🍶',
      'e-waste': '📱',
      organic: '🍎',
      drugs: '💊',
      mixed: '🗑️'
    };
    return icons[category] || '🗑️';
  };

  return (
    <div className="camera-tab">
      <div className="camera-container">
        <div className="camera-feed">
          {cameraError ? (
            <div className="camera-error">
              <FaExclamationTriangle className="error-icon" />
              <p>{cameraError}</p>
              <button onClick={startCamera} className="retry-btn">
                Retry Camera Access
              </button>
            </div>
          ) : (
            <video
              ref={videoRef}
              autoPlay
              playsInline
              muted
              className="camera-video"
            />
          )}
          
          <canvas ref={canvasRef} style={{ display: 'none' }} />
          
          <div className="camera-overlay">
            <div className="scan-frame">
              <div className="corner top-left"></div>
              <div className="corner top-right"></div>
              <div className="corner bottom-left"></div>
              <div className="corner bottom-right"></div>
            </div>
          </div>
        </div>
        
        <div className="camera-controls">
          <button
            className={`scan-button ${isScanning ? 'scanning' : ''}`}
            onClick={handleScan}
            disabled={isScanning || cameraError || !userLocation}
          >
            {isScanning ? (
              <>
                <FaSpinner className="spinner" />
                Scanning...
              </>
            ) : (
              <>
                <FaCamera />
                SCAN
              </>
            )}
          </button>
          
          {locationError && (
            <div className="location-error">
              <FaExclamationTriangle />
              <span>{locationError}</span>
            </div>
          )}
        </div>
      </div>
      
      {prediction && (
        <div className="prediction-result">
          <div className="prediction-header">
            <FaCheckCircle className="success-icon" />
            <h3>Scan Complete!</h3>
          </div>
          
          <div className="prediction-details">
            <div 
              className="category-badge"
              style={{ backgroundColor: getCategoryColor(prediction.prediction.category) }}
            >
              <span className="category-icon">
                {getCategoryIcon(prediction.prediction.category)}
              </span>
              <span className="category-name">
                {prediction.prediction.category.toUpperCase()}
              </span>
            </div>
            
            <div className="confidence">
              Confidence: {Math.round(prediction.prediction.confidence * 100)}%
            </div>
            
            {prediction.building && (
              <div className="building-info">
                <strong>Nearest Building:</strong> {prediction.building}
              </div>
            )}
          </div>
          
          <div className="disposal-instructions">
            <h4>Disposal Instructions:</h4>
            <p>
              {prediction.prediction.category === 'paper' && 'Place in the blue recycling bin for paper products.'}
              {prediction.prediction.category === 'plastic' && 'Place in the blue recycling bin for plastic containers.'}
              {prediction.prediction.category === 'metal' && 'Place in the blue recycling bin for metal cans and containers.'}
              {prediction.prediction.category === 'glass' && 'Place in the blue recycling bin for glass bottles and jars.'}
              {prediction.prediction.category === 'e-waste' && 'Take to designated e-waste collection points on campus.'}
              {prediction.prediction.category === 'organic' && 'Place in the green composting bin for organic waste.'}
              {prediction.prediction.category === 'drugs' && 'Take to designated pharmaceutical disposal locations.'}
              {prediction.prediction.category === 'mixed' && 'Place in the general waste bin if no specific recycling option is available.'}
            </p>
          </div>
        </div>
      )}
      
      {error && (
        <div className="error-message">
          <FaExclamationTriangle className="error-icon" />
          <p>{error}</p>
        </div>
      )}
    </div>
  );
}

export default CameraTab;
