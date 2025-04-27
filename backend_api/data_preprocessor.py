import pandas as pd
import numpy as np
from sklearn.preprocessing import MinMaxScaler
from sklearn.model_selection import train_test_split
import joblib
import os

# Import risk calculation function (assuming it's in the same directory)
from .risk_calculator import calculate_risk_scores, RISK_TYPES

# Define constants
SEQUENCE_LENGTH = 10 # Number of time steps in each input sequence
FEATURE_COLS = ['NDVI', 'EVI', 'LST', 'NDWI', 'CVI', 'agb', 'Percent_Tree_Cover', 'day_of_year'] # Features for LSTM
TARGET_COLS = [f'{rt}_risk' for rt in RISK_TYPES] # Risk scores to predict

def preprocess_data(input_csv_path: str, scaler_save_dir: str, feature_cols=None, target_cols=None, test_size=0.2):
    """Loads data, calculates risks, preprocesses for LSTM, and splits.

    Args:
        input_csv_path: Path to the input CSV file (e.g., 'grouped_data.csv').
        scaler_save_dir: Directory to save the fitted scalers.
        feature_cols: List of feature column names to use.
        target_cols: List of target column names to predict.
        test_size: Proportion of data to use for the test set.

    Returns:
        Tuple containing: (X_train, y_train, X_test, y_test, feature_scaler, target_scaler)
    """
    print(f"Loading data from {input_csv_path}...")
    try:
        df = pd.read_csv(input_csv_path)
    except FileNotFoundError:
        print(f"Error: Input file not found at {input_csv_path}")
        raise

    # Override default feature and target columns if provided
    if feature_cols is None:
        feature_cols = FEATURE_COLS
    if target_cols is None:
        target_cols = TARGET_COLS

    # --- Data Cleaning and Feature Engineering ---
    print("Preprocessing dates...")
    if 'isodate' not in df.columns:
        raise ValueError("'isodate' column not found in the input data.")
    df['isodate'] = pd.to_datetime(df['isodate'], errors='coerce')
    df = df.dropna(subset=['isodate']) # Remove rows with invalid dates
    df = df.sort_values('isodate')
    df['day_of_year'] = df['isodate'].dt.dayofyear

    # --- Calculate Risk Scores if not present ---
    if not set(target_cols).issubset(df.columns):
        print("Calculating risk scores...")
        try:
            df = calculate_risk_scores(df)
        except ValueError as e:
            print(f"Error during risk calculation: {e}")
            raise
    else:
        print("Risk columns already present; skipping risk calculation")

    # --- Scaling --- Define features and targets for scaling
    print("Scaling data...")
    all_lstm_cols = feature_cols + target_cols
    missing_cols = [col for col in all_lstm_cols if col not in df.columns]
    if missing_cols:
        raise ValueError(f"Missing columns required for LSTM model: {missing_cols}")

    # Handle NaNs before scaling (e.g., using median imputation)
    for col in all_lstm_cols:
        if df[col].isnull().any():
            median_val = df[col].median()
            df[col] = df[col].fillna(median_val)
            print(f"Filled NaNs in '{col}' with median value: {median_val}")

    feature_scaler = MinMaxScaler()
    target_scaler = MinMaxScaler()

    df[feature_cols] = feature_scaler.fit_transform(df[feature_cols])
    df[target_cols] = target_scaler.fit_transform(df[target_cols])

    # Save scalers
    os.makedirs(scaler_save_dir, exist_ok=True)
    joblib.dump(feature_scaler, os.path.join(scaler_save_dir, 'feature_scaler.joblib'))
    joblib.dump(target_scaler, os.path.join(scaler_save_dir, 'target_scaler.joblib'))
    print(f"Scalers saved to {scaler_save_dir}")

    # --- Create Sequences --- Create sequences for LSTM
    print("Creating sequences...")
    X, y = [], []
    scaled_features = df[feature_cols].values
    scaled_targets = df[target_cols].values

    for i in range(len(df) - SEQUENCE_LENGTH):
        X.append(scaled_features[i:i + SEQUENCE_LENGTH])
        y.append(scaled_targets[i + SEQUENCE_LENGTH]) # Predict the step after the sequence

    X = np.array(X)
    y = np.array(y)

    if X.shape[0] == 0 or y.shape[0] == 0:
        raise ValueError(f"Not enough data to create sequences with length {SEQUENCE_LENGTH}. Need at least {SEQUENCE_LENGTH + 1} rows.")

    print(f"Created {X.shape[0]} sequences.")
    print(f"X shape: {X.shape}") # Should be (num_samples, SEQUENCE_LENGTH, num_features)
    print(f"y shape: {y.shape}") # Should be (num_samples, num_targets)

    # --- Split Data --- Train Test Split
    print("Splitting data...")
    X_train, X_test, y_train, y_test = train_test_split(
        X, y, test_size=test_size, random_state=42, shuffle=False # Time series data, typically don't shuffle
    )

    print(f"Training samples: {X_train.shape[0]}")
    print(f"Testing samples: {X_test.shape[0]}")

    return X_train, y_train, X_test, y_test, feature_scaler, target_scaler

if __name__ == '__main__':
    # Example Usage:
    INPUT_CSV = '../grouped_data.csv' # Adjust path relative to this script if needed
    SCALER_DIR = './scalers'
    MODEL_DIR = './saved_model'

    try:
        if not os.path.exists(INPUT_CSV):
             print(f"Warning: {INPUT_CSV} not found. Cannot run example.")
        else:
            X_train, y_train, X_test, y_test, _, _ = preprocess_data(INPUT_CSV, SCALER_DIR)
            print("\nData preprocessing example completed successfully!")
            print(f"X_train shape: {X_train.shape}")
            print(f"y_train shape: {y_train.shape}")
            print(f"X_test shape: {X_test.shape}")
            print(f"y_test shape: {y_test.shape}")

    except FileNotFoundError:
        print(f"Error: Could not find the input file: {INPUT_CSV}")
    except ValueError as e:
        print(f"Preprocessing failed: {e}")
    except Exception as e:
        print(f"An unexpected error occurred during preprocessing: {e}")
