from flask import Flask, request, jsonify
from flask_cors import CORS
import os

# Set environment variable to handle legacy models
os.environ['TF_ENABLE_ONEDNN_OPTS'] = '0'

import tensorflow as tf
from tensorflow import keras
from ultralytics import YOLO
import numpy as np
from PIL import Image
import io
import base64

app = Flask(__name__)
CORS(app)

# Disable HTML error pages - always return JSON
app.config['JSONIFY_PRETTYPRINT_REGULAR'] = False

# Ensure all errors return JSON, not HTML
@app.errorhandler(404)
def not_found(error):
    response = jsonify({'success': False, 'message': 'Endpoint not found'})
    response.headers.add('Content-Type', 'application/json')
    return response, 404

@app.errorhandler(500)
def internal_error(error):
    response = jsonify({'success': False, 'message': 'Internal server error'})
    response.headers.add('Content-Type', 'application/json')
    return response, 500

@app.errorhandler(400)
def bad_request(error):
    response = jsonify({'success': False, 'message': 'Bad request'})
    response.headers.add('Content-Type', 'application/json')
    return response, 400

@app.errorhandler(Exception)
def handle_exception(e):
    # Handle all unhandled exceptions
    import traceback
    print(f"❌ Unhandled exception: {str(e)}")
    print(traceback.format_exc())
    response = jsonify({
        'success': False,
        'message': f'Server error: {str(e)}'
    })
    response.headers.add('Content-Type', 'application/json')
    return response, 500

# Load the models
CNN_MODEL_PATH = 'Baseline_CNN.h5'
YOLO_MODEL_PATH = 'best.pt'
cnn_model = None
yolo_model = None

# Disease classes - Alphabetical order for Baseline_CNN
DISEASE_CLASSES = [
    'Early_blight',
    'Healthy_leaf',
    'Insect_damage',
    'Leaf_curl_disease',
    'Leaf_miner',
    'Nutrient_deficiency',
    'Red_spider_mites',
    'Thrips',
    'Viral_disease'
]

def load_models():
    global cnn_model, yolo_model
    try:
        # Load CNN model
        print("🔄 Loading CNN model...")
        cnn_model = keras.models.load_model(CNN_MODEL_PATH, compile=False)
        print(f"✅ CNN Model loaded successfully from {CNN_MODEL_PATH}")
        
        # Load YOLO model
        print("🔄 Loading YOLO model...")
        yolo_model = YOLO(YOLO_MODEL_PATH)
        print(f"✅ YOLO Model loaded successfully from {YOLO_MODEL_PATH}")
        
        return True
    except Exception as e:
        error_msg = str(e)
        print(f"❌ Error loading models: {error_msg}")
        
        # Check if it's the 'reduction=auto' compatibility issue
        if 'reduction' in error_msg.lower() and 'auto' in error_msg.lower():
            print("\n" + "="*60)
            print("⚠️  COMPATIBILITY ISSUE DETECTED")
            print("="*60)
            print("\nThe model was saved with an older TensorFlow version")
            print("that used 'reduction=auto', which is not supported in")
            print("TensorFlow 2.15+.\n")
            print("SOLUTION:")
            print("1. Downgrade TensorFlow to 2.13.0:")
            print("   pip install tensorflow==2.13.0")
            print("\n2. OR update requirements.txt and reinstall:")
            print("   pip install -r requirements.txt")
            print("="*60 + "\n")
            return False
        else:
            print(f"❌ Unexpected error: {error_msg}")
            return False

def preprocess_for_cnn(image, target_size=(224, 224)):
    """Preprocess image crop for CNN prediction"""
    # Resize image
    if image.size != target_size:
        image = image.resize(target_size)
    
    # Convert to array
    img_array = np.array(image)
    
    # Normalize pixel values to [0, 1] as expected by Baseline_CNN
    img_array = img_array.astype('float32') / 255.0
    
    # Expand dimensions for batch
    img_array = np.expand_dims(img_array, axis=0)
    
    return img_array

def decode_image(image_data):
    """Decode base64 image string to PIL Image"""
    if isinstance(image_data, str):
        if image_data.startswith('data:image'):
            # Remove data URL prefix
            image_data = image_data.split(',')[1]
        image_bytes = base64.b64decode(image_data)
        image = Image.open(io.BytesIO(image_bytes))
    else:
        # Assuming bytes
        image = Image.open(io.BytesIO(image_data))
        
    # Convert to RGB if necessary
    if image.mode != 'RGB':
        image = image.convert('RGB')
    return image

def predict_disease(image_data):
    """Predict disease using YOLO for localization and CNN for detection"""
    try:
        print("🔄 Decoding image...")
        original_image = decode_image(image_data)
        
        print("🔄 Running YOLO detection...")
        # Run YOLO inference
        results = yolo_model(original_image)
        
        detections = []
        
        # Process results
        for r in results:
            boxes = r.boxes
            for box in boxes:
                # Get box coordinates
                x1, y1, x2, y2 = box.xyxy[0].tolist() # Coordinates
                
                # Crop image
                crop = original_image.crop((x1, y1, x2, y2))
                
                # Preprocess for CNN
                processed_crop = preprocess_for_cnn(crop)
                
                # Predict with CNN
                print("🔄 Running CNN classification on crop...")
                predictions = cnn_model.predict(processed_crop, verbose=0)
                
                # Get predicted class
                predicted_index = int(np.argmax(predictions[0]))
                confidence = float(predictions[0][predicted_index] * 100)
                disease_name = DISEASE_CLASSES[predicted_index]
                
                detections.append({
                    'box': [x1, y1, x2, y2],
                    'disease_name': disease_name,
                    'confidence': confidence,
                    'is_healthy': disease_name.lower() == 'healthy_leaf'
                })
        
        # If no detections found by YOLO, maybe try full image classification as fallback?
        # Or just report no findings. 
        # For better integration, let's try full image if empty.
        if not detections:
            print("⚠️ No objects detected by YOLO. Trying full image classification...")
            processed_full = preprocess_for_cnn(original_image)
            predictions = cnn_model.predict(processed_full, verbose=0)
            predicted_index = int(np.argmax(predictions[0]))
            confidence = float(predictions[0][predicted_index] * 100)
            disease_name = DISEASE_CLASSES[predicted_index]
            
            detections.append({
                'box': [0, 0, original_image.width, original_image.height],
                'disease_name': disease_name,
                'confidence': confidence,
                'is_healthy': disease_name.lower() == 'healthy_leaf',
                'note': 'Full image classification (fallback)'
            })

        # Select the "best" detection to return as primary result (legacy support)
        # We pick the one with highest confidence or priority (e.g. disease > healthy)
        # Sort by confidence first
        detections.sort(key=lambda x: x['confidence'], reverse=True)
        
        best_result = detections[0]
        
        # Format display name
        display_name = best_result['disease_name'].replace('_', ' ')
        
        # Consistent display name formatting
        if 'spider mites' in display_name.lower():
            display_name = 'Spider Mites'
        elif 'yellow leaf curl' in display_name.lower():
            display_name = 'Yellow Leaf Curl Virus'
        elif 'mosaic' in display_name.lower():
            display_name = 'Mosaic Virus'
        elif 'bacterial spot' in display_name.lower():
            display_name = 'Bacterial Spot'
        # Add more mappings as needed matching the DISEAE_CLASSES
        
        print(f"✅ Primary Result: {display_name} ({best_result['confidence']:.2f}%)")
        
        return {
            'disease_name': display_name,
            'is_healthy': best_result['is_healthy'],
            'confidence': round(best_result['confidence'], 2),
            'detections': detections # Include full details
        }

    except Exception as e:
        import traceback
        error_trace = traceback.format_exc()
        print(f"❌ Error in predict_disease: {str(e)}")
        print(f"Traceback: {error_trace}")
        raise Exception(f"Error making prediction: {str(e)}")

@app.route('/', methods=['GET'])
def root():
    return jsonify({
        'service': 'TomatoGuard AI ML Service (YOLO+CNN)',
        'status': 'running',
        'models_loaded': cnn_model is not None and yolo_model is not None,
        'endpoints': {
            'health': '/api/health',
            'predict': '/api/predict (POST)'
        }
    })

@app.route('/api/health', methods=['GET'])
def health_check():
    return jsonify({
        'status': 'OK',
        'models_loaded': cnn_model is not None and yolo_model is not None
    })

@app.route('/api/predict', methods=['POST', 'OPTIONS'])
def predict():
    # Handle CORS preflight
    if request.method == 'OPTIONS':
        response = jsonify({'status': 'ok'})
        response.headers.add('Access-Control-Allow-Origin', '*')
        response.headers.add('Access-Control-Allow-Headers', 'Content-Type')
        response.headers.add('Access-Control-Allow-Methods', 'POST, OPTIONS')
        return response
    
    try:
        if cnn_model is None or yolo_model is None:
            return jsonify({
                'success': False,
                'message': 'Models not loaded'
            }), 500
        
        data = request.get_json()
        
        if not data:
            return jsonify({
                'success': False,
                'message': 'No JSON data received'
            }), 400
        
        if 'image' not in data:
            return jsonify({
                'success': False,
                'message': 'No image provided'
            }), 400
        
        image_data = data['image']
        
        if not image_data:
            return jsonify({
                'success': False,
                'message': 'Image data is empty'
            }), 400
        
        # Make prediction
        result = predict_disease(image_data)
        
        response = jsonify({
            'success': True,
            'result': result
        })
        response.headers.add('Access-Control-Allow-Origin', '*')
        return response
        
    except Exception as e:
        import traceback
        error_trace = traceback.format_exc()
        print(f"❌ Error in prediction: {str(e)}")
        print(f"Traceback: {error_trace}")
        response = jsonify({
            'success': False,
            'message': str(e)
        })
        response.headers.add('Access-Control-Allow-Origin', '*')
        return response, 500

if __name__ == '__main__':
    print("🔄 Loading ML models...")
    if load_models():
        print("🚀 Starting Flask server...")
        app.run(host='0.0.0.0', port=5000, debug=False, use_reloader=False)
    else:
        print("❌ Failed to load models.")
