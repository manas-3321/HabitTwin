import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
} from 'react-native';
import { COLORS } from '../context/ThemeContext';
import { useHabit } from '../context/HabitContext';
import ApiService from '../services/ApiService';

export default function ConnectionSetupScreen({ onProceedToDashboard }) {
  const { permissions, checkPermissions, triggerSync } = useHabit();
  const [testing, setTesting] = useState(false);
  const [testResult, setTestResult] = useState(null);

  const handleTestConnection = async () => {
    setTesting(true);
    setTestResult(null);
    try {
      await checkPermissions();
      const status = await ApiService.getMobileStatus();
      setTestResult({
        success: true,
        message: 'Connected to HabitTwin backend successfully!',
        serverTime: status.server_time,
        activeIntegrations: status.active_integrations,
      });
    } catch (err) {
      setTestResult({
        success: false,
        message: `Backend connection error: ${err.message}`,
      });
    } finally {
      setTesting(false);
    }
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.badge}>SMARTPHONE PAIRING</Text>
        <Text style={styles.title}>Connect Your Lifestyle Sensors</Text>
        <Text style={styles.subtitle}>
          HabitTwin autonomously collects daily screen time, sleep, and physical activity without manual logging.
        </Text>
      </View>

      {/* Integration 1: Usage Access */}
      <View style={styles.sensorCard}>
        <View style={styles.cardHeader}>
          <Text style={styles.sensorIcon}>📱</Text>
          <View style={styles.sensorMeta}>
            <Text style={styles.sensorTitle}>Android UsageStatsManager</Text>
            <Text style={styles.sensorSub}>Screen time & app categorization</Text>
          </View>
          <View
            style={[
              styles.statusPill,
              permissions.usage_access_granted ? styles.statusGranted : styles.statusPending,
            ]}
          >
            <Text style={styles.statusPillText}>
              {permissions.usage_access_granted ? 'ACTIVE' : 'SETUP REQUIRED'}
            </Text>
          </View>
        </View>
        <Text style={styles.sensorDesc}>
          Measures foreground screen duration and app launches to analyze study focus versus social media distractions.
        </Text>
        <View style={styles.privacyGuarantee}>
          <Text style={styles.privacyText}>
            🔒 Privacy Guarantee: Strictly zero access to message content, passwords, browsing URLs, or keystrokes.
          </Text>
        </View>
      </View>

      {/* Integration 2: Health Connect */}
      <View style={styles.sensorCard}>
        <View style={styles.cardHeader}>
          <Text style={styles.sensorIcon}>💚</Text>
          <View style={styles.sensorMeta}>
            <Text style={styles.sensorTitle}>Android Health Connect</Text>
            <Text style={styles.sensorSub}>Sleep, steps & workouts</Text>
          </View>
          <View
            style={[
              styles.statusPill,
              permissions.health_connect_granted ? styles.statusGranted : styles.statusPending,
            ]}
          >
            <Text style={styles.statusPillText}>
              {permissions.health_connect_granted ? 'ACTIVE' : 'SETUP REQUIRED'}
            </Text>
          </View>
        </View>
        <Text style={styles.sensorDesc}>
          Synchronizes verified sleep sessions, daily step counts, and active workout minutes from supported wearables.
        </Text>
        <View style={styles.privacyGuarantee}>
          <Text style={styles.privacyText}>
            🔒 Privacy Guarantee: Requires explicit runtime user consent. Deduplicates multi-wearable sources.
          </Text>
        </View>
      </View>

      {/* Integration 3: WorkManager */}
      <View style={styles.sensorCard}>
        <View style={styles.cardHeader}>
          <Text style={styles.sensorIcon}>⚡</Text>
          <View style={styles.sensorMeta}>
            <Text style={styles.sensorTitle}>Android WorkManager</Text>
            <Text style={styles.sensorSub}>Periodic background synchronization</Text>
          </View>
          <View style={[styles.statusPill, styles.statusGranted]}>
            <Text style={styles.statusPillText}>STANDBY</Text>
          </View>
        </View>
        <Text style={styles.sensorDesc}>
          Schedules power-efficient telemetry uploads every 15-60 minutes when connected to network. Stores logs offline when disconnected.
        </Text>
      </View>

      {/* Test Connection Button */}
      <TouchableOpacity
        style={styles.testButton}
        onPress={handleTestConnection}
        disabled={testing}
        activeOpacity={0.8}
      >
        {testing ? (
          <ActivityIndicator color="#FFFFFF" />
        ) : (
          <Text style={styles.testButtonText}>🔄 Test Sensor & Backend Connection</Text>
        )}
      </TouchableOpacity>

      <TouchableOpacity
        style={[styles.testButton, { borderColor: COLORS.accentGreen, marginTop: 2 }]}
        onPress={triggerSync}
        activeOpacity={0.8}
      >
        <Text style={[styles.testButtonText, { color: COLORS.accentGreen }]}>
          ⚡ Run Initial Telemetry Sync
        </Text>
      </TouchableOpacity>

      {/* Test Results Box */}
      {testResult ? (
        <View
          style={[
            styles.resultBox,
            testResult.success ? styles.resultSuccess : styles.resultError,
          ]}
        >
          <Text style={styles.resultTitle}>
            {testResult.success ? '✅ Sensors Paired' : '⚠️ Connection Warning'}
          </Text>
          <Text style={styles.resultMsg}>{testResult.message}</Text>
          {testResult.activeIntegrations ? (
            <Text style={styles.activeIntText}>
              Active Pipelines: {testResult.activeIntegrations.join(', ')}
            </Text>
          ) : null}
        </View>
      ) : null}

      {/* Proceed Button */}
      <TouchableOpacity
        style={styles.proceedButton}
        onPress={onProceedToDashboard}
        activeOpacity={0.8}
      >
        <Text style={styles.proceedButtonText}>Go to Habit Dashboard ➔</Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.bgDark,
  },
  content: {
    padding: 20,
    paddingBottom: 40,
  },
  header: {
    marginBottom: 20,
  },
  badge: {
    fontSize: 11,
    fontWeight: '800',
    color: COLORS.primary,
    letterSpacing: 1.5,
    marginBottom: 6,
  },
  title: {
    fontSize: 24,
    fontWeight: '800',
    color: COLORS.text,
    letterSpacing: -0.3,
    marginBottom: 6,
  },
  subtitle: {
    fontSize: 13,
    color: COLORS.textMuted,
    lineHeight: 18,
  },
  sensorCard: {
    backgroundColor: COLORS.card,
    borderRadius: 14,
    padding: 16,
    marginBottom: 14,
    borderWidth: 1,
    borderColor: COLORS.cardBorder,
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  sensorIcon: {
    fontSize: 24,
    marginRight: 10,
  },
  sensorMeta: {
    flex: 1,
  },
  sensorTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: COLORS.text,
  },
  sensorSub: {
    fontSize: 12,
    color: COLORS.textMuted,
  },
  statusPill: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
  },
  statusGranted: {
    backgroundColor: 'rgba(16, 185, 129, 0.15)',
  },
  statusPending: {
    backgroundColor: 'rgba(245, 158, 11, 0.15)',
  },
  statusPillText: {
    fontSize: 10,
    fontWeight: '800',
    color: COLORS.text,
    letterSpacing: 0.5,
  },
  sensorDesc: {
    fontSize: 13,
    color: COLORS.textMuted,
    lineHeight: 18,
    marginBottom: 8,
  },
  privacyGuarantee: {
    backgroundColor: 'rgba(15, 23, 42, 0.6)',
    borderRadius: 8,
    padding: 8,
  },
  privacyText: {
    fontSize: 11,
    color: '#93C5FD',
    lineHeight: 15,
  },
  testButton: {
    backgroundColor: COLORS.card,
    borderColor: COLORS.primary,
    borderWidth: 1,
    borderRadius: 12,
    paddingVertical: 14,
    alignItems: 'center',
    marginVertical: 10,
  },
  testButtonText: {
    fontSize: 14,
    fontWeight: '700',
    color: COLORS.primary,
  },
  resultBox: {
    borderRadius: 12,
    padding: 14,
    marginVertical: 10,
    borderWidth: 1,
  },
  resultSuccess: {
    backgroundColor: 'rgba(16, 185, 129, 0.12)',
    borderColor: 'rgba(16, 185, 129, 0.3)',
  },
  resultError: {
    backgroundColor: 'rgba(239, 68, 68, 0.12)',
    borderColor: 'rgba(239, 68, 68, 0.3)',
  },
  resultTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: COLORS.text,
    marginBottom: 4,
  },
  resultMsg: {
    fontSize: 12,
    color: COLORS.textMuted,
  },
  activeIntText: {
    fontSize: 11,
    color: COLORS.accentGreen,
    fontWeight: '600',
    marginTop: 6,
  },
  proceedButton: {
    backgroundColor: COLORS.primary,
    borderRadius: 12,
    paddingVertical: 15,
    alignItems: 'center',
    marginTop: 10,
  },
  proceedButtonText: {
    fontSize: 15,
    fontWeight: '700',
    color: '#FFFFFF',
  },
});
