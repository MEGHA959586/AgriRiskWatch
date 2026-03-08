"""
Weather & Market API Routes
Get weather predictions and commodity price trends
"""
from flask import Blueprint, request, jsonify
import pandas as pd
import os
from typing import List

weather_bp = Blueprint('weather', __name__, url_prefix='/api/weather')

# TODO: Integrate LSTM weather predictor when model is trained
# from models.weather_predictor import weather_predictor


@weather_bp.route('/predict/<location>/<int:days>', methods=['GET'])
def predict_weather(location, days):
    """
    Predict weather for specified location and days ahead
    
    Args:
        location: Location name
        days: Number of days to predict (30, 60, or 90)
    
    Returns:
        JSON with weather predictions and risk score
    
    TODO: This endpoint will use the LSTM model to predict weather
    Current implementation is a placeholder
    """
    try:
        if days not in [30, 60, 90]:
            return jsonify({'error': 'Days must be 30, 60, or 90'}), 400
        
        # TODO: Replace with actual LSTM prediction
        # prediction = weather_predictor.predict_weather(location, recent_data, days)
        
        # Placeholder response
        prediction = {
            'location': location,
            'daysAhead': days,
            'predictions': [],
            'riskScore': 45,
            'avgTemperature': 28.5,
            'avgHumidity': 65.0,
            'totalRainfall': 120.0,
            'avgWindSpeed': 15.0,
            'note': 'TODO: Train LSTM model with historical weather data'
        }
        
        return jsonify(prediction), 200
    except Exception as e:
        return jsonify({'error': str(e)}), 500


@weather_bp.route('/historical/<location>', methods=['GET'])
def get_historical_weather(location):
    """
    Get historical weather data for a location
    
    Args:
        location: Location name
    
    Returns:
        List of historical weather records
    
    TODO: Load weather data from the trained database/CSV
    """
    try:
        csv_path = 'data/weather_data.csv'
        
        if not os.path.exists(csv_path):
            return jsonify({'error': 'Weather data not available'}), 404
        
        df = pd.read_csv(csv_path)
        
        # Filter by location (approximate match)
        location_data = df[df['location'].str.contains(location, case=False, na=False)]
        
        if location_data.empty:
            return jsonify({'error': f'No weather data found for {location}'}), 404
        
        # Convert to list of dicts
        result = location_data.to_dict('records')
        
        return jsonify(result), 200
    except Exception as e:
        return jsonify({'error': str(e)}), 500


# ==================== Commodity Prices API ====================

market_bp = Blueprint('market', __name__, url_prefix='/api/market')


@market_bp.route('/prices/<crop>', methods=['GET'])
def get_commodity_prices(crop):
    """
    Get commodity price history for a crop
    
    Args:
        crop: Crop name
    
    Returns:
        Historical price data with trend analysis
    
    TODO: Integrate real commodity market APIs:
    - NCDEX (National Commodity & Derivatives Exchange) API
    - MANDI prices from local markets
    - Spot prices from agricultural exchanges
    """
    try:
        csv_path = 'data/commodity_prices.csv'
        
        if not os.path.exists(csv_path):
            return jsonify({'error': 'Commodity data not available'}), 404
        
        df = pd.read_csv(csv_path)
        
        # Filter by crop
        crop_data = df[df['crop'].str.lower() == crop.lower()]
        
        if crop_data.empty:
            return jsonify({'error': f'No price data found for {crop}'}), 404
        
        # Calculate statistics
        prices = crop_data['price'].astype(float)
        stats = {
            'crop': crop,
            'current_price': float(prices.iloc[-1]) if not prices.empty else 0,
            'avg_price': float(prices.mean()),
            'min_price': float(prices.min()),
            'max_price': float(prices.max()),
            'price_volatility': float(prices.std()),
            'data_points': len(crop_data),
            'priceHistory': crop_data.to_dict('records')
        }
        
        return jsonify(stats), 200
    except Exception as e:
        return jsonify({'error': str(e)}), 500


@market_bp.route('/prices', methods=['GET'])
def get_all_prices():
    """
    Get current prices for all crops
    
    Returns:
        Latest prices for each crop
    
    TODO: Update to fetch real-time prices from commodity exchanges
    """
    try:
        csv_path = 'data/commodity_prices.csv'
        
        if not os.path.exists(csv_path):
            return jsonify({'error': 'Commodity data not available'}), 404
        
        df = pd.read_csv(csv_path)
        
        # Get latest price for each crop
        latest_prices = {}
        for crop in df['crop'].unique():
            crop_data = df[df['crop'] == crop].iloc[-1]
            latest_prices[crop] = {
                'price': float(crop_data['price']),
                'market': crop_data['market_location'],
                'volume': float(crop_data['market_volume']),
                'date': crop_data['date']
            }
        
        return jsonify(latest_prices), 200
    except Exception as e:
        return jsonify({'error': str(e)}), 500


@market_bp.route('/price-trend/<crop>', methods=['GET'])
def get_price_trend(crop):
    """
    Get price trend and predictions for a crop
    
    Args:
        crop: Crop name
    
    Returns:
        Price trend analysis and forecast
    
    TODO: Use time-series ML models to forecast prices
    Consider using Prophet or ARIMA for price prediction
    """
    try:
        csv_path = 'data/commodity_prices.csv'
        
        if not os.path.exists(csv_path):
            return jsonify({'error': 'Commodity data not available'}), 404
        
        df = pd.read_csv(csv_path)
        df['date'] = pd.to_datetime(df['date'])
        
        crop_data = df[df['crop'].str.lower() == crop.lower()].sort_values('date')
        
        if crop_data.empty:
            return jsonify({'error': f'No price data for {crop}'}), 404
        
        prices = crop_data['price'].astype(float).tolist()
        dates = crop_data['date'].astype(str).tolist()
        
        trend = {
            'crop': crop,
            'currentPrice': prices[-1],
            'previousPrice': prices[-2] if len(prices) > 1 else prices[-1],
            'priceChange': prices[-1] - prices[0],
            'priceChangePercent': ((prices[-1] - prices[0]) / prices[0] * 100) if prices[0] != 0 else 0,
            'trend': 'up' if prices[-1] > prices[0] else 'down',
            'historicalPrices': prices,
            'dates': dates,
            'forecast30d': 'TODO: Implement price forecasting ML model'
        }
        
        return jsonify(trend), 200
    except Exception as e:
        return jsonify({'error': str(e)}), 500
