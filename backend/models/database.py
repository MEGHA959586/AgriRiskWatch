"""
Database Models for AgriRiskWatch Backend
"""
from datetime import datetime
from flask_sqlalchemy import SQLAlchemy
from werkzeug.security import generate_password_hash, check_password_hash

db = SQLAlchemy()


class User(db.Model):
    """User model for authentication"""
    __tablename__ = 'users'
    
    id = db.Column(db.Integer, primary_key=True)
    name = db.Column(db.String(255), nullable=False)
    email = db.Column(db.String(255), nullable=False, unique=True, index=True)
    password_hash = db.Column(db.String(255), nullable=False)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    
    def set_password(self, password):
        self.password_hash = generate_password_hash(password)
    
    def check_password(self, password):
        return check_password_hash(self.password_hash, password)
    
    def to_dict(self):
        return {
            'id': self.id,
            'name': self.name,
            'email': self.email
        }


class Farmer(db.Model):
    """Farmer model - stores farmer and loan information"""
    __tablename__ = 'farmers'
    
    id = db.Column(db.Integer, primary_key=True)
    name = db.Column(db.String(255), nullable=False)
    email = db.Column(db.String(255), nullable=False, unique=True, index=True)
    location = db.Column(db.String(255), nullable=False)
    crop = db.Column(db.String(100), nullable=False)
    loan_amount = db.Column(db.Float, nullable=False)
    disbursement_date = db.Column(db.DateTime, nullable=False)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    updated_at = db.Column(db.DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)
    
    # Relationships
    interventions = db.relationship('Intervention', backref='farmer', lazy=True, cascade='all, delete-orphan')
    notifications = db.relationship('Notification', backref='farmer', lazy=True, cascade='all, delete-orphan')
    
    def to_dict(self):
        return {
            'id': self.id,
            'name': self.name,
            'email': self.email,
            'location': self.location,
            'crop': self.crop,
            'loan_amount': self.loan_amount,
            'disbursement_date': self.disbursement_date.isoformat()
        }


class Intervention(db.Model):
    """Intervention model - stores farmer intervention records"""
    __tablename__ = 'interventions'
    
    id = db.Column(db.Integer, primary_key=True)
    farmer_id = db.Column(db.Integer, db.ForeignKey('farmers.id'), nullable=False)
    type = db.Column(db.String(100), nullable=False)  # e.g., 'SMS', 'CALL', 'MEETING', 'EMAIL'
    notes = db.Column(db.Text)
    ai_summary = db.Column(db.Text)  # AI-generated summary of issues
    risk_level = db.Column(db.String(50))  # 'high', 'medium', 'low'
    notification_sent = db.Column(db.Boolean, default=False)
    date = db.Column(db.DateTime, nullable=False)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    
    def to_dict(self):
        return {
            'id': self.id,
            'farmer_id': self.farmer_id,
            'type': self.type,
            'notes': self.notes,
            'ai_summary': self.ai_summary,
            'risk_level': self.risk_level,
            'notification_sent': self.notification_sent,
            'date': self.date.isoformat()
        }


class WeatherData(db.Model):
    """WeatherData model - stores historical weather data for ML training"""
    __tablename__ = 'weather_data'
    
    # TODO: This stores preprocessed weather data from CSV files
    # You need to populate this table by loading data/weather_data.csv
    # Structure expected in CSV: date, location, temperature, humidity, rainfall, wind_speed, pressure, etc.
    
    id = db.Column(db.Integer, primary_key=True)
    location = db.Column(db.String(255), nullable=False, index=True)
    date = db.Column(db.DateTime, nullable=False, index=True)
    temperature = db.Column(db.Float)  # in Celsius
    humidity = db.Column(db.Float)  # percentage
    rainfall = db.Column(db.Float)  # in mm
    wind_speed = db.Column(db.Float)  # in km/h
    pressure = db.Column(db.Float)  # in hPa
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    
    def to_dict(self):
        return {
            'id': self.id,
            'location': self.location,
            'date': self.date.isoformat(),
            'temperature': self.temperature,
            'humidity': self.humidity,
            'rainfall': self.rainfall,
            'wind_speed': self.wind_speed,
            'pressure': self.pressure
        }


class CommodityPrice(db.Model):
    """CommodityPrice model - stores crop prices for risk analysis"""
    __tablename__ = 'commodity_prices'
    
    # TODO: Populate this by loading data/commodity_prices.csv
    # Structure expected: date, crop, price, market_location, market_volume, etc.
    
    id = db.Column(db.Integer, primary_key=True)
    crop = db.Column(db.String(100), nullable=False, index=True)
    date = db.Column(db.DateTime, nullable=False, index=True)
    price = db.Column(db.Float, nullable=False)  # in INR per unit
    market_location = db.Column(db.String(255))
    market_volume = db.Column(db.Float)  # in tonnes
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    
    def to_dict(self):
        return {
            'id': self.id,
            'crop': self.crop,
            'date': self.date.isoformat(),
            'price': self.price,
            'market_location': self.market_location,
            'market_volume': self.market_volume
        }


class Notification(db.Model):
    """Notification model - tracks all notifications sent to farmers"""
    __tablename__ = 'notifications'
    
    id = db.Column(db.Integer, primary_key=True)
    farmer_id = db.Column(db.Integer, db.ForeignKey('farmers.id'), nullable=False, index=True)
    intervention_id = db.Column(db.Integer, db.ForeignKey('interventions.id'))
    subject = db.Column(db.String(255), nullable=False)
    message = db.Column(db.Text, nullable=False)  # Email/SMS message content
    ai_summary = db.Column(db.Text)  # AI-generated risk and issue summary
    notification_type = db.Column(db.String(50), nullable=False)  # 'email', 'sms'
    status = db.Column(db.String(50), default='pending')  # 'pending', 'sent', 'failed'
    risk_level = db.Column(db.String(50))  # 'high', 'medium', 'low'
    sent_at = db.Column(db.DateTime)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    
    def to_dict(self):
        return {
            'id': self.id,
            'farmer_id': self.farmer_id,
            'intervention_id': self.intervention_id,
            'subject': self.subject,
            'message': self.message,
            'ai_summary': self.ai_summary,
            'notification_type': self.notification_type,
            'status': self.status,
            'risk_level': self.risk_level,
            'sent_at': self.sent_at.isoformat() if self.sent_at else None,
            'created_at': self.created_at.isoformat()
        }
