# BodyBlueprint – HealthHub Complete Technology Framework
> **Comprehensive System Architecture & Technical Specification for Hackathon Evaluation**

---

## 1. System Architecture Overview

BodyBlueprint is designed with a **modular, decoupled architecture** that supports two deployment tiers:
1. **Tier 1 (Hackathon Demo Engine)**: High-speed, zero-dependency client-side architecture (HTML5 + Tailwind CSS + Vanilla JS ES6 + Chart.js + Gemini 1.5 Flash API + LocalStorage). Built to run immediately with zero build errors and guaranteed demo reliability.
2. **Tier 2 (Production Full-Stack Architecture)**: React.js frontend + Python Flask RESTful backend + Firebase Firestore & Auth + Google Gemini API.

```mermaid
flowchart TD
    subgraph Client["Presentation Layer (Client)"]
        UI["Tailwind CSS + Glassmorphism UI"]
        Modules["Trackers: Water, Sleep, Activity, Nutrition, BMI"]
        Charts["Chart.js Health Analytics"]
        AI_UI["Gemini Chat Interface + Markdown Parser"]
    end

    subgraph StateLogic["Client Controller Layer"]
        AppState["Master State Machine (js/app.js)"]
        ScoreEngine["Health Blueprint Score Algorithm (0-100)"]
        ContextAggregator["Biometric Context Aggregator (js/gemini.js)"]
        LocalCache["LocalStorage / Client Persistence"]
    end

    subgraph BackendServices["Backend & Services Layer (Tier 2 Optional)"]
        FlaskAPI["Python Flask REST API (app.py)"]
        AuthService["Firebase Authentication / JWT"]
        DB["Firebase Firestore / PostgreSQL"]
    end

    subgraph ExternalAI["AI Intelligence Layer"]
        GeminiFlash["Google Gemini 1.5 Flash API"]
        FallbackEngine["Local Heuristic Wellness Simulator"]
    end

    UI --> AppState
    Modules --> AppState
    AppState --> ScoreEngine
    ScoreEngine --> UI
    AppState --> Charts
    AppState --> ContextAggregator
    ContextAggregator --> GeminiFlash
    ContextAggregator -.->|Offline / No Key| FallbackEngine
    AppState <--> LocalCache
    AppState -.->|Sync Tier 2| FlaskAPI
    FlaskAPI <--> DB
    FlaskAPI <--> AuthService
```

---

## 2. Technology Stack Breakdown

| Layer | Recommended Hackathon Stack (Active) | Full-Stack Production Extension | Purpose & Evaluation Merit |
| :--- | :--- | :--- | :--- |
| **Frontend UI** | HTML5, Tailwind CSS (via CDN) | React.js (Vite / Next.js) | High-contrast dark mode, glassmorphism cards, responsive mobile & desktop viewports. |
| **Logic & State** | Vanilla JS (ES6 Modules) | React State / Redux Toolkit | Real-time score calculation, deterministic reactive updates across tracker cards. |
| **AI Integration** | Google Gemini 1.5 Flash API | Gemini 1.5 Pro / Flash via Python SDK | Real-time biometrics injection; conversational wellness guidance with dual fallback simulator. |
| **Analytics Engine** | Chart.js 4.x | Chart.js / Recharts | 7-day hydration progress, sleep quality variance, and macronutrient calorie distributions. |
| **Persistence** | Browser LocalStorage (Auto-save) | Firebase Firestore / PostgreSQL | Instant state recovery on browser reload, demo resets, zero cloud latency. |
| **Backend & APIs** | Client-Side API Dispatcher | Python Flask (`Flask-CORS`, `Flask-RESTful`) | Secure API key isolation, user authentication, multi-device data synchronization. |
| **Deployment** | GitHub Pages / Vercel (Instant) | Vercel (Frontend) + Render / Railway (Backend) | Zero cold-start latency, one-click public URL for hackathon judges. |

---

## 3. Module-by-Module Technical Specification

### 3.1. Unified Health Blueprint Score Algorithm
Unlike apps that track data in silos, BodyBlueprint unifies all inputs into a single dynamic wellness metric ($0 - 100$):
* **Water Intake (20% Weight)**:
  $$\text{Score}_{\text{water}} = \min\left(20, \frac{\text{Current (ml)}}{\text{Target (ml)}} \times 20\right)$$
* **Sleep Duration & Quality (25% Weight)**:
  $$\text{Score}_{\text{sleep}} = \begin{cases} 25 & 7.0 \le \text{hrs} \le 9.0 \\ 20 & 6.0 \le \text{hrs} < 7.0 \\ 14 & 5.0 \le \text{hrs} < 6.0 \\ 8 & \text{hrs} < 5.0 \text{ or } > 10.0 \end{cases}$$
* **Activity & Movement (25% Weight)**:
  $$\text{Score}_{\text{activity}} = \left(\min\left(1, \frac{\text{Steps}}{\text{Step Target}}\right) \times 15\right) + \left(\min\left(1, \frac{\text{Active Mins}}{30}\right) \times 10\right)$$
* **Nutrition & Calorie Balance (20% Weight)**:
  $$\text{Ratio} = \frac{\text{Calories Consumed}}{\text{Target Calories}}, \quad \text{Score}_{\text{nutrition}} = \begin{cases} 20 & 0.85 \le \text{Ratio} \le 1.15 \\ 14 & 0.70 \le \text{Ratio} < 0.85 \text{ or } 1.15 < \text{Ratio} \le 1.30 \\ 8 & \text{otherwise} \end{cases}$$
* **BMI Baseline (10% Weight)**:
  $$\text{Score}_{\text{bmi}} = \begin{cases} 10 & 18.5 \le \text{BMI} \le 24.9 \text{ (Normal)} \\ 6 & 25.0 \le \text{BMI} \le 29.9 \text{ (Overweight)} \\ 4 & \text{otherwise} \end{cases}$$

$$\mathbf{\text{Health Blueprint Score}} = \text{Score}_{\text{water}} + \text{Score}_{\text{sleep}} + \text{Score}_{\text{activity}} + \text{Score}_{\text{nutrition}} + \text{Score}_{\text{bmi}}$$

---

### 3.2. Context-Aware Gemini AI Integration Pipeline

```mermaid
sequenceDiagram
    autonumber
    actor User as User / Judge
    participant App as AppState (js/app.js)
    participant AI as GeminiAssistant (js/gemini.js)
    participant API as Google Gemini 1.5 Flash
    participant Fallback as Local AI Simulator

    User->>App: Update Water, Log Workout, or Calculate BMI
    App->>App: Recalculate Blueprint Score (0-100)
    User->>AI: Click "Analyze My Day" or Ask Question
    AI->>App: Extract Snapshot (BMI, Water, Sleep, Steps, Nutrition, Score)
    AI->>AI: Synthesize System Prompt with Live Biometric Context
    alt Gemini API Key Configured
        AI->>API: POST /v1beta/models/gemini-1.5-flash:generateContent
        API-->>AI: Streamed Markdown Response
        AI-->>User: Render Formatted Coaching Advice
    else No Key / Network Fail
        AI->>Fallback: Trigger Contextual Heuristic Evaluator
        Fallback-->>AI: Return Score-Tailored Guidance
        AI-->>User: Display Formatted Backup Advice (Zero Demo Failure)
    end
```

---

## 4. Backend REST API Specification (For Python Flask Implementation)

When expanding to a Python Flask backend (`backend/app.py`), the following endpoints provide the contract:

| Method | Endpoint | Description | Request Body | Response Payload |
| :--- | :--- | :--- | :--- | :--- |
| `GET` | `/api/v1/health` | Service health check | None | `{"status": "healthy", "timestamp": "..."}` |
| `GET` | `/api/v1/profile` | Retrieve active user profile | None | `{"name": "...", "age": 24, "metrics": {...}}` |
| `POST` | `/api/v1/trackers/water` | Log hydration entry | `{"amountMl": 250}` | `{"current": 2000, "target": 2500, "score": 82}` |
| `POST` | `/api/v1/trackers/sleep` | Record sleep duration | `{"bedtime": "23:00", "wake": "07:00", "quality": 4}` | `{"durationHours": 8.0, "updatedScore": 85}` |
| `POST` | `/api/v1/gemini/analyze` | Request AI biometric coaching | `{"query": "Why am I sluggish today?", "clientContext": {...}}` | `{"reply": "...", "recommendations": [...]}` |
| `GET` | `/api/v1/analytics/trends` | Fetch 7-day trend history | None | `{"labels": [...], "water": [...], "sleep": [...]}` |

---

## 5. Team Task Allocation Matrix (Hackathon Roles)

### Option 1: 2–3 Member Team
* **Member 1 (Frontend & Presentation)**: UI layouts, Tailwind polishing, Chart.js configurations, pitch deck presentation.
* **Member 2 (Logic & AI Integration)**: Tracker computations, Blueprint score algorithm, Gemini API prompting & context injection.
* **Member 3 (Data & QA / Demo)**: State persistence, mock datasets, edge-case testing, and live demo script delivery.

### Option 2: 4–5 Member Team
* **Member 1 (Lead UI/UX)**: Glassmorphism design, mobile responsiveness, micro-interactions, modal dialogues.
* **Member 2 (Tracker Modules)**: BMI calculator, water interactive cup, sleep tracker, activity logger.
* **Member 3 (AI & Gemini Integration)**: Prompt engineering, biometric context serializer, quick prompt buttons.
* **Member 4 (Backend / Persistence)**: Python Flask REST endpoints, SQLite/Firebase schema, API validation.
* **Member 5 (Analytics & Pitch Lead)**: Chart.js visualization, 3-minute hackathon pitch script, demo walkthrough.

---

## 6. Project Directory Structure

```text
BodyBlueprint/
├── index.html                  # Core Single Page Application (All tabs & views)
├── css/
│   └── styles.css              # Custom styling, glassmorphism, glow effects
├── js/
│   ├── app.js                  # Central State, Tab routing, & Blueprint Score
│   ├── trackers.js             # BMI, Water, Sleep, Activity, & Nutrition logic
│   ├── charts.js               # Chart.js visualization configurations
│   └── gemini.js               # Gemini 1.5 Flash API connector & fallback simulator
├── backend/                    # Optional Python Flask Backend (Tier 2)
│   ├── app.py                  # Flask REST API server
│   ├── requirements.txt        # Flask, flask-cors, google-generativeai
│   └── routes/                 # Modular API blueprints
├── README.md                   # Hackathon Pitch & Quickstart Guide
└── FRAMEWORK.md                # Comprehensive Architecture Specification (This File)
```
