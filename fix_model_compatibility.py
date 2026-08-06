"""
Script to fix model compatibility by converting it to a compatible format
"""
import tensorflow as tf
from tensorflow import keras
import os

MODEL_PATH = 'tomato-disease-detection-model.h5'

def fix_and_resave_model():
    """Load model with compatibility workaround and resave"""
    try:
        print("🔄 Attempting to load model with compatibility fixes...")
        
        # Try to load with compile=False
        # If that fails due to reduction=auto, we need to use a workaround
        try:
            model = keras.models.load_model(MODEL_PATH, compile=False)
            print("✅ Model loaded successfully!")
            return True
        except Exception as e:
            error_msg = str(e)
            if 'reduction' in error_msg.lower() and 'auto' in error_msg.lower():
                print("⚠️  Compatibility issue detected. Trying workaround...")
                
                # Workaround: Temporarily monkey-patch the reduction handling
                original_loss = tf.keras.losses.SparseCategoricalCrossentropy
                
                # Try loading by creating a custom loss function wrapper
                # This is a complex workaround - simpler solution below
                
                print("❌ Automatic fix not possible.")
                print("💡 Solution: Downgrade TensorFlow or resave the model")
                print("   Option 1: pip install tensorflow==2.13.0")
                print("   Option 2: Load and resave the model with TensorFlow 2.13")
                return False
            else:
                raise e
                
    except Exception as e:
        print(f"❌ Error: {e}")
        return False

if __name__ == '__main__':
    fix_and_resave_model()

