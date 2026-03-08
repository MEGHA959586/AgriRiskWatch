"""
Initialize Database
Run this script to set up the database schema and seed initial data
"""
import sys
import os
sys.path.insert(0, os.path.dirname(__file__))

import sys
sys.path.insert(0, '.')
import server as app_module
app = app_module.app
db = app_module.db
seed_database = app_module.seed_database
from models.database import Farmer, Intervention, WeatherData, CommodityPrice

if __name__ == '__main__':
    with app.app_context():
        print("[..] Creating database tables...")
        db.create_all()
        print("[OK] Database tables created")
        
        print("\n[..] Seeding sample data...")
        seed_database()
        
        print("\n[OK] Database setup complete!")
        print("\nTo start the server, run: python server.py")
