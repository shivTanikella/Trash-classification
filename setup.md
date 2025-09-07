# 🚀 Setup Instructions

## Quick Setup Guide

### 1. Firebase Configuration Required

Before running the application, you need to set up Firebase:

#### A. Create Firebase Project
1. Go to [Firebase Console](https://console.firebase.google.com/)
2. Click "Create a project"
3. Follow the setup wizard

#### B. Enable Authentication
1. In your Firebase project, go to "Authentication"
2. Click "Get started"
3. Go to "Sign-in method" tab
4. Enable "Google" provider
5. Add your domain to authorized domains

#### C. Enable Firestore Database
1. Go to "Firestore Database"
2. Click "Create database"
3. Choose "Start in test mode" (for development)
4. Select a location

#### D. Get Configuration Keys
1. Go to Project Settings (gear icon)
2. Scroll down to "Your apps"
3. Click "Add app" and select Web (</>) icon
4. Register your app
5. Copy the configuration object

### 2. Environment Setup

#### Create `.env` file in root directory:
```env
REACT_APP_FIREBASE_API_KEY=your_api_key_here
REACT_APP_FIREBASE_AUTH_DOMAIN=your_project_id.firebaseapp.com
REACT_APP_FIREBASE_PROJECT_ID=your_project_id_here
REACT_APP_FIREBASE_STORAGE_BUCKET=your_project_id.appspot.com
REACT_APP_FIREBASE_MESSAGING_SENDER_ID=your_sender_id_here
REACT_APP_FIREBASE_APP_ID=your_app_id_here
REACT_APP_API_URL=http://localhost:5000
```

#### Create `backend/.env` file:
```env
FIREBASE_SERVICE_ACCOUNT_KEY={"type":"service_account","project_id":"your_project_id",...}
```

#### Get Service Account Key:
1. Go to Firebase Console > Project Settings > Service Accounts
2. Click "Generate new private key"
3. Download the JSON file
4. Copy the entire JSON content to your `backend/.env` file as `FIREBASE_SERVICE_ACCOUNT_KEY`

### 3. Install Backend Dependencies

```bash
cd backend
pip install -r requirements.txt
```

### 4. Run the Application

#### Terminal 1 - Backend:
```bash
cd backend
python app.py
```

#### Terminal 2 - Frontend:
```bash
npm start
```

### 5. Access the Application

- Frontend: http://localhost:3000
- Backend API: http://localhost:5000

## 🔧 Troubleshooting

### Common Issues:

1. **Firebase Authentication Error**: Make sure Google sign-in is enabled and your domain is authorized
2. **Camera Access Denied**: Grant camera permissions in your browser
3. **Location Access Denied**: Allow location access for building detection
4. **CORS Errors**: Make sure the backend is running on port 5000

### Browser Requirements:
- Modern browser with camera support
- HTTPS required for camera access in production
- Location services enabled

## 📱 Testing

1. Sign in with Google
2. Allow camera and location permissions
3. Try scanning an item with the camera
4. Check the Collection tab for your scan history
5. Explore the Map tab to see building data

## 🚀 Deployment

See the main README.md for Vercel deployment instructions.
