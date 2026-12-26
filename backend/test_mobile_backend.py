"""
HabitTwin Mobile Backend Integration Test Suite
Verifies all new mobile endpoints, sync processing, permissions,
study sessions, AI insights, and predictive ML integration.
"""

from fastapi.testclient import TestClient
from backend.main import app
from datetime import datetime

client = TestClient(app)

def test_full_mobile_suite():
    print("\n=== HabitTwin Mobile Backend Automated Verification ===")
    
    # 1. Health check
    print("\n[1/8] Testing /api/health ...")
    res = client.get("/api/health")
    assert res.status_code == 200
    health_data = res.json()
    assert health_data.get("mobile_integration") is True
    assert "google_gemini" in health_data.get("supported_ai_engines", [])
    print(f"[OK] Health check passed: {health_data['service']}")

    # 2. Mobile status
    print("\n[2/8] Testing GET /api/mobile/status ...")
    res = client.get("/api/mobile/status")
    assert res.status_code == 200
    status_data = res.json()
    print(f"[OK] Mobile status: Connected={status_data['connected']}, Integrations={status_data['active_integrations']}")

    # 3. Mobile permissions update & check
    print("\n[3/8] Testing POST /api/mobile/permissions ...")
    perm_payload = {
        "device_id": "pixel_7_test_device",
        "device_model": "Google Pixel 7 Pro",
        "usage_access_granted": True,
        "health_connect_available": True,
        "health_connect_granted": True,
        "activity_recognition_granted": True,
        "notifications_granted": True,
        "battery_optimization_exempt": True
    }
    res = client.post("/api/mobile/permissions", json=perm_payload)
    assert res.status_code == 200
    perms = res.json()
    assert perms["usage_access_granted"] is True
    assert perms["health_connect_granted"] is True
    print("[OK] Permissions updated successfully:", perms)

    # 4. Study session creation
    print("\n[4/8] Testing POST /api/mobile/study-session ...")
    now_iso = datetime.utcnow().isoformat()
    study_payload = {
        "start_time": now_iso,
        "end_time": now_iso,
        "duration_minutes": 50.0,
        "subject": "Distributed Systems & Machine Learning",
        "timer_mode": "pomodoro",
        "completed": True,
        "notes": "Focused deep work sprint",
        "distraction_apps_opened": 0
    }
    res = client.post("/api/mobile/study-session", json=study_payload)
    assert res.status_code == 200
    study_res = res.json()
    assert study_res["duration_minutes"] == 50.0
    print(f"[OK] Study session recorded: {study_res['subject']} ({study_res['duration_minutes']} mins)")

    # 5. Mobile telemetry sync
    print("\n[5/8] Testing POST /api/mobile/sync ...")
    today = datetime.utcnow().date().isoformat()
    sync_payload = {
        "date": today,
        "device_id": "pixel_7_test_device",
        "device_model": "Google Pixel 7 Pro",
        "app_version": "2.0.0",
        "client_timestamp": now_iso,
        "screen_time": {
            "total_screen_time_hours": 4.2,
            "social_media_minutes": 45.0,
            "study_app_minutes": 110.0,
            "entertainment_minutes": 35.0,
            "most_used_app": "GitHub Mobile",
            "data_source": "AUTOMATIC_USAGE_STATS",
            "app_usage": [
                {
                    "package_name": "com.github.android",
                    "app_name": "GitHub Mobile",
                    "category": "productivity",
                    "usage_minutes": 75.0,
                    "launch_count": 8
                },
                {
                    "package_name": "com.instagram.android",
                    "app_name": "Instagram",
                    "category": "social_media",
                    "usage_minutes": 45.0,
                    "launch_count": 12
                },
                {
                    "package_name": "org.coursera.android",
                    "app_name": "Coursera",
                    "category": "education",
                    "usage_minutes": 35.0,
                    "launch_count": 2
                }
            ]
        },
        "sleep": {
            "start_time": f"{today}T23:30:00Z",
            "end_time": f"{today}T07:15:00Z",
            "duration_hours": 7.75,
            "sleep_sessions_count": 1,
            "sleep_consistency_score": 88.0,
            "data_source": "AUTOMATIC_HEALTH_CONNECT"
        },
        "activity": {
            "steps": 8420,
            "active_duration_minutes": 45.0,
            "calories_burned": 420.0,
            "distance_meters": 6200.0,
            "workout_types": ["Walking", "Evening Jog"],
            "data_source": "AUTOMATIC_HEALTH_CONNECT"
        },
        "financial": {
            "spending_food": 140.0,
            "spending_entertainment": 0.0,
            "spending_study": 30.0,
            "spending_shopping": 0.0,
            "spending_misc": 10.0
        },
        "sync_mode": "auto_background"
    }
    res = client.post("/api/mobile/sync", json=sync_payload)
    assert res.status_code == 200
    sync_res = res.json()
    assert sync_res["status"] == "success"
    print(f"[OK] Telemetry synced: ID={sync_res['sync_id']}, Updated={sync_res['records_updated']}")

    # 6. Mobile summary retrieval
    print("\n[6/8] Testing GET /api/mobile/summary ...")
    res = client.get(f"/api/mobile/summary?date={today}")
    assert res.status_code == 200
    summary = res.json()
    print(f"[OK] Daily Summary: Sleep={summary['sleep_hours']}h ({summary['sleep_source']}), "
          f"Screen={summary['screen_time_hours']}h ({summary['screen_time_source']}), "
          f"Steps={summary['steps']}, Study={summary['study_hours']}h, Reliability={summary['reliability_index']}%")
    assert summary["steps"] == 8420
    assert summary["sleep_hours"] == 7.75

    # 7. Mobile sync history
    print("\n[7/8] Testing GET /api/mobile/sync-history ...")
    res = client.get("/api/mobile/sync-history?limit=5")
    assert res.status_code == 200
    history = res.json()
    assert len(history) >= 1
    print(f"[OK] Sync history retrieved: {len(history)} sync events recorded.")

    # 8. Mobile AI insights (Gemini integration with fallback)
    print("\n[8/8] Testing POST /api/mobile/ai-insights ...")
    res = client.post(f"/api/mobile/ai-insights?date={today}")
    assert res.status_code == 200
    insights = res.json()
    print(f"[OK] AI Insights generated by: {insights.get('generated_by')}")
    print(f"     Status: {insights.get('digital_twin_status')}")
    print(f"     Summary: {insights.get('daily_summary')}")
    print(f"     Patterns: {insights.get('behavioral_patterns')}")
    print(f"     Recommendations: {insights.get('actionable_recommendations')}")

    print("\nALL MOBILE BACKEND INTEGRATION TESTS PASSED PERFECTLY!\n")


def test_study_session_list_and_delete():
    res = client.post("/api/mobile/study-session", json={
        "start_time": datetime.utcnow().isoformat(),
        "end_time": datetime.utcnow().isoformat(),
        "duration_minutes": 25.0,
        "subject": "Temporary Test Session",
        "timer_mode": "pomodoro",
    })
    assert res.status_code == 200
    sess_id = res.json()["id"]

    list_res = client.get("/api/mobile/study-sessions")
    assert list_res.status_code == 200
    assert any(s["id"] == sess_id for s in list_res.json())

    del_res = client.delete(f"/api/mobile/study-session/{sess_id}")
    assert del_res.status_code == 200
    assert del_res.json()["status"] == "deleted"


def test_routine_consistency_endpoint():
    res = client.get("/api/mobile/routine-consistency?days=14")
    assert res.status_code == 200
    data = res.json()
    assert "daily_routine_consistency" in data
    assert "sleep_schedule_consistency" in data
    assert "focus_session_consistency" in data
    assert data["avg_active_hours"] >= 0.0
    assert data["days_analyzed"] >= 0


def test_offline_catchup_deduplication():
    today = datetime.utcnow().date().isoformat()
    client_ts = f"{datetime.utcnow().isoformat()}Z"
    payload = {
        "date": today,
        "device_id": "dedup_test_device",
        "client_timestamp": client_ts,
        "sync_mode": "offline_catchup",
        "screen_time": {
            "total_screen_time_hours": 3.5,
            "data_source": "AUTOMATIC_USAGE_STATS",
        },
    }
    first = client.post("/api/mobile/sync", json=payload)
    assert first.status_code == 200
    assert first.json()["status"] == "success"

    second = client.post("/api/mobile/sync", json=payload)
    assert second.status_code == 200
    assert second.json()["status"] == "deduplicated"


def test_permission_revocation_handling():
    res = client.post("/api/mobile/permissions", json={
        "device_id": "revocation_test_device",
        "usage_access_granted": False,
        "health_connect_granted": False,
    })
    assert res.status_code == 200
    status_res = client.get("/api/mobile/status")
    assert status_res.status_code == 200
    active = status_res.json()["active_integrations"]
    assert "usage_stats_manager" not in active
    assert "health_connect" not in active


def test_invalid_date_rejected():
    bad_sync = client.post("/api/mobile/sync", json={"date": "not-a-date"})
    assert bad_sync.status_code == 422

    bad_summary = client.get("/api/mobile/summary?date=2026-99-99")
    assert bad_summary.status_code == 422


def test_prediction_missing_values_not_zero():
    from backend.json_db import HabitLogRecord
    from backend.predictive_engine import run_predictive_simulation

    sample_logs = [
        HabitLogRecord(date="2026-11-20", sleep_hours=8.0, screen_time_hours=4.0, physical_activity_minutes=40.0, study_hours=3.0),
        HabitLogRecord(date="2026-11-21", sleep_hours=0.0, screen_time_hours=4.0, physical_activity_minutes=40.0, study_hours=3.0),
    ]
    sim = run_predictive_simulation(sample_logs, horizon="6_months")
    assert sim.baseline_habits["sleep_hours"] == 8.0


def test_privacy_data_wipe_endpoint():
    res = client.delete("/api/mobile/data")
    assert res.status_code == 200
    assert "erased" in res.json()["message"].lower()

    history_res = client.get("/api/mobile/sync-history")
    assert history_res.status_code == 200
    assert history_res.json() == []


def test_habit_log_mode_mood_normalization():
    from backend.schemas import HabitLogCreate
    entry = HabitLogCreate(
        date="2026-12-26",
        sleep_hours=7.5,
        screen_time_hours=4.0,
        physical_activity_minutes=30.0,
        study_hours=3.0,
        study_mode="INVALID_MODE",
        mental_mood="UNKNOWN_MOOD",
    )
    assert entry.study_mode == "regular"
    assert entry.mental_mood == "balanced"


if __name__ == "__main__":
    test_full_mobile_suite()
    test_study_session_list_and_delete()
    test_routine_consistency_endpoint()
    test_offline_catchup_deduplication()
    test_permission_revocation_handling()
    test_invalid_date_rejected()
    test_prediction_missing_values_not_zero()
    test_privacy_data_wipe_endpoint()
    test_habit_log_mode_mood_normalization()
    print("[OK] All extended mobile verification checks passed!")
