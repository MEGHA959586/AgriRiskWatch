"""
Farmer API Routes
GET/POST farmers, get farmer details, add interventions
"""
from flask import Blueprint, request, jsonify
from datetime import datetime
from models.database import db, Farmer, Intervention
from utils.risk_calculator import RiskCalculator

# import new log_intervention handler for compatibility
from routes.interventions import log_intervention

farmers_bp = Blueprint('farmers', __name__, url_prefix='/api/farmers')

# Initialize risk calculator
risk_calc = RiskCalculator()


@farmers_bp.route('', methods=['GET'])
def get_farmers():
    """Get all farmers with their current risk profiles"""
    try:
        farmers = Farmer.query.all()
        result = []
        
        for farmer in farmers:
            farmer_dict = farmer.to_dict()
            # TODO: Pass actual weather forecast and price history from ML models
            # For now, passing None - the risk calculator will use dummy data
            farmer_dict['risk'] = risk_calc.calculate_full_risk_profile(farmer)
            result.append(farmer_dict)
        
        return jsonify(result), 200
    except Exception as e:
        return jsonify({'error': str(e)}), 500


@farmers_bp.route('', methods=['POST'])
def create_farmer():
    """Create a new farmer"""
    try:
        data = request.get_json()
        
        # Validate required fields (now including email)
        required_fields = ['name', 'email', 'location', 'crop', 'loan_amount', 'disbursement_date']
        if not all(field in data for field in required_fields):
            return jsonify({'error': 'Missing required fields'}), 400
        
        # Basic email format check
        if '@' not in data['email'] or '.' not in data['email']:
            return jsonify({'error': 'Invalid email address'}), 400

        # Parse disbursement date
        try:
            disbursement_date = datetime.fromisoformat(data['disbursement_date'])
        except ValueError:
            return jsonify({'error': 'Invalid date format. Use ISO format (YYYY-MM-DD)'}), 400
        
        farmer = Farmer(
            name=data['name'],
            email=data['email'],
            location=data['location'],
            crop=data['crop'],
            loan_amount=data['loan_amount'],
            disbursement_date=disbursement_date
        )
        
        db.session.add(farmer)
        db.session.commit()
        
        return jsonify({'id': farmer.id, **farmer.to_dict()}), 201
    except Exception as e:
        db.session.rollback()
        return jsonify({'error': str(e)}), 500


@farmers_bp.route('/<int:farmer_id>', methods=['GET'])
def get_farmer(farmer_id):
    """Get specific farmer with risk profile and interventions"""
    try:
        farmer = Farmer.query.get(farmer_id)
        
        if not farmer:
            return jsonify({'error': 'Farmer not found'}), 404
        
        farmer_dict = farmer.to_dict()
        farmer_dict['risk'] = risk_calc.calculate_full_risk_profile(farmer)
        farmer_dict['interventions'] = [i.to_dict() for i in farmer.interventions]
        farmer_dict['notifications'] = [n.to_dict() for n in farmer.notifications]
        
        return jsonify(farmer_dict), 200
    except Exception as e:
        return jsonify({'error': str(e)}), 500


@farmers_bp.route('/<int:farmer_id>/risk', methods=['GET'])
def get_farmer_risk(farmer_id):
    """Get risk profile for a farmer"""
    try:
        farmer = Farmer.query.get(farmer_id)
        
        if not farmer:
            return jsonify({'error': 'Farmer not found'}), 404
        
        risk_profile = risk_calc.calculate_full_risk_profile(farmer)
        return jsonify(risk_profile), 200
    except Exception as e:
        return jsonify({'error': str(e)}), 500


@farmers_bp.route('/<int:farmer_id>/interventions', methods=['POST'])
def add_intervention(farmer_id):
    """Legacy route kept for compatibility; forwards request to /api/interventions log handler."""
    # inject farmer_id into request json and call new handler
    try:
        # ensure farmer exists quickly
        farmer = Farmer.query.get(farmer_id)
        if not farmer:
            return jsonify({'error': 'Farmer not found'}), 404
        
        # attach farmer_id to body
        json_body = request.get_json(force=True, silent=True) or {}
        json_body['farmer_id'] = farmer_id
        # temporarily stash and monkeypatch request.json for log_intervention
        request._cached_json = json_body
        return log_intervention()
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@farmers_bp.route('/search', methods=['GET'])
def search_farmers():
    """Search farmers by name, email, or location"""
    try:
        query = request.args.get('q', '').strip()
        
        if not query or len(query) < 2:
            return jsonify({'results': []}), 200
        
        # Search in name, email, and location
        farmers = Farmer.query.filter(
            (Farmer.name.ilike(f'%{query}%')) |
            (Farmer.email.ilike(f'%{query}%')) |
            (Farmer.location.ilike(f'%{query}%'))
        ).limit(10).all()
        
        result = []
        for farmer in farmers:
            farmer_dict = farmer.to_dict()
            farmer_dict['risk'] = risk_calc.calculate_full_risk_profile(farmer)
            result.append(farmer_dict)
        
        return jsonify({'results': result}), 200
    except Exception as e:
        return jsonify({'error': str(e)}), 500