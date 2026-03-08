"""
News Service for Agricultural News and Sentiment Analysis
Uses NewsAPI for free news aggregation
"""

import requests
import os
from datetime import datetime, timedelta
import logging

logger = logging.getLogger(__name__)

class NewsService:
    """
    Service to fetch agricultural news and calculate sentiment risk
    """
    
    def __init__(self, api_key=None):
        self.api_key = api_key or os.getenv('NEWSAPI_KEY', 'your_free_api_key_here')
        self.base_url = 'https://newsapi.org/v2/everything'
        
        # Keywords for agricultural news
        self.agri_keywords = [
            'agriculture', 'farmers', 'crop', 'drought', 'flood', 'pest', 'disease',
            'commodity prices', 'weather impact', 'harvest', 'yield', 'subsidy',
            'government scheme', 'MSP', 'irrigation', 'soil', 'fertilizer'
        ]
    
    def fetch_news(self, district=None, crop=None, days_back=7):
        """
        Fetch recent agricultural news
        
        Args:
            district (str): District name for location-specific news
            crop (str): Crop type for relevant news
            days_back (int): Number of days to look back
            
        Returns:
            list: List of news articles
        """
        try:
            # Build query
            query_parts = self.agri_keywords[:5]  # Limit to avoid too broad search
            if crop:
                query_parts.append(crop.lower())
            if district:
                query_parts.append(district.lower())
            
            query = ' OR '.join(f'"{kw}"' for kw in query_parts)
            
            # Date range
            from_date = (datetime.now() - timedelta(days=days_back)).strftime('%Y-%m-%d')
            
            params = {
                'q': query,
                'from': from_date,
                'sortBy': 'relevancy',
                'apiKey': self.api_key,
                'pageSize': 20,
                'language': 'en'
            }
            
            response = requests.get(self.base_url, params=params, timeout=10)
            response.raise_for_status()
            
            data = response.json()
            return data.get('articles', [])
            
        except Exception as e:
            logger.error(f"Error fetching news: {e}")
            return []
    
    def analyze_sentiment(self, articles):
        """
        Simple sentiment analysis based on keywords
        
        Returns sentiment score: -1 (negative) to 1 (positive)
        """
        if not articles:
            return 0
        
        positive_words = ['good harvest', 'high yield', 'subsidy', 'scheme', 'support', 'increase', 'growth']
        negative_words = ['drought', 'flood', 'pest', 'disease', 'crash', 'fall', 'loss', 'damage', 'shortage']
        
        total_sentiment = 0
        count = 0
        
        for article in articles[:10]:  # Analyze first 10 articles
            title = article.get('title', '').lower()
            description = article.get('description', '').lower()
            content = title + ' ' + description
            
            pos_count = sum(1 for word in positive_words if word in content)
            neg_count = sum(1 for word in negative_words if word in content)
            
            sentiment = (pos_count - neg_count) / max(1, pos_count + neg_count)
            total_sentiment += sentiment
            count += 1
        
        return total_sentiment / max(1, count)
    
    def get_news_sentiment_risk(self, district=None, crop=None):
        """
        Calculate news sentiment risk score (0-100)
        
        Higher score = more negative sentiment = higher risk
        """
        try:
            articles = self.fetch_news(district, crop)
            sentiment = self.analyze_sentiment(articles)
            
            # Convert sentiment (-1 to 1) to risk score (0-100)
            # Negative sentiment = high risk
            risk_score = max(0, min(100, (1 - sentiment) * 50))
            
            return {
                'risk_score': round(risk_score, 1),
                'sentiment': round(sentiment, 2),
                'articles_count': len(articles),
                'district': district,
                'crop': crop
            }
        except Exception as e:
            logger.error(f"Error calculating news sentiment risk: {e}")
            return {
                'risk_score': 50,
                'sentiment': 0,
                'articles_count': 0,
                'error': str(e)
            }