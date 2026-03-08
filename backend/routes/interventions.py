"""
Interventions & Notifications API Routes
Handle farmer interventions, notifications, and AI-generated summaries
"""
from flask import Blueprint, request, jsonify
from datetime import datetime
from models.database import db, Farmer, Intervention, Notification
from utils.risk_calculator import RiskCalculator
from utils.notification_handler import send_email_notification, generate_ai_summary
from utils.notification_service import notification_service
import logging

interventions_bp = Blueprint('interventions', __name__, url_prefix='/api/interventions')
notifications_bp = Blueprint('notifications', __name__, url_prefix='/api/notifications')

logger = logging.getLogger(__name__)
risk_calc = RiskCalculator()


@interventions_bp.route('', methods=['POST'])
def log_intervention():
    """
    Log a new intervention for a farmer
    
    Body: {
        farmer_id: int,
        type: string ('SMS', 'EMAIL', 'CALL', 'VISIT', etc.),
        notes: string,
        risk_level: string ('high', 'medium', 'low')
    }
    """
    try:
        data = request.json
        if not data or not all(k in data for k in ['farmer_id', 'type', 'notes']):
            return jsonify({'error': 'Missing required fields'}), 400
        
        farmer = Farmer.query.get(data['farmer_id'])
        if not farmer:
            return jsonify({'error': 'Farmer not found'}), 404
        
        # Get risk profile for this farmer
        risk_profile = risk_calc.calculate_full_risk_profile(farmer)
        risk_level = data.get('risk_level', 'medium')
        
        # Generate AI summary using risk profile
        ai_summary = generate_ai_summary(farmer, risk_profile, data.get('notes', ''))
        
        # Create intervention record
        intervention = Intervention(
            farmer_id=data['farmer_id'],
            type=data['type'],
            notes=data.get('notes', ''),
            ai_summary=ai_summary,
            risk_level=risk_level,
            notification_sent=False,
            date=datetime.utcnow()
        )
        
        db.session.add(intervention)
        db.session.commit()
        
        # Send notification if risk level is high or medium
        notification_sent = False
        if risk_level in ['high', 'medium'] and risk_profile.get('overall_risk', 0) >= 50:
            try:
                # Send notification using the notification service
                notification_sent = notification_service.send_notification(
                    farmer=farmer.to_dict(),
                    risk_profile=risk_profile,
                    channel=data['type'].lower() if data['type'].lower() in ['sms', 'email'] else 'sms'
                )
                
                # Update intervention with notification status
                intervention.notification_sent = notification_sent
                db.session.commit()
                
            except Exception as e:
                logger.error(f"Error sending notification: {str(e)}")
        
        return jsonify({
            'success': True,
            'intervention': intervention.to_dict(),
            'risk_profile': risk_profile,
            'ai_summary': ai_summary,
            'notification_sent': notification_sent
        }), 201
    
    except Exception as e:
        db.session.rollback()
        return jsonify({'error': str(e)}), 500


@interventions_bp.route('/<int:farmer_id>', methods=['GET'])
def get_farmer_interventions(farmer_id):
    """Get all interventions for a specific farmer"""
    try:
        farmer = Farmer.query.get(farmer_id)
        if not farmer:
            return jsonify({'error': 'Farmer not found'}), 404
        
        interventions = Intervention.query.filter_by(farmer_id=farmer_id).order_by(
            Intervention.date.desc()
        ).all()
        
        return jsonify({
            'farmer_id': farmer_id,
            'farmer_name': farmer.name,
            'total_interventions': len(interventions),
            'interventions': [i.to_dict() for i in interventions]
        }), 200
    
    except Exception as e:
        return jsonify({'error': str(e)}), 500


@interventions_bp.route('/<int:intervention_id>', methods=['GET'])
def get_intervention_details(intervention_id):
    """Get details of a specific intervention"""
    try:
        intervention = Intervention.query.get(intervention_id)
        if not intervention:
            return jsonify({'error': 'Intervention not found'}), 404
        
        farmer = intervention.farmer
        risk_profile = risk_calc.calculate_full_risk_profile(farmer)
        
        return jsonify({
            'intervention': intervention.to_dict(),
            'farmer': {
                'id': farmer.id,
                'name': farmer.name,
                'email': farmer.email,
                'crop': farmer.crop,
                'location': farmer.location
            },
            'risk_profile': risk_profile,
            'notifications': [n.to_dict() for n in Notification.query.filter_by(
                intervention_id=intervention_id
            ).all()]
        }), 200
    
    except Exception as e:
        return jsonify({'error': str(e)}), 500


@notifications_bp.route('', methods=['POST'])
def create_notification():
    """
    Create and send a notification to a farmer
    
    Body: {
        farmer_id: int,
        intervention_id: int (optional),
        subject: string,
        message: string,
        notification_type: string ('email' or 'sms'),
        risk_level: string ('high', 'medium', 'low')
    }
    """
    try:
        data = request.json
        if not data or not all(k in data for k in ['farmer_id', 'subject', 'notification_type']):
            return jsonify({'error': 'Missing required fields'}), 400
        
        farmer = Farmer.query.get(data['farmer_id'])
        if not farmer:
            return jsonify({'error': 'Farmer not found'}), 404
        
        # Get risk profile for AI summary
        risk_profile = risk_calc.calculate_full_risk_profile(farmer)
        
        # Generate AI summary if not provided
        ai_summary = data.get('ai_summary')
        if not ai_summary:
            ai_summary = generate_ai_summary(
                farmer,
                risk_profile,
                data.get('message', '')
            )
        
        # Create notification record
        notification = Notification(
            farmer_id=data['farmer_id'],
            intervention_id=data.get('intervention_id'),
            subject=data['subject'],
            message=data.get('message', ''),
            ai_summary=ai_summary,
            notification_type=data['notification_type'],
            risk_level=data.get('risk_level', 'medium'),
            status='pending'
        )
        
        db.session.add(notification)
        db.session.commit()
        
        # Send the notification
        if data['notification_type'].lower() == 'email':
            success = send_email_notification(
                farmer_email=farmer.email,
                farmer_name=farmer.name,
                subject=notification.subject,
                message=notification.message,
                ai_summary=ai_summary,
                risk_level=notification.risk_level
            )
            
            if success:
                notification.status = 'sent'
                notification.sent_at = datetime.utcnow()
            else:
                notification.status = 'failed'
            
            db.session.commit()

            # if notification is linked to an intervention, mark that intervention too
            if notification.intervention_id:
                try:
                    iv = Intervention.query.get(notification.intervention_id)
                    if iv:
                        iv.notification_sent = True
                        db.session.commit()
                except Exception:
                    db.session.rollback()
        
        return jsonify({
            'success': True,
            'notification': notification.to_dict(),
            'ai_summary': ai_summary
        }), 201
    
    except Exception as e:
        db.session.rollback()
        return jsonify({'error': str(e)}), 500


@notifications_bp.route('/<int:farmer_id>', methods=['GET'])
def get_farmer_notifications(farmer_id):
    """Get all notifications for a specific farmer"""
    try:
        farmer = Farmer.query.get(farmer_id)
        if not farmer:
            return jsonify({'error': 'Farmer not found'}), 404
        
        notifications = Notification.query.filter_by(farmer_id=farmer_id).order_by(
            Notification.created_at.desc()
        ).all()
        
        return jsonify({
            'farmer_id': farmer_id,
            'farmer_name': farmer.name,
            'email': farmer.email,
            'total_notifications': len(notifications),
            'notifications': [n.to_dict() for n in notifications]
        }), 200
    
    except Exception as e:
        return jsonify({'error': str(e)}), 500


@notifications_bp.route('/<int:notification_id>/status', methods=['PUT'])
def update_notification_status(notification_id):
    """Update notification status"""
    try:
        data = request.json
        if not data or 'status' not in data:
            return jsonify({'error': 'Status field required'}), 400
        
        notification = Notification.query.get(notification_id)
        if not notification:
            return jsonify({'error': 'Notification not found'}), 404
        
        notification.status = data['status']
        if data['status'] == 'sent' and not notification.sent_at:
            notification.sent_at = datetime.utcnow()
        
        db.session.commit()
        
        return jsonify({
            'success': True,
            'notification': notification.to_dict()
        }), 200
    
    except Exception as e:
        db.session.rollback()
        return jsonify({'error': str(e)}), 500


@notifications_bp.route('/send-risk-alert/<int:farmer_id>', methods=['POST'])
def send_risk_alert(farmer_id):
    """
    Send an automatic risk alert to a farmer
    Triggered when risk level exceeds threshold
    
    Body: {
        risk_level: string,
        threshold: float (optional)
    }
    """
    try:
        farmer = Farmer.query.get(farmer_id)
        if not farmer:
            return jsonify({'error': 'Farmer not found'}), 404
        
        data = request.json or {}
        risk_profile = risk_calc.calculate_full_risk_profile(farmer)
        risk_level = risk_profile.get('risk90d', 0)
        threshold = data.get('threshold', 70)
        
        if risk_level < threshold:
            return jsonify({
                'message': f'Risk level {risk_level}% is below threshold {threshold}%',
                'risk_level': risk_level
            }), 200
        
        # Determine severity
        if risk_level >= 80:
            severity = 'high'
        elif risk_level >= 60:
            severity = 'medium'
        else:
            severity = 'low'
        
        # Generate AI summary
        ai_summary = generate_ai_summary(farmer, risk_profile, '')
        
        # Create and send alert
        alert_subject = f'Risk Alert: {severity.upper()} Risk Level ({risk_level}%) - {farmer.crop}'
        alert_message = f'Dear {farmer.name}, your {farmer.crop} farm has reached a {risk_level}% risk level.'
        
        notification = Notification(
            farmer_id=farmer_id,
            subject=alert_subject,
            message=alert_message,
            ai_summary=ai_summary,
            notification_type='email',
            risk_level=severity,
            status='pending'
        )
        
        db.session.add(notification)
        db.session.commit()
        
        # Send email
        send_email_notification(
            farmer_email=farmer.email,
            farmer_name=farmer.name,
            subject=alert_subject,
            message=alert_message,
            ai_summary=ai_summary,
            risk_level=severity
        )
        
        notification.status = 'sent'
        notification.sent_at = datetime.utcnow()
        db.session.commit()
        
        return jsonify({
            'success': True,
            'message': 'Alert sent successfully',
            'risk_level': risk_level,
            'severity': severity,
            'notification': notification.to_dict()
        }), 201
    
    except Exception as e:
        db.session.rollback()
        return jsonify({'error': str(e)}), 500
