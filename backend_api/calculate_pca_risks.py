import pandas as pd
import numpy as np
from sklearn.preprocessing import StandardScaler, MinMaxScaler
from sklearn.decomposition import PCA

# Define feature sets for each risk
FEATURE_SETS = {
    'soil': ['NDWI', 'CVI', 'NDVI', 'LST', 'agb'],
    'fire': ['NDVI', 'EVI', 'LST', 'NDWI', 'agb'],
    'radiation': ['NDVI', 'Percent_Tree_Cover', 'agb', 'LST', 'CVI']
}


def calculate_pca_score(df: pd.DataFrame, features: list):
    """Compute the first principal component score for given features."""
    X = df[features].copy()
    # Fill missing values
    X = X.fillna(X.mean())
    # Standardize
    scaler = StandardScaler()
    X_scaled = scaler.fit_transform(X)
    # PCA
    pca = PCA(n_components=1)
    pc = pca.fit_transform(X_scaled)
    # Normalize to [0,1]
    norm = MinMaxScaler()
    pc_norm = norm.fit_transform(pc)
    return pc_norm.flatten(), pca.explained_variance_ratio_[0], pca.components_[0]


def main():
    # Load data
    df = pd.read_csv('grouped_data.csv')
    # Sort data if date info present
    if 'isodate' in df.columns:
        df['isodate'] = pd.to_datetime(df['isodate'], errors='coerce')
        df = df.sort_values('isodate')
    elif {'year', 'week'}.issubset(df.columns):
        df = df.sort_values(['year', 'week'])
    # Calculate and append PCA-based risk scores
    for risk, features in FEATURE_SETS.items():
        scores, var_ratio, loadings = calculate_pca_score(df, features)
        df[f'{risk}_risk'] = scores
        print(f"{risk.capitalize()} PCA explained variance: {var_ratio:.4f}")
        print(f"{risk.capitalize()} PCA loadings:")
        for feat, coef in zip(features, loadings):
            print(f"  {feat}: {coef:.4f}")
        print()
    # Save updated data
    output_file = 'risk_data_pca.csv'
    df.to_csv(output_file, index=False)
    print(f"Saved PCA-based risks to {output_file}")


if __name__ == '__main__':
    main()
