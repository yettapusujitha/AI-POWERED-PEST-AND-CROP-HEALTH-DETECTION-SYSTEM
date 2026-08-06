
import os
import tensorflow as tf
from tensorflow import keras
from ultralytics import YOLO
import sys

# Suppress TF logs
os.environ['TF_CPP_MIN_LOG_LEVEL'] = '3'

try:
    print("LOADING CNN...")
    cnn_model = keras.models.load_model('Baseline_CNN.h5', compile=False)
    input_shape = cnn_model.input_shape
    output_shape = cnn_model.output_shape
    print(f"CNN_INPUT_SHAPE: {input_shape}")
    print(f"CNN_OUTPUT_SHAPE: {output_shape}")
except Exception as e:
    print(f"CNN_ERROR: {e}")

try:
    print("LOADING YOLO...")
    yolo_model = YOLO('best.pt')
    print(f"YOLO_NAMES: {yolo_model.names}")
except Exception as e:
    print(f"YOLO_ERROR: {e}")
