# 🗑️ Penn State Trash Classification App

A full-stack React.js application that helps Penn State students and staff properly classify and dispose of waste items using AI-powered image recognition. The app features real-time camera scanning, interactive campus maps, and building-specific waste tracking.

## 🌟 Features

- **📸 Real-time Camera Scanning**: Use your device's camera to scan waste items and get instant classification
- **🗺️ Interactive Campus Map**: View all Penn State buildings with waste data on an interactive Leaflet map
- **📊 Collection Tracking**: Track your waste disposal habits and recycling progress across campus buildings
- **🔐 Google Authentication**: Secure login using Firebase Authentication with Google Sign-In
- **🏢 Building-specific Data**: See waste statistics for each building on campus
- **📱 Mobile Responsive**: Optimized for both desktop and mobile devices

## 🏗️ Architecture

### Frontend (React.js)
- **React 19** with modern hooks and context API
- **Leaflet** for interactive maps
- **Firebase** for authentication and data storage
- **Axios** for API communication
- **React Icons** for consistent iconography

### Backend (Flask)
- **Flask** web framework
- **DenseNet-121** pre-trained model for image classification
- **Firebase Admin SDK** for server-side database operations
- **CORS** enabled for cross-origin requests

### Deployment
- **Vercel** for both frontend and backend deployment
- **Serverless functions** for the Flask backend

## 🚀 Quick Start

### Prerequisites
- Node.js (v16 or higher)
- Python (v3.8 or higher)
- Firebase project
- Google Cloud account

### 1. Clone the Repository
```bash
git clone <your-repo-url>
cd trashclassification
```

### 2. Install Frontend Dependencies
```bash
npm install
```

### 3. Install Backend Dependencies
```bash
cd backend
pip install -r requirements.txt
```

### 4. Firebase Setup

#### Create a Firebase Project
1. Go to [Firebase Console](https://console.firebase.google.com/)
2. Create a new project
3. Enable Authentication and Firestore Database
4. Add Google as a sign-in provider

#### Get Firebase Configuration
1. Go to Project Settings > General
2. Add a web app to your project
3. Copy the Firebase configuration

#### Create Environment Files
Create `.env` file in the root directory:
```env
REACT_APP_FIREBASE_API_KEY=your_firebase_api_key
REACT_APP_FIREBASE_AUTH_DOMAIN=your_project_id.firebaseapp.com
REACT_APP_FIREBASE_PROJECT_ID=your_project_id
REACT_APP_FIREBASE_STORAGE_BUCKET=your_project_id.appspot.com
REACT_APP_FIREBASE_MESSAGING_SENDER_ID=your_messaging_sender_id
REACT_APP_FIREBASE_APP_ID=your_app_id
REACT_APP_API_URL=http://localhost:5000
```

Create `backend/.env` file:
```env
FIREBASE_SERVICE_ACCOUNT_KEY={"type":"service_account","project_id":"your_project_id",...}
```

#### Generate Service Account Key
1. Go to Firebase Console > Project Settings > Service Accounts
2. Generate a new private key
3. Copy the JSON content to your `backend/.env` file as `FIREBASE_SERVICE_ACCOUNT_KEY`

### 5. Run the Application

#### Start the Backend
```bash
cd backend
python app.py
```

#### Start the Frontend
```bash
npm start
```

The app will be available at `http://localhost:3000`

## 🏢 Penn State Buildings

The app includes data for the following Penn State buildings:

- Berkey Creamery
- Business Building
- Chambers Building
- Boucke Building
- Chemical & Biomedical Engineering Building
- Osmond Laboratory
- Thomas Building
- Deike Building
- Hammond Building
- Willard Building
- Applied Research Laboratory
- Leonhard Building
- Information Sciences and Technology Building
- Pegula Ice Arena
- Health and Human Development East Building
- Innovation Park
- Forum Building
- Sparks Building
- Intramural Building
- White Building

## 🗂️ Project Structure

```
trashclassification/
├── src/
│   ├── components/          # React components
│   │   ├── CameraTab.js     # Camera scanning interface
│   │   ├── CollectionTab.js # User statistics and building data
│   │   ├── MapTab.js        # Interactive campus map
│   │   ├── Login.js         # Authentication component
│   │   └── Navbar.js        # Navigation component
│   ├── contexts/            # React context providers
│   │   ├── AuthContext.js   # Firebase authentication
│   │   └── LocationContext.js # Geolocation management
│   ├── config/
│   │   └── firebase.js      # Firebase configuration
│   └── App.js               # Main application component
├── backend/
│   ├── app.py               # Flask backend server
│   ├── requirements.txt     # Python dependencies
│   └── vercel.json          # Vercel deployment config
├── public/                  # Static assets
└── package.json             # Node.js dependencies
```

## 🚀 Deployment

### Deploy to Vercel

#### 1. Install Vercel CLI
```bash
npm i -g vercel
```

#### 2. Deploy Frontend
```bash
vercel
```

#### 3. Deploy Backend
```bash
cd backend
vercel
```

#### 4. Configure Environment Variables
In your Vercel dashboard, add the following environment variables:
- `REACT_APP_FIREBASE_API_KEY`
- `REACT_APP_FIREBASE_AUTH_DOMAIN`
- `REACT_APP_FIREBASE_PROJECT_ID`
- `REACT_APP_FIREBASE_STORAGE_BUCKET`
- `REACT_APP_FIREBASE_MESSAGING_SENDER_ID`
- `REACT_APP_FIREBASE_APP_ID`
- `REACT_APP_API_URL` (your deployed backend URL)
- `FIREBASE_SERVICE_ACCOUNT_KEY`

## 🔧 Configuration

### Firebase Firestore Schema

#### Collections:
- **predictions**: User scan results
  ```json
  {
    "user_id": "string",
    "building": "string",
    "category": "string",
    "latitude": "number",
    "longitude": "number",
    "timestamp": "timestamp"
  }
  ```

- **buildings**: Building statistics
  ```json
  {
    "name": "string",
    "latitude": "number",
    "longitude": "number",
    "paper": "number",
    "plastic": "number",
    "metal": "number",
    "glass": "number",
    "e-waste": "number",
    "organic": "number",
    "drugs": "number",
    "mixed": "number",
    "total_items": "number"
  }
  ```

### API Endpoints

- `POST /predict` - Classify waste from image
- `GET /buildings` - Get all building data
- `GET /health` - Health check

## 🎯 Usage

1. **Sign In**: Use your Google account to authenticate
2. **Allow Location**: Grant location permissions for building detection
3. **Scan Items**: Use the camera tab to scan waste items
4. **View Progress**: Check your collection tab for statistics
5. **Explore Map**: Use the map tab to see building data

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## 📄 License

This project is licensed under the MIT License.

## 🆘 Support

For support, please contact the development team or create an issue in the repository.

## 🔮 Future Enhancements

- Custom ML model training for better accuracy
- Gamification features (badges, leaderboards)
- Integration with campus waste management systems
- Real-time notifications for waste collection
- Multi-language support
- Offline mode capabilities

### Code Splitting

This section has moved here: [https://facebook.github.io/create-react-app/docs/code-splitting](https://facebook.github.io/create-react-app/docs/code-splitting)

### Analyzing the Bundle Size

This section has moved here: [https://facebook.github.io/create-react-app/docs/analyzing-the-bundle-size](https://facebook.github.io/create-react-app/docs/analyzing-the-bundle-size)

### Making a Progressive Web App

This section has moved here: [https://facebook.github.io/create-react-app/docs/making-a-progressive-web-app](https://facebook.github.io/create-react-app/docs/making-a-progressive-web-app)

### Advanced Configuration

This section has moved here: [https://facebook.github.io/create-react-app/docs/advanced-configuration](https://facebook.github.io/create-react-app/docs/advanced-configuration)

### Deployment

This section has moved here: [https://facebook.github.io/create-react-app/docs/deployment](https://facebook.github.io/create-react-app/docs/deployment)

### `npm run build` fails to minify

This section has moved here: [https://facebook.github.io/create-react-app/docs/troubleshooting#npm-run-build-fails-to-minify](https://facebook.github.io/create-react-app/docs/troubleshooting#npm-run-build-fails-to-minify)
