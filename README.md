# ElectroGaurdian: Predictive Risk Modeling for Infrastructure Maintenance

This project is an end-to-end data science application that uses satellite imagery and deep learning to forecast environmental risks along power line corridors. The goal is to enable proactive maintenance by predicting risks such as **fire**, **soil erosion**, and **radiation exposure** weeks in advance.

The system pulls data from Google Earth Engine, processes it, trains a set of LSTM time-series models, and deploys them via a Flask REST API.

-----

## Features

  * 🛰️ **Automated Data Collection:** Gathers weekly time-series data from Landsat 8 and MODIS satellite imagery using a Google Earth Engine script.
  * 🧪 **Risk Index Calculation:** Uses Principal Component Analysis (PCA) to create composite risk indices from various environmental factors (NDVI, LST, NDWI, etc.).
  * 🧠 **Deep Learning Forecasts:** Employs a custom-built LSTM (Long Short-Term Memory) neural network in TensorFlow/Keras to model and predict future risk levels.
  * 🚀 **API for Deployment:** A Flask-based REST API serves the trained models, providing endpoints for real-time predictions and multi-week forecasts.

-----

## System Workflow

The project follows a standard machine learning pipeline from data acquisition to deployment:

1.  **Data Collection:** The `Google_Earth_Engine.js` script is run in the GEE platform. It collects satellite data, calculates environmental indices, aggregates them weekly, and exports the results as a CSV file.
2.  **Risk Definition:** The `calculate_pca_risks.py` script takes the raw data and applies PCA to engineer the target variables (`fire_risk`, `soil_risk`, `radiation_risk`), creating the final modeling dataset.
3.  **Model Training:** The `train_model.py` script orchestrates the training process. For each risk type, it preprocesses the data into sequences, builds a dedicated LSTM model, trains it on the historical data, and saves the trained model and data scalers.
4.  **Deployment & Inference:** The `app.py` script launches a Flask server that loads the saved models. It exposes endpoints to either get a forecast or make a single-step prediction based on new input data.

-----

## Technologies Used

  * **Backend:** Python
  * **Deep Learning:** TensorFlow, Keras
  * **Data Manipulation:** Pandas, NumPy, Scikit-learn
  * **Web Framework:** Flask, Flask-Cors
  * **Data Source:** Google Earth Engine

-----


## Project Structure (Backend Api)

```
.
├── app.py                   # Flask API for serving models and forecasts
├── train_model.py           # Main script to train all risk models
├── lstm_model.py            # Defines the Keras LSTM model architecture
├── data_preprocessor.py     # Handles data cleaning, scaling, and sequencing
├── calculate_pca_risks.py   # Computes PCA-based risk scores for training
├── predict_risk.py          # Example script for making predictions
├── Google_Earth_Engine.js   # Script for data collection
├── saved_model/             # Directory for saved TensorFlow models
└── scalers/                 # Directory for saved scikit-learn scalers
```
