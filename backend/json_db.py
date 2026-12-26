"""
HabitTwin JSON Database Engine
Stores, queries, and updates all daily habit logs in a transparent, human-readable JSON file.
Replaces binary SQLite with lightweight, local JSON persistence.
"""

import json
import os
import threading
from datetime import datetime
from typing import List, Optional, Dict, Any

JSON_FILE_PATH = os.path.join(os.path.dirname(__file__), "habittwin_data.json")
_lock = threading.Lock()


class HabitLogRecord:
    """Represents a single habit log entry with property access matching ORM models."""
    def __init__(self, **kwargs):
        self.id = int(kwargs.get("id", 0))
        self.date = str(kwargs.get("date", ""))
        self.sleep_hours = float(kwargs.get("sleep_hours", 7.0))
        self.screen_time_hours = float(kwargs.get("screen_time_hours", 4.0))
        self.physical_activity_minutes = float(kwargs.get("physical_activity_minutes", 30.0))
        self.study_hours = float(kwargs.get("study_hours", 3.0))
        self.spending_food = float(kwargs.get("spending_food", 150.0))
        self.spending_entertainment = float(kwargs.get("spending_entertainment", 50.0))
        self.spending_study = float(kwargs.get("spending_study", 0.0))
        self.spending_shopping = float(kwargs.get("spending_shopping", 0.0))
        self.spending_misc = float(kwargs.get("spending_misc", 0.0))
        self.study_mode = str(kwargs.get("study_mode", "regular") or "regular")
        self.mental_mood = str(kwargs.get("mental_mood", "balanced") or "balanced")
        self.notes = str(kwargs.get("notes", "") or "")
        self.created_at = kwargs.get("created_at") or datetime.utcnow().isoformat()
        self.updated_at = kwargs.get("updated_at") or datetime.utcnow().isoformat()

    @property
    def total_spending(self) -> float:
        """Computes sum of all spending categories."""
        return round(
            (self.spending_food or 0.0)
            + (self.spending_entertainment or 0.0)
            + (self.spending_study or 0.0)
            + (self.spending_shopping or 0.0)
            + (self.spending_misc or 0.0),
            2
        )

    def to_dict(self) -> Dict[str, Any]:
        """Serializes record to plain dictionary."""
        return {
            "id": self.id,
            "date": self.date,
            "sleep_hours": self.sleep_hours,
            "screen_time_hours": self.screen_time_hours,
            "physical_activity_minutes": self.physical_activity_minutes,
            "study_hours": self.study_hours,
            "spending_food": self.spending_food,
            "spending_entertainment": self.spending_entertainment,
            "spending_study": self.spending_study,
            "spending_shopping": self.spending_shopping,
            "spending_misc": self.spending_misc,
            "study_mode": self.study_mode,
            "mental_mood": self.mental_mood,
            "notes": self.notes,
            "total_spending": self.total_spending,
            "created_at": self.created_at,
            "updated_at": self.updated_at,
        }


class JsonHabitDB:
    """Thread-safe JSON document store for HabitTwin."""

    def __init__(self, filepath: str = JSON_FILE_PATH):
        self.filepath = filepath
        self._ensure_file()

    def _ensure_file(self):
        with _lock:
            if not os.path.exists(self.filepath):
                migrated = self._migrate_from_sqlite_if_available()
                if not migrated:
                    with open(self.filepath, "w", encoding="utf-8") as f:
                        json.dump([], f, indent=2)

    def _migrate_from_sqlite_if_available(self) -> bool:
        db_path = os.path.join(os.path.dirname(self.filepath), "habittwin.db")
        if not os.path.exists(db_path):
            return False
        try:
            import sqlite3
            conn = sqlite3.connect(db_path)
            conn.row_factory = sqlite3.Row
            cursor = conn.cursor()
            cursor.execute("SELECT name FROM sqlite_master WHERE type='table' AND name='habit_logs'")
            if not cursor.fetchone():
                conn.close()
                return False
            cursor.execute("SELECT * FROM habit_logs ORDER BY date ASC")
            rows = cursor.fetchall()
            if not rows:
                conn.close()
                return False
            records = []
            for r in rows:
                row_dict = dict(r)
                records.append(HabitLogRecord(**row_dict).to_dict())
            conn.close()
            with open(self.filepath, "w", encoding="utf-8") as f:
                json.dump(records, f, indent=2)
            print(f"[JSON DB] Successfully migrated {len(records)} records from SQLite to {self.filepath}")
            return True
        except Exception as e:
            print(f"[JSON DB] Migration note: {e}")
            return False

    def _read_data(self) -> List[dict]:
        with _lock:
            if not os.path.exists(self.filepath):
                return []
            try:
                with open(self.filepath, "r", encoding="utf-8") as f:
                    return json.load(f)
            except Exception:
                return []

    def _write_data(self, data: List[dict]):
        with _lock:
            temp_path = f"{self.filepath}.tmp"
            with open(temp_path, "w", encoding="utf-8") as f:
                json.dump(data, f, indent=2)
            os.replace(temp_path, self.filepath)

    def get_all(self, limit: Optional[int] = None) -> List[HabitLogRecord]:
        raw_list = self._read_data()
        records = [HabitLogRecord(**item) for item in raw_list]
        records.sort(key=lambda x: x.date, reverse=True)
        if limit:
            return records[:limit]
        return records

    def get_by_id(self, log_id: int) -> Optional[HabitLogRecord]:
        raw_list = self._read_data()
        for item in raw_list:
            if item.get("id") == log_id:
                return HabitLogRecord(**item)
        return None

    def get_by_date(self, date_str: str) -> Optional[HabitLogRecord]:
        raw_list = self._read_data()
        for item in raw_list:
            if item.get("date") == date_str:
                return HabitLogRecord(**item)
        return None

    def upsert(self, data: dict) -> HabitLogRecord:
        raw_list = self._read_data()
        target_date = str(data.get("date", "")).split("T")[0]
        data["date"] = target_date
        now_str = datetime.utcnow().isoformat()

        # Anti-spam constraint: strictly enforce at most 1 log per calendar date
        existing_item = None
        max_id = 0
        cleaned_list = []
        for item in raw_list:
            item_id = item.get("id", 0)
            if item_id > max_id:
                max_id = item_id
            if item.get("date") == target_date:
                if existing_item is None:
                    existing_item = dict(item)
                # Any existing duplicate entries for this date are purged here
            else:
                cleaned_list.append(item)

        if existing_item is not None:
            # Overwrite existing record for this date cleanly
            for k, v in data.items():
                if v is not None:
                    existing_item[k] = v
            existing_item["updated_at"] = now_str
            record = HabitLogRecord(**existing_item)
            cleaned_list.append(record.to_dict())
        else:
            new_id = max_id + 1
            payload = dict(data)
            payload["id"] = new_id
            payload["created_at"] = now_str
            payload["updated_at"] = now_str
            record = HabitLogRecord(**payload)
            cleaned_list.append(record.to_dict())

        # Keep chronological order
        cleaned_list.sort(key=lambda x: x.get("date", ""))
        self._write_data(cleaned_list)
        return record

    def update(self, log_id: int, updates: dict) -> Optional[HabitLogRecord]:
        raw_list = self._read_data()
        now_str = datetime.utcnow().isoformat()
        for idx, item in enumerate(raw_list):
            if item.get("id") == log_id:
                for k, v in updates.items():
                    if v is not None:
                        item[k] = v
                item["updated_at"] = now_str
                record = HabitLogRecord(**item)
                raw_list[idx] = record.to_dict()
                self._write_data(raw_list)
                return record
        return None

    def delete(self, log_id: int) -> bool:
        raw_list = self._read_data()
        initial_len = len(raw_list)
        raw_list = [item for item in raw_list if item.get("id") != log_id]
        if len(raw_list) < initial_len:
            self._write_data(raw_list)
            return True
        return False

    def clear(self) -> int:
        raw_list = self._read_data()
        count = len(raw_list)
        self._write_data([])
        return count

    def seed(self, sample_records: List[dict], overwrite: bool = True) -> int:
        if overwrite:
            raw_list = []
        else:
            raw_list = self._read_data()

        existing_dates = {item["date"] for item in raw_list if "date" in item}
        max_id = max([item.get("id", 0) for item in raw_list], default=0)
        now_str = datetime.utcnow().isoformat()

        for rec in sample_records:
            d = rec.get("date")
            if d not in existing_dates:
                max_id += 1
                rec_copy = dict(rec)
                rec_copy["id"] = max_id
                rec_copy["created_at"] = now_str
                rec_copy["updated_at"] = now_str
                raw_list.append(HabitLogRecord(**rec_copy).to_dict())
                existing_dates.add(d)

        self._write_data(raw_list)
        return len(sample_records)


# Global singleton instance
json_db = JsonHabitDB()


def get_db() -> JsonHabitDB:
    """Dependency provider for FastAPI route endpoints."""
    return json_db


# =====================================================================
# 2. User Accounts Document Store
# =====================================================================

USER_FILE_PATH = os.path.join(os.path.dirname(__file__), "habittwin_users.json")
_user_lock = threading.Lock()


class UserRecord:
    """Represents a registered user account."""
    def __init__(self, **kwargs):
        self.id = int(kwargs.get("id", 0))
        self.email = str(kwargs.get("email", "")).strip().lower()
        self.name = str(kwargs.get("name", "Student")).strip()
        self.password_hash = str(kwargs.get("password_hash", ""))
        self.current_streak = int(kwargs.get("current_streak", 0))
        self.best_streak = int(kwargs.get("best_streak", 0))
        self.streak_freezes_available = int(kwargs.get("streak_freezes_available", 2))
        self.streak_freezes_used = list(kwargs.get("streak_freezes_used", []))
        self.cert_6m_sent = bool(kwargs.get("cert_6m_sent", False))
        self.cert_6m_sent_at = kwargs.get("cert_6m_sent_at")
        self.cert_sent_to_email = kwargs.get("cert_sent_to_email")
        self.claimed_rewards = list(kwargs.get("claimed_rewards", []))
        self.created_at = kwargs.get("created_at") or datetime.utcnow().isoformat()
        self.updated_at = kwargs.get("updated_at") or datetime.utcnow().isoformat()

    def to_dict(self, include_sensitive: bool = False) -> Dict[str, Any]:
        data = {
            "id": self.id,
            "email": self.email,
            "name": self.name,
            "current_streak": self.current_streak,
            "best_streak": self.best_streak,
            "streak_freezes_available": self.streak_freezes_available,
            "streak_freezes_used": self.streak_freezes_used,
            "cert_6m_sent": self.cert_6m_sent,
            "cert_6m_sent_at": self.cert_6m_sent_at,
            "cert_sent_to_email": self.cert_sent_to_email,
            "claimed_rewards": self.claimed_rewards,
            "created_at": self.created_at,
            "updated_at": self.updated_at,
        }
        if include_sensitive:
            data["password_hash"] = self.password_hash
        return data


class JsonUserDB:
    """Thread-safe JSON document store for registered users."""
    def __init__(self, filepath: str = USER_FILE_PATH):
        self.filepath = filepath
        self._ensure_file()

    def _ensure_file(self):
        with _user_lock:
            if not os.path.exists(self.filepath):
                with open(self.filepath, "w", encoding="utf-8") as f:
                    json.dump([], f, indent=2)

    def _read_data(self) -> List[dict]:
        with _user_lock:
            if not os.path.exists(self.filepath):
                return []
            try:
                with open(self.filepath, "r", encoding="utf-8") as f:
                    return json.load(f)
            except Exception:
                return []

    def _write_data(self, data: List[dict]):
        with _user_lock:
            temp_path = f"{self.filepath}.tmp"
            with open(temp_path, "w", encoding="utf-8") as f:
                json.dump(data, f, indent=2)
            os.replace(temp_path, self.filepath)

    def get_by_email(self, email: str) -> Optional[UserRecord]:
        clean = str(email).strip().lower()
        for item in self._read_data():
            if item.get("email", "").strip().lower() == clean:
                return UserRecord(**item)
        return None

    def get_by_id(self, user_id: int) -> Optional[UserRecord]:
        for item in self._read_data():
            if item.get("id") == user_id:
                return UserRecord(**item)
        return None

    def create_user(self, name: str, email: str, password_hash: str) -> UserRecord:
        clean_email = str(email).strip().lower()
        clean_name = str(name).strip() or "Student"
        users = self._read_data()
        for item in users:
            if item.get("email", "").strip().lower() == clean_email:
                raise ValueError("An account with this email already exists.")
        new_id = max([item.get("id", 0) for item in users], default=0) + 1
        now_str = datetime.utcnow().isoformat()
        user_dict = {
            "id": new_id,
            "name": clean_name,
            "email": clean_email,
            "password_hash": password_hash,
            "current_streak": 0,
            "best_streak": 0,
            "cert_6m_sent": False,
            "cert_6m_sent_at": None,
            "cert_sent_to_email": None,
            "claimed_rewards": [],
            "created_at": now_str,
            "updated_at": now_str,
        }
        users.append(user_dict)
        self._write_data(users)
        return UserRecord(**user_dict)

    def update_user(self, user_id: int, updates: dict) -> Optional[UserRecord]:
        users = self._read_data()
        for i, item in enumerate(users):
            if item.get("id") == user_id:
                for k, v in updates.items():
                    item[k] = v
                item["updated_at"] = datetime.utcnow().isoformat()
                users[i] = item
                self._write_data(users)
                return UserRecord(**item)
        return None


user_db = JsonUserDB()


def get_user_db() -> JsonUserDB:
    return user_db


# =====================================================================
# 3. Mobile Telemetry, WorkManager Sync & Study Store
# =====================================================================

MOBILE_SYNC_PATH = os.path.join(os.path.dirname(__file__), "habittwin_mobile_sync.json")
STUDY_SESSIONS_PATH = os.path.join(os.path.dirname(__file__), "habittwin_study_sessions.json")
MOBILE_DEVICES_PATH = os.path.join(os.path.dirname(__file__), "habittwin_mobile_devices.json")
_mobile_lock = threading.RLock()


class JsonMobileDB:
    """Thread-safe document store for smartphone telemetry and synchronization."""

    def __init__(self):
        self._ensure_files()

    def _ensure_files(self):
        with _mobile_lock:
            for path in [MOBILE_SYNC_PATH, STUDY_SESSIONS_PATH, MOBILE_DEVICES_PATH]:
                if not os.path.exists(path):
                    with open(path, "w", encoding="utf-8") as f:
                        json.dump([], f, indent=2)

    def _read_file(self, path: str) -> List[dict]:
        with _mobile_lock:
            if not os.path.exists(path):
                return []
            try:
                with open(path, "r", encoding="utf-8") as f:
                    return json.load(f)
            except Exception:
                return []

    def _write_file(self, path: str, data: List[dict]):
        with _mobile_lock:
            temp = f"{path}.tmp"
            with open(temp, "w", encoding="utf-8") as f:
                json.dump(data, f, indent=2)
            os.replace(temp, path)

    # --- Device & Permission Management ---
    def get_device_info(self, user_id: int) -> dict:
        devices = self._read_file(MOBILE_DEVICES_PATH)
        for d in devices:
            if d.get("user_id") == user_id:
                return d
        # Default unconfigured device
        return {
            "user_id": user_id,
            "connected": False,
            "device_id": None,
            "device_model": None,
            "last_sync_timestamp": None,
            "permissions": {
                "usage_access_granted": False,
                "health_connect_available": True,
                "health_connect_granted": False,
                "activity_recognition_granted": False,
                "notifications_granted": False,
                "battery_optimization_exempt": False,
                "last_checked": None,
            },
            "pending_sync_count": 0,
            "auto_sync_enabled": True,
        }

    def update_device_permissions(self, user_id: int, perms_data: dict) -> dict:
        devices = self._read_file(MOBILE_DEVICES_PATH)
        found = False
        now_str = datetime.utcnow().isoformat()
        res = None
        for i, d in enumerate(devices):
            if d.get("user_id") == user_id:
                d["connected"] = True
                if perms_data.get("device_id"):
                    d["device_id"] = perms_data["device_id"]
                if perms_data.get("device_model"):
                    d["device_model"] = perms_data["device_model"]
                d["permissions"] = {
                    "usage_access_granted": bool(perms_data.get("usage_access_granted", False)),
                    "health_connect_available": bool(perms_data.get("health_connect_available", True)),
                    "health_connect_granted": bool(perms_data.get("health_connect_granted", False)),
                    "activity_recognition_granted": bool(perms_data.get("activity_recognition_granted", False)),
                    "notifications_granted": bool(perms_data.get("notifications_granted", False)),
                    "battery_optimization_exempt": bool(perms_data.get("battery_optimization_exempt", False)),
                    "last_checked": now_str,
                }
                d["updated_at"] = now_str
                devices[i] = d
                res = d
                found = True
                break

        if not found:
            res = {
                "user_id": user_id,
                "connected": True,
                "device_id": perms_data.get("device_id"),
                "device_model": perms_data.get("device_model"),
                "last_sync_timestamp": None,
                "permissions": {
                    "usage_access_granted": bool(perms_data.get("usage_access_granted", False)),
                    "health_connect_available": bool(perms_data.get("health_connect_available", True)),
                    "health_connect_granted": bool(perms_data.get("health_connect_granted", False)),
                    "activity_recognition_granted": bool(perms_data.get("activity_recognition_granted", False)),
                    "notifications_granted": bool(perms_data.get("notifications_granted", False)),
                    "battery_optimization_exempt": bool(perms_data.get("battery_optimization_exempt", False)),
                    "last_checked": now_str,
                },
                "pending_sync_count": 0,
                "auto_sync_enabled": True,
                "created_at": now_str,
                "updated_at": now_str,
            }
            devices.append(res)

        self._write_file(MOBILE_DEVICES_PATH, devices)
        return res

    # --- Study Session Management ---
    def save_study_session(self, user_id: int, session_data: dict) -> dict:
        import uuid
        sessions = self._read_file(STUDY_SESSIONS_PATH)
        start_time = str(session_data.get("start_time", ""))
        subject = str(session_data.get("subject", "General Study"))
        duration = float(session_data.get("duration_minutes", 0.0))

        # Prevent duplicate session insertion on offline sync retries
        for existing in sessions:
            if (
                existing.get("user_id") == user_id
                and existing.get("start_time") == start_time
                and existing.get("subject") == subject
                and abs(float(existing.get("duration_minutes", 0.0)) - duration) < 0.01
            ):
                return existing

        sess_id = session_data.get("id") or f"sess_{uuid.uuid4().hex[:10]}"
        now_str = datetime.utcnow().isoformat()
        record = {
            "id": sess_id,
            "user_id": user_id,
            "start_time": start_time or now_str,
            "end_time": session_data.get("end_time", now_str),
            "duration_minutes": duration,
            "subject": subject,
            "timer_mode": session_data.get("timer_mode", "pomodoro"),
            "completed": bool(session_data.get("completed", True)),
            "notes": session_data.get("notes", ""),
            "distraction_apps_opened": int(session_data.get("distraction_apps_opened", 0)),
            "data_source": "TRACKED_FOCUS_SESSION",
            "created_at": now_str,
        }
        sessions.append(record)
        self._write_file(STUDY_SESSIONS_PATH, sessions)

        # Update daily habit log's study hours for this date
        session_date = str(record["start_time"]).split("T")[0]
        self._update_daily_study_from_sessions(session_date, user_id)

        return record

    def get_study_sessions(self, user_id: int, target_date: Optional[str] = None) -> List[dict]:
        sessions = self._read_file(STUDY_SESSIONS_PATH)
        user_sessions = [s for s in sessions if s.get("user_id") in (user_id, 0, None)]
        if target_date:
            clean_date = target_date.split("T")[0]
            user_sessions = [s for s in user_sessions if str(s.get("start_time", "")).startswith(clean_date)]
        user_sessions.sort(key=lambda s: s.get("start_time", ""), reverse=True)
        return user_sessions

    def delete_study_session(self, user_id: int, session_id: str) -> bool:
        sessions = self._read_file(STUDY_SESSIONS_PATH)
        target_session = None
        remaining = []
        for s in sessions:
            if s.get("id") == session_id and s.get("user_id") in (user_id, 0, None):
                target_session = s
            else:
                remaining.append(s)

        if not target_session:
            return False

        self._write_file(STUDY_SESSIONS_PATH, remaining)
        session_date = str(target_session.get("start_time", "")).split("T")[0]
        if session_date:
            self._update_daily_study_from_sessions(session_date, user_id)
        return True

    def _update_daily_study_from_sessions(self, date_str: str, user_id: int):
        all_for_day = self.get_study_sessions(user_id, date_str)
        total_minutes = sum([float(s.get("duration_minutes", 0.0)) for s in all_for_day])
        total_hours = round(total_minutes / 60.0, 2)

        existing = json_db.get_by_date(date_str)
        if existing:
            # Upsert updated study hours
            data = existing.to_dict()
            data["study_hours"] = total_hours
            json_db.upsert(data)
        else:
            json_db.upsert({
                "date": date_str,
                "study_hours": total_hours,
                "sleep_hours": 7.0,
                "screen_time_hours": 4.0,
                "physical_activity_minutes": 30.0,
            })

    # --- Telemetry Sync Engine ---
    def process_sync(self, user_id: int, payload: dict) -> dict:
        import uuid
        sync_records = self._read_file(MOBILE_SYNC_PATH)
        now_str = datetime.utcnow().isoformat()
        sync_id = f"sync_{uuid.uuid4().hex[:12]}"
        target_date = str(payload.get("date", "")).split("T")[0] or datetime.utcnow().date().isoformat()
        client_ts = payload.get("client_timestamp")
        device_id = payload.get("device_id")

        # Idempotent retry guard for identical offline-catchup packets
        if client_ts:
            for existing_sync in reversed(sync_records[-50:]):
                if (
                    existing_sync.get("user_id") == user_id
                    and existing_sync.get("date") == target_date
                    and existing_sync.get("client_timestamp") == client_ts
                    and existing_sync.get("device_id") == device_id
                ):
                    existing_log = json_db.get_by_date(target_date)
                    return {
                        "sync_id": existing_sync.get("sync_id"),
                        "status": "deduplicated",
                        "date": target_date,
                        "timestamp": existing_sync.get("timestamp"),
                        "records_updated": existing_sync.get("records_updated", []),
                        "habit_log": existing_log.to_dict() if existing_log else None,
                    }

        records_updated = []

        # 1. Study Sessions in payload
        incoming_sessions = payload.get("study_sessions") or []
        for s in incoming_sessions:
            self.save_study_session(user_id, s)
            if "study_sessions" not in records_updated:
                records_updated.append("study_sessions")

        # 2. Existing daily log or baseline
        existing_log = json_db.get_by_date(target_date)
        habit_dict = existing_log.to_dict() if existing_log else {
            "date": target_date,
            "sleep_hours": 7.0,
            "screen_time_hours": 4.0,
            "physical_activity_minutes": 30.0,
            "study_hours": 0.0,
            "spending_food": 0.0,
            "spending_entertainment": 0.0,
            "spending_study": 0.0,
            "spending_shopping": 0.0,
            "spending_misc": 0.0,
            "study_mode": "regular",
            "mental_mood": "balanced",
            "notes": "",
        }

        # 3. Screen Time from UsageStatsManager
        screen_data = payload.get("screen_time")
        if screen_data:
            hrs = float(screen_data.get("total_screen_time_hours", 0.0))
            if hrs >= 0.0:
                habit_dict["screen_time_hours"] = round(hrs, 2)
                records_updated.append("screen_time")

        # 4. Sleep from Health Connect
        sleep_data = payload.get("sleep")
        if sleep_data:
            s_hrs = float(sleep_data.get("duration_hours", 0.0))
            if s_hrs > 0.0:
                habit_dict["sleep_hours"] = round(s_hrs, 2)
                records_updated.append("sleep")

        # 5. Activity from Health Connect
        act_data = payload.get("activity")
        if act_data:
            act_mins = float(act_data.get("active_duration_minutes", 0.0))
            if act_mins > 0.0:
                habit_dict["physical_activity_minutes"] = round(act_mins, 1)
                records_updated.append("physical_activity")
            elif act_data.get("steps", 0) > 0:
                # Estimate active minutes from steps (~100 steps/min) if active duration not directly recorded
                steps = int(act_data["steps"])
                est_mins = min(360.0, round(steps / 100.0, 1))
                habit_dict["physical_activity_minutes"] = max(habit_dict.get("physical_activity_minutes", 0.0), est_mins)
                records_updated.append("steps_activity")

        # 6. Study Sessions Aggregation for the day
        todays_sessions = self.get_study_sessions(user_id, target_date)
        if todays_sessions:
            total_mins = sum([float(s.get("duration_minutes", 0.0)) for s in todays_sessions])
            habit_dict["study_hours"] = round(total_mins / 60.0, 2)
            if "study_sessions" not in records_updated:
                records_updated.append("study_hours")

        # 7. Financial entry if provided
        fin_data = payload.get("financial")
        if fin_data:
            for k in ["spending_food", "spending_entertainment", "spending_study", "spending_shopping", "spending_misc"]:
                if fin_data.get(k) is not None:
                    habit_dict[k] = float(fin_data[k])
            records_updated.append("financial_spending")

        # Append source tag into notes if not already tagged
        notes = habit_dict.get("notes") or ""
        tag = f"[Mobile Telemetry Synced {now_str[:16]}]"
        if tag not in notes:
            habit_dict["notes"] = f"{notes} {tag}".strip()

        # Upsert cleanly to json_db
        saved_log = json_db.upsert(habit_dict)

        # Record sync event in mobile sync audit log
        sync_record = {
            "sync_id": sync_id,
            "user_id": user_id,
            "date": target_date,
            "timestamp": now_str,
            "client_timestamp": client_ts,
            "device_id": device_id,
            "device_model": payload.get("device_model"),
            "sync_mode": payload.get("sync_mode", "auto_background"),
            "records_updated": records_updated,
            "screen_time": screen_data,
            "sleep": sleep_data,
            "activity": act_data,
            "financial": fin_data,
            "status": "success",
        }
        sync_records.append(sync_record)
        # Keep last 500 sync events
        if len(sync_records) > 500:
            sync_records = sync_records[-500:]
        self._write_file(MOBILE_SYNC_PATH, sync_records)

        # Update device last sync
        devices = self._read_file(MOBILE_DEVICES_PATH)
        for i, d in enumerate(devices):
            if d.get("user_id") == user_id:
                d["connected"] = True
                d["last_sync_timestamp"] = now_str
                if payload.get("device_id"):
                    d["device_id"] = payload["device_id"]
                if payload.get("device_model"):
                    d["device_model"] = payload["device_model"]
                if fin_data and fin_data.get("monthly_allowance") is not None:
                    d["monthly_allowance"] = float(fin_data["monthly_allowance"])
                devices[i] = d
                break
        self._write_file(MOBILE_DEVICES_PATH, devices)

        return {
            "sync_id": sync_id,
            "status": "success",
            "date": target_date,
            "timestamp": now_str,
            "records_updated": records_updated,
            "habit_log": saved_log.to_dict(),
        }

    def get_sync_history(self, user_id: int, limit: int = 50) -> List[dict]:
        sync_records = self._read_file(MOBILE_SYNC_PATH)
        user_syncs = [s for s in sync_records if s.get("user_id") in (user_id, 0, None)]
        user_syncs.sort(key=lambda s: s.get("timestamp", ""), reverse=True)
        return user_syncs[:limit]

    def get_latest_sync(self, user_id: int) -> Optional[dict]:
        history = self.get_sync_history(user_id, limit=1)
        return history[0] if history else None

    def get_daily_summary(self, user_id: int, target_date: str) -> dict:
        clean_date = target_date.split("T")[0]
        log = json_db.get_by_date(clean_date)

        # Find latest sync for this date to extract app usage and breakdown
        sync_records = self._read_file(MOBILE_SYNC_PATH)
        matching_sync = None
        for s in reversed(sync_records):
            if s.get("date") == clean_date and s.get("user_id") in (user_id, 0, None):
                matching_sync = s
                break

        screen_data = matching_sync.get("screen_time") if matching_sync else None
        sleep_data = matching_sync.get("sleep") if matching_sync else None
        act_data = matching_sync.get("activity") if matching_sync else None

        screen_hours = float(log.screen_time_hours) if log else (screen_data.get("total_screen_time_hours", 4.0) if screen_data else 4.0)
        sleep_hours = float(log.sleep_hours) if log else (sleep_data.get("duration_hours", 7.0) if sleep_data else 7.0)
        activity_mins = float(log.physical_activity_minutes) if log else (act_data.get("active_duration_minutes", 30.0) if act_data else 30.0)
        study_hours = float(log.study_hours) if log else 0.0
        daily_spending = float(log.total_spending) if log else 0.0

        top_apps = screen_data.get("app_usage", []) if screen_data else []
        steps = int(act_data.get("steps", 0)) if act_data else int(activity_mins * 100)

        screen_source = screen_data.get("data_source", "MANUAL_ENTRY") if screen_data else ("AUTOMATIC_USAGE_STATS" if log and "Mobile Telemetry" in (log.notes or "") else "MANUAL_ENTRY")
        sleep_source = sleep_data.get("data_source", "MANUAL_ENTRY") if sleep_data else ("AUTOMATIC_HEALTH_CONNECT" if log and "Mobile Telemetry" in (log.notes or "") else "MANUAL_ENTRY")
        activity_source = act_data.get("data_source", "MANUAL_ENTRY") if act_data else ("AUTOMATIC_HEALTH_CONNECT" if log and "Mobile Telemetry" in (log.notes or "") else "MANUAL_ENTRY")
        study_source = "TRACKED_FOCUS_SESSION" if study_hours > 0 else "MANUAL_ENTRY"

        # Reliability Index (0-100) based on verified automated telemetry
        verified_count = sum([
            1 if "AUTOMATIC" in screen_source else 0,
            1 if "AUTOMATIC" in sleep_source else 0,
            1 if "AUTOMATIC" in activity_source else 0,
            1 if study_source == "TRACKED_FOCUS_SESSION" else 0,
        ])
        reliability = round(40.0 + (verified_count * 15.0), 1)

        # Habit consistency & Lifestyle score
        all_logs = json_db.get_all(limit=30)
        from .analysis import analyze_behaviors
        consistency = analyze_behaviors(all_logs).summary.consistency_score if all_logs else 75.0

        study_sessions = self.get_study_sessions(user_id, clean_date)

        # Basic composite score
        lifestyle_score = round(min(100.0, max(20.0, (
            (min(sleep_hours, 8.5) / 8.0 * 25.0) +
            (max(0.0, 10.0 - screen_hours) / 10.0 * 25.0) +
            (min(activity_mins, 60.0) / 60.0 * 25.0) +
            (min(study_hours, 5.0) / 5.0 * 25.0)
        ))), 1)

        last_sync = matching_sync.get("timestamp") if matching_sync else None
        dev_info = self.get_device_info(user_id)
        monthly_allowance = float(dev_info.get("monthly_allowance", 15000.0))
        monthly_savings_est = round(monthly_allowance - (daily_spending * 30.0), 2)

        return {
            "date": clean_date,
            "screen_time_hours": screen_hours,
            "screen_time_source": screen_source,
            "sleep_hours": sleep_hours,
            "sleep_source": sleep_source,
            "sleep_start_time": sleep_data.get("start_time") if sleep_data else None,
            "sleep_end_time": sleep_data.get("end_time") if sleep_data else None,
            "steps": steps,
            "physical_activity_minutes": activity_mins,
            "activity_source": activity_source,
            "workout_types": act_data.get("workout_types", []) if act_data else [],
            "study_hours": study_hours,
            "study_source": study_source,
            "daily_spending": daily_spending,
            "monthly_allowance": monthly_allowance,
            "monthly_savings_estimate": monthly_savings_est,
            "habit_consistency_score": consistency,
            "lifestyle_score": lifestyle_score,
            "top_apps": top_apps,
            "recent_study_sessions": study_sessions,
            "last_sync_time": last_sync,
            "reliability_index": reliability,
        }

    def get_routine_consistency(self, user_id: int, days: int = 14) -> dict:
        """
        Calculates wake-up time, bedtime, routine consistency, sleep consistency,
        active hours, and focus-session consistency solely from recorded telemetry.
        """
        sync_records = [
            s for s in self._read_file(MOBILE_SYNC_PATH)
            if s.get("user_id") in (user_id, 0, None)
        ]
        recent_syncs = sync_records[-days:]

        bedtime_mins = []
        waketime_mins = []
        sleep_cons_scores = []
        active_hours_list = []

        for s in recent_syncs:
            sleep = s.get("sleep") or {}
            if sleep.get("start_time"):
                try:
                    dt = datetime.fromisoformat(str(sleep["start_time"]).replace("Z", "+00:00"))
                    m = dt.hour * 60 + dt.minute
                    if m < 720:
                        m += 1440  # post-midnight bedtime adjustment
                    bedtime_mins.append(m)
                except Exception:
                    pass
            if sleep.get("end_time"):
                try:
                    dt = datetime.fromisoformat(str(sleep["end_time"]).replace("Z", "+00:00"))
                    waketime_mins.append(dt.hour * 60 + dt.minute)
                except Exception:
                    pass
            if sleep.get("sleep_consistency_score") is not None:
                sleep_cons_scores.append(float(sleep["sleep_consistency_score"]))

            act = s.get("activity") or {}
            if act.get("active_duration_minutes") is not None:
                active_hours_list.append(float(act["active_duration_minutes"]) / 60.0)

        def _fmt_mins(avg_m: Optional[float]) -> Optional[str]:
            if avg_m is None:
                return None
            total = int(round(avg_m)) % 1440
            return f"{total // 60:02d}:{total % 60:02d}"

        avg_bed = _fmt_mins(sum(bedtime_mins) / len(bedtime_mins)) if bedtime_mins else None
        avg_wake = _fmt_mins(sum(waketime_mins) / len(waketime_mins)) if waketime_mins else None

        all_logs = json_db.get_all(limit=days)
        from .analysis import analyze_behaviors
        routine_cons = analyze_behaviors(all_logs).summary.consistency_score if all_logs else 0.0

        sleep_cons = round(sum(sleep_cons_scores) / len(sleep_cons_scores), 1) if sleep_cons_scores else routine_cons
        if active_hours_list:
            avg_active_hrs = round(sum(active_hours_list) / len(active_hours_list), 2)
        elif all_logs:
            logged_mins = [float(l.physical_activity_minutes) for l in all_logs if l.physical_activity_minutes is not None]
            avg_active_hrs = round((sum(logged_mins) / len(logged_mins)) / 60.0, 2) if logged_mins else 0.0
        else:
            avg_active_hrs = 0.0

        sessions = self.get_study_sessions(user_id)
        unique_focus_days = len({str(sess.get("start_time", "")).split("T")[0] for sess in sessions if sess.get("start_time")})
        focus_cons = round(min(100.0, (unique_focus_days / max(1, min(days, len(all_logs) or 1))) * 100.0), 1) if sessions else 0.0

        return {
            "days_analyzed": len(all_logs) if all_logs else len(recent_syncs),
            "avg_wake_time": avg_wake,
            "avg_bedtime": avg_bed,
            "daily_routine_consistency": round(routine_cons, 1),
            "sleep_schedule_consistency": sleep_cons,
            "avg_active_hours": avg_active_hrs,
            "focus_session_consistency": focus_cons,
            "data_note": "Calculated exclusively from verified available telemetry and logged sessions.",
        }

    def delete_user_mobile_data(self, user_id: int) -> dict:
        """Completely purges all mobile sync and study session records for user privacy."""
        with _mobile_lock:
            # Clean sync logs
            syncs = self._read_file(MOBILE_SYNC_PATH)
            new_syncs = [s for s in syncs if s.get("user_id") not in (user_id,)]
            self._write_file(MOBILE_SYNC_PATH, new_syncs)

            # Clean study sessions
            sess = self._read_file(STUDY_SESSIONS_PATH)
            new_sess = [s for s in sess if s.get("user_id") not in (user_id,)]
            self._write_file(STUDY_SESSIONS_PATH, new_sess)

            # Reset device connection
            devices = self._read_file(MOBILE_DEVICES_PATH)
            new_devices = [d for d in devices if d.get("user_id") not in (user_id,)]
            self._write_file(MOBILE_DEVICES_PATH, new_devices)

            return {"message": "All mobile synchronization and lifestyle telemetry data has been completely erased."}


mobile_db = JsonMobileDB()


def get_mobile_db() -> JsonMobileDB:
    return mobile_db

