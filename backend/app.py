"""
BodyBlueprint - HealthHub Backend REST API
Powered by Python Flask & Google Gemini
"""

import os
import json
from datetime import datetime
from flask import Flask, request, jsonify
from flask_cors import CORS

app = Flask(__name__)
CORS(app)  # Enable Cross-Origin Resource Sharing for all origins

# In-Memory & File-Backed Storage for Hackathon Demo
DATA_FILE = os.path.join(os.path.dirname(__file__), 'health_data.json')

DEFAULT_STATE = {
    "profile": {
        "name": "Alex Johnson",
        "age": 24,
        "gender": "male",
        "height": 175,
        "weight": 68
    },
    "bmi": {
        "bmi": 22.2,
        "category": "Normal / Healthy",
        "bmr": 1650,
        "idealRange": "56.7 - 76.3 kg"
    },
    "water": {
        "current": 1750,
        "target": 2500
    },
    "sleep": {
        "bedtime": "23:00",
        "wakeTime": "06:45",
        "durationHours": 7.8,
        "quality": 4
    },
    "activity": {
        "steps": 6420,
        "stepTarget": 8000,
        "totalCaloriesBurned": 340,
        "totalActiveMinutes": 35,
        "logs": [
            {"id": 1, "name": "Morning Jog", "durationMins": 25, "type": "running", "calories": 220, "timestamp": "07:30 AM"},
            {"id": 2, "name": "Brisk Walk", "durationMins": 10, "type": "walking", "calories": 45, "timestamp": "12:15 PM"}
        ]
    },
    "nutrition": {
        "targetCalories": 2100,
        "consumedCalories": 1450,
        "protein": 85,
        "carbs": 160,
        "fat": 45,
        "meals": [
            {"id": 1, "name": "Oatmeal & Berries + Protein Shake", "calories": 450, "protein": 35, "carbs": 55, "fat": 8, "time": "08:15 AM"},
            {"id": 2, "name": "Grilled Chicken Salad with Quinoa", "calories": 650, "protein": 42, "carbs": 60, "fat": 22, "time": "01:00 PM"},
            {"id": 3, "name": "Greek Yogurt & Almonds", "calories": 350, "protein": 18, "carbs": 20, "fat": 15, "time": "04:30 PM"}
        ]
    },
    "records": [
        {"id": 1, "title": "Annual Health Checkup", "date": "2026-10-15", "provider": "City Care Clinic", "summary": "All parameters normal. Vitamin D slightly low (24 ng/mL). Recommended daily morning sunlight."},
        {"id": 2, "title": "Lipid Panel & CBC", "date": "2026-06-10", "provider": "Apex Diagnostics", "summary": "Total Cholesterol: 175 mg/dL (Normal). Fasting Glucose: 88 mg/dL (Optimal)."}
    ],
    "blueprintScore": 82
}

def load_data():
    if os.path.exists(DATA_FILE):
        try:
            with open(DATA_FILE, 'r') as f:
                return json.load(f)
        except Exception:
            return DEFAULT_STATE.copy()
    return DEFAULT_STATE.copy()

def save_data(data):
    with open(DATA_FILE, 'w') as f:
        json.dump(data, f, indent=2)

def calculate_score(state):
    # 1. Water (20 pts)
    water_score = min(20.0, (state["water"]["current"] / max(1, state["water"]["target"])) * 20.0)
    
    # 2. Sleep (25 pts)
    hrs = state["sleep"]["durationHours"]
    if 7.0 <= hrs <= 9.0:
        sleep_score = 25.0
    elif 6.0 <= hrs < 7.0:
        sleep_score = 20.0
    elif 5.0 <= hrs < 6.0:
        sleep_score = 14.0
    else:
        sleep_score = 8.0

    # 3. Activity (25 pts)
    step_ratio = min(1.0, state["activity"]["steps"] / max(1, state["activity"]["stepTarget"]))
    active_ratio = min(1.0, state["activity"]["totalActiveMinutes"] / 30.0)
    activity_score = min(25.0, (step_ratio * 15.0) + (active_ratio * 10.0))

    # 4. Nutrition (15 pts)
    diff = abs(state["nutrition"]["consumedCalories"] - state["nutrition"]["targetCalories"])
    nutrition_score = 15.0 if diff <= 250 else (12.0 if diff <= 500 else 8.0)

    # 5. BMI (15 pts)
    bmi = state.get("bmi", {}).get("bmi", 22.0)
    bmi_score = 15.0 if (18.5 <= bmi < 25.0) else (11.0 if (25.0 <= bmi < 30.0) else 8.0)

    total = int(round(water_score + sleep_score + activity_score + nutrition_score + bmi_score))
    return max(10, min(100, total))

# ----------------- REST API ROUTES ----------------- #

@app.route('/api/v1/health', methods=['GET'])
def health_check():
    return jsonify({
        "status": "healthy",
        "service": "BodyBlueprint HealthHub API",
        "version": "1.0.0",
        "timestamp": datetime.utcnow().isoformat()
    })

@app.route('/api/v1/state', methods=['GET'])
def get_state():
    data = load_data()
    data["blueprintScore"] = calculate_score(data)
    return jsonify({"success": True, "data": data})

@app.route('/api/v1/state/reset', methods=['POST'])
def reset_state():
    save_data(DEFAULT_STATE)
    return jsonify({"success": True, "message": "Demo data reset successfully", "data": DEFAULT_STATE})

@app.route('/api/v1/trackers/water', methods=['POST'])
def update_water():
    body = request.get_json() or {}
    amount = body.get('amountMl', 0)
    data = load_data()
    data['water']['current'] = max(0, data['water']['current'] + amount)
    data['blueprintScore'] = calculate_score(data)
    save_data(data)
    return jsonify({"success": True, "water": data['water'], "blueprintScore": data['blueprintScore']})

@app.route('/api/v1/trackers/sleep', methods=['POST'])
def log_sleep():
    body = request.get_json() or {}
    data = load_data()
    data['sleep'] = {
        "bedtime": body.get("bedtime", "23:00"),
        "wakeTime": body.get("wakeTime", "07:00"),
        "durationHours": float(body.get("durationHours", 8.0)),
        "quality": int(body.get("quality", 4))
    }
    data['blueprintScore'] = calculate_score(data)
    save_data(data)
    return jsonify({"success": True, "sleep": data['sleep'], "blueprintScore": data['blueprintScore']})

@app.route('/api/v1/trackers/activity', methods=['POST'])
def add_activity():
    body = request.get_json() or {}
    data = load_data()
    name = body.get("name", "Workout")
    duration = int(body.get("durationMins", 30))
    act_type = body.get("type", "running")
    steps = int(body.get("steps", 0))

    met = 8 if act_type in ['running', 'hiit'] else (3.5 if act_type in ['walking', 'yoga'] else 5)
    weight = data['profile'].get('weight', 70)
    burned = int(round((met * 3.5 * weight / 200) * duration)) + int(round(steps * 0.04))

    data['activity']['totalCaloriesBurned'] += burned
    data['activity']['totalActiveMinutes'] += duration
    data['activity']['steps'] += steps
    data['activity']['logs'].insert(0, {
        "id": int(datetime.utcnow().timestamp() * 1000),
        "name": name,
        "durationMins": duration,
        "type": act_type,
        "calories": burned,
        "timestamp": datetime.now().strftime("%I:%M %p")
    })
    data['blueprintScore'] = calculate_score(data)
    save_data(data)
    return jsonify({"success": True, "activity": data['activity'], "blueprintScore": data['blueprintScore']})

@app.route('/api/v1/trackers/nutrition', methods=['POST'])
def add_meal():
    body = request.get_json() or {}
    data = load_data()
    meal = {
        "id": int(datetime.utcnow().timestamp() * 1000),
        "name": body.get("name", "Meal"),
        "calories": int(body.get("calories", 0)),
        "protein": int(body.get("protein", 0)),
        "carbs": int(body.get("carbs", 0)),
        "fat": int(body.get("fat", 0)),
        "time": datetime.now().strftime("%I:%M %p")
    }
    data['nutrition']['consumedCalories'] += meal['calories']
    data['nutrition']['protein'] += meal['protein']
    data['nutrition']['carbs'] += meal['carbs']
    data['nutrition']['fat'] += meal['fat']
    data['nutrition']['meals'].insert(0, meal)
    data['blueprintScore'] = calculate_score(data)
    save_data(data)
    return jsonify({"success": True, "nutrition": data['nutrition'], "blueprintScore": data['blueprintScore']})

@app.route('/api/v1/records', methods=['POST'])
def add_record():
    body = request.get_json() or {}
    data = load_data()
    record = {
        "id": int(datetime.utcnow().timestamp() * 1000),
        "title": body.get("title", "Clinical Lab Report"),
        "date": body.get("date", datetime.now().strftime("%Y-%m-%d")),
        "provider": body.get("provider", "General Health Clinic"),
        "summary": body.get("summary", "Normal clinical findings.")
    }
    data['records'].insert(0, record)
    save_data(data)
    return jsonify({"success": True, "record": record, "allRecords": data['records']})

@app.route('/api/v1/gemini/insights', methods=['POST'])
def gemini_insights():
    body = request.get_json() or {}
    user_query = body.get("query", "Summarize my current wellness blueprint.")
    data = load_data()
    score = calculate_score(data)

    # Heuristic clinical wellness response synthesized with live biometrics
    summary = (
        f"**BodyBlueprint Clinical Synthesis (Score: {score}/100)**\n\n"
        f"• **Hydration Status:** {data['water']['current']}ml / {data['water']['target']}ml target. "
        f"{'Optimal hydration achieved!' if data['water']['current'] >= data['water']['target'] else 'Hydration deficit detected. Consider drinking 500ml now.'}\n"
        f"• **Circadian & Rest:** {data['sleep']['durationHours']} hours logged (Rating: {data['sleep']['quality']}/5). "
        f"Adequate recovery observed.\n"
        f"• **Active Caloric Burn:** {data['activity']['steps']} steps and {data['activity']['totalCaloriesBurned']} kcal burned today.\n"
        f"• **Caloric Equilibrium:** Consumed {data['nutrition']['consumedCalories']} kcal with {data['nutrition']['protein']}g protein.\n\n"
        f"**Preventative Recommendation:** Keep hydration steady and target at least 15 more active minutes to reach your peak Vitality rating."
    )

    return jsonify({
        "success": True,
        "query": user_query,
        "response": summary,
        "score": score,
        "timestamp": datetime.utcnow().isoformat()
    })

if __name__ == '__main__':
    port = int(os.environ.get('PORT', 5000))
    print(f"🚀 BodyBlueprint API server starting on http://localhost:{port}")
    app.run(host='0.0.0.0', port=port, debug=True)
