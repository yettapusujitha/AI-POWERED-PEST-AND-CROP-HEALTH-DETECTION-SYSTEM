
import os
import tensorflow as tf
from tensorflow import keras
from ultralytics import YOLO
import sys
import json

output = {}

try:
    print("Loading CNN...")
    cnn_model = keras.models.load_model('Baseline_CNN.h5', compile=False)
    
    input_shape = cnn_model.input_shape
    output_shape = cnn_model.output_shape
    
    layers_info = []
    for layer in cnn_model.layers:
        layers_info.append({
            'name': layer.name,
            'class': layer.__class__.__name__
        })
        
    output['cnn'] = {
        'input_shape': input_shape,
        'output_shape': output_shape,
        'layers': layers_info[:5] # Just first 5 to check for rescaling
    }
except Exception as e:
    output['cnn_error'] = str(e)

try:
    print("Loading YOLO...")
    yolo_model = YOLO('best.pt')
    output['yolo'] = {
        'names': yolo_model.names
    }
except Exception as e:
    output['yolo_error'] = str(e)

with open('model_info.json', 'w') as f:
    json.dump(output, f, indent=2)
