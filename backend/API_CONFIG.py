"""
Config - API Endpoints Configuration
This file contains all backend API endpoint configurations shown comments for frontend integration
"""

# Backend API Base URL
# Update this in your React frontend if backend is running on different port

BACKEND_BASE_URL = "http://localhost:5000/api"

# All API Endpoints Used by Frontend

API_ENDPOINTS = {
    # ==================== Farmers ====================
    "farmers": {
        "list": f"{BACKEND_BASE_URL}/farmers",                              # GET - List all farmers
        "create": f"{BACKEND_BASE_URL}/farmers",                            # POST - Create farmer
        "get": f"{BACKEND_BASE_URL}/farmers/{{farmer_id}}",                 # GET - Get farmer details
        "getRisk": f"{BACKEND_BASE_URL}/farmers/{{farmer_id}}/risk",        # GET - Get risk profile
        "addIntervention": f"{BACKEND_BASE_URL}/farmers/{{farmer_id}}/interventions",  # POST - Add intervention
    },
    
    # ==================== Statistics ====================
    "stats": {
        "aggregate": f"{BACKEND_BASE_URL}/stats",                           # GET - Overall stats
        "byCrop": f"{BACKEND_BASE_URL}/stats/by-crop",                      # GET - Stats by crop
        "byRegion": f"{BACKEND_BASE_URL}/stats/by-region",                  # GET - Stats by region
    },
    
    # ==================== Weather ====================
    "weather": {
        "predict": f"{BACKEND_BASE_URL}/weather/predict/{{location}}/{{days}}",  # GET - Weather prediction
        "historical": f"{BACKEND_BASE_URL}/weather/historical/{{location}}",     # GET - Historical weather
    },
    
    # ==================== Market ====================
    "market": {
        "prices": f"{BACKEND_BASE_URL}/market/prices",                      # GET - All prices
        "priceByQrop": f"{BACKEND_BASE_URL}/market/prices/{{crop}}",        # GET - Specific crop price
        "priceTrend": f"{BACKEND_BASE_URL}/market/price-trend/{{crop}}",    # GET - Price trend
    },
    
    # ==================== AI & Insights ====================
    "ai": {
        "summary": f"{BACKEND_BASE_URL}/ai/summary/{{farmer_id}}",          # GET - Farmer summary  
        "sms": f"{BACKEND_BASE_URL}/ai/sms/{{farmer_id}}",                  # POST - Generate SMS
        "recommendations": f"{BACKEND_BASE_URL}/ai/recommendations/{{farmer_id}}",  # GET - Recommendations
    },
    
    # ==================== Health ====================
    "health": f"{BACKEND_BASE_URL.replace('/api', '')}/api/health",         # GET - Server health check
}

# ==================== Frontend Integration Notes ====================

"""
FRONTEND UPDATE GUIDE:

If frontend is making direct calls to old Express server,
update the fetch/axios calls to use new Python Flask backend:

OLD (TypeScript Express):
```typescript
export async function fetchFarmers() {
    const response = await fetch('http://localhost:3000/api/farmers');
    return response.json();
}
```

NEW (Python Flask):
```typescript
export async function fetchFarmers() {
    const response = await fetch('http://localhost:5000/api/farmers');
    return response.json();
}
```

For all API calls in your React components:
- Update base URL from 'http://localhost:3000/api' to 'http://localhost:5000/api'
- No other changes needed - same endpoint structure!

FIND & REPLACE:
1. Open VS Code Find & Replace (Ctrl+H)
2. Find: 'http://localhost:3000/api'
3. Replace: 'http://localhost:5000/api'
4. Replace All (Ctrl+Alt+Enter)

OR create an env variable:
- .env: VITE_API_URL=http://localhost:5000/api
- Use: const API = import.meta.env.VITE_API_URL
"""

# ==================== Example Frontend Service (React) ====================

"""
# src/services/api.ts

const API_BASE_URL = 'http://localhost:5000/api';

export async function fetchFarmers() {
    try {
        const response = await fetch(`${API_BASE_URL}/farmers`);
        return await response.json();
    } catch (error) {
        console.error('Error fetching farmers:', error);
        return [];
    }
}

export async function createFarmer(farmerData) {
    try {
        const response = await fetch(`${API_BASE_URL}/farmers`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(farmerData)
        });
        return await response.json();
    } catch (error) {
        console.error('Error creating farmer:', error);
        return null;
    }
}

export async function getFarmerRisk(farmerId) {
    try {
        const response = await fetch(`${API_BASE_URL}/farmers/${farmerId}/risk`);
        return await response.json();
    } catch (error) {
        console.error('Error fetching risk:', error);
        return null;
    }
}

export async function getStats() {
    try {
        const response = await fetch(`${API_BASE_URL}/stats`);
        return await response.json();
    } catch (error) {
        console.error('Error fetching stats:', error);
        return null;
    }
}

export async function getCommodityPrices() {
    try {
        const response = await fetch(`${API_BASE_URL}/market/prices`);
        return await response.json();
    } catch (error) {
        console.error('Error fetching prices:', error);
        return {};
    }
}

export async function getFarmerSummary(farmerId) {
    try {
        const response = await fetch(`${API_BASE_URL}/ai/summary/${farmerId}`);
        return await response.json();
    } catch (error) {
        console.error('Error fetching summary:', error);
        return null;
    }
}
"""

# ==================== Response Format Examples ====================

"""
GET /api/farmers
Response:
[
  {
    "id": 1,
    "name": "Rajesh Kumar",
    "location": "Pune, Maharashtra",
    "crop": "Tomato",
    "loan_amount": 100000,
    "disbursement_date": "2026-06-01T00:00:00",
    "risk": {
      "weatherRisk": 75,
      "priceRisk": 78,
      "inputCostRisk": 73,
      "newsRisk": 85,
      "newsHeadlines": [...],
      "risk30d": 23,
      "risk60d": 54,
      "risk90d": 75,
      "riskFactors": {...},
      "baseRisk": 77,
      "loanDisbursementDays": 250,
      "loanProgressRisk": 4
    }
  }
]

---

GET /api/farmers/1/risk
Response:
{
  "weatherRisk": 75,
  "priceRisk": 78,
  "inputCostRisk": 73,
  "newsRisk": 85,
  "newsHeadlines": [
    "Severe heatwave warning issued for Western Maharashtra",
    "Water levels in local reservoirs hit 5-year low"
  ],
  "risk30d": 23,
  "risk60d": 54,
  "risk90d": 75,
  "riskFactors": {
    "weather": ["Severe heatwave predicted", "Water scarcity risk high"],
    "price": ["High market volatility", "Seasonal price fluctuations"],
    "news": ["Severe heatwave warning issued..."],
    "inputCost": ["Rising input costs reflect market conditions"]
  },
  "baseRisk": 77,
  "loanDisbursementDays": 250,
  "loanProgressRisk": 4
}

---

GET /api/stats
Response:
{
  "high": 5,
  "medium": 8,
  "low": 7,
  "total": 20,
  "byCrop": {
    "Tomato": {"high": 2, "medium": 1, "low": 0, "total": 3},
    "Wheat": {"high": 0, "medium": 2, "low": 3, "total": 5},
    ...
  },
  "byRegion": {
    "Maharashtra": {"high": 2, "medium": 3, "low": 1, "total": 6},
    "Punjab": {"high": 0, "medium": 1, "low": 3, "total": 4},
    ...
  }
}

---

GET /api/market/prices
Response:
{
  "Tomato": {"price": 26.10, "market": "Pune Mandi", "volume": 480, "date": "2024-01-02"},
  "Onion": {"price": 19.25, "market": "Nashik Mandi", "volume": 880, "date": "2024-01-02"},
  "Cotton": {"price": 55.80, "market": "Nagpur Cotton Yard", "volume": 125, "date": "2024-02-02"},
  ...
}
"""

# ==================== Testing with curl ====================

"""
# Test each endpoint from terminal:

# 1. Health check
curl http://localhost:5000/api/health

# 2. Get all farmers
curl http://localhost:5000/api/farmers

# 3. Get farmer #1
curl http://localhost:5000/api/farmers/1

# 4. Get stats
curl http://localhost:5000/api/stats

# 5. Get commodity prices
curl http://localhost:5000/api/market/prices

# 6. Create new farmer (requires POST)
$body = @{
    name = "Test Farmer"
    location = "Test City, State"
    crop = "Wheat"
    loan_amount = 50000
    disbursement_date = "2025-12-01"
} | ConvertTo-Json

curl -X POST http://localhost:5000/api/farmers `
     -Headers @{"Content-Type"="application/json"} `
     -Body $body

# 7. Add intervention  
$intervention = @{
    type = "SMS"
    notes = "Sent weather alert"
    date = "2026-03-07T10:00:00"
} | ConvertTo-Json

curl -X POST http://localhost:5000/api/farmers/1/interventions `
     -Headers @{"Content-Type"="application/json"} `
     -Body $intervention
"""

# ==================== Migration from Express to Flask ====================

"""
WHAT CHANGED:
- Server: TypeScript Express → Python Flask
- Port: 3000 → 5000
- Framework: Express.js → Flask
- Database: still uses SQLite

WHAT STAYED THE SAME:
- API endpoints (same paths)
- Response format (JSON)
- Database schema
- CORS configuration
- All data models

MIGRATION STEPS:
1. Stop old Express server (was in server.ts)
2. Don't need server.ts anymore
3. Start new Python backend: python server.py
4. Update frontend API base URL: 3000 → 5000
5. No other changes needed!

FRONTEND CODE UPDATES NEEDED:
- Search for "3000" in frontend code
- Replace with "5000"
- Or use environment variables for flexibility

EXAMPLE FILE UPDATES:
- src/App.tsx - if hardcoded URLs
- src/services/ - API service files  
- src/index.tsx - if configured
- .env files - VITE_API_URL
"""

# ==================== Performance Notes ====================

"""
For production deployment:

1. Use Gunicorn instead of Flask dev server:
   pip install gunicorn
   gunicorn -w 4 -b 0.0.0.0:5000 app:app

2. Add caching for expensive queries:
   - Risk calculations (computed only once per user session)
   - Statistics (cached for 5 minutes)
   - Weather predictions (cached for 24 hours)

3. Database optimization:
   - Add indexes on frequently queried fields
   - Use connection pooling for multiple requests

4. API response optimization:
   - Implement pagination for large datasets
   - Use compression (gzip) for responses
   - Minimize JSON payload size

5. ML Model optimization:
   - Load model once on startup (not per request)
   - Use batch prediction for multiple farmers
   - Cache model predictions for same inputs
"""
