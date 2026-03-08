"""
Price Service for Commodity Prices
Placeholder implementation - in production, integrate with real APIs
"""

import random
from datetime import datetime, timedelta
import logging

logger = logging.getLogger(__name__)

class PriceService:
    """
    Service to get commodity price risk based on current vs historical prices
    """
    
    def __init__(self):
        # Placeholder price data (in INR per kg)
        self.base_prices = {
            "Tomato": 20,
            "Onion": 15,
            "Wheat": 25,
            "Cotton": 50,
            "Rice": 30,
            "Maize": 18,
            "Soybean": 35,
            "Groundnut": 80,
            "Chilli": 200,
            "Vegetables": 25
        }
        
        # Price volatility factors (higher = more volatile)
        self.volatility = {
            "Tomato": 0.3,
            "Onion": 0.4,
            "Wheat": 0.2,
            "Cotton": 0.25,
            "Rice": 0.15,
            "Maize": 0.2,
            "Soybean": 0.25,
            "Groundnut": 0.3,
            "Chilli": 0.5,
            "Vegetables": 0.35
        }
    
    def get_current_price(self, crop):
        """Get current market price with some randomness"""
        base = self.base_prices.get(crop, 25)
        volatility = self.volatility.get(crop, 0.2)
        
        # Simulate price fluctuation
        change = random.uniform(-volatility, volatility)
        current_price = base * (1 + change)
        
        return round(current_price, 2)
    
    def get_price_risk(self, district, crop):
        """
        Calculate price risk based on current vs historical prices
        
        Returns risk score 0-100 (higher = more risk of price crash)
        """
        try:
            current_price = self.get_current_price(crop)
            base_price = self.base_prices.get(crop, 25)
            
            # Risk increases if price is significantly below base
            if current_price < base_price:
                deviation = (base_price - current_price) / base_price
                risk_score = min(100, deviation * 200)  # Scale to 0-100
            else:
                risk_score = 0  # No risk if price is above base
            
            # Add some district-specific variation
            district_factor = hash(district) % 20 / 100  # 0-0.2
            risk_score = min(100, risk_score + district_factor * 50)
            
            return {
                'risk_score': round(risk_score, 1),
                'current_price': current_price,
                'base_price': base_price,
                'crop': crop,
                'district': district
            }
        except Exception as e:
            logger.error(f"Error calculating price risk: {e}")
            return {
                'risk_score': 50,
                'error': str(e)
            }