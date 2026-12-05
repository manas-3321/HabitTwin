import ApiService from './ApiService';
import StorageService from './StorageService';
import { API_CONFIG } from '../config/apiConfig';

class StudyTimerService {
  constructor() {
    this.state = 'IDLE'; // 'IDLE' | 'RUNNING' | 'PAUSED' | 'BREAK'
    this.mode = 'pomodoro'; // 'pomodoro' (25m) | 'deep_work' (open) | 'long_pomodoro' (50m)
    this.subject = 'General Study';
    this.startTime = null;
    this.elapsedSeconds = 0;
    this.targetDurationSeconds = 25 * 60;
    this.intervalHandle = null;
    this.listeners = new Set();
    this.distractionsCount = 0;
  }

  addListener(listener) {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  }

  notify() {
    const snapshot = this.getSnapshot();
    this.listeners.forEach((l) => {
      try {
        l(snapshot);
      } catch (e) {
        console.warn('Timer listener error:', e);
      }
    });
  }

  getSnapshot() {
    const remaining = Math.max(0, this.targetDurationSeconds - this.elapsedSeconds);
    return {
      state: this.state,
      mode: this.mode,
      subject: this.subject,
      elapsedSeconds: this.elapsedSeconds,
      remainingSeconds: remaining,
      targetDurationSeconds: this.targetDurationSeconds,
      progress: this.targetDurationSeconds > 0 ? Math.min(1.0, this.elapsedSeconds / this.targetDurationSeconds) : 0,
      distractionsCount: this.distractionsCount,
    };
  }

  startSession(subject = 'General Study', mode = 'pomodoro') {
    if (this.state === 'RUNNING') return;

    this.subject = subject;
    this.mode = mode;
    this.elapsedSeconds = 0;
    this.distractionsCount = 0;
    this.startTime = new Date().toISOString();

    if (mode === 'pomodoro') {
      this.targetDurationSeconds = 25 * 60;
    } else if (mode === 'long_pomodoro') {
      this.targetDurationSeconds = 50 * 60;
    } else {
      // deep_work open ended: target 60m initially
      this.targetDurationSeconds = 60 * 60;
    }

    this.state = 'RUNNING';
    this.startTicker();
    this.notify();
  }

  startTicker() {
    if (this.intervalHandle) clearInterval(this.intervalHandle);
    this.intervalHandle = setInterval(() => {
      this.elapsedSeconds += 1;
      if (this.mode !== 'deep_work' && this.elapsedSeconds >= this.targetDurationSeconds) {
        this.completeSession('Interval timer finished');
      } else {
        this.notify();
      }
    }, 1000);
  }

  pauseSession() {
    if (this.state !== 'RUNNING') return;
    if (this.intervalHandle) clearInterval(this.intervalHandle);
    this.state = 'PAUSED';
    this.notify();
  }

  resumeSession() {
    if (this.state !== 'PAUSED') return;
    this.state = 'RUNNING';
    this.startTicker();
    this.notify();
  }

  async completeSession(notes = '') {
    if (this.intervalHandle) clearInterval(this.intervalHandle);
    const durationMinutes = Math.max(1.0, Math.round((this.elapsedSeconds / 60.0) * 10.0) / 10.0);
    const endTime = new Date().toISOString();

    const sessionPayload = {
      start_time: this.startTime || endTime,
      end_time: endTime,
      duration_minutes: durationMinutes,
      subject: this.subject,
      timer_mode: this.mode,
      completed: true,
      notes: notes || 'Productive focus sprint',
      distraction_apps_opened: this.distractionsCount,
      data_source: 'TRACKED_FOCUS_SESSION',
    };

    // Reset timer
    this.state = 'IDLE';
    this.elapsedSeconds = 0;
    this.notify();

    // Persist locally
    const sessions = (await StorageService.getItem(API_CONFIG.storageKeys.SAVED_STUDY_SESSIONS)) || [];
    sessions.unshift(sessionPayload);
    await StorageService.setItem(API_CONFIG.storageKeys.SAVED_STUDY_SESSIONS, sessions.slice(0, 50));

    // Upload to HabitTwin backend
    try {
      await ApiService.recordStudySession(sessionPayload);
    } catch (err) {
      console.warn('Failed to upload study session immediately, cached locally:', err);
    }

    return sessionPayload;
  }

  cancelSession() {
    if (this.intervalHandle) clearInterval(this.intervalHandle);
    this.state = 'IDLE';
    this.elapsedSeconds = 0;
    this.notify();
  }

  recordDistraction() {
    this.distractionsCount += 1;
    this.notify();
  }

  async getSessionHistory() {
    const local = (await StorageService.getItem(API_CONFIG.storageKeys.SAVED_STUDY_SESSIONS)) || [];
    return Array.isArray(local) ? local : [];
  }
}

export default new StudyTimerService();
