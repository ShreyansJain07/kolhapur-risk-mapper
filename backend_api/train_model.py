import os
import tensorflow as tf
from tensorflow.keras.callbacks import ModelCheckpoint, EarlyStopping

# Import necessary functions/classes from other modules
from .data_preprocessor import preprocess_data, SEQUENCE_LENGTH
from .risk_calculator import FEATURE_SETS  # Dict of risk types to feature lists
from .lstm_model import build_lstm_model

# Define paths and constants
BASE_DIR = os.path.dirname(os.path.abspath(__file__))
INPUT_CSV = os.path.join(BASE_DIR, 'risk_data_pca.csv')  # PCA-based risk dataset
SCALER_DIR = os.path.join(BASE_DIR, 'scalers')
MODEL_SAVE_DIR = os.path.join(BASE_DIR, 'saved_model')

# Training parameters
EPOCHS = 50 # Adjust as needed
BATCH_SIZE = 32 # Adjust based on memory

def train():
    """Trains separate LSTM models for each risk type."""
    print("--- Starting Training of All Risk Models ---")
    # Check input
    if not os.path.exists(INPUT_CSV):
        print(f"Input CSV not found: {INPUT_CSV}")
        return

    # Loop through each risk type and its feature list
    for risk_type, features in FEATURE_SETS.items():
        print(f"\n--- Processing {risk_type.capitalize()} Risk ---")
        feature_cols = features + ['day_of_year']
        target_cols = [f"{risk_type}_risk"]
        scaler_dir_rt = os.path.join(SCALER_DIR, risk_type)
        model_dir_rt = os.path.join(MODEL_SAVE_DIR, risk_type)
        os.makedirs(scaler_dir_rt, exist_ok=True)
        os.makedirs(model_dir_rt, exist_ok=True)

        # 1. Preprocess Data
        try:
            X_train, y_train, X_test, y_test, f_scaler, t_scaler = preprocess_data(
                INPUT_CSV, scaler_dir_rt, feature_cols, target_cols
            )
        except Exception as e:
            print(f"Error preprocessing for {risk_type}: {e}")
            continue

        # 2. Build Model
        input_shape = (SEQUENCE_LENGTH, len(feature_cols))
        model = build_lstm_model(input_shape)

        # 3. Define Callbacks
        h5_path = os.path.join(model_dir_rt, f"{risk_type}_model.h5")
        tf_path = os.path.join(model_dir_rt, f"{risk_type}_model_tf")
        checkpoint = ModelCheckpoint(filepath=h5_path, monitor='val_loss', save_best_only=True, verbose=1)
        early_stop = EarlyStopping(monitor='val_loss', patience=10, restore_best_weights=True, verbose=1)

        # 4. Train Model
        print(f"Training {risk_type} model...")
        model.fit(
            X_train, y_train,
            epochs=EPOCHS,
            batch_size=BATCH_SIZE,
            validation_data=(X_test, y_test),
            callbacks=[checkpoint, early_stop],
            verbose=1
        )

        # 5. Evaluate Model
        loss = model.evaluate(X_test, y_test, verbose=0)
        print(f"{risk_type.capitalize()} Test Loss (MSE): {loss:.4f}")

        # 6. Export Model in TensorFlow SavedModel format
        try:
            tf.saved_model.save(model, tf_path)
            print(f"Saved {risk_type} model in TensorFlow SavedModel format at {tf_path}")
        except Exception as e:
            print(f"Error saving TF model for {risk_type}: {e}")

    print("--- All Risk Models Trained ---")

if __name__ == '__main__':
    # Ensure TensorFlow GPU memory growth is enabled if GPU is available
    gpus = tf.config.experimental.list_physical_devices('GPU')
    if gpus:
        try:
            for gpu in gpus:
                tf.config.experimental.set_memory_growth(gpu, True)
            print(f"Enabled memory growth for {len(gpus)} GPU(s).")
        except RuntimeError as e:
            print(f"Could not enable memory growth: {e}")

    train()
