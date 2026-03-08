"""
AgriRiskWatch Backend - Python Flask Server
Real-time risk assessment for agricultural loans using weather predictions and market data

Port: 5000
Frontend will connect to: http://localhost:5000/api/*

Architecture:
- Flask for REST API
- SQLAlchemy for ORM
- TensorFlow/LSTM for weather prediction (30/60/90 day forecast)
- Pandas for data analysis
- Google Gemini for AI-powered insights

TODO: Before running this server, complete these setup steps:
1. Install dependencies: pip install -r requirements.txt
2. Copy .env.example to .env and set your GEMINI_API_KEY
3. Ensure backend/data/weather_data.csv exists (sample provided)
4. Ensure backend/data/commodity_prices.csv exists (sample provided)
5. Run database initialization: python init_db.py
"""

from flask import Flask, jsonify
from flask_cors import CORS
import os
from dotenv import load_dotenv
from models.database import db, Farmer
from routes.farmers import farmers_bp
from routes.stats import stats_bp
from routes.market import weather_bp, market_bp
from routes.ai import ai_bp
from routes.interventions import interventions_bp, notifications_bp
from routes.auth import auth_bp

# Load environment variables
load_dotenv()

# Initialize Flask app
app = Flask(__name__)

# ==================== Configuration ====================
app.config['SQLALCHEMY_DATABASE_URI'] = os.getenv(
    'DATABASE_URL', 
    f'sqlite:///{os.path.join(os.path.dirname(__file__), "agririsk.db")}'
)
app.config['SQLALCHEMY_TRACK_MODIFICATIONS'] = False
app.config['JSON_SORT_KEYS'] = False

# ==================== Database Setup ====================
db.init_app(app)

with app.app_context():
    db.create_all()
    print("[OK] Database initialized")

# ==================== CORS Setup ====================
# Allow frontend (React) to make requests to this backend
CORS(app, resources={
    r"/api/*": {
        "origins": ["http://localhost:3000", "http://localhost:5173", "http://localhost:5174", "http://localhost:5175"],
        "methods": ["GET", "POST", "PUT", "DELETE"],
        "allow_headers": ["Content-Type"],
        "expose_headers": ["Content-Type"]
    }
})

# ==================== Register Blueprints ====================
app.register_blueprint(farmers_bp)    # /api/farmers
app.register_blueprint(stats_bp)      # /api/stats
app.register_blueprint(weather_bp)    # /api/weather
app.register_blueprint(market_bp)     # /api/market
app.register_blueprint(ai_bp)         # /api/ai
app.register_blueprint(interventions_bp)  # /api/interventions
app.register_blueprint(notifications_bp)  # /api/notifications
app.register_blueprint(auth_bp)       # /api/auth

# ==================== Health Check Endpoint ====================

@app.route('/api/health', methods=['GET'])
def health_check():
    """Health check endpoint"""
    return jsonify({
        'status': 'healthy',
        'service': 'AgriRiskWatch Backend',
        'version': '1.0.0',
        'database': 'connected' if check_database() else 'disconnected'
    }), 200


def check_database():
    """Quick database connectivity check"""
    try:
        # Try to query the farmers table
        Farmer.query.limit(1).all()
        return True
    except Exception:
        return False


# ==================== Error Handlers ====================

@app.errorhandler(404)
def not_found(error):
    """Handle 404 errors"""
    return jsonify({'error': 'Endpoint not found'}), 404


@app.errorhandler(500)
def internal_error(error):
    """Handle 500 errors"""
    return jsonify({'error': 'Internal server error'}), 500


# ==================== Seed Database ====================

def seed_database():
    """Initialize database with sample farmers (run once)"""
    from models.database import Farmer
    from datetime import datetime
    
    # Check if data already exists
    if Farmer.query.first():
        print("⚠️  Database already seeded, skipping...")
        return
    
    sample_farmers = [
        ('Rajesh Kumar', 'rajesh.kumar@agriwatch.io', 'Pune, Maharashtra', 'Tomato', 100000, '2026-06-01'),
        ('Anita Devi', 'anita.devi@agriwatch.io', 'Nashik, Maharashtra', 'Onion', 75000, '2025-11-01'),
        ('Suresh Patil', 'suresh.patil@agriwatch.io', 'Nagpur, Maharashtra', 'Cotton', 120000, '2025-09-20'),
        ('Meena Bai', 'meena.bai@agriwatch.io', 'Kutch, Gujarat', 'Wheat', 45000, '2025-12-05'),
        ('Vijay Singh', 'vijay.singh@agriwatch.io', 'Amreli, Gujarat', 'Groundnut', 60000, '2025-11-20'),
        ('Lakshmi Rao', 'lakshmi.rao@agriwatch.io', 'Guntur, Andhra Pradesh', 'Chilli', 90000, '2025-10-10'),
        ('Gopal Reddy', 'gopal.reddy@agriwatch.io', 'Kurnool, Andhra Pradesh', 'Rice', 55000, '2025-12-15'),
        ('Sunita Sharma', 'sunita.sharma@agriwatch.io', 'Indore, Madhya Pradesh', 'Soybean', 80000, '2025-11-10'),
        ('Amit Verma', 'amit.verma@agriwatch.io', 'Hoshangabad, Madhya Pradesh', 'Wheat', 40000, '2025-12-01'),
        ('Priyanka Das', 'priyanka.das@agriwatch.io', 'Burdwan, West Bengal', 'Rice', 35000, '2025-12-20'),
        ('Rahul Bose', 'rahul.bose@agriwatch.io', 'Hooghly, West Bengal', 'Potato', 65000, '2025-11-05'),
        ('Kiran Kaur', 'kiran.kaur@agriwatch.io', 'Ludhiana, Punjab', 'Wheat', 150000, '2025-09-15'),
        ('Jaswinder Singh', 'jaswinder.singh@agriwatch.io', 'Bhatinda, Punjab', 'Cotton', 130000, '2025-10-05'),
        ('Mani Maran', 'mani.maran@agriwatch.io', 'Thanjavur, Tamil Nadu', 'Rice', 50000, '2025-12-10'),
        ('Selvi Pandian', 'selvi.pandian@agriwatch.io', 'Madurai, Tamil Nadu', 'Tomato', 45000, '2025-11-25'),
        ('Ramesh Hegde', 'ramesh.hegde@agriwatch.io', 'Shimoga, Karnataka', 'Arecanut', 200000, '2025-08-01'),
        ('Deepa Gowda', 'deepa.gowda@agriwatch.io', 'Hassan, Karnataka', 'Coffee', 180000, '2025-08-15'),
        ('Vikram Rathore', 'vikram.rathore@agriwatch.io', 'Jodhpur, Rajasthan', 'Bajra', 30000, '2025-12-01'),
        ('Sita Ram', 'sita.ram@agriwatch.io', 'Udaipur, Rajasthan', 'Maize', 40000, '2025-11-15'),
        ('Arjun Munda', 'arjun.munda@agriwatch.io', 'Ranchi, Jharkhand', 'Vegetables', 25000, '2025-12-10')
    ]
    
    for name, email, location, crop, loan_amount, disbursement_str in sample_farmers:
        disbursement_date = datetime.fromisoformat(disbursement_str)
        farmer = Farmer(
            name=name,
            email=email,
            location=location,
            crop=crop,
            loan_amount=loan_amount,
            disbursement_date=disbursement_date
        )
        db.session.add(farmer)
    
    db.session.commit()
    print(f"[OK] Seeded database with {len(sample_farmers)} farmers")


# ==================== Initialize & Run ====================

if __name__ == '__main__':
    with app.app_context():
        # Seed database on first run
        seed_database()
        
        print("""
========================================================
         AgriRiskWatch Backend Server Starting              
                                                            
  Available Endpoints:                                      
  - GET  /api/farmers                                       
  - POST /api/farmers                                       
  - GET  /api/farmers/<id>                                  
  - GET  /api/farmers/<id>/risk                             
  - POST /api/farmers/<id>/interventions                    
  - GET  /api/stats                                         
  - GET  /api/weather/predict/<location>/<days>             
  - GET  /api/market/prices/<crop>                          
  - GET  /api/ai/summary/<farmer_id>                        
  - GET  /api/news                                          
  - GET  /api/health                                        
                                                            
  Server: http://0.0.0.0:5000                               
  Frontend: http://localhost:3000 (or :5173 for Vite)       
========================================================
        """)
    
    # Run Flask server
    debug_mode = os.getenv('FLASK_ENV') == 'development'
    app.run(
        host=os.getenv('HOST', '0.0.0.0'),
        port=int(os.getenv('PORT', 5000)),
        debug=debug_mode
    )
