import React, { useState, useEffect } from 'react';
import { MapContainer, TileLayer, Marker, Popup, useMap } from 'react-leaflet';
import { Icon } from 'leaflet';
import { useLocation } from '../contexts/LocationContext';
import { FaMapMarkerAlt, FaTrash, FaRecycle, FaBuilding } from 'react-icons/fa';
import axios from 'axios';
import 'leaflet/dist/leaflet.css';
import './MapTab.css';

// Fix for default markers in react-leaflet
delete Icon.Default.prototype._getIconUrl;
Icon.Default.mergeOptions({
  iconRetinaUrl: require('leaflet/dist/images/marker-icon-2x.png'),
  iconUrl: require('leaflet/dist/images/marker-icon.png'),
  shadowUrl: require('leaflet/dist/images/marker-shadow.png'),
});

function MapTab() {
  const { userLocation } = useLocation();
  const [buildings, setBuildings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [selectedBuilding, setSelectedBuilding] = useState(null);

  // Backend API URL
  const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000';

  // Penn State building coordinates
  const buildingCoordinates = {
    'Berkey Creamery': [40.80371, -77.86241],
    'Business Building': [40.80372, -77.86541],
    'Chambers Building': [40.79834, -77.86761],
    'Boucke Building': [40.79917, -77.86161],
    'Chemical & Biomedical Engineering Building': [40.80065, -77.86269],
    'Osmond Laboratory': [40.79867, -77.86212],
    'Thomas Building': [40.80074, -77.86029],
    'Deike Building': [40.79422, -77.86540],
    'Hammond Building': [40.79365, -77.86312],
    'Willard Building': [40.79576, -77.86464],
    'Applied Research Laboratory': [40.79257, -77.86583],
    'Leonhard Building': [40.79133, -77.86994],
    'Information Sciences and Technology Building': [40.79363, -77.86843],
    'Pegula Ice Arena': [40.80666, -77.85700],
    'Health and Human Development East Building': [40.79630, -77.86061],
    'Innovation Park': [40.83144, -77.84282],
    'Forum Building': [40.80004, -77.86631],
    'Sparks Building': [40.79695, -77.86579],
    'Intramural Building': [40.80768, -77.85927],
    'White Building': [40.79851, -77.85971]
  };

  useEffect(() => {
    fetchBuildings();
  }, []);

  const fetchBuildings = async () => {
    try {
      const response = await axios.get(`${API_BASE_URL}/buildings`);
      setBuildings(response.data);
    } catch (err) {
      console.error('Error fetching buildings:', err);
      setError('Failed to load building data');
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

  const createCustomIcon = (buildingName) => {
    const building = buildings.find(b => b.name === buildingName);
    const totalItems = building?.total_items || 0;
    
    return new Icon({
      iconUrl: `data:image/svg+xml;base64,${btoa(`
        <svg width="30" height="30" viewBox="0 0 30 30" xmlns="http://www.w3.org/2000/svg">
          <circle cx="15" cy="15" r="12" fill="#4CAF50" stroke="white" stroke-width="2"/>
          <text x="15" y="19" text-anchor="middle" fill="white" font-size="10" font-weight="bold">${totalItems}</text>
        </svg>
      `)}`,
      iconSize: [30, 30],
      iconAnchor: [15, 15],
      popupAnchor: [0, -15]
    });
  };

  const MapCenter = () => {
    const map = useMap();
    
    useEffect(() => {
      if (userLocation) {
        map.setView([userLocation.latitude, userLocation.longitude], 16);
      }
    }, [userLocation, map]);
    
    return null;
  };

  if (loading) {
    return (
      <div className="map-tab">
        <div className="loading-container">
          <div className="spinner"></div>
          <p>Loading map...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="map-tab">
        <div className="error-container">
          <FaMapMarkerAlt className="error-icon" />
          <p>{error}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="map-tab">
      <div className="map-header">
        <h2>Penn State Campus Map</h2>
        <p>Click on building markers to see waste classification data</p>
      </div>

      <div className="map-container">
        <MapContainer
          center={userLocation ? [userLocation.latitude, userLocation.longitude] : [40.7983, -77.8599]}
          zoom={16}
          style={{ height: '70vh', width: '100%' }}
          className="campus-map"
        >
          <TileLayer
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          />
          
          <MapCenter />
          
          {/* User location marker */}
          {userLocation && (
            <Marker position={[userLocation.latitude, userLocation.longitude]}>
              <Popup>
                <div className="user-location-popup">
                  <FaMapMarkerAlt className="user-icon" />
                  <strong>Your Location</strong>
                  <p>Lat: {userLocation.latitude.toFixed(6)}</p>
                  <p>Lng: {userLocation.longitude.toFixed(6)}</p>
                </div>
              </Popup>
            </Marker>
          )}
          
          {/* Building markers */}
          {Object.entries(buildingCoordinates).map(([buildingName, coordinates]) => {
            const building = buildings.find(b => b.name === buildingName);
            const totalItems = building?.total_items || 0;
            
            return (
              <Marker
                key={buildingName}
                position={coordinates}
                icon={createCustomIcon(buildingName)}
                eventHandlers={{
                  click: () => setSelectedBuilding(building)
                }}
              >
                <Popup>
                  <div className="building-popup">
                    <div className="popup-header">
                      <FaBuilding className="building-icon" />
                      <h3>{buildingName}</h3>
                    </div>
                    
                    <div className="popup-stats">
                      <div className="stat-item">
                        <FaTrash className="stat-icon" />
                        <span>Total Items: {totalItems}</span>
                      </div>
                    </div>
                    
                    {building && Object.keys(building).length > 3 && (
                      <div className="popup-categories">
                        <h4>Waste Categories:</h4>
                        <div className="category-list">
                          {Object.entries(building)
                            .filter(([key, value]) => 
                              !['name', 'latitude', 'longitude', 'total_items'].includes(key) && 
                              typeof value === 'number' && value > 0
                            )
                            .map(([category, count]) => (
                              <div key={category} className="category-item">
                                <span 
                                  className="category-dot"
                                  style={{ backgroundColor: getCategoryColor(category) }}
                                ></span>
                                <span className="category-name">{getCategoryIcon(category)} {category}</span>
                                <span className="category-count">{count}</span>
                              </div>
                            ))}
                        </div>
                      </div>
                    )}
                    
                    {(!building || totalItems === 0) && (
                      <div className="no-data">
                        <p>No waste data available for this building yet.</p>
                      </div>
                    )}
                  </div>
                </Popup>
              </Marker>
            );
          })}
        </MapContainer>
      </div>

      {/* Building Details Sidebar */}
      {selectedBuilding && (
        <div className="building-details">
          <div className="details-header">
            <h3>{selectedBuilding.name}</h3>
            <button 
              className="close-btn"
              onClick={() => setSelectedBuilding(null)}
            >
              ×
            </button>
          </div>
          
          <div className="details-content">
            <div className="building-stats">
              <div className="stat-card">
                <FaTrash className="stat-icon" />
                <div>
                  <h4>{selectedBuilding.total_items || 0}</h4>
                  <p>Total Items</p>
                </div>
              </div>
            </div>
            
            {Object.keys(selectedBuilding).length > 3 && (
              <div className="category-breakdown">
                <h4>Waste Categories</h4>
                {Object.entries(selectedBuilding)
                  .filter(([key, value]) => 
                    !['name', 'latitude', 'longitude', 'total_items'].includes(key) && 
                    typeof value === 'number' && value > 0
                  )
                  .map(([category, count]) => (
                    <div key={category} className="category-row">
                      <span className="category-info">
                        <span 
                          className="category-dot"
                          style={{ backgroundColor: getCategoryColor(category) }}
                        ></span>
                        {getCategoryIcon(category)} {category.toUpperCase()}
                      </span>
                      <span className="category-count">{count}</span>
                    </div>
                  ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Legend */}
      <div className="map-legend">
        <h4>Legend</h4>
        <div className="legend-items">
          <div className="legend-item">
            <div className="legend-marker user"></div>
            <span>Your Location</span>
          </div>
          <div className="legend-item">
            <div className="legend-marker building"></div>
            <span>Buildings (number = total items)</span>
          </div>
        </div>
      </div>
    </div>
  );
}

export default MapTab;
