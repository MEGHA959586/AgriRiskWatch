"""
AI & Summary API Routes  
Generate AI insights, SMS messages, and summaries using Gemini API
"""
from flask import Blueprint, request, jsonify
import os
from models.database import db, Farmer
from utils.risk_calculator import RiskCalculator

ai_bp = Blueprint('ai', __name__, url_prefix='/api/ai')

# Initialize risk calculator
risk_calc = RiskCalculator()

# TODO: Initialize Gemini API when GEMINI_API_KEY is set in .env
# from google.genai import GoogleGenAI
# gemini_api_key = os.getenv('GEMINI_API_KEY')
# gemini_client = GoogleGenAI(api_key=gemini_api_key) if gemini_api_key else None

gemini_client = None


@ai_bp.route('/summary/<int:farmer_id>', methods=['GET'])
def get_farmer_summary(farmer_id):
    """
    Generate AI-powered summary for a farmer with recommendations
    
    Uses Gemini API to analyze risk factors and suggest interventions
    
    TODO: Ensure GEMINI_API_KEY is set in .env file
    export GEMINI_API_KEY=your_key_here
    """
    try:
        farmer = Farmer.query.get(farmer_id)
        if not farmer:
            return jsonify({'error': 'Farmer not found'}), 404
        
        # Get risk profile
        risk_profile = risk_calc.calculate_full_risk_profile(farmer)
        
        # If Gemini is not configured, return template response
        if not os.getenv('GEMINI_API_KEY'):
            return jsonify({
                'summary': (
                    f"Risk Analysis Summary for {farmer.name}:\n\n"
                    f"Location: {farmer.location}\n"
                    f"Crop: {farmer.crop}\n"
                    f"Loan Amount: ₹{farmer.loan_amount:,.0f}\n\n"
                    f"Risk Assessment (90 days): {risk_profile['risk90d']}%\n"
                    f"- Weather Risk: {risk_profile['weatherRisk']}%\n"
                    f"- Price Risk: {risk_profile['priceRisk']}%\n"
                    f"- Market Sentiment: {risk_profile['newsRisk']}%\n\n"
                    f"Recommendation: {self._generate_recommendation(risk_profile)}\n\n"
                    f"Note: Set GEMINI_API_KEY in .env for AI-generated insights"
                ),
                'riskProfile': risk_profile
            }), 200
        
        # TODO: Use Gemini API to generate detailed analysis
        # prompt = f"""Analyze this farmer's risk profile and provide actionable recommendations:
        # Location: {farmer.location}
        # Crop: {farmer.crop}  
        # Weather Risk: {risk_profile['weatherRisk']}/100
        # Price Risk: {risk_profile['priceRisk']}/100
        # News Sentiment Risk: {risk_profile['newsRisk']}/100
        # 90-day Default Risk: {risk_profile['risk90d']}%
        # 
        # Provide:
        # 1. Brief risk summary
        # 2. Key risk drivers
        # 3. Specific intervention actions
        # 4. Timeline for actions"""
        
        summary = {
            'riskProfile': risk_profile,
            'summary': 'AI summary generation requires GEMINI_API_KEY setup',
            'recommendation': self._generate_recommendation(risk_profile)
        }
        
        return jsonify(summary), 200
    except Exception as e:
        return jsonify({'error': str(e)}), 500


@ai_bp.route('/sms/<int:farmer_id>', methods=['POST'])
def generate_sms(farmer_id):
    """
    Generate SMS alert for farmer in regional language
    
    Translates alerts to farmer's local language using Gemini
    
    TODO: Integrate real SMS gateway:
    - Twilio API for SMS delivery
    - AWS SNS for bulk messaging
    - FastSMS or similar for India-specific SMS rates
    """
    try:
        farmer = Farmer.query.get(farmer_id)
        if not farmer:
            return jsonify({'error': 'Farmer not found'}), 404
        
        data = request.get_json()
        officer_name = data.get('officerName', 'Bank Officer')
        officer_phone = data.get('officerPhone', '')
        target_language = data.get('language', 'Hindi')  # Default: Hindi
        
        # Get risk profile for context
        risk_profile = risk_calc.calculate_full_risk_profile(farmer)
        
        # Generate base SMS
        if risk_profile['risk90d'] > 70:
            base_sms = f"""Dear {farmer.name}, your crop ({farmer.crop}) in {farmer.location} 
shows HIGH RISK due to weather and market conditions. Your loan repayment may be affected. 
Please contact your bank officer {officer_name} at {officer_phone} for assistance. - AgriRiskWatch"""
        elif risk_profile['risk90d'] > 30:
            base_sms = f"""Dear {farmer.name}, your crop ({farmer.crop}) shows MEDIUM RISK. 
Consider reaching out to your bank officer {officer_name} at {officer_phone} for proactive support. - AgriRiskWatch"""
        else:
            base_sms = f"""Good news {farmer.name}! Your crop ({farmer.crop}) shows LOW RISK. 
Continue monitoring through AgriRiskWatch. - AgriRiskWatch"""
        
        # TODO: Use Gemini to translate to regional language
        # if target_language != 'English':
        #     translated = gemini_client.translate(base_sms, target_language)
        # else:
        #     translated = base_sms
        
        translated = base_sms
        
        response = {
            'original': base_sms,
            'translated': translated,
            'language': target_language,
            'characterCount': len(translated),
            'smsParts': (len(translated) // 160) + 1,  # SMS part calculation
            'TODO': 'Integrate Twilio or FastSMS for actual message delivery'
        }
        
        return jsonify(response), 200
    except Exception as e:
        return jsonify({'error': str(e)}), 500


@ai_bp.route('/recommendations/<int:farmer_id>', methods=['GET'])
def get_recommendations(farmer_id):
    """
    Get specific action recommendations for a farmer
    
    TODO: Implement machine learning-based recommendation engine
    - Analyze historical interventions and outcomes
    - Recommend most effective interventions
    - Suggest optimal timing for interventions
    """
    try:
        farmer = Farmer.query.get(farmer_id)
        if not farmer:
            return jsonify({'error': 'Farmer not found'}), 404
        
        risk_profile = risk_calc.calculate_full_risk_profile(farmer)
        
        recommendations = []
        
        # Generate recommendations based on risk factors
        if risk_profile['weatherRisk'] > 70:
            recommendations.append({
                'type': 'IRRIGATION',
                'priority': 'HIGH',
                'description': 'High weather risk detected. Consider micirigation or contingency planning.',
                'estimatedCost': 5000
            })
        
        if risk_profile['priceRisk'] > 70:
            recommendations.append({
                'type': 'PRICE_HEDGE',
                'priority': 'HIGH',
                'description': 'High price volatility. Consider forward contracts or MSP support.',
                'estimatedCost': 0
            })
        
        if risk_profile['inputCostRisk'] > 60:
            recommendations.append({
                'type': 'INPUT_SUBSIDY',
                'priority': 'MEDIUM',
                'description': 'Rising input costs. Check for available subsidies and cooperatives.',
                'estimatedCost': 0
            })
        
        if risk_profile['risk90d'] > 50:
            recommendations.append({
                'type': 'LOAN_RESTRUCTURE',
                'priority': 'HIGH',
                'description': 'Consider rescheduling loan tenure or restructuring terms.',
                'estimatedCost': 0
            })
        
        response = {
            'farmerId': farmer_id,
            'farmerName': farmer.name,
            'riskLevel': 'HIGH' if risk_profile['risk90d'] > 70 else 'MEDIUM' if risk_profile['risk90d'] > 30 else 'LOW',
            'risk90d': risk_profile['risk90d'],
            'recommendations': recommendations,
            'totalRecommendations': len(recommendations)
        }
        
        return jsonify(response), 200
    except Exception as e:
        return jsonify({'error': str(e)}), 500


def _generate_recommendation(risk_profile: dict) -> str:
    """Generate text recommendation based on risk profile"""
    if risk_profile['risk90d'] > 70:
        return (f"URGENT ACTION NEEDED. High risk of default ({risk_profile['risk90d']}%). "
                f"Primary concerns: {'Weather' if risk_profile['weatherRisk'] > 60 else 'Market prices'}. "
                f"Contact farmer immediately for intervention.")
    elif risk_profile['risk90d'] > 30:
        return (f"MODERATE RISK. Monitor closely ({risk_profile['risk90d']}%). "
                f"Recommend proactive support and market guidance.")
    else:
        return (f"LOW RISK ({risk_profile['risk90d']}%). "
                f"Farmer appears financially stable. Continue regular monitoring.")
