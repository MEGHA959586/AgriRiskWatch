"""
Risk Calculation Utility
Calculates weather, price, news, and input cost risks for farmers
Then predicts 30/60/90 day default risk using ML models
"""
import numpy as np
from datetime import datetime, timedelta
from typing import Dict, List, Tuple
import sys
import os

# Ensure backend directory is in path for imports
backend_path = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
if backend_path not in sys.path:
    sys.path.insert(0, backend_path)

from app.services.weather_service import IMDWeatherService
from app.services.price_service import PriceService
from app.services.news_service import NewsService


class RiskCalculator:
    """
    Calculates comprehensive risk profile including:
    - Weather Risk (from IMD weather prediction model)
    - Price Risk (from commodity price analysis)
    - News Risk (from sentiment analysis)
    - Input Cost Risk
    - Predicted 30/60/90 day default risk
    """
    
    def __init__(self):
        """
        Initialize risk calculator with services
        """
        self.weather_service = IMDWeatherService()
        self.price_service = PriceService()
        self.news_service = NewsService()
    
    def calculate_weather_risk(self, location: str) -> Tuple[int, List[str]]:
        """
        Calculate weather risk using IMD data
        
        Args:
            location: Farmer location (district)
            
        Returns:
            Tuple of (risk_score, risk_factors)
        """
        try:
            # Extract district from location (simple parsing)
            district = location.split(',')[0].strip() if ',' in location else location
            
            weather_risk = self.weather_service.get_weather_risk_for_farmer(district)
            risk_score = int(weather_risk['weather_risk_score'])
            
            risk_factors = []
            if risk_score > 70:
                risk_factors = ["High drought risk", "Below normal rainfall predicted"]
            elif risk_score > 30:
                risk_factors = ["Moderate weather risk", "Variable rainfall expected"]
            else:
                risk_factors = ["Low weather risk", "Normal rainfall conditions"]
            
            return risk_score, risk_factors
        except Exception as e:
            print(f"Weather risk calculation failed: {e}")
            return 50, ["Weather data unavailable"]
    
    def calculate_price_risk(self, crop: str, location: str = None) -> Tuple[int, List[str]]:
        """
        Calculate price risk using price service
        
        Args:
            crop: Crop type
            location: Location for district-specific analysis
            
        Returns:
            Tuple of (risk_score, risk_factors)
        """
        try:
            district = location.split(',')[0].strip() if location and ',' in location else location or 'Unknown'
            price_risk = self.price_service.get_price_risk(district, crop)
            risk_score = int(price_risk['risk_score'])
            
            risk_factors = []
            if risk_score > 70:
                risk_factors = ["Severe price crash risk", "Market volatility high"]
            elif risk_score > 30:
                risk_factors = ["Moderate price risk", "Price fluctuations expected"]
            else:
                risk_factors = ["Low price risk", "Stable market conditions"]
            
            return risk_score, risk_factors
        except Exception as e:
            print(f"Price risk calculation failed: {e}")
            return 40, ["Price data unavailable"]
    
    def calculate_news_risk(self, location: str = None, crop: str = None) -> Tuple[int, List[str]]:
        """
        Calculate news sentiment risk
        
        Args:
            location: Location for relevant news
            crop: Crop for relevant news
            
        Returns:
            Tuple of (risk_score, risk_factors)
        """
        try:
            district = location.split(',')[0].strip() if location and ',' in location else location
            news_risk = self.news_service.get_news_sentiment_risk(district, crop)
            risk_score = int(news_risk['risk_score'])
            
            risk_factors = []
            if risk_score > 70:
                risk_factors = ["Negative news sentiment", "Market uncertainty high"]
            elif risk_score > 30:
                risk_factors = ["Mixed news sentiment", "Monitor market developments"]
            else:
                risk_factors = ["Positive news sentiment", "Favorable market outlook"]
            
            return risk_score, risk_factors
        except Exception as e:
            print(f"News risk calculation failed: {e}")
            return 30, ["News data unavailable"]
    
    def calculate_input_cost_risk(self, crop: str, price_risk: int) -> Tuple[int, List[str]]:
        """
        Calculate input cost risk (fertilizer, seeds, labor costs)
        
        Returns:
            Tuple of (risk_score, risk_factors)
        """
        # Input costs typically correlate with market prices
        input_risk = max(0, price_risk - 10)
        risk_factors = ["Rising input costs reflect market conditions"]
        
        return input_risk, risk_factors
    
    def calculate_news_sentiment(self, location: str, crop: str) -> Tuple[int, List[str]]:
        """
        Calculate news sentiment and market news risk
        
        Args:
            location: Farmer location
            crop: Crop type
            
        Returns:
            Tuple of (risk_score, headlines)
        
        TODO: Integrate real news feeds using:
        - News API (NewsAPI.org)
        - Local news sources
        - Agricultural ministry announcements
        - Weather/disaster alerts
        """
        risk_score = 40
        headlines = [
            "Local market arrivals steady this week.",
            "Government subsidy announcement for irrigation."
        ]
        
        if location.lower().__contains__("pune"):
            risk_score = 85
            headlines = [
                "Severe heatwave warning issued for Western Maharashtra",
                "Water levels in local reservoirs hit 5-year low",
                "Farmers protest over rising fertilizer costs in the region"
            ]
        elif location.lower().__contains__("punjab"):
            risk_score = 20
            headlines = [
                "Bumper harvest expected due to favorable monsoon",
                "Export demand for regional produce remains strong",
                "New cold storage facility inaugurated"
            ]
        
        return risk_score, headlines
    
    def calculate_full_risk_profile(self, farmer, weather_forecast=None, price_history=None) -> Dict:
        """
        Calculate complete risk profile for a farmer
        
        Args:
            farmer: Farmer object from database
            weather_forecast: Predicted weather values from LSTM
            price_history: Historical prices for the crop
            
        Returns:
            Dict with all risk components and recommendations
        """
        # Calculate individual risk components
        weather_risk, weather_factors = self.calculate_weather_risk(farmer.location)
        price_risk, price_factors = self.calculate_price_risk(farmer.crop, farmer.location)
        input_cost_risk, input_factors = self.calculate_input_cost_risk(farmer.crop, price_risk)
        news_risk, news_factors = self.calculate_news_risk(farmer.location, farmer.crop)
        
        # Weighted risk calculation
        # Weights: Weather 30%, Price 30%, Input Costs 20%, News 20%
        base_risk = (weather_risk * 0.3) + (price_risk * 0.3) + (input_cost_risk * 0.2) + (news_risk * 0.2)
        
        # Time-based risk projection using ML model
        # TODO: Use actual LSTM predictions for these
        risk_30d = self._predict_default_risk(base_risk, days=30)
        risk_60d = self._predict_default_risk(base_risk, days=60)
        risk_90d = self._predict_default_risk(base_risk, days=90)
        
        return {
            'weatherRisk': int(weather_risk),
            'priceRisk': int(price_risk),
            'inputCostRisk': int(input_cost_risk),
            'newsRisk': int(news_risk),
            'newsHeadlines': news_factors,
            'risk30d': int(risk_30d),
            'risk60d': int(risk_60d),
            'risk90d': int(risk_90d),
            'riskFactors': {
                'weather': weather_factors,
                'price': price_factors,
                'news': news_factors,
                'inputCost': input_factors
            },
            'baseRisk': int(base_risk),
            'loanDisbursementDays': self._days_since_disbursement(farmer.disbursement_date),
            'loanProgressRisk': self._calculate_loan_progress_risk(farmer.disbursement_date)
        }
    
    def _predict_default_risk(self, base_risk: float, days: int) -> float:
        """
        Predict default risk for given number of days using ML model
        
        TODO: This should use LSTM predictions
        For now: Simple polynomial progression
        """
        # Simple model: risk increases over time
        if days == 30:
            return min(100, base_risk * 0.3)
        elif days == 60:
            return min(100, base_risk * 0.7)
        else:  # 90 days
            return min(100, base_risk * 1.0)
    
    def _days_since_disbursement(self, disbursement_date) -> int:
        """Calculate days elapsed since loan disbursement"""
        return (datetime.now() - disbursement_date).days
    
    def _calculate_loan_progress_risk(self, disbursement_date) -> int:
        """
        Calculate risk based on loan maturity
        Returns higher risk as loan gets closer to end date (typically 3 years)
        """
        days_since = self._days_since_disbursement(disbursement_date)
        loan_duration_days = 365 * 3  # Assuming 3-year loan
        progress_percent = min(100, (days_since / loan_duration_days) * 100)
        return int(progress_percent * 0.5)  # Max 50 points from loan progress


def get_risk_statistics(farmers_with_risk: List[Dict]) -> Dict:
    """
    Calculate aggregate statistics for dashboard
    
    Returns:
        Dict with high/medium/low risk counts by crop and region
    """
    risks = [f['risk']['risk90d'] for f in farmers_with_risk]
    
    stats = {
        'high': sum(1 for r in risks if r > 70),
        'medium': sum(1 for r in risks if 30 <= r <= 70),
        'low': sum(1 for r in risks if r < 30),
        'total': len(farmers_with_risk),
        'byCrop': {},
        'byRegion': {}
    }
    
    for farmer in farmers_with_risk:
        risk_level = 'high' if farmer['risk']['risk90d'] > 70 else 'medium' if farmer['risk']['risk90d'] >= 30 else 'low'
        
        crop = farmer['crop']
        if crop not in stats['byCrop']:
            stats['byCrop'][crop] = {'high': 0, 'medium': 0, 'low': 0, 'total': 0}
        stats['byCrop'][crop][risk_level] += 1
        stats['byCrop'][crop]['total'] += 1
        
        region = farmer['location'].split(',')[1].strip() if ',' in farmer['location'] else farmer['location']
        if region not in stats['byRegion']:
            stats['byRegion'][region] = {'high': 0, 'medium': 0, 'low': 0, 'total': 0}
        stats['byRegion'][region][risk_level] += 1
        stats['byRegion'][region]['total'] += 1
    
    return stats
