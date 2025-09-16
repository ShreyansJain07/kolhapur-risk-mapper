from flask import Flask, request, jsonify
import os
import joblib
import pandas as pd
import numpy as np
import datetime
from tensorflow.keras.models import load_model
from sklearn.linear_model import LinearRegression
from flask_cors import CORS
from flask_cors import cross_origin

try:
    # Package import (when using python -m final.app)
    from final.calculate_pca_risks import FEATURE_SETS
    from final.data_preprocessor import SEQUENCE_LENGTH, FEATURE_COLS
except ImportError:
    # Script import (when running python app.py directly)
    from .calculate_pca_risks import FEATURE_SETS
    from .data_preprocessor import SEQUENCE_LENGTH, FEATURE_COLS

# Resolve base directory paths
BASE_DIR = os.path.dirname(os.path.abspath(__file__))
SAVED_MODEL_DIR = os.path.join(BASE_DIR, 'saved_model')
SCALER_DIR = os.path.join(BASE_DIR, 'scalers')

app = Flask(__name__)
CORS(app, resources={r"/*": {"origins": "*"}})
# Load models and scalers for each risk type
dictionaries = {'models': {}, 'feature_scalers': {}, 'target_scalers': {}}
for risk in FEATURE_SETS:
    # File paths
    h5_path = os.path.join(SAVED_MODEL_DIR, risk, f"{risk}_model.h5")
    fpath = os.path.join(SCALER_DIR, risk, 'feature_scaler.joblib')
    tpath = os.path.join(SCALER_DIR, risk, 'target_scaler.joblib')

    # Check file existence
    if not os.path.exists(h5_path) or not os.path.exists(fpath) or not os.path.exists(tpath):
        raise FileNotFoundError(f"Missing assets for {risk}. Ensure models and scalers are trained.")

    dictionaries['models'][risk] = load_model(h5_path)
    dictionaries['feature_scalers'][risk] = joblib.load(fpath)
    dictionaries['target_scalers'][risk] = joblib.load(tpath)

@app.route('/predict', methods=['POST'])
@cross_origin('*')
def predict_all():
    """Predicts all risk types in a single call."""
    data = request.get_json()
    seq = data.get('data')
    if seq is None:
        return jsonify(error="Missing 'data' payload"), 400
    # Accept either a single dict or list of dicts; pad/truncate to SEQUENCE_LENGTH
    if isinstance(seq, dict):
        records = [seq] * SEQUENCE_LENGTH
    elif isinstance(seq, list):
        if len(seq) < SEQUENCE_LENGTH:
            records = seq + [seq[-1]] * (SEQUENCE_LENGTH - len(seq))
        elif len(seq) > SEQUENCE_LENGTH:
            records = seq[-SEQUENCE_LENGTH:]
        else:
            records = seq
    else:
        return jsonify(error="'data' must be a dict or list of dicts"), 400
    df = pd.DataFrame(records)
    # Date handling
    if 'isodate' in df.columns:
        df['isodate'] = pd.to_datetime(df['isodate'], errors='coerce')
        df = df.sort_values('isodate')
    # Add day_of_year
    df['day_of_year'] = df['isodate'].dt.dayofyear if 'isodate' in df.columns else np.arange(len(df))

    # Perform prediction for each risk
    results = {}
    for risk, feats in FEATURE_SETS.items():
        cols = feats + ['day_of_year']
        if not set(cols).issubset(df.columns):
            return jsonify(error=f"Missing features for {risk}: {set(cols) - set(df.columns)}"), 400
        arr = dictionaries['feature_scalers'][risk].transform(df[cols])
        arr = arr.reshape(1, SEQUENCE_LENGTH, len(cols))
        scaled_out = dictionaries['models'][risk].predict(arr)
        out = dictionaries['target_scalers'][risk].inverse_transform(scaled_out)
        results[f"{risk}_risk"] = float(out[0][0])
    return jsonify(results)

@app.route('/data', methods=['GET'])
@cross_origin('*')

def get_data_forecast():
    """Return per-risk weekly data and 26 week forecasts."""
    # Load PCA data
    df = pd.read_csv(os.path.join(BASE_DIR, 'risk_data_pca.csv'), parse_dates=['isodate'])

    # Weekly aggregation
    df['week_period'] = df['isodate'].dt.to_period('W')
    # Add day_of_year for feature aggregation
    df['day_of_year'] = df['isodate'].dt.dayofyear
    df_w = df.groupby('week_period').agg({
        f"{risk}_risk": 'mean' for risk in FEATURE_SETS.keys()
    }).reset_index()
    df_w['year'] = df_w['week_period'].dt.year
    df_w['week'] = df_w['week_period'].dt.week
    df_w['time'] = df_w['year'].astype(str) + ' W' + df_w['week'].astype(str)

    # Build time series per risk
    out = {}
    last_w = df_w['week_period'].max()
    for risk in FEATURE_SETS.keys():
        series = []
        # historical points
        for _, row in df_w.iterrows():
            series.append({
                'time': row['time'],
                'value': round(float(row[f'{risk}_risk']), 2),
                'predicted': False,
                'year': int(row['year']),
                'week': int(row['week']),
                'date': row['week_period'].start_time
            })
        # forecast next 26 weeks: features via LR then risk via LSTM
        features_list = FEATURE_SETS[risk] + ['day_of_year']
        # aggregate historical weekly features
        feat_df = df.groupby('week_period').agg({col: 'mean' for col in features_list}).reset_index()
        # Fill missing feature values before regression
        feat_df[features_list] = feat_df[features_list].fillna(feat_df[features_list].median())
        # fit linear regression per feature
        date_ord_feat = feat_df['week_period'].map(lambda x: x.start_time.toordinal()).values.reshape(-1,1)
        feat_models = {col: LinearRegression().fit(date_ord_feat, feat_df[col].values) for col in features_list}
        # scale historical features sequence
        scaled_feat = dictionaries['feature_scalers'][risk].transform(feat_df[features_list])
        for i in range(1,15):
            nxt_p = last_w + i
            ord_val = np.array([[nxt_p.start_time.toordinal()]])
            # predict raw feature values
            feat_pred = [feat_models[col].predict(ord_val)[0] for col in features_list]
            # scale and append features
            scaled_row = dictionaries['feature_scalers'][risk].transform([feat_pred])[0]
            scaled_feat = np.vstack([scaled_feat, scaled_row])
            # LSTM risk prediction from last SEQUENCE_LENGTH features
            seq = scaled_feat[-SEQUENCE_LENGTH:]
            arr = seq.reshape(1, SEQUENCE_LENGTH, len(features_list))
            scaled_out = dictionaries['models'][risk].predict(arr)
            raw_pred = dictionaries['target_scalers'][risk].inverse_transform(scaled_out)[0][0]
            val = round(float(np.clip(raw_pred, 0, 1)), 2)
            iso = nxt_p.start_time.isocalendar()
            series.append({
                'time': f"{iso.year} W{iso.week}",
                'value': val,
                'predicted': True,
                'year': iso.year,
                'week': iso.week,
                'date': nxt_p.start_time
            })
        out[f'{risk}_risk'] = series

    # convert weekly output to monthly averages
    monthly_out = {}
    for risk, series in out.items():
        df_s = pd.DataFrame(series)
        # 'date' already present in series entries
        df_s['month_period'] = pd.to_datetime(df_s['date']).dt.to_period('M')
        df_month = df_s.groupby('month_period').agg({'value': 'mean', 'predicted': 'any'}).reset_index()
        df_month['value'] = df_month['value'].round(2)
        monthly_series = []
        for _, row in df_month.iterrows():
            monthly_series.append({
                'time': row['month_period'].strftime('%Y-%m'),
                'value': float(row['value']),
                'predicted': bool(row['predicted']),
                'year': row['month_period'].year,
                'month': row['month_period'].month
            })
        monthly_out[risk] = monthly_series
    return jsonify(monthly_out)

if __name__ == '__main__':
    app.run(debug=True, port=5000)
