"""
Stats API Routes
Get aggregate risk statistics for dashboard
"""
from flask import Blueprint, jsonify
from models.database import db, Farmer, Intervention
from utils.risk_calculator import RiskCalculator, get_risk_statistics
from datetime import datetime

stats_bp = Blueprint('stats', __name__, url_prefix='/api/stats')

# Initialize risk calculator
risk_calc = RiskCalculator()


@stats_bp.route('', methods=['GET'])
def get_stats():
    """Get aggregate statistics for all farmers"""
    try:
        farmers = Farmer.query.all()
        
        # Add risk profiles to farmers
        farmers_with_risk = []
        for farmer in farmers:
            farmer_dict = farmer.to_dict()
            farmer_dict['risk'] = risk_calc.calculate_full_risk_profile(farmer)
            farmers_with_risk.append(farmer_dict)
        
        # Calculate aggregate stats
        stats = get_risk_statistics(farmers_with_risk)
        # add aggregate loan amount for reporting
        total_loans = sum(f.loan_amount or 0 for f in farmers)
        stats['total_loan_amount'] = total_loans
        return jsonify(stats), 200
    except Exception as e:
        return jsonify({'error': str(e)}), 500


@stats_bp.route('/by-crop', methods=['GET'])
def get_stats_by_crop():
    """Get statistics broken down by crop type"""
    try:
        farmers = Farmer.query.all()
        stats_by_crop = {}
        
        for farmer in farmers:
            risk_profile = risk_calc.calculate_full_risk_profile(farmer)
            crop = farmer.crop
            
            if crop not in stats_by_crop:
                stats_by_crop[crop] = {
                    'total': 0,
                    'high_risk': 0,
                    'medium_risk': 0,
                    'low_risk': 0,
                    'avg_risk_90d': 0,
                    'farmers': []
                }
            
            stats_by_crop[crop]['total'] += 1
            stats_by_crop[crop]['farmers'].append({
                'id': farmer.id,
                'name': farmer.name,
                'risk_90d': risk_profile['risk90d']
            })
            
            risk_90d = risk_profile['risk90d']
            if risk_90d > 70:
                stats_by_crop[crop]['high_risk'] += 1
            elif risk_90d >= 30:
                stats_by_crop[crop]['medium_risk'] += 1
            else:
                stats_by_crop[crop]['low_risk'] += 1
        
        # Calculate average risk for each crop
        for crop in stats_by_crop:
            risks = [f['risk_90d'] for f in stats_by_crop[crop]['farmers']]
            stats_by_crop[crop]['avg_risk_90d'] = sum(risks) / len(risks) if risks else 0
        
        return jsonify(stats_by_crop), 200
    except Exception as e:
        return jsonify({'error': str(e)}), 500


@stats_bp.route('/by-region', methods=['GET'])
def get_stats_by_region():
    """Get statistics broken down by region"""
    try:
        farmers = Farmer.query.all()
        stats_by_region = {}
        
        for farmer in farmers:
            risk_profile = risk_calc.calculate_full_risk_profile(farmer)
            # Extract region (state) from location
            region = farmer.location.split(',')[1].strip() if ',' in farmer.location else farmer.location
            
            if region not in stats_by_region:
                stats_by_region[region] = {
                    'total': 0,
                    'high_risk': 0,
                    'medium_risk': 0,
                    'low_risk': 0,
                    'avg_risk_90d': 0,
                    'farmers': []
                }
            
            stats_by_region[region]['total'] += 1
            stats_by_region[region]['farmers'].append({
                'id': farmer.id,
                'name': farmer.name,
                'crop': farmer.crop,
                'risk_90d': risk_profile['risk90d']
            })
            
            risk_90d = risk_profile['risk90d']
            if risk_90d > 70:
                stats_by_region[region]['high_risk'] += 1
            elif risk_90d >= 30:
                stats_by_region[region]['medium_risk'] += 1
            else:
                stats_by_region[region]['low_risk'] += 1
        
        # Calculate average risk for each region
        for region in stats_by_region:
            risks = [f['risk_90d'] for f in stats_by_region[region]['farmers']]
            stats_by_region[region]['avg_risk_90d'] = sum(risks) / len(risks) if risks else 0
        
        return jsonify(stats_by_region), 200
    except Exception as e:
        return jsonify({'error': str(e)}), 500
