import numpy as np
import pandas as pd
import joblib
import os
from tensorflow.keras.models import load_model

# Import constants
from .data_preprocessor import SEQUENCE_LENGTH, FEATURE_COLS, TARGET_COLS

# Define paths (should match training script)
SCALER_DIR = '.\scalers'
MODEL_SAVE_DIR = '.\saved_model'
MODEL_FILE_TF = os.path.join(MODEL_SAVE_DIR, 'lstm_risk_model.h5') # SavedModel format
FEATURE_SCALER_FILE = os.path.join(SCALER_DIR, 'feature_scaler.joblib')
TARGET_SCALER_FILE = os.path.join(SCALER_DIR, 'target_scaler.joblib')

def load_prediction_assets():
    """Loads the trained model and scalers."""
    print("Loading prediction assets...")
    if not os.path.exists(MODEL_FILE_TF):
        raise FileNotFoundError(f"SavedModel not found at {MODEL_FILE_TF}")
    if not os.path.exists(FEATURE_SCALER_FILE):
        raise FileNotFoundError(f"Feature scaler not found at {FEATURE_SCALER_FILE}")
    if not os.path.exists(TARGET_SCALER_FILE):
        raise FileNotFoundError(f"Target scaler not found at {TARGET_SCALER_FILE}")

    model = load_model(MODEL_FILE_TF)
    feature_scaler = joblib.load(FEATURE_SCALER_FILE)
    target_scaler = joblib.load(TARGET_SCALER_FILE)
    print("Model and scalers loaded successfully.")
    return model, feature_scaler, target_scaler

def prepare_prediction_sequence(input_df: pd.DataFrame, feature_scaler):
    """Prepares the most recent sequence from input data for prediction.

    Args:
        input_df: DataFrame containing the historical data (at least SEQUENCE_LENGTH rows).
                  Must include 'isodate' and all columns in FEATURE_COLS.
        feature_scaler: The fitted feature scaler.

    Returns:
        A numpy array representing the scaled input sequence for prediction.
    """
    if len(input_df) < SEQUENCE_LENGTH:
        raise ValueError(f"Input data must have at least {SEQUENCE_LENGTH} rows for prediction.")

    # Ensure date column and sort
    if 'isodate' not in input_df.columns:
        raise ValueError("'isodate' column missing from prediction input.")
    input_df['isodate'] = pd.to_datetime(input_df['isodate'], errors='coerce')
    input_df = input_df.sort_values('isodate').dropna(subset=['isodate'])

    # Feature engineering (day_of_year)
    input_df['day_of_year'] = input_df['isodate'].dt.dayofyear

    # Check for required feature columns
    missing_cols = [col for col in FEATURE_COLS if col not in input_df.columns]
    if missing_cols:
        raise ValueError(f"Missing columns required for prediction: {missing_cols}")

    # Handle potential NaNs in features (using median from training might be risky, better to ensure input is clean)
    # For simplicity here, we'll fill with 0, but a robust solution needs careful handling.
    input_df[FEATURE_COLS] = input_df[FEATURE_COLS].fillna(0)

    # Select the most recent SEQUENCE_LENGTH rows
    last_sequence_df = input_df.tail(SEQUENCE_LENGTH)

    # Scale the features
    scaled_features = feature_scaler.transform(last_sequence_df[FEATURE_COLS])

    # Reshape for LSTM input: (1, sequence_length, num_features)
    prediction_input = np.reshape(scaled_features, (1, SEQUENCE_LENGTH, len(FEATURE_COLS)))

    return prediction_input

def predict_next_step_risk(input_sequence: np.ndarray, model, target_scaler):
    """Predicts the risk scores for the next time step.

    Args:
        input_sequence: The prepared scaled input sequence (shape: 1, seq_len, num_features).
        model: The loaded trained LSTM model.
        target_scaler: The fitted target scaler.

    Returns:
        A dictionary containing the predicted risk scores for the next step.
    """
    # Predict scaled values
    scaled_prediction = model.predict(input_sequence)

    # Inverse transform to get original scale
    actual_prediction = target_scaler.inverse_transform(scaled_prediction)

    # Format the output
    prediction_dict = {f"{TARGET_COLS[i]}": actual_prediction[0, i] for i in range(len(TARGET_COLS))}

    return prediction_dict

if __name__ == '__main__':
    # Example Usage:
    try:
        # 1. Load assets
        model, feature_scaler, target_scaler = load_prediction_assets()

        # 2. Create dummy recent data (replace with actual recent data)
        print(f"\n--- Example Prediction ---")
        print(f"Model expects sequences of length {SEQUENCE_LENGTH}. Creating dummy data...")
        num_rows_needed = SEQUENCE_LENGTH
        # Generate plausible dummy data for the required features
        dummy_data = {
            'isodate': pd.date_range(end=pd.Timestamp.now() - pd.Timedelta(days=1), periods=num_rows_needed, freq='W-MON'),
            'NDVI': np.linspace(0.2, 0.7, num_rows_needed),
            'EVI': np.linspace(0.1, 0.6, num_rows_needed),
            'LST': np.linspace(18, 32, num_rows_needed),
            'NDWI': np.linspace(-0.2, 0.1, num_rows_needed),
            'CVI': np.linspace(0.8, 1.5, num_rows_needed),
            'agb': np.linspace(45, 65, num_rows_needed),
            'Percent_Tree_Cover': np.linspace(65, 80, num_rows_needed)
        }
        recent_df = pd.DataFrame(dummy_data)
        print(f"Using {len(recent_df)} rows of dummy data ending {recent_df['isodate'].iloc[-1].strftime('%Y-%m-%d')} to predict the next step.")

        # 3. Prepare sequence
        prediction_input = prepare_prediction_sequence(recent_df, feature_scaler)
        print(f"Prepared prediction input shape: {prediction_input.shape}")

        # 4. Predict
        predicted_risks = predict_next_step_risk(prediction_input, model, target_scaler)

        print("\nPredicted Risk Scores for the next time step:")
        for risk_type, score in predicted_risks.items():
            print(f"  {risk_type}: {score:.4f}")

    except FileNotFoundError as e:
        print(f"Error: Could not load model/scaler. Have you run the training script first? Details: {e}")
    except ValueError as e:
        print(f"Error preparing prediction data: {e}")
    except Exception as e:
        print(f"An unexpected error occurred during prediction: {e}")
