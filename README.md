# HabitTwin — Meet Your Future Self

> **Your daily habits are writing your future. HabitTwin lets you see where they lead — and what changes when you choose differently.**

HabitTwin is an AI-assisted behavioral digital twin for personal self-improvement. It turns everyday routine data into behavioral insights, future simulations, and practical actions. Instead of only showing what you did yesterday, HabitTwin helps you explore what your current habits could mean six months or five years from now.

<p align="center">
  <a href="https://habittwin-frontend-78oq.vercel.app"><strong>🚀 Try the Live Demo</strong></a>
  &nbsp; · &nbsp;
  <a href="https://github.com/manas-3321/HabitTwin"><strong>Source Code</strong></a>
</p>

---

## The Problem

Most habit trackers tell people whether they completed a task. They rarely help answer the harder question:

**“If I keep living this way, where am I likely to end up?”**

Sleep debt, excessive screen time, inconsistent study, low physical activity, and unplanned spending often feel harmless in isolation. Their combined effects are difficult to see in the middle of a busy routine. Without meaningful feedback, it is easy to repeat the same patterns.

## Our Solution

HabitTwin creates a personal behavioral model from daily habit logs and turns that information into an interactive picture of possible futures.

Track your routine, understand the patterns behind it, compare your current trajectory with an improved one, and experiment with small changes before committing to them.

## What You Can Do

- **Automate smartphone habit tracking** — Collect screen time & app categories (`UsageStatsManager`), sleep & physical activity (`Health Connect`), and background sync (`WorkManager`) via the Android mobile app.
- **Track daily habits & focus sessions** — Log sleep, screen time, physical activity, Pomodoro/deep-work study sessions, mood, study mode, and daily spending.
- **Understand your behavior** — Review averages, consistency, streaks, wake/bedtime routines, trends, and correlations between tracked habits.
- **Simulate your future** — Explore projected outcomes over **6 months** and **5 years** with data-source reliability tracking.
- **Compare two paths** — See the difference between your current routine and a more intentional, improved routine.
- **Run what-if experiments** — Adjust habit inputs and explore how changing your routine may affect projected outcomes.
- **Explore multiple life dimensions** — View illustrative academic, health, finance, and lifestyle projections.
- **Receive Gemini AI insights & future-self letters** — Get daily behavioral pattern coaching and a personalized first-person letter using Google Gemini, Anthropic Claude, or the built-in narrative engine.
- **Visualize progress** — Explore projected trajectories, behavioral insights, and future-self visual states in both web and mobile dashboards.

## How It Works

```text
Daily Habit Logs
      │
      ▼
Behavioral Analytics
(averages, streaks, trends, correlations)
      │
      ▼
Predictive Simulation Engine
(rule-based models + Ridge Regression)
      │
      ├──────────────► Current Path
      │
      ├──────────────► Improved Path
      │
      └──────────────► Custom What-if Path
                            │
                            ▼
                Future Metrics & Trajectories
                            │
                            ▼
                 Future-Self AI Letter
```

1. **Input:** Users log habits manually on the web or automatically via the Android app (`UsageStatsManager`, `Health Connect`, and in-app Pomodoro focus timer) synchronized by `WorkManager` with offline queueing.
2. **Analyze:** The analytics engine calculates behavioral patterns, routine consistency, and Pearson correlations.
3. **Predict:** The simulation engine combines transparent rule-based calculations with Ridge Regression where sufficient history is available, ignoring missing slots instead of treating them as zero.
4. **Compare:** Current, improved, and custom what-if scenarios make the potential impact of habit changes easier to understand.
5. **Reflect:** Google Gemini AI analyzes aggregated daily telemetry for behavioral coaching and generates first-person future-self letters with concrete micro-actions.

### Data Provenance Transparency

Every metric in HabitTwin explicitly tracks its origin so simulated estimates are never confused with measured sensor data:

- `AUTOMATIC_USAGE_STATS` — Foreground app usage and launch counts via Android `UsageStatsManager`
- `AUTOMATIC_HEALTH_CONNECT` — Sleep sessions, steps, distance, calories, and workouts via Android Health Connect
- `TRACKED_FOCUS_SESSION` — Verified Pomodoro and deep-work study sprints with subject tags
- `MANUAL_ENTRY` — User-submitted habit or financial spending entries
- `ESTIMATED` — Fallback baseline when a sensor permission or wearable source is unavailable

## Technology Stack

| Layer | Technologies |
|---|---|
| Web Frontend | React 18, Vite |
| Mobile App | React Native, Kotlin Native Modules |
| Android Sensors | UsageStatsManager, Health Connect, WorkManager |
| UI & Visualization | Tailwind CSS, Framer Motion, Recharts, Lucide React |
| Backend API | Python, FastAPI, Pydantic |
| Data & Modeling | NumPy, Pandas, scikit-learn (Ridge Regression) |
| Statistical Analysis | Statsmodels |
| AI Narrative & Coaching | Google Gemini API / Anthropic Claude API with local fallback |
| Data Persistence | JSON file-based storage |
| Deployment | Vercel (frontend), Render (backend) |

## Architecture

```text
HabitTwin/
├── backend/
│   ├── main.py                 # FastAPI application and API routes
│   ├── analysis.py             # Behavioral analytics
│   ├── predictive_engine.py    # Predictive models and simulations
│   ├── llm_service.py          # Future-self letter & mobile insights generation
│   ├── json_db.py              # JSON persistence layer (habits, users, mobile telemetry)
│   ├── schemas.py              # Request/response validation
│   ├── seed_data.py            # Demo data generator
│   ├── test_mobile_backend.py  # Mobile API integration test suite
│   └── requirements.txt        # Python dependencies
│
├── frontend/
│   ├── src/
│   │   ├── api/                # Backend API client
│   │   └── components/         # Dashboard and UI components
│   ├── index.html
│   └── package.json
│
├── mobile/
│   ├── android/                # Kotlin native modules (UsageStats, HealthConnect, WorkManager)
│   ├── src/                    # 13 React Native screens, services, and state contexts
│   ├── app.json
│   └── package.json
│
└── render.yaml                 # Render deployment configuration
```

## Run Locally

### Prerequisites

- Python 3.10 or later
- Node.js 18 or later and npm
- Git

### 1. Clone the repository

```bash
git clone https://github.com/manas-3321/HabitTwin.git
cd HabitTwin
```

### 2. Start the backend

From the repository root:

```bash
python -m venv .venv
```

Activate the environment:

```bash
# Windows PowerShell
.venv\Scripts\Activate.ps1

# macOS / Linux
source .venv/bin/activate
```

Install dependencies and start the API:

```bash
pip install -r backend/requirements.txt
python -m backend.run_server
```

The backend runs at `http://localhost:8000`.

Interactive API documentation: `http://localhost:8000/docs`

### 3. Start the frontend

Open a second terminal from the repository root:

```bash
cd frontend
npm install
npm run dev
```

Open the Vite URL shown in your terminal (usually `http://localhost:5173`).

### 4. Start the Android Mobile App (Optional)

See [mobile/README.md](mobile/README.md) for full Android SDK and physical-device setup instructions:

```bash
cd mobile
npm install
npx react-native run-android
```

#### Mobile App Screens (13 Screens)

| Category | Screens |
|---|---|
| Onboarding & Setup | `LoginScreen`, `ConnectionSetupScreen`, `PermissionsDashboardScreen` |
| Daily Telemetry | `DashboardScreen`, `ScreenTimeScreen`, `SleepScreen`, `ActivityScreen` |
| Study & Twin | `StudyTimerScreen`, `DigitalTwinScreen`, `FutureComparisonScreen` |
| AI & Privacy | `AiInsightsScreen`, `FutureLetterScreen`, `PrivacySettingsScreen` |

### 5. Optional: Enable AI-generated letters & insights

Future-self letters and mobile behavioral insights work out of the box without an API key using the built-in simulation narrative engine. To enable **Google Gemini** (primary) or **Anthropic Claude** (secondary), create `backend/.env`:

```env
GEMINI_API_KEY=your_google_gemini_api_key
ANTHROPIC_API_KEY=your_anthropic_api_key
JWT_SECRET=your_random_production_secret
PORT=8000
HOST=0.0.0.0
CORS_ORIGINS=http://localhost:5173,http://127.0.0.1:5173
```

Keep API keys private on the backend server. Never expose `GEMINI_API_KEY` in `frontend/` or `mobile/`. Do not commit your `.env` file.

## API Overview

The FastAPI backend exposes the following main endpoints:

| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/api/health` | Check backend status |
| GET | `/api/habits` | Retrieve daily habit logs |
| POST | `/api/habits` | Create or update a daily log |
| PUT | `/api/habits/{log_id}` | Update a habit log |
| DELETE | `/api/habits/{log_id}` | Delete a habit log |
| DELETE | `/api/habits/clear` | Clear all habit records |
| POST | `/api/habits/seed` | Load sample demo data |
| GET | `/api/analysis` | Get behavioral analytics |
| POST | `/api/predict` | Generate future simulations |
| POST | `/api/future-letter` | Generate a future-self letter |
| GET | `/api/mobile/status` | Check smartphone connection & sync health |
| POST | `/api/mobile/sync` | Ingest smartphone telemetry payload |
| GET / POST | `/api/mobile/permissions` | Read or update device permission statuses |
| GET | `/api/mobile/summary` | Get daily mobile summary with source tags |
| POST | `/api/mobile/study-session` | Record a Pomodoro / deep-work study session |
| GET | `/api/mobile/study-sessions` | List recorded focus study sessions |
| DELETE | `/api/mobile/study-session/{session_id}` | Delete a study session and recalculate hours |
| GET | `/api/mobile/routine-consistency` | Compute wake, bedtime, active hours & focus consistency |
| GET | `/api/mobile/sync-history` | Retrieve mobile sync audit log |
| POST | `/api/mobile/ai-insights` | Generate Gemini AI behavioral insights |
| DELETE | `/api/mobile/data` | Erase user mobile telemetry data |
| POST | `/api/auth/register` | Register a new HabitTwin account & issue JWT |
| POST | `/api/auth/login` | Authenticate user and return signed JWT |
| GET | `/api/auth/me` | Fetch authenticated user profile & synced streak |
| GET / POST | `/api/streak/status`, `/api/streak/freeze`, `/api/streak/restore` | Inspect, shield, or restore habit streaks |
| GET / POST | `/api/certificate/status`, `/api/certificate/download`, `/api/certificate/send-email` | Check eligibility, download PDF, or email 6-month streak certificate |

Full request and response schemas are available through the interactive Swagger UI at `/docs`.

## Testing & Verification

Run the automated backend verification suites and web production build from the repository root:

```bash
# Core habit, analytics, ML prediction, and future-letter tests
python -m backend.test_backend

# Mobile telemetry sync, permissions, study sessions, and Gemini insights tests
python -m backend.test_mobile_backend

# Web frontend production build check
npm --prefix frontend run build
```

## Hackathon Demo Flow

A short walkthrough that communicates the core idea:

1. **Start with the routine:** Show a user's daily habit data.
2. **Reveal the patterns:** Open behavioral analytics and explain what the data says.
3. **Show the two futures:** Compare the current path with the improved path.
4. **Make it interactive:** Change the what-if inputs and regenerate the projection.
5. **End with the human angle:** Generate the future-self letter and show how data becomes actionable reflection.

**The key idea:** HabitTwin does not just track habits. It helps people understand the possible consequences of repeating them.

## Privacy & Security

- **Explicit Permission Flows:** Android Usage Access and Health Connect permissions require clear user explanations and explicit opt-in via system settings.
- **Minimal Data Collection:** Only package foreground durations, launch counts, and aggregated sleep/step/workout metrics are collected—never messages, passwords, keystrokes, contacts, or audio.
- **Server-Side AI Keys:** `GEMINI_API_KEY` and `ANTHROPIC_API_KEY` stay exclusively on the FastAPI backend and are never embedded in the Android or React client bundles.
- **Data Sovereignty:** Users can disconnect sensors or permanently purge all mobile telemetry and study session history via `DELETE /api/mobile/data`.

## Important Disclaimer

HabitTwin is an experimental self-reflection and educational simulation project. Its projections are illustrative model outputs, not guaranteed outcomes or validated forecasts. They are not medical, clinical, academic, or financial advice. Actual outcomes depend on many factors that are not represented by the model.

## Future Scope

- Personalize Ridge Regression calibration as longitudinal smartphone telemetry history grows.
- Add richer explainability and feature attribution for each digital twin trajectory.
- Migrate JSON document stores (`habittwin_data.json`, `habittwin_mobile_sync.json`) to managed cloud PostgreSQL for multi-device scale.
- Expand integrations with Google Calendar study blocks and optional CSV financial statement imports.
- Evaluate predictive performance against appropriately collected, consent-based real-world data.

## Contributing

Contributions, suggestions, and issue reports are welcome. If you find a bug or have an idea that could make HabitTwin more useful, open an issue or submit a pull request.


## Contributors

Thanks to everyone who helped build HabitTwin.

<table>
  <tr>
    <td align="center">
      <a href="https://github.com/nk634267-sudo">
        <img src="https://github.com/nk634267-sudo.png" width="100px;" alt="nk634267-sudo"/>
        <br />
        <sub><b>nk634267-sudo</b></sub>
      </a>
    </td>
    <td align="center">
      <a href="https://github.com/rastogiparth54-bot">
        <img src="https://github.com/rastogiparth54-bot.png" width="100px;" alt="rastogiparth54-bot"/>
        <br />
        <sub><b>rastogiparth54-bot</b></sub>
      </a>
    </td>
    <td align="center">
      <a href="https://github.com/Kishlay689">
        <img src="https://github.com/Kishlay689.png" width="100px;" alt="Kishlay689"/>
        <br />
        <sub><b>Kishlay689</b></sub>
      </a>
    </td>
  </tr>
</table>

## Built With Purpose

**HabitTwin — See how today's routine shapes tomorrow's you.**

If the project resonates with you, consider giving the repository a ⭐.
