"""
LSTM Weather Prediction Model
Predicts weather patterns for 30, 60, and 90 days ahead using historical data
"""

import numpy as np
import pandas as pd
from typing import Tuple, List, Optional
import os
import json

# Try importing TensorFlow - if not available, model fitting will be disabled
try:
    import tensorflow as tf
    from tensorflow import keras
    from tensorflow.keras.models import Sequential
    from tensorflow.keras.layers import LSTM, Dense, Dropout
    from tensorflow.keras.optimizers import Adam
    TF_AVAILABLE = True
except ImportError:
    TF_AVAILABLE = False
    print("⚠️  TensorFlow not installed - weather prediction will use fallback model")


class WeatherPredictor:
    """
    LSTM-based weather predictor
    Trained on historical weather data to predict future patterns
    
    TODO: To use this model:
    1. Prepare your weather CSV at backend/data/weather_data.csv
       Required columns: date, location, temperature, humidity, rainfall, wind_speed, pressure
    2. Run: python -c "from models.weather_predictor import WeatherPredictor; 
                       p = WeatherPredictor(); p.train_from_csv('data/weather_data.csv')"
    3. Model will be saved to backend/models/weather_prediction_model.h5
    """
    
    def __init__(self, sequence_length: int = 30, model_path: str = None):
        """
        Initialize weather predictor
        
        Args:
            sequence_length: Number of days to look back for LSTM input
            model_path: Path to pre-trained model
        """
        self.sequence_length = sequence_length
        self.model_path = model_path or "models/weather_prediction_model.h5"
        self.model = None
        self.scaler_stats = {}
        
        # Load pre-trained model if exists
        if os.path.exists(self.model_path) and TF_AVAILABLE:
            try:
                self.model = keras.models.load_model(self.model_path)
                self.load_scaler_stats()
            except Exception as e:
                print(f"Could not load model: {e}")
        
    def train_from_csv(self, csv_path: str, location_filter: str = None):
        """
        Train LSTM model from weather CSV file
        
        Args:
            csv_path: Path to weather_data.csv
            location_filter: Optional - train only for specific location
            
        TODO: To prepare weather data:
        - Your CSV should contain columns: date, location, temperature, humidity, 
          rainfall, wind_speed, pressure
        - Ensure dates are chronologically sorted
        - Handle missing values appropriately
        """
        if not TF_AVAILABLE:
            print("⚠️  TensorFlow not available - cannot train model")
            return False
        
        try:
            df = pd.read_csv(csv_path)
            print(f"📊 Loaded {len(df)} weather records from {csv_path}")
            
            # Filter by location if specified
            if location_filter:
                df = df[df['location'].str.lower() == location_filter.lower()]
                print(f"📍 Filtered to {len(df)} records for {location_filter}")
            
            # Convert date column to datetime
            df['date'] = pd.to_datetime(df['date'])
            df = df.sort_values('date')
            
            # For multi-location data, train separate models (simplified)
            locations = df['location'].unique()
            print(f"🌍 Found data for {len(locations)} locations")
            
            # Use data for first location as example
            location_data = df[df['location'] == locations[0]].copy()
            
            # Prepare features (temperature, humidity, rainfall, wind_speed, pressure)
            features = ['temperature', 'humidity', 'rainfall', 'wind_speed', 'pressure']
            X = location_data[features].values
            
            # Normalize data
            X_mean = X.mean(axis=0)
            X_std = X.std(axis=0) + 1e-8
            X_normalized = (X - X_mean) / X_std
            
            # Store scaler stats for later use
            self.scaler_stats = {'mean': X_mean.tolist(), 'std': X_std.tolist(), 'features': features}
            
            # Create sequences for LSTM
            X_train, y_train = self._create_sequences(X_normalized, self.sequence_length)
            
            if len(X_train) == 0:
                print("❌ Not enough data to create sequences")
                return False
            
            # Build LSTM model
            self.model = Sequential([
                LSTM(64, activation='relu', input_shape=(self.sequence_length, len(features)), 
                     return_sequences=True),
                Dropout(0.2),
                LSTM(32, activation='relu'),
                Dropout(0.2),
                Dense(16, activation='relu'),
                Dense(len(features))  # Predict all features
            ])
            
            self.model.compile(optimizer=Adam(learning_rate=0.001), loss='mse')
            
            print("🧠 Training LSTM model...")
            self.model.fit(X_train, y_train, epochs=50, batch_size=32, 
                          validation_split=0.2, verbose=0)
            
            # Save model
            self.model.save(self.model_path)
            self._save_scaler_stats()
            
            print(f"✅ Model trained and saved to {self.model_path}")
            return True
            
        except Exception as e:
            print(f"❌ Error training model: {e}")
            return False
    
    def predict_weather(self, location: str, recent_data: List[List[float]], 
                       days_ahead: int = 30) -> Dict:
        """
        Predict weather for specified number of days
        
        Args:
            location: Location to predict for
            recent_data: Last 30 days of [temperature, humidity, rainfall, wind_speed, pressure]
            days_ahead: Number of days to predict (30, 60, or 90)
            
        Returns:
            Dict with predictions and risk assessment
        """
        try:
            if not TF_AVAILABLE or self.model is None:
                return self._fallback_prediction(location, days_ahead)
            
            # Normalize recent data
            mean = np.array(self.scaler_stats.get('mean', [0] * 5))
            std = np.array(self.scaler_stats.get('std', [1] * 5))
            
            recent_normalized = (np.array(recent_data) - mean) / (std + 1e-8)
            
            # Start with recent data
            current_seq = recent_normalized.copy()
            predictions = []
            
            # Iteratively predict forward
            for _ in range(min(days_ahead, 90)):
                if len(current_seq) > self.sequence_length:
                    current_seq = current_seq[-self.sequence_length:]
                
                # Pad if needed
                if len(current_seq) < self.sequence_length:
                    padding = np.zeros((self.sequence_length - len(current_seq), 5))
                    input_seq = np.vstack([padding, current_seq])
                else:
                    input_seq = current_seq
                
                pred = self.model.predict(input_seq.reshape(1, self.sequence_length, 5), verbose=0)
                predictions.append(pred[0])
                
                current_seq = np.vstack([current_seq, pred[0]])
            
            # Denormalize predictions
            predictions_array = np.array(predictions)
            predictions_denorm = (predictions_array * std) + mean
            
            # Calculate weather risk from predictions
            temp_variance = np.std(predictions_denorm[:, 0])
            rainfall_sum = np.sum(predictions_denorm[:, 2])
            
            risk_score = self._calculate_weather_risk_from_predictions(
                temp_variance, rainfall_sum, days_ahead
            )
            
            return {
                'predictions': predictions_denorm.tolist(),
                'riskScore': risk_score,
                'daysAhead': days_ahead,
                'avgTemperature': float(np.mean(predictions_denorm[:, 0])),
                'avgHumidity': float(np.mean(predictions_denorm[:, 1])),
                'totalRainfall': float(rainfall_sum),
                'avgWindSpeed': float(np.mean(predictions_denorm[:, 3]))
            }
            
        except Exception as e:
            print(f"Error in prediction: {e}")
            return self._fallback_prediction(location, days_ahead)
    
    def _create_sequences(self, data: np.ndarray, seq_length: int) -> Tuple[np.ndarray, np.ndarray]:
        """Create sequences for LSTM training"""
        X, y = [], []
        for i in range(len(data) - seq_length):
            X.append(data[i:i + seq_length])
            y.append(data[i + seq_length])
        return np.array(X), np.array(y)
    
    def _calculate_weather_risk_from_predictions(self, temp_variance: float, 
                                                  rainfall_sum: float, days: int) -> int:
        """Convert weather metrics to risk score (0-100)"""
        risk = 40  # Base risk
        
        # High temperature variance = risk
        if temp_variance > 5:
            risk += 20
        
        # Extreme rainfall = risk
        if rainfall_sum > 200:  # > 200mm in 30 days
            risk += 20
        elif rainfall_sum < 20:  # < 20mm in 30 days (drought)
            risk += 15
        
        return min(100, risk)
    
    def _fallback_prediction(self, location: str, days_ahead: int) -> Dict:
        """Fallback prediction when model unavailable"""
        return {
            'predictions': [[25.0, 60.0, 5.0, 15.0, 1013.0]] * days_ahead,  # Dummy data
            'riskScore': 40,
            'daysAhead': days_ahead,
            'avgTemperature': 25.0,
            'avgHumidity': 60.0,
            'totalRainfall': 150.0,
            'avgWindSpeed': 15.0,
            'note': 'Using fallback prediction'
        }
    
    def _save_scaler_stats(self):
        """Save scaler statistics for later denormalization"""
        try:
            with open('models/scaler_stats.json', 'w') as f:
                json.dump(self.scaler_stats, f)
        except Exception as e:
            print(f"Could not save scaler stats: {e}")
    
    def load_scaler_stats(self):
        """Load saved scaler statistics"""
        try:
            with open('models/scaler_stats.json', 'r') as f:
                self.scaler_stats = json.load(f)
        except FileNotFoundError:
            self.scaler_stats = {}


# Global weather predictor instance
weather_predictor = WeatherPredictor()
