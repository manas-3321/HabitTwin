import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  TextInput,
} from 'react-native';
import { COLORS } from '../context/ThemeContext';
import { useHabit } from '../context/HabitContext';
import StudyTimerService from '../services/StudyTimerService';
import SourceBadge from '../components/SourceBadge';
import { DEFAULT_SUBJECTS } from '../constants/categories';
import { formatDurationMinutes, formatShortTime } from '../utils/formatters';

export default function StudyTimerScreen() {
  const { dailySummary, refreshDailySummary } = useHabit();
  const [timerSnapshot, setTimerSnapshot] = useState(StudyTimerService.getSnapshot());
  const [selectedSubject, setSelectedSubject] = useState('Data Structures & Algorithms');
  const [customSubject, setCustomSubject] = useState('');
  const [notes, setNotes] = useState('');
  const [localSessions, setLocalSessions] = useState([]);

  useEffect(() => {
    const unsub = StudyTimerService.addListener((snap) => {
      setTimerSnapshot(snap);
    });
    loadSessions();
    return () => unsub();
  }, []);

  const loadSessions = async () => {
    const hist = await StudyTimerService.getSessionHistory();
    setLocalSessions(hist);
  };

  const formatTime = (totalSeconds) => {
    const mins = Math.floor(totalSeconds / 60);
    const secs = totalSeconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const handleStart = (mode) => {
    const subject = customSubject.trim() || selectedSubject;
    StudyTimerService.startSession(subject, mode);
  };

  const handlePause = () => {
    StudyTimerService.pauseSession();
  };

  const handleResume = () => {
    StudyTimerService.resumeSession();
  };

  const handleComplete = async () => {
    await StudyTimerService.completeSession(notes);
    setNotes('');
    await loadSessions();
    await refreshDailySummary();
  };

  const handleCancel = () => {
    StudyTimerService.cancelSession();
  };

  const isRunning = timerSnapshot.state === 'RUNNING';
  const isPaused = timerSnapshot.state === 'PAUSED';
  const isIdle = timerSnapshot.state === 'IDLE';

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      {/* Header Tag */}
      <View style={styles.header}>
        <View style={styles.badgeRow}>
          <Text style={styles.sectionTag}>SMART FOCUS ENGINE</Text>
          <SourceBadge source="TRACKED_FOCUS_SESSION" />
        </View>
        <Text style={styles.title}>Study Focus Session</Text>
        <Text style={styles.subtitle}>
          Track verified deep-work sprints with subject tagging to update your academic twin projection.
        </Text>
      </View>

      {/* Main Clock Circle */}
      <View style={styles.clockCard}>
        <View style={styles.clockCircle}>
          <Text style={styles.clockDigits}>
            {timerSnapshot.mode === 'deep_work'
              ? formatTime(timerSnapshot.elapsedSeconds)
              : formatTime(timerSnapshot.remainingSeconds)}
          </Text>
          <Text style={styles.clockModeLabel}>
            {timerSnapshot.mode === 'pomodoro'
              ? '25-MIN POMODORO'
              : timerSnapshot.mode === 'long_pomodoro'
              ? '50-MIN DEEP SPRINT'
              : 'OPEN STOPWATCH'}
          </Text>
        </View>

        <Text style={styles.currentSubject}>{timerSnapshot.subject || selectedSubject}</Text>

        {/* Action Controls */}
        <View style={styles.controlsRow}>
          {isIdle ? (
            <View style={styles.startRow}>
              <TouchableOpacity
                style={[styles.startBtn, styles.pomoBtn]}
                onPress={() => handleStart('pomodoro')}
                activeOpacity={0.8}
              >
                <Text style={styles.startBtnText}>▶ 25m Pomodoro</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[styles.startBtn, styles.sprintBtn]}
                onPress={() => handleStart('long_pomodoro')}
                activeOpacity={0.8}
              >
                <Text style={styles.startBtnText}>⚡ 50m Deep Sprint</Text>
              </TouchableOpacity>
            </View>
          ) : null}

          {isRunning ? (
            <View style={styles.activeRow}>
              <TouchableOpacity
                style={styles.pauseBtn}
                onPress={handlePause}
                activeOpacity={0.8}
              >
                <Text style={styles.controlBtnText}>⏸ Pause</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.finishBtn}
                onPress={handleComplete}
                activeOpacity={0.8}
              >
                <Text style={styles.controlBtnText}>✓ Finish & Save</Text>
              </TouchableOpacity>
            </View>
          ) : null}

          {isPaused ? (
            <View style={styles.activeRow}>
              <TouchableOpacity
                style={styles.resumeBtn}
                onPress={handleResume}
                activeOpacity={0.8}
              >
                <Text style={styles.controlBtnText}>▶ Resume</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.cancelBtn}
                onPress={handleCancel}
                activeOpacity={0.8}
              >
                <Text style={styles.controlBtnText}>✕ Cancel</Text>
              </TouchableOpacity>
            </View>
          ) : null}
        </View>
      </View>

      {/* Subject Selector (when idle) */}
      {isIdle ? (
        <View style={styles.card}>
          <Text style={styles.cardTitle}>Select Study Subject</Text>
          <View style={styles.subjectGrid}>
            {DEFAULT_SUBJECTS.map((sub) => {
              const active = selectedSubject === sub && !customSubject;
              return (
                <TouchableOpacity
                  key={sub}
                  style={[styles.subjectPill, active && styles.subjectPillActive]}
                  onPress={() => {
                    setSelectedSubject(sub);
                    setCustomSubject('');
                  }}
                  activeOpacity={0.7}
                >
                  <Text style={[styles.subjectText, active && styles.subjectTextActive]}>
                    {sub}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>

          <TextInput
            style={styles.customInput}
            placeholder="Or type custom subject (e.g. Physics Midterm)"
            placeholderTextColor={COLORS.textSubtle}
            value={customSubject}
            onChangeText={setCustomSubject}
          />
        </View>
      ) : (
        <View style={styles.card}>
          <Text style={styles.cardTitle}>Session Reflection Notes</Text>
          <TextInput
            style={styles.notesInput}
            placeholder="What concepts or problem sets did you conquer?"
            placeholderTextColor={COLORS.textSubtle}
            value={notes}
            onChangeText={setNotes}
            multiline
          />
        </View>
      )}

      {/* Recent Focus Sessions */}
      {(dailySummary?.recent_study_sessions?.length > 0 || localSessions.length > 0) ? (
        <View style={styles.card}>
          <Text style={styles.cardTitle}>📚 Recent Focus Sessions</Text>
          {(dailySummary?.recent_study_sessions?.length > 0
            ? dailySummary.recent_study_sessions
            : localSessions
          ).slice(0, 5).map((sess, idx) => (
            <View key={sess.id || idx} style={styles.sessionRow}>
              <View style={{ flex: 1 }}>
                <Text style={styles.sessionSub}>{sess.subject || 'General Study'}</Text>
                <Text style={styles.sessionTime}>
                  {formatShortTime(sess.start_time)} · {sess.timer_mode || 'pomodoro'}
                </Text>
              </View>
              <Text style={styles.sessionDur}>
                {formatDurationMinutes(sess.duration_minutes)}
              </Text>
            </View>
          ))}
        </View>
      ) : null}

      {/* Academic Impact Distinction */}
      <View style={styles.noticeBox}>
        <Text style={styles.noticeTitle}>⏱️ Active Tracking vs Passive Screen Time</Text>
        <Text style={styles.noticeText}>
          Passive phone screen time on educational apps is not equivalent to focused problem solving. HabitTwin uses actual tracked timer blocks to reliably calculate mental grasping power and semester CGPA projections.
        </Text>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.bgDark,
  },
  content: {
    padding: 16,
    paddingBottom: 40,
  },
  header: {
    marginBottom: 16,
  },
  badgeRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  sectionTag: {
    fontSize: 10,
    fontWeight: '800',
    color: COLORS.accentPurple,
    letterSpacing: 1.5,
  },
  title: {
    fontSize: 22,
    fontWeight: '800',
    color: COLORS.text,
    letterSpacing: -0.3,
    marginBottom: 4,
  },
  subtitle: {
    fontSize: 13,
    color: COLORS.textMuted,
    lineHeight: 18,
  },
  clockCard: {
    backgroundColor: COLORS.card,
    borderRadius: 18,
    padding: 24,
    alignItems: 'center',
    marginBottom: 16,
    borderWidth: 1,
    borderColor: COLORS.cardBorder,
  },
  clockCircle: {
    width: 190,
    height: 190,
    borderRadius: 95,
    borderWidth: 3,
    borderColor: COLORS.accentPurple,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(139, 92, 246, 0.08)',
    marginBottom: 16,
  },
  clockDigits: {
    fontSize: 44,
    fontWeight: '900',
    color: COLORS.text,
    letterSpacing: -1,
  },
  clockModeLabel: {
    fontSize: 10,
    fontWeight: '800',
    color: COLORS.accentPurple,
    letterSpacing: 1.5,
    marginTop: 4,
  },
  currentSubject: {
    fontSize: 15,
    fontWeight: '700',
    color: COLORS.text,
    marginBottom: 18,
    textAlign: 'center',
  },
  controlsRow: {
    width: '100%',
  },
  startRow: {
    flexDirection: 'row',
    gap: 10,
    width: '100%',
  },
  startBtn: {
    flex: 1,
    paddingVertical: 14,
    borderRadius: 12,
    alignItems: 'center',
  },
  pomoBtn: {
    backgroundColor: COLORS.primary,
  },
  sprintBtn: {
    backgroundColor: COLORS.accentPurple,
  },
  startBtnText: {
    fontSize: 14,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  activeRow: {
    flexDirection: 'row',
    gap: 10,
    width: '100%',
  },
  pauseBtn: {
    flex: 1,
    backgroundColor: COLORS.accentOrange,
    paddingVertical: 14,
    borderRadius: 12,
    alignItems: 'center',
  },
  resumeBtn: {
    flex: 1,
    backgroundColor: COLORS.accentGreen,
    paddingVertical: 14,
    borderRadius: 12,
    alignItems: 'center',
  },
  finishBtn: {
    flex: 1,
    backgroundColor: COLORS.primary,
    paddingVertical: 14,
    borderRadius: 12,
    alignItems: 'center',
  },
  cancelBtn: {
    flex: 1,
    backgroundColor: 'rgba(239, 68, 68, 0.2)',
    borderWidth: 1,
    borderColor: 'rgba(239, 68, 68, 0.4)',
    paddingVertical: 14,
    borderRadius: 12,
    alignItems: 'center',
  },
  controlBtnText: {
    fontSize: 14,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  card: {
    backgroundColor: COLORS.card,
    borderRadius: 14,
    padding: 16,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: COLORS.cardBorder,
  },
  cardTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: COLORS.text,
    marginBottom: 12,
  },
  subjectGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: 12,
  },
  subjectPill: {
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: 'transparent',
  },
  subjectPillActive: {
    backgroundColor: 'rgba(139, 92, 246, 0.2)',
    borderColor: COLORS.accentPurple,
  },
  subjectText: {
    fontSize: 12,
    color: COLORS.textMuted,
    fontWeight: '600',
  },
  subjectTextActive: {
    color: '#C4B5FD',
    fontWeight: '700',
  },
  customInput: {
    backgroundColor: 'rgba(15, 23, 42, 0.6)',
    borderRadius: 10,
    borderWidth: 1,
    borderColor: COLORS.cardBorder,
    paddingHorizontal: 14,
    paddingVertical: 10,
    color: COLORS.text,
    fontSize: 13,
  },
  notesInput: {
    backgroundColor: 'rgba(15, 23, 42, 0.6)',
    borderRadius: 10,
    borderWidth: 1,
    borderColor: COLORS.cardBorder,
    paddingHorizontal: 14,
    paddingVertical: 12,
    color: COLORS.text,
    fontSize: 13,
    minHeight: 80,
    textAlignVertical: 'top',
  },
  noticeBox: {
    backgroundColor: 'rgba(15, 23, 42, 0.7)',
    borderRadius: 12,
    padding: 14,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.06)',
  },
  noticeTitle: {
    fontSize: 12,
    fontWeight: '700',
    color: '#C4B5FD',
    marginBottom: 4,
  },
  noticeText: {
    fontSize: 11,
    color: COLORS.textMuted,
    lineHeight: 16,
  },
  sessionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.06)',
  },
  sessionSub: {
    fontSize: 13,
    fontWeight: '700',
    color: COLORS.text,
  },
  sessionTime: {
    fontSize: 11,
    color: COLORS.textSubtle,
    marginTop: 2,
  },
  sessionDur: {
    fontSize: 13,
    fontWeight: '800',
    color: COLORS.accentPurple,
  },
});
