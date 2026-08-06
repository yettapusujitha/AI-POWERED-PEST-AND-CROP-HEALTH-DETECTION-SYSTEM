
import os
import tensorflow as tf
from tensorflow import keras
from ultralytics import YOLO

# Validate paths
cnn_path = 'Baseline_CNN.h5'
yolo_path = 'best.pt'

print(f"Checking {cnn_path}...")
if os.path.exists(cnn_path):
    try:
        model = keras.models.load_model(cnn_path, compile=False)
        print("CNN Model loaded successfully")
        if hasattr(model, 'input_shape'):
            print(f"CNN Input shape: {model.input_shape}")
        
        # Check for rescaling layer
        for layer in model.layers:
            if 'rescaling' in layer.name.lower():
                print(f"Found rescaling layer: {layer.name} config: {layer.get_config()}")
    except Exception as e:
        print(f"Error loading CNN: {e}")
else:
    print("CNN file not found")

print(f"\nChecking {yolo_path}...")
if os.path.exists(yolo_path):
    try:
        yolo = YOLO(yolo_path)
        print("YOLO Model loaded successfully")
        print(f"YOLO names: {yolo.names}")
    except Exception as e:
        print(f"Error loading YOLO: {e}")
else:
    print("YOLO file not found")
