import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  RefreshControl,
} from 'react-native';
import { COLORS } from '../context/ThemeContext';
import { useHabit } from '../context/HabitContext';
import Header from '../components/Header';
import SyncBanner from '../components/SyncBanner';
import MetricCard from '../components/MetricCard';
import FinancialQuickEntryModal from '../components/FinancialQuickEntryModal';
import ErrorBanner from '../components/ErrorBanner';
import { formatCurrency, getConsistencyLabel } from '../utils/formatters';

export default function DashboardScreen({ navigation }) {
  const { dailySummary, isSyncing, triggerSync, saveFinancialEntry, lastError, clearError } = useHabit();
  const [financeModalVisible, setFinanceModalVisible] = useState(false);

  const summary = dailySummary || {
    screen_time_hours: 4.5,
    screen_time_source: 'AUTOMATIC_USAGE_STATS',
    sleep_hours: 7.5,
    sleep_source: 'AUTOMATIC_HEALTH_CONNECT',
    steps: 8200,
    physical_activity_minutes: 45.0,
    activity_source: 'AUTOMATIC_HEALTH_CONNECT',
    study_hours: 3.0,
    study_source: 'TRACKED_FOCUS_SESSION',
    daily_spending: 140.0,
    habit_consistency_score: 84.0,
    lifestyle_score: 78.0,
    reliability_index: 95.0,
  };

  const navTo = (screenName) => {
    if (navigation && navigation.navigate) {
      navigation.navigate(screenName);
    }
  };

  return (
    <View style={styles.container}>
      <Header
        title="Daily Habit Dashboard"
        onSettingsPress={() => navTo('PrivacySettings')}
      />

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        refreshControl={
          <RefreshControl
            refreshing={isSyncing}
            onRefresh={triggerSync}
            tintColor={COLORS.primary}
          />
        }
      >
        <SyncBanner />

        <ErrorBanner
          message={lastError}
          onDismiss={clearError}
          onRetry={triggerSync}
        />

        {/* Reliability & Lifestyle Banner */}
        <View style={styles.scoreRow}>
          <View style={styles.scoreCard}>
            <Text style={styles.scoreLabel}>DIGITAL TWIN SCORE</Text>
            <Text style={[styles.scoreValue, { color: COLORS.primary }]}>
              {summary.lifestyle_score || 75.0}
              <Text style={styles.scoreTotal}>/100</Text>
            </Text>
            <Text style={styles.scoreHint}>Composite balance index</Text>
          </View>

          <View style={styles.scoreCard}>
            <Text style={styles.scoreLabel}>HABIT CONSISTENCY</Text>
            <Text
              style={[
                styles.scoreValue,
                { color: getConsistencyLabel(summary.habit_consistency_score).color },
              ]}
            >
              {(summary.habit_consistency_score || 75.0).toFixed(0)}%
            </Text>
            <Text style={styles.scoreHint}>
              {getConsistencyLabel(summary.habit_consistency_score).label} · Rel: {summary.reliability_index || 85}%
            </Text>
          </View>
        </View>

        {/* Section Title */}
        <Text style={styles.sectionHeader}>TODAY'S AUTOMATIC LIFESTYLE TELEMETRY</Text>

        {/* 1. Screen Time Metric Card */}
        <MetricCard
          icon="📱"
          title="Screen Time"
          value={summary.screen_time_hours?.toFixed(1) || '0.0'}
          unit="hours"
          subtitle="Foreground smartphone usage today"
          source={summary.screen_time_source || 'AUTOMATIC_USAGE_STATS'}
          progress={Math.min(1.0, (summary.screen_time_hours || 0) / 8.0)}
          accentColor={summary.screen_time_hours > 6.0 ? COLORS.accentRed : COLORS.primary}
          onPress={() => navTo('ScreenTime')}
        />

        {/* 2. Sleep Metric Card */}
        <MetricCard
          icon="💤"
          title="Sleep Rest"
          value={summary.sleep_hours?.toFixed(1) || '0.0'}
          unit="hours"
          subtitle="Night rest & circadian window"
          source={summary.sleep_source || 'AUTOMATIC_HEALTH_CONNECT'}
          progress={Math.min(1.0, (summary.sleep_hours || 0) / 8.0)}
          accentColor={summary.sleep_hours >= 7.0 ? COLORS.accentGreen : COLORS.accentOrange}
          onPress={() => navTo('Sleep')}
        />

        {/* 3. Physical Activity & Steps Card */}
        <MetricCard
          icon="🏃"
          title="Physical Activity"
          value={(summary.steps || 0).toLocaleString()}
          unit="steps"
          subtitle={`${summary.physical_activity_minutes?.toFixed(0) || '0'} active exercise minutes`}
          source={summary.activity_source || 'AUTOMATIC_HEALTH_CONNECT'}
          progress={Math.min(1.0, (summary.steps || 0) / 10000.0)}
          accentColor={COLORS.accentGreen}
          onPress={() => navTo('Activity')}
        />

        {/* 4. Study Focus Metric Card */}
        <MetricCard
          icon="📚"
          title="Study Focus"
          value={summary.study_hours?.toFixed(1) || '0.0'}
          unit="hours"
          subtitle="Deep work & Pomodoro sessions"
          source={summary.study_source || 'TRACKED_FOCUS_SESSION'}
          progress={Math.min(1.0, (summary.study_hours || 0) / 4.0)}
          accentColor={COLORS.accentPurple}
          onPress={() => navTo('StudyTimer')}
        />

        {/* 5. Daily Spending Metric Card (Manual Financial Separation) */}
        <MetricCard
          icon="💰"
          title="Daily Spending"
          value={formatCurrency(summary.daily_spending || 0)}
          subtitle="Tap to log food, study supplies, or allowance"
          source="MANUAL_ENTRY"
          accentColor={COLORS.accentOrange}
          onPress={() => setFinanceModalVisible(true)}
        />

        {/* Quick Study Timer Action Button */}
        <TouchableOpacity
          style={styles.quickTimerBtn}
          onPress={() => navTo('StudyTimer')}
          activeOpacity={0.8}
        >
          <Text style={styles.quickTimerText}>⏱️ Start Pomodoro Study Session ➔</Text>
        </TouchableOpacity>
      </ScrollView>

      <FinancialQuickEntryModal
        visible={financeModalVisible}
        onClose={() => setFinanceModalVisible(false)}
        onSave={async (entry) => {
          setFinanceModalVisible(false);
          await saveFinancialEntry(entry);
        }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.bgDark,
  },
  scrollContent: {
    paddingBottom: 30,
  },
  scoreRow: {
    flexDirection: 'row',
    paddingHorizontal: 16,
    gap: 12,
    marginBottom: 16,
  },
  scoreCard: {
    flex: 1,
    backgroundColor: COLORS.card,
    borderRadius: 14,
    padding: 14,
    borderWidth: 1,
    borderColor: COLORS.cardBorder,
  },
  scoreLabel: {
    fontSize: 10,
    fontWeight: '800',
    color: COLORS.textMuted,
    letterSpacing: 0.8,
    marginBottom: 4,
  },
  scoreValue: {
    fontSize: 24,
    fontWeight: '900',
    letterSpacing: -0.5,
  },
  scoreTotal: {
    fontSize: 13,
    color: COLORS.textMuted,
    fontWeight: '600',
  },
  scoreHint: {
    fontSize: 11,
    color: COLORS.textSubtle,
    marginTop: 2,
  },
  sectionHeader: {
    fontSize: 11,
    fontWeight: '800',
    color: COLORS.textMuted,
    letterSpacing: 1.2,
    paddingHorizontal: 16,
    marginBottom: 12,
  },
  quickTimerBtn: {
    backgroundColor: 'rgba(139, 92, 246, 0.15)',
    borderColor: 'rgba(139, 92, 246, 0.3)',
    borderWidth: 1,
    borderRadius: 12,
    marginHorizontal: 16,
    paddingVertical: 14,
    alignItems: 'center',
    marginTop: 6,
  },
  quickTimerText: {
    fontSize: 14,
    fontWeight: '700',
    color: '#C4B5FD',
  },
});
