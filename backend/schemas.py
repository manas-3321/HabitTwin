"""
HabitTwin Pydantic Schemas
Defines request and response data contracts with strict validation and self-documenting types.
"""

from typing import List, Optional, Dict, Any
from pydantic import BaseModel, Field, field_validator, model_validator
from datetime import date


# ==========================================
# 1. Daily Habit Log Schemas
# ==========================================

class HabitLogBase(BaseModel):
    """Base schema for logging daily habits with sensible data constraints."""
    date: str = Field(
        ...,
        description="Date of the log in YYYY-MM-DD format",
        example="2026-11-09"
    )
    sleep_hours: float = Field(
        ..., ge=0.0, le=24.0,
        description="Total sleep duration in hours (0.0 to 24.0)",
        example=7.5
    )
    screen_time_hours: float = Field(
        ..., ge=0.0, le=24.0,
        description="Total screen time in hours (0.0 to 24.0) including study laptops and leisure screens",
        example=6.5
    )
    physical_activity_minutes: float = Field(
        ..., ge=0.0, le=720.0,
        description="Physical exercise or active movement in minutes (0 to 720)",
        example=45.0
    )
    study_hours: float = Field(
        ..., ge=0.0, le=24.0,
        description="Focused deep-work or academic study hours (0.0 to 24.0)",
        example=3.5
    )
    spending_food: float = Field(
        0.0, ge=0.0,
        description="Spending on meals, groceries, and dining (₹)",
        example=180.00
    )
    spending_entertainment: float = Field(
        0.0, ge=0.0,
        description="Spending on movies, games, subscriptions, outings (₹)",
        example=80.00
    )
    spending_study: float = Field(
        0.0, ge=0.0,
        description="Spending on books, software tools, courses, supplies (₹)",
        example=50.00
    )
    spending_shopping: float = Field(
        0.0, ge=0.0,
        description="Spending on apparel, gadgets, lifestyle impulse buys (₹)",
        example=0.00
    )
    spending_misc: float = Field(
        0.0, ge=0.0,
        description="Any other miscellaneous discretionary spend (₹)",
        example=35.00
    )
    study_mode: Optional[str] = Field(
        "regular",
        description="Study phase: 'regular' (flexible semester) or 'exam_crunch' (pre-exam cramming sprint)"
    )
    mental_mood: Optional[str] = Field(
        "balanced",
        description="Mental state & mood: 'sharp' | 'balanced' | 'fatigued' | 'anxious'"
    )
    notes: Optional[str] = Field(
        "",
        description="Optional personal reflection or context for the day"
    )

    @field_validator("date")
    @classmethod
    def validate_date_format(cls, v: str) -> str:
        try:
            date.fromisoformat(v)
            return v
        except ValueError:
            raise ValueError("Date must be in ISO format: YYYY-MM-DD")

    @field_validator("study_mode")
    @classmethod
    def normalize_study_mode(cls, v: Optional[str]) -> str:
        clean = str(v or "regular").strip().lower()
        return clean if clean in {"regular", "exam_crunch"} else "regular"

    @field_validator("mental_mood")
    @classmethod
    def normalize_mental_mood(cls, v: Optional[str]) -> str:
        clean = str(v or "balanced").strip().lower()
        return clean if clean in {"sharp", "balanced", "fatigued", "anxious"} else "balanced"


class HabitLogCreate(HabitLogBase):
    """Schema for creating a new daily habit entry."""
    pass


class HabitLogUpdate(BaseModel):
    """Schema for partially updating an existing habit entry."""
    sleep_hours: Optional[float] = Field(None, ge=0.0, le=24.0)
    screen_time_hours: Optional[float] = Field(None, ge=0.0, le=24.0)
    physical_activity_minutes: Optional[float] = Field(None, ge=0.0, le=720.0)
    study_hours: Optional[float] = Field(None, ge=0.0, le=24.0)
    spending_food: Optional[float] = Field(None, ge=0.0)
    spending_entertainment: Optional[float] = Field(None, ge=0.0)
    spending_study: Optional[float] = Field(None, ge=0.0)
    spending_shopping: Optional[float] = Field(None, ge=0.0)
    spending_misc: Optional[float] = Field(None, ge=0.0)
    notes: Optional[str] = None


class HabitLogResponse(HabitLogBase):
    """Schema returned by API including database ID and computed totals."""
    id: int
    total_spending: float

    class Config:
        from_attributes = True


# ==========================================
# 2. Behavioral Analytics Schemas
# ==========================================

class CorrelationPair(BaseModel):
    """Pearson correlation coefficient between two behavioral dimensions."""
    pair_name: str
    feature_x: str
    feature_y: str
    coefficient: float
    strength: str
    interpretation: str


class StreakMetrics(BaseModel):
    """Behavioral momentum tracking consecutive adherence."""
    logging_streak_days: int
    optimal_sleep_streak_days: int
    active_exercise_streak_days: int
    study_consistency_streak_days: int
    freezes_available: int = 2
    freezes_used: List[str] = []
    is_streak_broken: bool = False
    broken_date: Optional[str] = None
    is_protected_today: bool = False


class BehavioralSummary(BaseModel):
    """Aggregate statistics summarizing the user's logged dataset."""
    total_days_logged: int
    avg_sleep_hours: float
    avg_screen_time_hours: float
    avg_physical_activity_minutes: float
    avg_study_hours: float
    avg_daily_spending: float
    spending_breakdown: Dict[str, float]
    consistency_score: float  # 0 to 100 based on variability and adherence


class BehavioralAnalysisResponse(BaseModel):
    """Full analytical suite calculated over the user's logged history."""
    summary: BehavioralSummary
    streaks: StreakMetrics
    correlations: List[CorrelationPair]
    insights: List[str]


# ==========================================
# 3. Simulation & Future Prediction Schemas
# ==========================================

class WhatIfInputs(BaseModel):
    """Real-time slider adjustments for the what-if simulation."""
    sleep_hours: float = Field(7.5, ge=3.0, le=12.0)
    screen_time_hours: float = Field(5.5, ge=0.0, le=20.0, description="Total daily screen time including study hours")
    physical_activity_minutes: float = Field(45.0, ge=0.0, le=180.0)
    study_hours: float = Field(4.0, ge=0.0, le=14.0)
    daily_spending: float = Field(350.0, ge=0.0, le=5000.0)
    monthly_income: float = Field(15000.0, ge=0.0, le=200000.0)
    study_mode: Optional[str] = Field("regular", description="'regular' | 'exam_crunch'")
    mental_mood: Optional[str] = Field("balanced", description="'sharp' | 'balanced' | 'fatigued' | 'anxious'")

    @model_validator(mode="after")
    def enforce_24_hour_day_limit(self):
        """Ensures the sum of scheduled daily activities never exceeds the 24-hour physical day."""
        ex_hours = (self.physical_activity_minutes or 0.0) / 60.0
        total_time = (self.sleep_hours or 0.0) + (self.study_hours or 0.0) + ex_hours
        if total_time > 24.0:
            scale = 24.0 / total_time
            self.sleep_hours = round(self.sleep_hours * scale, 1)
            self.study_hours = round(self.study_hours * scale, 1)
            self.physical_activity_minutes = round(self.physical_activity_minutes * scale)
        return self


class DimensionScores(BaseModel):
    """Predicted outcome metrics across the core student dimensions."""
    # 1. Academic Performance & Cognitive Capability
    academic_gpa: float = Field(..., description="Projected CGPA (0.00 to 10.00)")
    academic_percentile: float = Field(..., description="Estimated cohort percentile (0-100)")
    mental_grasp_score: float = Field(75.0, description="Cognitive grasping power & memory retention rate (0-100)")
    exam_recall_rate: float = Field(75.0, description="Exam hall recall and writing fluency under exam conditions (0-100)")
    exam_blankout_risk: float = Field(25.0, description="Risk of freezing or blanking out during exam questions (0-100)")
    
    # 2. Health & Vitality
    health_index: float = Field(..., description="Composite health index (0 to 100)")
    fitness_score: float = Field(..., description="Aerobic & physical endurance score (0-100)")
    energy_score: float = Field(..., description="Daily cognitive & physical vitality (0-100)")
    burnout_risk: float = Field(..., description="Risk of chronic fatigue & burnout (0-100)")
    
    # 3. Financial Trajectory
    projected_savings: float = Field(..., description="Cumulative savings at the horizon (₹)")
    monthly_net_cashflow: float = Field(..., description="Net monthly delta between income and spend (₹)")
    savings_rate_pct: float = Field(..., description="Percentage of income saved")
    financial_health_score: float = Field(..., description="Financial stability & wealth score (0-100)")
    
    # 4. Lifestyle Composite
    overall_lifestyle_score: float = Field(..., description="Synthesized digital twin score (0 to 100)")


class AvatarVisualState(BaseModel):
    """Dynamic SVG visual attributes characterizing the future-self avatar."""
    posture: str = Field(..., description="'slouched' | 'neutral' | 'upright_confident'")
    expression: str = Field(..., description="'exhausted' | 'stressed' | 'neutral' | 'smiling' | 'radiant'")
    aura_color: str = Field(..., description="CSS hex code for aura glow")
    aura_intensity: float = Field(..., description="Aura blur/opacity multiplier 0.2 to 1.0")
    energy_level: int = Field(..., description="Energy rating 0-100")
    accessories: List[str] = Field(..., description="List of visual accessories: 'caffeine_mug', 'smartwatch', etc.")
    environment_theme: str = Field(..., description="'cluttered_dark_room' | 'balanced_workspace' | 'sunlit_loft'")
    badge_title: str = Field(..., description="Honorary twin title e.g. 'Burnout Zone' or 'High Performer'")


class TrajectoryPoint(BaseModel):
    """Data point along the projected timeline for charting."""
    period_label: str
    period_index: int
    academic_gpa: float
    health_index: float
    projected_savings: float
    lifestyle_score: float


class ScenarioDetails(BaseModel):
    """Comprehensive snapshot of a predicted future scenario."""
    id: str
    name: str
    description: str
    horizon: str
    assumed_habits: Dict[str, Any]
    metrics: DimensionScores
    avatar: AvatarVisualState
    trajectory: List[TrajectoryPoint]


class PredictionRequest(BaseModel):
    """Request payload for running predictive simulation."""
    horizon: str = Field("6_months", description="'6_months' or '5_years'")
    what_if: Optional[WhatIfInputs] = None
    monthly_income: float = Field(15000.0, ge=1000.0, le=500000.0)


class PredictionResponse(BaseModel):
    """Complete prediction payload comparing Scenario A, Scenario B, and What-If."""
    horizon: str
    baseline_habits: Dict[str, Any]
    scenario_a_current: ScenarioDetails
    scenario_b_improved: ScenarioDetails
    scenario_custom: Optional[ScenarioDetails] = None
    delta_summary: Dict[str, float]
    reliability_score: Optional[float] = 100.0
    disclaimer: str = (
        "Illustrative Simulation Disclaimer: HabitTwin predictions are algorithmic models "
        "designed for personal reflection and self-awareness. They do not constitute certified medical, "
        "academic, or financial advisory advice."
    )


# ==========================================
# 4. LLM Future-Self Letter Schemas
# ==========================================

class LetterRequest(BaseModel):
    """Payload to generate a deeply personalized letter from your digital future self."""
    scenario: str = Field("improved", description="'current' | 'improved' | 'custom'")
    horizon: str = Field("6_months", description="'6_months' | '5_years'")
    tone: str = Field("motivational", description="'motivational' | 'honest' | 'gentle'")
    user_name: Optional[str] = Field("Explorer", description="Preferred name of the user")
    user_focus: Optional[str] = Field("balanced", description="'academics' | 'health' | 'wealth' | 'balanced'")
    current_habits: Optional[Dict[str, float]] = Field(None, description="User's actual baseline habits from logs")
    target_habits: Optional[Dict[str, float]] = Field(None, description="Target/custom habits for projection")
    streak_days: Optional[int] = Field(0, description="User's current habit consistency streak in days")
    latest_notes: Optional[str] = Field("", description="Latest journal notes or qualitative reflection")


class LetterResponse(BaseModel):
    """Response containing the emotionally resonant letter and targeted recommendations."""
    scenario: str
    horizon: str
    tone: str
    title: str
    letter_content: str
    suggestions: List[str]
    generated_by: str  # 'google_gemini', 'anthropic_claude', or 'simulation_engine'
    theme_badge: Optional[str] = None
    key_quote: Optional[str] = None
    horizon_label: Optional[str] = None
    superpower: Optional[str] = None
    vulnerability: Optional[str] = None
    habit_snapshot: Optional[Dict[str, Any]] = None
    user_focus: Optional[str] = None


# ==========================================
# 5. User Account & Authentication Schemas
# ==========================================

class UserRegisterRequest(BaseModel):
    name: str = Field(..., min_length=1, max_length=100)
    email: str = Field(..., min_length=3, max_length=255)
    password: str = Field(..., min_length=4, max_length=128)


class UserLoginRequest(BaseModel):
    email: str
    password: str


class UserResponse(BaseModel):
    id: int
    name: str
    email: str
    current_streak: int = 0
    best_streak: int = 0
    streak_freezes_available: int = 2
    streak_freezes_used: List[str] = []
    cert_6m_sent: bool = False
    cert_6m_sent_at: Optional[str] = None
    cert_sent_to_email: Optional[str] = None
    claimed_rewards: List[str] = []
    created_at: str

    class Config:
        from_attributes = True


class AuthResponse(BaseModel):
    token: str
    user: UserResponse


class SendCertificateRequest(BaseModel):
    email: Optional[str] = None
    name: Optional[str] = None
    force_test: bool = False


class CertificateStatusResponse(BaseModel):
    cert_6m_sent: bool
    cert_6m_sent_at: Optional[str] = None
    cert_sent_to_email: Optional[str] = None
    current_streak: int = 0
    best_streak: int = 0
    eligible: bool = False


# ==========================================
# 6. Streak Freeze & Streak Restore Schemas
# ==========================================

class StreakFreezeRequest(BaseModel):
    date: Optional[str] = None  # YYYY-MM-DD; if omitted, defaults to missed day
    auto_protect: bool = True


class StreakRestoreRequest(BaseModel):
    date: Optional[str] = None  # Specific missed date to bridge; defaults to yesterday
    reason: Optional[str] = "streak_recovery"


class StreakReplenishRequest(BaseModel):
    amount: int = 1
    reason: Optional[str] = "discipline_reward"


class StreakStatusResponse(BaseModel):
    current_streak: int
    best_streak: int
    freezes_available: int = 2
    freezes_used: List[str] = []
    is_streak_broken: bool = False
    broken_date: Optional[str] = None
    is_protected_today: bool = False
    can_restore: bool = False
    message: Optional[str] = None


# =====================================================================
# TinyFish Web Automation & Research Schemas
# =====================================================================

class TinyFishStatusResponse(BaseModel):
    configured: bool
    api_base: str
    status: str
    supported_features: List[str]


class TinyFishRunRequest(BaseModel):
    url: str = Field(..., description="Target website URL to automate or extract from")
    goal: str = Field(..., description="Plain-English instructions for the AI web agent")
    timeout: Optional[int] = Field(45, ge=5, le=120, description="Max runtime in seconds")


class TinyFishResearchRequest(BaseModel):
    topic: str = Field(..., description="Habit, wellness, or productivity topic to research")
    target_url: Optional[str] = Field(None, description="Optional starting URL")
    timeout: Optional[int] = Field(45, ge=5, le=120)


class TinyFishResponse(BaseModel):
    success: bool
    status: str
    run_id: Optional[str] = None
    num_of_steps: Optional[int] = 0
    started_at: Optional[str] = None
    finished_at: Optional[str] = None
    result: Optional[Any] = None
    error: Optional[Any] = None
    message: Optional[str] = None


# =====================================================================
# 8. Mobile Integration & Telemetry Schemas
# =====================================================================

class AppUsageItem(BaseModel):
    """Specific package usage stats collected via UsageStatsManager."""
    package_name: str
    app_name: str
    category: str = Field("other", description="'productivity' | 'education' | 'social_media' | 'entertainment' | 'other'")
    usage_minutes: float = Field(0.0, ge=0.0)
    launch_count: int = Field(0, ge=0)

    @field_validator("category")
    @classmethod
    def normalize_category(cls, v: str) -> str:
        allowed = {"productivity", "education", "social_media", "entertainment", "other"}
        clean = str(v or "other").strip().lower()
        return clean if clean in allowed else "other"


class ScreenTimeData(BaseModel):
    """Aggregated phone usage metrics from Android UsageStatsManager."""
    total_screen_time_hours: float = Field(..., ge=0.0, le=24.0)
    app_usage: List[AppUsageItem] = Field(default_factory=list)
    social_media_minutes: float = Field(0.0, ge=0.0)
    study_app_minutes: float = Field(0.0, ge=0.0)
    entertainment_minutes: float = Field(0.0, ge=0.0)
    most_used_app: Optional[str] = None
    data_source: str = Field("AUTOMATIC_USAGE_STATS", description="'AUTOMATIC_USAGE_STATS' | 'MANUAL_ENTRY' | 'ESTIMATED'")


class SleepSessionData(BaseModel):
    """Sleep telemetry collected from Android Health Connect."""
    start_time: Optional[str] = None
    end_time: Optional[str] = None
    duration_hours: float = Field(..., ge=0.0, le=24.0)
    sleep_sessions_count: int = Field(1, ge=0)
    sleep_consistency_score: Optional[float] = Field(None, ge=0.0, le=100.0)
    stages_breakdown: Optional[Dict[str, float]] = None  # e.g., deep, light, rem, awake (hours)
    data_source: str = Field("AUTOMATIC_HEALTH_CONNECT", description="'AUTOMATIC_HEALTH_CONNECT' | 'MANUAL_ENTRY' | 'ESTIMATED'")


class HealthActivityData(BaseModel):
    """Activity telemetry from Health Connect (steps, workouts, distance)."""
    steps: int = Field(0, ge=0)
    active_duration_minutes: float = Field(0.0, ge=0.0, le=720.0)
    calories_burned: float = Field(0.0, ge=0.0)
    distance_meters: float = Field(0.0, ge=0.0)
    workout_types: List[str] = Field(default_factory=list)
    exercise_sessions: List[Dict[str, Any]] = Field(default_factory=list)
    data_source: str = Field("AUTOMATIC_HEALTH_CONNECT", description="'AUTOMATIC_HEALTH_CONNECT' | 'MANUAL_ENTRY' | 'ESTIMATED'")


class StudySessionData(BaseModel):
    """Focus session tracked via the in-app Pomodoro or deep-work timer."""
    id: Optional[str] = None
    start_time: str
    end_time: str
    duration_minutes: float = Field(..., ge=0.0)
    subject: str = Field("General Study", min_length=1, max_length=100)
    timer_mode: str = Field("pomodoro", description="'pomodoro' | 'deep_work' | 'stopwatch'")
    completed: bool = True
    notes: Optional[str] = ""
    distraction_apps_opened: Optional[int] = 0
    data_source: str = Field("TRACKED_FOCUS_SESSION", description="'TRACKED_FOCUS_SESSION' | 'ESTIMATED_STUDY'")


class StudySessionCreate(BaseModel):
    """Payload to record a completed study focus session."""
    start_time: str
    end_time: str
    duration_minutes: float = Field(..., ge=1.0)
    subject: str = Field("General Study", min_length=1, max_length=100)
    timer_mode: str = Field("pomodoro", description="'pomodoro' | 'deep_work' | 'long_pomodoro' | 'stopwatch'")
    completed: bool = True
    notes: Optional[str] = ""
    distraction_apps_opened: Optional[int] = 0

    @field_validator("timer_mode")
    @classmethod
    def normalize_timer_mode(cls, v: str) -> str:
        allowed = {"pomodoro", "deep_work", "long_pomodoro", "stopwatch"}
        clean = str(v or "pomodoro").strip().lower()
        return clean if clean in allowed else "pomodoro"


class FinancialEntryRequest(BaseModel):
    """Manual financial entry to track spending and savings."""
    spending_food: float = Field(0.0, ge=0.0)
    spending_entertainment: float = Field(0.0, ge=0.0)
    spending_study: float = Field(0.0, ge=0.0)
    spending_shopping: float = Field(0.0, ge=0.0)
    spending_misc: float = Field(0.0, ge=0.0)
    monthly_allowance: Optional[float] = Field(
        None,
        ge=0.0,
        le=1000000.0,
        description="Optional monthly student allowance or budget cap (₹)",
    )


class MobileSyncPayload(BaseModel):
    """Unified telemetry packet uploaded by Android WorkManager or manual sync."""
    date: str = Field(..., description="Target date in YYYY-MM-DD format")
    device_id: Optional[str] = None
    device_model: Optional[str] = None
    app_version: Optional[str] = "2.0.0"
    client_timestamp: Optional[str] = None
    screen_time: Optional[ScreenTimeData] = None
    sleep: Optional[SleepSessionData] = None
    activity: Optional[HealthActivityData] = None
    study_sessions: Optional[List[StudySessionData]] = None
    financial: Optional[FinancialEntryRequest] = None
    sync_mode: str = Field("auto_background", description="'auto_background' | 'manual_refresh' | 'offline_catchup'")

    @field_validator("date")
    @classmethod
    def validate_sync_date(cls, v: str) -> str:
        clean = str(v).split("T")[0]
        try:
            date.fromisoformat(clean)
            return clean
        except ValueError:
            raise ValueError("Sync date must be in ISO format: YYYY-MM-DD")


class MobilePermissionsStatus(BaseModel):
    """Status of required and optional smartphone permissions."""
    usage_access_granted: bool = False
    health_connect_available: bool = False
    health_connect_granted: bool = False
    activity_recognition_granted: bool = False
    notifications_granted: bool = False
    battery_optimization_exempt: bool = False
    last_checked: Optional[str] = None


class MobilePermissionsUpdateRequest(BaseModel):
    """Payload to report current permission grants from the Android client."""
    device_id: Optional[str] = None
    device_model: Optional[str] = None
    usage_access_granted: bool
    health_connect_available: bool = True
    health_connect_granted: bool
    activity_recognition_granted: bool = True
    notifications_granted: bool = True
    battery_optimization_exempt: bool = False


class MobileStatusResponse(BaseModel):
    """Device connection health and synchronization heartbeat."""
    connected: bool
    device_id: Optional[str] = None
    device_model: Optional[str] = None
    last_sync_timestamp: Optional[str] = None
    permissions: MobilePermissionsStatus
    pending_sync_count: int = 0
    auto_sync_enabled: bool = True
    server_time: str
    active_integrations: List[str] = Field(default_factory=list)


class MobileDailySummary(BaseModel):
    """Day summary showing collected metrics with source transparency."""
    date: str
    screen_time_hours: float
    screen_time_source: str
    sleep_hours: float
    sleep_source: str
    sleep_start_time: Optional[str] = None
    sleep_end_time: Optional[str] = None
    steps: int
    physical_activity_minutes: float
    activity_source: str
    workout_types: List[str] = Field(default_factory=list)
    study_hours: float
    study_source: str
    daily_spending: float
    monthly_allowance: float = 15000.0
    monthly_savings_estimate: float = 0.0
    habit_consistency_score: float
    lifestyle_score: float
    top_apps: List[AppUsageItem] = Field(default_factory=list)
    recent_study_sessions: List[StudySessionData] = Field(default_factory=list)
    last_sync_time: Optional[str] = None
    reliability_index: float = Field(100.0, description="Confidence score 0-100 based on verified automatic telemetry vs estimates")


class MobileSyncHistoryItem(BaseModel):
    """Individual audit log entry of a mobile synchronization event."""
    sync_id: str
    date: str
    timestamp: str
    device_id: Optional[str] = None
    device_model: Optional[str] = None
    sync_mode: str
    records_updated: List[str]
    status: str = "success"
    error: Optional[str] = None


class RoutineConsistencyResponse(BaseModel):
    """Daily routine, sleep schedule, active hours, and focus consistency metrics."""
    days_analyzed: int = 0
    avg_wake_time: Optional[str] = None
    avg_bedtime: Optional[str] = None
    daily_routine_consistency: float = 0.0
    sleep_schedule_consistency: float = 0.0
    avg_active_hours: float = 0.0
    focus_session_consistency: float = 0.0
    data_note: str = "Calculated exclusively from verified available telemetry and logged sessions."



