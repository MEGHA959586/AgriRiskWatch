import os
from pathlib import Path

# Base directories
BASE_DIR = Path(__file__).parent
DATA_DIR = BASE_DIR / "data"
IMD_DATA_DIR = DATA_DIR / "imd"
MODEL_DIR = BASE_DIR / "models"

# Create directories if they don't exist
IMD_DATA_DIR.mkdir(parents=True, exist_ok=True)
MODEL_DIR.mkdir(parents=True, exist_ok=True)

# Weather service settings
WEATHER_CONFIG = {
    "data_dir": str(IMD_DATA_DIR),
    "model_dir": str(MODEL_DIR),
    "default_baseline_years": (1991, 2020),  # 30-year normal
    "training_years": (2000, 2023)
}

# District coordinates for Andhra Pradesh
ANDHRA_DISTRICTS = {
    "Ananthapur": (14.68, 77.60),
    "Chittoor": (13.22, 79.10),
    "East Godavari": (17.00, 82.27),
    "Guntur": (16.30, 80.45),
    "Krishna": (16.52, 80.80),
    "Kurnool": (15.83, 78.05),
    "Prakasam": (15.50, 80.05),
    "Srikakulam": (18.30, 83.90),
    "Visakhapatnam": (17.70, 83.30),
    "Vizianagaram": (18.12, 83.42),
    "West Godavari": (16.90, 81.50),
    "Kadapa": (14.47, 78.82),
    "Nellore": (14.45, 79.99)
}