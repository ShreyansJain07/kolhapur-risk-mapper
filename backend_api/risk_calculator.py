import pandas as pd
from sklearn.preprocessing import MinMaxScaler
import numpy as np

FEATURE_SETS = {
    'soil': ['NDWI', 'CVI', 'NDVI', 'LST', 'agb'],
    'fire': ['NDVI', 'EVI', 'LST', 'NDWI', 'agb'],
    'radiation': ['NDVI', 'Percent_Tree_Cover', 'agb', 'LST', 'CVI']
}

RISK_TYPES = list(FEATURE_SETS.keys())

ALL_FEATURES = list(set(f for features in FEATURE_SETS.values() for f in features))


def calculate_risk_scores(df: pd.DataFrame) -> pd.DataFrame:
    """Calculates risk scores based on predefined feature sets.

    Assumes input features are present in the dataframe.
    Scales relevant features between 0 and 1 and averages them for each risk type.

    Args:
        df: DataFrame containing the required features.

    Returns:
        DataFrame with added risk score columns ('soil_risk', 'fire_risk', 'radiation_risk').
    """
    df_processed = df.copy()
    scalers = {}

    # Check if all required features are present
    missing_features = [f for f in ALL_FEATURES if f not in df_processed.columns]
    if missing_features:
        raise ValueError(f"Missing required features in input data: {missing_features}")

    # Scale features relevant to any risk calculation
    features_to_scale = ALL_FEATURES
    scaler = MinMaxScaler()
    # Handle potential NaN values before scaling
    df_processed[features_to_scale] = df_processed[features_to_scale].fillna(df_processed[features_to_scale].median())
    df_processed[features_to_scale] = scaler.fit_transform(df_processed[features_to_scale])
    scalers['features'] = scaler # Save the scaler if needed later, though typically done in preprocessor

    # Calculate risk scores
    for risk_type, features in FEATURE_SETS.items():
        risk_column = f'{risk_type}_risk'
        # Average the scaled features for the current risk type
        # Use .loc to ensure alignment and avoid potential SettingWithCopyWarning
        df_processed[risk_column] = df_processed[features].mean(axis=1)

    # Select only original columns + new risk columns
    original_cols = list(df.columns)
    risk_cols = [f'{rt}_risk' for rt in RISK_TYPES]

    # Ensure the order includes original columns first, then risk columns
    final_df = df.copy() # Start with original data
    for col in risk_cols:
      final_df[col] = df_processed[col] # Add calculated risk scores

    return final_df

if __name__ == '__main__':
    # Example Usage:
    try:
        # Create a dummy dataframe for testing
        data = {
            'isodate': pd.to_datetime(['2023-01-01', '2023-01-08', '2023-01-15']),
            'NDVI': [0.5, 0.6, 0.55],
            'EVI': [0.4, 0.5, 0.45],
            'LST': [25, 26, 27],
            'NDWI': [-0.1, -0.05, -0.12],
            'CVI': [1.2, 1.3, 1.1],
            'agb': [50, 55, 52],
            'Percent_Tree_Cover': [70, 75, 72]
        }
        dummy_df = pd.DataFrame(data)

        risk_df = calculate_risk_scores(dummy_df)
        print("DataFrame with Risk Scores:")
        print(risk_df)

    except ValueError as e:
        print(f"Error: {e}")
    except FileNotFoundError:
        print("Error: Input data file not found.")
    except Exception as e:
        print(f"An unexpected error occurred: {e}")
