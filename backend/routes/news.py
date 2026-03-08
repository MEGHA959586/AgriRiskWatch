"""
News API Routes
Fetch agricultural news and updates for regions
"""
from flask import Blueprint, request, jsonify
import random

news_bp = Blueprint('news', __name__, url_prefix='/api/news')

# Sample news data
SAMPLE_NEWS = [
    {
        'title': 'Heavy Rains Expected in Maharashtra',
        'summary': 'Meteorological department predicts heavy rainfall in western Maharashtra affecting tomato crops.',
        'date': '2024-03-07',
        'source': 'IMD',
        'region': 'Maharashtra'
    },
    {
        'title': 'Cotton Prices Surge Due to Export Demand',
        'summary': 'Cotton prices have increased by 15% this week due to strong international demand.',
        'date': '2024-03-06',
        'source': 'NCDEX',
        'region': 'National'
    },
    {
        'title': 'Drought Conditions in Gujarat',
        'summary': 'Parts of Gujarat facing water scarcity affecting wheat cultivation.',
        'date': '2024-03-05',
        'source': 'State Agriculture Dept',
        'region': 'Gujarat'
    }
]

@news_bp.route('', methods=['GET'])
def get_news():
    """
    Get agricultural news filtered by region
    
    Query params:
    - region: Filter news by region (optional)
    - limit: Number of news items to return (default 5)
    """
    region = request.args.get('region', '').lower()
    limit = int(request.args.get('limit', 5))
    
    # Filter by region if specified
    filtered_news = SAMPLE_NEWS
    if region:
        filtered_news = [n for n in SAMPLE_NEWS if region in n['region'].lower()]
    
    # Return limited results
    return jsonify(filtered_news[:limit])