import React, { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { collection, query, where, getDocs, orderBy } from 'firebase/firestore';
import { db } from '../config/firebase';
import { FaBuilding, FaTrash, FaRecycle, FaChartBar } from 'react-icons/fa';
import axios from 'axios';
import './CollectionTab.css';

function CollectionTab() {
  const { currentUser } = useAuth();
  const [buildings, setBuildings] = useState([]);
  const [userPredictions, setUserPredictions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Backend API URL
  const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000';

  useEffect(() => {
    if (currentUser) {
      fetchBuildings();
      fetchUserPredictions();
    }
  }, [currentUser]);

  const fetchBuildings = async () => {
    try {
      const response = await axios.get(`${API_BASE_URL}/buildings`);
      setBuildings(response.data);
    } catch (err) {
      console.error('Error fetching buildings:', err);
      setError('Failed to load building data');
    }
  };

  const fetchUserPredictions = async () => {
    if (!currentUser) return;

    try {
      const predictionsRef = collection(db, 'predictions');
      const q = query(
        predictionsRef,
        where('user_id', '==', currentUser.uid),
        orderBy('timestamp', 'desc')
      );
      
      const querySnapshot = await getDocs(q);
      const predictions = [];
      
      querySnapshot.forEach((doc) => {
        predictions.push({ id: doc.id, ...doc.data() });
      });
      
      setUserPredictions(predictions);
    } catch (err) {
      console.error('Error fetching user predictions:', err);
      setError('Failed to load your prediction history');
    } finally {
      setLoading(false);
    }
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

  const getBuildingStats = (buildingName) => {
    const buildingPredictions = userPredictions.filter(p => p.building === buildingName);
    const categoryCounts = {};
    
    buildingPredictions.forEach(prediction => {
      const category = prediction.category;
      categoryCounts[category] = (categoryCounts[category] || 0) + 1;
    });
    
    return {
      total: buildingPredictions.length,
      categories: categoryCounts
    };
  };

  const getTotalStats = () => {
    const categoryCounts = {};
    userPredictions.forEach(prediction => {
      const category = prediction.category;
      categoryCounts[category] = (categoryCounts[category] || 0) + 1;
    });
    
    return {
      total: userPredictions.length,
      categories: categoryCounts
    };
  };

  if (loading) {
    return (
      <div className="collection-tab">
        <div className="loading-container">
          <div className="spinner"></div>
          <p>Loading your collection data...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="collection-tab">
        <div className="error-container">
          <FaChartBar className="error-icon" />
          <p>{error}</p>
        </div>
      </div>
    );
  }

  const totalStats = getTotalStats();

  return (
    <div className="collection-tab">
      <div className="collection-header">
        <h2>Your Collection Progress</h2>
        <p>Track your waste classification and recycling efforts across Penn State buildings</p>
      </div>

      {/* Overall Statistics */}
      <div className="stats-overview">
        <div className="stat-card total">
          <FaTrash className="stat-icon" />
          <div className="stat-content">
            <h3>{totalStats.total}</h3>
            <p>Total Items Scanned</p>
          </div>
        </div>
        
        <div className="stat-card recycled">
          <FaRecycle className="stat-icon" />
          <div className="stat-content">
            <h3>{Object.keys(totalStats.categories).length}</h3>
            <p>Categories Identified</p>
          </div>
        </div>
        
        <div className="stat-card buildings">
          <FaBuilding className="stat-icon" />
          <div className="stat-content">
            <h3>{new Set(userPredictions.map(p => p.building)).size}</h3>
            <p>Buildings Visited</p>
          </div>
        </div>
      </div>

      {/* Category Breakdown */}
      {Object.keys(totalStats.categories).length > 0 && (
        <div className="category-breakdown">
          <h3>Category Breakdown</h3>
          <div className="category-grid">
            {Object.entries(totalStats.categories).map(([category, count]) => (
              <div 
                key={category}
                className="category-item"
                style={{ borderLeftColor: getCategoryColor(category) }}
              >
                <span className="category-icon">{getCategoryIcon(category)}</span>
                <div className="category-info">
                  <span className="category-name">{category.toUpperCase()}</span>
                  <span className="category-count">{count} items</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Building Table */}
      <div className="buildings-section">
        <h3>Building-by-Building Breakdown</h3>
        <div className="table-container">
          <table className="buildings-table">
            <thead>
              <tr>
                <th>Building</th>
                <th>Items Scanned</th>
                <th>Categories</th>
                <th>Last Scan</th>
              </tr>
            </thead>
            <tbody>
              {buildings.map((building) => {
                const stats = getBuildingStats(building.name);
                const lastPrediction = userPredictions.find(p => p.building === building.name);
                
                return (
                  <tr key={building.name}>
                    <td className="building-name">
                      <FaBuilding className="building-icon" />
                      {building.name}
                    </td>
                    <td className="item-count">
                      <span className="count-badge">{stats.total}</span>
                    </td>
                    <td className="categories">
                      {Object.keys(stats.categories).length > 0 ? (
                        <div className="category-tags">
                          {Object.entries(stats.categories).map(([category, count]) => (
                            <span 
                              key={category}
                              className="category-tag"
                              style={{ backgroundColor: getCategoryColor(category) }}
                            >
                              {getCategoryIcon(category)} {count}
                            </span>
                          ))}
                        </div>
                      ) : (
                        <span className="no-data">No scans yet</span>
                      )}
                    </td>
                    <td className="last-scan">
                      {lastPrediction ? (
                        <div className="last-scan-info">
                          <span className="scan-category">
                            {getCategoryIcon(lastPrediction.category)} {lastPrediction.category}
                          </span>
                          <span className="scan-date">
                            {lastPrediction.timestamp?.toDate?.()?.toLocaleDateString() || 'Recent'}
                          </span>
                        </div>
                      ) : (
                        <span className="no-data">-</span>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {userPredictions.length === 0 && (
        <div className="empty-state">
          <FaTrash className="empty-icon" />
          <h3>No scans yet!</h3>
          <p>Start scanning items with your camera to build your collection history.</p>
        </div>
      )}
    </div>
  );
}

export default CollectionTab;
