# BodyBlueprint – HealthHub 🚀
> **AI-Powered Preventative Wellness & Health Analytics Platform**  
> *Built for Hackathon Excellence*

---

## 🌟 Overview
**BodyBlueprint** is an intelligent personal health platform designed to solve fragmented wellness tracking. Rather than logging water, sleep, and workouts across separate apps, BodyBlueprint synthesizes your biometrics into a unified **BodyBlueprint Health Score (0–100)**, backed by a **Google Gemini AI Assistant** that offers context-aware wellness coaching.

---

## ⚡ Tech Stack (Beginner-Friendly, Zero-Setup)

| Layer | Technology | Purpose |
| :--- | :--- | :--- |
| **Frontend** | HTML5, Tailwind CSS (via CDN) | Modern responsive UI, glassmorphism cards, zero build step |
| **Logic & State** | Vanilla JavaScript (ES6 Modules) | Fast execution, modular trackers, zero runtime errors |
| **Analytics** | Chart.js | Interactive 7-day hydration, sleep, and macronutrient charts |
| **AI Assistant** | Google Gemini API (1.5 Flash) | Context-aware preventative health companion |
| **Storage** | Browser LocalStorage | Instant local persistence & offline resilience |

---

## 📂 Project Structure

```text
BodyBlueprint/
├── index.html              # Main Single-Page Application (All tabs & views)
├── css/
│   └── styles.css          # Custom styling, animations & glowing effects
├── js/
│   ├── app.js              # Central State, Tab routing & Blueprint Score engine
│   ├── trackers.js         # BMI, Water, Sleep, Activity, & Nutrition logic
│   ├── charts.js           # Chart.js visualization configurations
│   └── gemini.js           # Google Gemini AI connection & fallback simulator
└── README.md               # Hackathon documentation & Pitch Guide
```

---

## 🚀 How to Run the Project

1. **Option A (Instant)**:
   - Double-click `index.html` to open it in Chrome, Edge, or Firefox.
2. **Option B (VS Code Live Server)**:
   - Right-click `index.html` $\rightarrow$ **Open with Live Server**.
3. **Option C (Python local server)**:
   ```bash
   python -m http.server 8000
   ```
   Open `http://localhost:8000` in your browser.

---

## 🔑 Activating Google Gemini API

1. Click the **"Gemini API Key"** button in the top navigation bar.
2. Paste your Google Gemini API key.
3. *Note:* If you don't have an API key during the demo, the built-in **AI Health Simulator** will automatically respond with context-aware health insights based on your logged metrics so your live presentation never fails!

---

## 🏆 3-Minute Hackathon Pitch Script

* **Problem (30s):** "Most people track their health across 5 different apps—one for water, one for steps, one for sleep, and one for calorie counting. Nobody knows what their overall health state is today."
* **Solution (45s):** "BodyBlueprint aggregates all biometrics into a single **Health Blueprint Score (0–100)**. It doesn't just log data—it connects the dots."
* **Live Demo (60s):** 
  1. Show the **Dashboard**: Highlight the real-time score ring.
  2. Show **Water Tracker**: Tap `+250ml` and watch the animated cup fill and the overall score update in real time.
  3. Show **Gemini AI**: Click "Analyze Hydration & Sleep" to demonstrate context-aware preventive guidance.
  4. Show **Analytics**: Demonstrate the 7-day trend charts.
* **Impact (15s):** "BodyBlueprint turns raw numbers into preventative wellness actions before chronic issues arise."
