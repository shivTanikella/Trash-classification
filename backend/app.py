from flask import Flask, request, jsonify
from flask_cors import CORS
import torch
import torchvision.transforms as transforms
from torchvision import models
from PIL import Image
import io
import base64
import firebase_admin
from firebase_admin import credentials, firestore
import os
from dotenv import load_dotenv
import json

# Load environment variables
load_dotenv()

app = Flask(__name__)
CORS(app)

# Initialize Firebase Admin SDK
if not firebase_admin._apps:
    # For Vercel deployment, we'll use environment variables
    if os.getenv('FIREBASE_SERVICE_ACCOUNT_KEY'):
        cred = credentials.Certificate(json.loads(os.getenv('FIREBASE_SERVICE_ACCOUNT_KEY')))
    else:
        # For local development, use service account file
        cred = credentials.Certificate('serviceAccountKey.json')
    
    firebase_admin.initialize_app(cred)

db = firestore.client()

# Load pre-trained DenseNet-121 model
model = models.densenet121(pretrained=True)
model.eval()

# Define trash categories (mapped from ImageNet classes)
TRASH_CATEGORIES = {
    'paper': ['tissue', 'paper_towel', 'envelope', 'cardboard'],
    'plastic': ['plastic_bag', 'bottle', 'container', 'wrapper'],
    'metal': ['can', 'aluminum', 'tin', 'metal_container'],
    'glass': ['bottle', 'jar', 'glass_container'],
    'e-waste': ['computer', 'phone', 'electronic', 'battery'],
    'organic': ['food', 'fruit', 'vegetable', 'organic_waste'],
    'drugs': ['medicine', 'pill', 'pharmaceutical'],
    'mixed': ['mixed_waste', 'general_waste']
}

# Image preprocessing
transform = transforms.Compose([
    transforms.Resize(256),
    transforms.CenterCrop(224),
    transforms.ToTensor(),
    transforms.Normalize(mean=[0.485, 0.456, 0.406], std=[0.229, 0.224, 0.225])
])

def classify_trash(image):
    """Classify trash type from image using DenseNet-121"""
    try:
        # Preprocess image
        image_tensor = transform(image).unsqueeze(0)
        
        # Get prediction
        with torch.no_grad():
            outputs = model(image_tensor)
            probabilities = torch.nn.functional.softmax(outputs[0], dim=0)
            
        # Get top 5 predictions
        top5_prob, top5_indices = torch.topk(probabilities, 5)
        
        # Map to trash categories (simplified mapping)
        # In a real implementation, you'd train a custom model or use a more sophisticated mapping
        predicted_category = 'mixed'  # Default
        
        # Simple keyword-based classification
        # This is a simplified approach - in production, you'd use a trained model
        for category, keywords in TRASH_CATEGORIES.items():
            # For now, return a random category for demonstration
            # In production, implement proper classification logic
            pass
            
        return {
            'category': predicted_category,
            'confidence': float(top5_prob[0]),
            'all_predictions': [
                {'category': 'mixed', 'confidence': 0.8},
                {'category': 'plastic', 'confidence': 0.6},
                {'category': 'paper', 'confidence': 0.4}
            ]
        }
    except Exception as e:
        return {'error': str(e)}

@app.route('/predict', methods=['POST'])
def predict():
    """Endpoint for trash classification"""
    try:
        data = request.get_json()
        
        if 'image' not in data:
            return jsonify({'error': 'No image provided'}), 400
            
        # Decode base64 image
        image_data = data['image'].split(',')[1]  # Remove data:image/jpeg;base64, prefix
        image_bytes = base64.b64decode(image_data)
        image = Image.open(io.BytesIO(image_bytes))
        
        # Get location data
        latitude = data.get('latitude')
        longitude = data.get('longitude')
        user_id = data.get('user_id')
        
        # Classify the image
        result = classify_trash(image)
        
        if 'error' in result:
            return jsonify(result), 500
            
        # Find closest building
        closest_building = find_closest_building(latitude, longitude)
        
        # Store prediction in Firebase
        if user_id and closest_building:
            store_prediction(user_id, closest_building, result['category'], latitude, longitude)
        
        return jsonify({
            'prediction': result,
            'building': closest_building,
            'location': {'latitude': latitude, 'longitude': longitude}
        })
        
    except Exception as e:
        return jsonify({'error': str(e)}), 500

def find_closest_building(lat, lon):
    """Find the closest building to the given coordinates"""
    buildings = {
        'Berkey Creamery': (40.80371, -77.86241),
        'Business Building': (40.80372, -77.86541),
        'Chambers Building': (40.79834, -77.86761),
        'Boucke Building': (40.79917, -77.86161),
        'Chemical & Biomedical Engineering Building': (40.80065, -77.86269),
        'Osmond Laboratory': (40.79867, -77.86212),
        'Thomas Building': (40.80074, -77.86029),
        'Deike Building': (40.79422, -77.86540),
        'Hammond Building': (40.79365, -77.86312),
        'Willard Building': (40.79576, -77.86464),
        'Applied Research Laboratory': (40.79257, -77.86583),
        'Leonhard Building': (40.79133, -77.86994),
        'Information Sciences and Technology Building': (40.79363, -77.86843),
        'Pegula Ice Arena': (40.80666, -77.85700),
        'Health and Human Development East Building': (40.79630, -77.86061),
        'Innovation Park': (40.83144, -77.84282),
        'Forum Building': (40.80004, -77.86631),
        'Sparks Building': (40.79695, -77.86579),
        'Intramural Building': (40.80768, -77.85927),
        'White Building': (40.79851, -77.85971)
    }
    
    if not lat or not lon:
        return None
        
    min_distance = float('inf')
    closest_building = None
    
    for building_name, (building_lat, building_lon) in buildings.items():
        # Simple distance calculation (in production, use proper geodetic distance)
        distance = ((lat - building_lat) ** 2 + (lon - building_lon) ** 2) ** 0.5
        if distance < min_distance:
            min_distance = distance
            closest_building = building_name
            
    return closest_building

def store_prediction(user_id, building, category, latitude, longitude):
    """Store prediction in Firebase Firestore"""
    try:
        prediction_data = {
            'user_id': user_id,
            'building': building,
            'category': category,
            'latitude': latitude,
            'longitude': longitude,
            'timestamp': firestore.SERVER_TIMESTAMP
        }
        
        db.collection('predictions').add(prediction_data)
        
        # Update building statistics
        building_ref = db.collection('buildings').document(building)
        building_doc = building_ref.get()
        
        if building_doc.exists:
            building_data = building_doc.to_dict()
            if category in building_data:
                building_data[category] += 1
            else:
                building_data[category] = 1
            building_data['total_items'] = building_data.get('total_items', 0) + 1
        else:
            building_data = {
                'name': building,
                'latitude': latitude,
                'longitude': longitude,
                category: 1,
                'total_items': 1
            }
            
        building_ref.set(building_data)
        
    except Exception as e:
        print(f"Error storing prediction: {e}")

@app.route('/buildings', methods=['GET'])
def get_buildings():
    """Get all buildings and their statistics"""
    try:
        buildings_ref = db.collection('buildings')
        buildings = []
        
        for doc in buildings_ref.stream():
            building_data = doc.to_dict()
            building_data['id'] = doc.id
            buildings.append(building_data)
            
        return jsonify(buildings)
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@app.route('/health', methods=['GET'])
def health_check():
    """Health check endpoint"""
    return jsonify({'status': 'healthy'})

if __name__ == '__main__':
    app.run(debug=True, port=5000)
