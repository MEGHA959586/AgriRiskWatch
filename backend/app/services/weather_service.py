"""
Weather Service for Andhra Pradesh Agricultural Risk System
Uses IMD gridded rainfall data (1901-present) via imdlib
"""

import os
import numpy as np
import pandas as pd
import xarray as xr
from datetime import datetime, timedelta
from pathlib import Path
import joblib
from sklearn.linear_model import LinearRegression
import logging

# Try to import IMD libraries, fallback if not available
try:
    import imdlib as imd
    IMD_AVAILABLE = True
except ImportError:
    IMD_AVAILABLE = False
    print("IMD libraries not available, using fallback mode")

# Configure logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

class IMDWeatherService:
    """
    Service to handle IMD rainfall data download, processing, and prediction
    for Andhra Pradesh districts
    """
    
    def __init__(self, data_dir="./app/data/imd", model_dir="./models"):
        self.data_dir = Path(data_dir)
        self.model_dir = Path(model_dir)
        self.data_dir.mkdir(parents=True, exist_ok=True)
        self.model_dir.mkdir(parents=True, exist_ok=True)
        
        # Andhra Pradesh bounding box (approximate)
        self.ap_lat_range = (12.5, 19.5)  # Min, Max latitude
        self.ap_lon_range = (76.5, 84.5)  # Min, Max longitude
        
        # District centers for AP (you can expand this)
        self.district_coords = {
            "Ananthapur": (14.68, 77.60),
            "Chittoor": (13.22, 79.10),
            "East Godavari": (17.00, 82.27),
            "Guntur": (16.30, 80.45),
            "Krishna": (16.52, 80.80),
            "Kurnool": (15.83, 78.05),
            "Prakasam": (15.50, 80.05),
            "Srikakulam": (18.30, 83.90),
            "Visakhapatnam": (17.70, 83.30),
            "Vizianagaram": (18.12, 83.42),
            "West Godavari": (16.90, 81.50),
            "Kadapa": (14.47, 78.82),
            "Nellore": (14.45, 79.99)
        }
        
    def download_imd_data(self, start_year, end_year, variable='rain'):
        """
        Download IMD gridded data for specified years
        Uses imdlib to fetch data from IMD servers
        
        Args:
            start_year (int): Starting year (e.g., 2010)
            end_year (int): Ending year (e.g., 2024)
            variable (str): 'rain', 'tmin', or 'tmax'
        """
        logger.info(f"Downloading IMD {variable} data from {start_year} to {end_year}")
        
        try:
            # Download data using imdlib
            data = imd.get_data(
                variable, 
                start_year, 
                end_year, 
                fn_format='yearwise',
                file_dir=str(self.data_dir)
            )
            
            logger.info(f"Download complete. Files saved to {self.data_dir}")
            return True
            
        except Exception as e:
            logger.error(f"Download failed: {e}")
            logger.info("Falling back to existing data if available")
            return False
    
    def load_and_process_data(self, start_year, end_year, variable='rain'):
        """
        Load IMD data for specified period and extract Andhra Pradesh region
        
        Returns:
            xarray.Dataset: Rainfall data for AP region
        """
        logger.info(f"Loading IMD data from {start_year} to {end_year}")
        
        try:
            # Open the downloaded data
            data = imd.open_data(
                variable,
                start_year,
                end_year,
                'yearwise',
                str(self.data_dir)
            )
            
            # Convert to xarray
            ds = data.get_xarray()
            
            # Replace -999 (IMD's no-data value) with NaN
            ds = ds.where(ds[variable] != -999., np.nan)
            
            # Clip to Andhra Pradesh region
            ds_ap = ds.sel(
                lat=slice(self.ap_lat_range[0], self.ap_lat_range[1]),
                lon=slice(self.ap_lon_range[0], self.ap_lon_range[1])
            )
            
            logger.info(f"Loaded data shape: {ds_ap[variable].shape}")
            return ds_ap
            
        except Exception as e:
            logger.error(f"Failed to load data: {e}")
            raise
    
    def get_district_rainfall(self, district, ds, agg_period='daily'):
        """
        Extract rainfall time series for a specific district
        
        Args:
            district (str): District name (must be in self.district_coords)
            ds (xarray.Dataset): The loaded rainfall dataset
            agg_period (str): 'daily', 'monthly', or 'yearly'
            
        Returns:
            pd.Series: Rainfall time series
        """
        if district not in self.district_coords:
            raise ValueError(f"District {district} not found. Available: {list(self.district_coords.keys())}")
        
        lat, lon = self.district_coords[district]
        
        # Extract nearest grid point
        da_point = ds['rain'].sel(
            lat=lat, 
            lon=lon, 
            method='nearest'
        )
        
        # Convert to pandas Series
        ts = da_point.to_pandas()
        
        # Aggregate if requested
        if agg_period == 'monthly':
            ts = ts.resample('M').sum()
        elif agg_period == 'yearly':
            ts = ts.resample('Y').sum()
            
        return ts
    
    def calculate_normal_rainfall(self, district, baseline_years=(1991, 2020)):
        """
        Calculate normal (average) rainfall for a district over baseline period
        
        Returns:
            dict: Monthly normal rainfall values
        """
        ds = self.load_and_process_data(baseline_years[0], baseline_years[1])
        ts = self.get_district_rainfall(district, ds, agg_period='monthly')
        
        # Calculate monthly averages
        monthly_normals = ts.groupby(ts.index.month).mean()
        
        return monthly_normals.to_dict()
    
    def train_prediction_model(self, district, training_years=(2000, 2023)):
        """
        Train a simple model to predict future rainfall patterns
        
        Uses linear regression on historical data to capture trend
        """
        logger.info(f"Training rainfall prediction model for {district}")
        
        # Load historical data
        ds = self.load_and_process_data(training_years[0], training_years[1])
        ts = self.get_district_rainfall(district, ds, agg_period='monthly')
        
        # Create features: month (1-12) and year index
        df = pd.DataFrame({
            'rainfall': ts.values,
            'month': ts.index.month,
            'year_idx': np.arange(len(ts))  # Sequential index for trend
        })
        df = df.dropna()
        
        # Train simple linear regression
        X = df[['month', 'year_idx']].values
        y = df['rainfall'].values
        
        model = LinearRegression()
        model.fit(X, y)
        
        # Save model
        model_path = self.model_dir / f"rainfall_model_{district}.pkl"
        joblib.dump(model, model_path)
        logger.info(f"Model saved to {model_path}")
        
        return model
    
    def predict_future_rainfall(self, district, days_ahead=90):
        """
        Predict rainfall for next N days based on historical patterns
        
        Args:
            district (str): District name
            days_ahead (int): 30, 60, or 90 days
            
        Returns:
            dict: Predicted rainfall amounts and risk score
        """
        # Load trained model
        model_path = self.model_dir / f"rainfall_model_{district}.pkl"
        if not model_path.exists():
            logger.warning(f"No trained model found for {district}, training now...")
            self.train_prediction_model(district)
        
        model = joblib.load(model_path)
        
        # Get current date info
        today = datetime.now()
        
        # Create feature matrix for future dates
        future_dates = [today + timedelta(days=i) for i in range(1, days_ahead + 1)]
        future_features = np.array([[d.month, len(future_dates) + i] for i, d in enumerate(future_dates)])
        
        # Predict
        predictions = model.predict(future_features)
        predictions = np.maximum(0, predictions)  # Rainfall can't be negative
        
        # Calculate normal rainfall for this period
        normals = self.calculate_normal_rainfall(district)
        months = list(set(d.month for d in future_dates))
        normal_total = sum(normals.get(m, 0) for m in months)
        predicted_total = sum(predictions)
        
        # Calculate risk score (0-100)
        # Higher risk when predicted is much lower than normal
        if normal_total > 0:
            deviation = (normal_total - predicted_total) / normal_total
            risk_score = min(100, max(0, deviation * 100))
        else:
            risk_score = 50  # Default if normal unknown
        
        return {
            'district': district,
            'predictions': predictions.tolist(),
            'predicted_total': round(predicted_total, 2),
            'normal_total': round(normal_total, 2),
            'risk_score': round(risk_score, 1),
            'risk_level': 'HIGH' if risk_score > 70 else 'MEDIUM' if risk_score > 30 else 'LOW'
        }
    
    def get_weather_risk_for_farmer(self, district, loan_duration_days=365):
        """
        Main function to be called by your risk calculator
        
        Returns a weather risk score (0-100) based on predicted vs normal rainfall
        """
        try:
            # Get predictions for different horizons
            pred_30d = self.predict_future_rainfall(district, 30)
            pred_60d = self.predict_future_rainfall(district, 60)
            pred_90d = self.predict_future_rainfall(district, 90)
            
            # Return the 90-day risk as the primary weather risk score
            return {
                'weather_risk_score': pred_90d['risk_score'],
                'risk_30d': pred_30d['risk_score'],
                'risk_60d': pred_60d['risk_score'],
                'risk_90d': pred_90d['risk_score'],
                'predicted_rainfall_30d': pred_30d['predicted_total'],
                'normal_rainfall_30d': pred_30d['normal_total'],
                'district': district
            }
        except Exception as e:
            logger.error(f"Error calculating weather risk for {district}: {e}")
            # Return default risk if prediction fails
            return {
                'weather_risk_score': 50,
                'risk_30d': 15,
                'risk_60d': 35,
                'risk_90d': 50,
                'error': str(e)
            }


# Example usage in your FastAPI app
if __name__ == "__main__":
    # Test the service
    service = IMDWeatherService()
    
    # Download recent data (if needed)
    # service.download_imd_data(2010, 2024)
    
    # Get weather risk for Ananthapur
    risk = service.get_weather_risk_for_farmer("Ananthapur")
    print(f"Weather Risk for Ananthapur: {risk}")
    
    # Train model for a district
    # service.train_prediction_model("Guntur")