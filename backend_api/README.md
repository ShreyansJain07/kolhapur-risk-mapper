# Risk Forecasting API

A Flask-based REST API that:

- Aggregates historical PCA-based risk scores on a weekly basis.
- Uses per-feature linear regression and a trained LSTM model to forecast weekly risk values for the next 6 months.
- Converts weekly results into monthly averages when returning data.

## Prerequisites

- Python 3.8+ (tested on Windows)
- pip

## Installation

1. Clone or download this repository.
2. Navigate to the `final` directory:
   ```bash
   cd c:/Users/ACER/Desktop/mpr/final
   ```
3. Create and activate a virtual environment (optional but recommended):
   ```bash
   python -m venv venv
   venv\Scripts\activate
   ```
4. Install dependencies:
   ```bash
   pip install -r requirements.txt
   ```

## Project Structure

```
final/
├── app.py                # Main Flask application
├── calculate_pca_risks.py# PCA risk calculation utilities
├── data_preprocessor.py  # Data loading & LSTM preprocessing
├── lstm_model.py         # LSTM model architecture
├── train_model.py        # Script to train & save LSTM models
├── saved_model/          # Trained LSTM models per risk
├── scalers/              # Saved feature & target scalers
├── risk_data_pca.csv     # PCA-based risk dataset (input)
├── requirements.txt      # Python dependencies
├── Google_Earth_Engine.js # Google Earth Engine data ingestion script
└── README.md             # Project documentation (this file)
```

## Usage

### Run the API server

```bash
python app.py
```

By default, the server runs on `http://127.0.0.1:5000` in debug mode.

### Endpoints

#### POST `/predict`

Predicts current risk scores for each type using the LSTM model.

- **Payload** (JSON):
  ```json
  {
    "data": [
      { "feature1": value, "feature2": value, ..., "isodate": "YYYY-MM-DD" },
      ... (up to SEQUENCE_LENGTH records)
    ]
  }
  ```
- **Response** (JSON):
  ```json
  {
    "soil_risk": 0.52,
    "fire_risk": 0.34,
    "radiation_risk": 0.47
  }
  ```

#### GET `/data`

Returns historical weekly PCA-based risks and a 6-month forecast, aggregated into monthly averages.

- **Response** (JSON):
  ```json
  {
    "soil_risk": [
      { "time": "2020-01", "value": 0.55, "predicted": false, "year": 2020, "month": 1 },
      ... (historic months)
      { "time": "2025-10", "value": 0.63, "predicted": true,  "year": 2025, "month": 10 }
    ],
    ... (other risks)
  }
  ```

## Google Earth Engine Script

The `Google_Earth_Engine.js` file provides a Google Earth Engine script to fetch key remote sensing indices (e.g., NDVI, EVI) and export them as CSV for further analysis.

**Usage:**
1. Open the Google Earth Engine Code Editor.
2. Create a new script and paste the contents of `Google_Earth_Engine.js`.
3. Modify the date range, geographic region, and export settings as needed.
4. Run the script to generate a CSV (e.g., `risk_data.csv`) and save it into the `final` directory.
5. Rename or move the CSV to `risk_data_pca.csv` for preprocessing/training.

## Training Models

If you need to retrain the LSTM models:

```bash
python train_model.py
```

This will preprocess data from `risk_data_pca.csv`, train separate models per risk, and save them under `saved_model/` and `scalers/`.

## License

MIT Harshit-Jain04
