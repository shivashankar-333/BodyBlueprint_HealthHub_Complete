# BodyBlueprint – Backend API Server

Fast, lightweight Python Flask REST API server for multi-tier deployment and data synchronization.

## 🚀 How to Run the Backend

1. **Install Dependencies**:
   ```bash
   pip install -r backend/requirements.txt
   ```

2. **Start the API Server**:
   ```bash
   python backend/app.py
   ```
   The server will start on `http://localhost:5000`.

## 📡 Available API Endpoints

- `GET  /api/v1/health` - Server health status
- `GET  /api/v1/state` - Fetch current user health blueprint & calculated score
- `POST /api/v1/state/reset` - Reset state to initial demo data
- `POST /api/v1/trackers/water` - Add hydration in ml (`{"amountMl": 250}`)
- `POST /api/v1/trackers/sleep` - Log sleep duration & quality
- `POST /api/v1/trackers/activity` - Log workout & active calories burned
- `POST /api/v1/trackers/nutrition` - Log meals & macronutrients
- `POST /api/v1/records` - Store clinical checkup / lab test reports
- `POST /api/v1/gemini/insights` - Biometric context synthesis and AI recommendations
