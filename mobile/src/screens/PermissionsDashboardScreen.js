import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
} from 'react-native';
import { COLORS } from '../context/ThemeContext';
import { useHabit } from '../context/HabitContext';
import UsageStatsService from '../services/UsageStatsService';
import HealthConnectService from '../services/HealthConnectService';

export default function PermissionsDashboardScreen() {
  const { permissions, checkPermissions } = useHabit();

  const handleRequestUsage = async () => {
    await UsageStatsService.requestUsageAccess();
    setTimeout(() => checkPermissions(), 2000);
  };

  const handleRequestHealth = async () => {
    await HealthConnectService.openSettings();
    setTimeout(() => checkPermissions(), 2000);
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <View style={styles.header}>
        <Text style={styles.badge}>PRIVACY & PERMISSIONS</Text>
        <Text style={styles.title}>System Permissions Dashboard</Text>
        <Text style={styles.subtitle}>
          HabitTwin operates transparently. Review required Android permissions and why each is vital for digital twin accuracy.
        </Text>
      </View>

      {/* Permission 1: Usage Access */}
      <View style={styles.card}>
        <View style={styles.topRow}>
          <Text style={styles.icon}>📊</Text>
          <View style={styles.textCol}>
            <Text style={styles.permName}>Usage Access (PACKAGE_USAGE_STATS)</Text>
            <Text style={styles.statusLabel}>
              Status: {permissions.usage_access_granted ? '✅ GRANTED' : '⚠️ NOT GRANTED'}
            </Text>
          </View>
        </View>

        <Text style={styles.explanation}>
          <Text style={styles.bold}>Why it's needed: </Text>
          Allows HabitTwin to measure daily screen time and differentiate between educational tools (Coursera, Anki) and distracting social feeds.
        </Text>

        <View style={styles.safetyBox}>
          <Text style={styles.safetyText}>
            🛡️ Safe: Android Usage Access only provides app foreground time and package name. It is technically impossible to inspect keystrokes, messages, or screen visuals.
          </Text>
        </View>

        <TouchableOpacity
          style={[
            styles.actionButton,
            permissions.usage_access_granted ? styles.buttonGranted : styles.buttonPrimary,
          ]}
          onPress={handleRequestUsage}
          activeOpacity={0.8}
        >
          <Text style={styles.actionButtonText}>
            {permissions.usage_access_granted
              ? '✓ Usage Access Active (Tap to Review)'
              : 'Grant Usage Access in Android Settings'}
          </Text>
        </TouchableOpacity>
      </View>

      {/* Permission 2: Health Connect */}
      <View style={styles.card}>
        <View style={styles.topRow}>
          <Text style={styles.icon}>💤</Text>
          <View style={styles.textCol}>
            <Text style={styles.permName}>Health Connect Permissions</Text>
            <Text style={styles.statusLabel}>
              Status: {permissions.health_connect_granted ? '✅ GRANTED' : '⚠️ NOT GRANTED'}
            </Text>
          </View>
        </View>

        <Text style={styles.explanation}>
          <Text style={styles.bold}>Why it's needed: </Text>
          Reads verified sleep intervals and daily steps from smartwatches or fitness trackers so you never have to manually enter sleep or workouts.
        </Text>

        <View style={styles.safetyBox}>
          <Text style={styles.safetyText}>
            🛡️ Safe: Read-only access to Steps, Sleep, Exercise, and Calories. Never modifies or deletes records from other applications.
          </Text>
        </View>

        <TouchableOpacity
          style={[
            styles.actionButton,
            permissions.health_connect_granted ? styles.buttonGranted : styles.buttonPrimary,
          ]}
          onPress={handleRequestHealth}
          activeOpacity={0.8}
        >
          <Text style={styles.actionButtonText}>
            {permissions.health_connect_granted
              ? '✓ Health Connect Active (Tap to Review)'
              : 'Grant Health Connect Permissions'}
          </Text>
        </TouchableOpacity>
      </View>

      {/* Permission 3: WorkManager Background & Battery Optimization */}
      <View style={styles.card}>
        <View style={styles.topRow}>
          <Text style={styles.icon}>🔄</Text>
          <View style={styles.textCol}>
            <Text style={styles.permName}>Background WorkManager & Battery</Text>
            <Text style={styles.statusLabel}>
              Status: {permissions.battery_optimization_exempt ? '✅ UNRESTRICTED' : '✅ STANDBY (OPTIMIZED)'}
            </Text>
          </View>
        </View>

        <Text style={styles.explanation}>
          <Text style={styles.bold}>Why it's needed: </Text>
          Periodically batches your lifestyle data to the HabitTwin predictive core so your future-self simulations remain up-to-date even when the app is closed.
        </Text>
      </View>

      {/* Refresh Status */}
      <TouchableOpacity
        style={styles.refreshButton}
        onPress={checkPermissions}
        activeOpacity={0.8}
      >
        <Text style={styles.refreshButtonText}>🔄 Re-check Permission Statuses</Text>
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
    fontSize: 22,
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
  card: {
    backgroundColor: COLORS.card,
    borderRadius: 14,
    padding: 16,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: COLORS.cardBorder,
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  icon: {
    fontSize: 24,
    marginRight: 12,
  },
  textCol: {
    flex: 1,
  },
  permName: {
    fontSize: 15,
    fontWeight: '700',
    color: COLORS.text,
  },
  statusLabel: {
    fontSize: 12,
    fontWeight: '600',
    color: COLORS.textMuted,
    marginTop: 2,
  },
  explanation: {
    fontSize: 13,
    color: COLORS.textMuted,
    lineHeight: 18,
    marginBottom: 10,
  },
  bold: {
    color: COLORS.text,
    fontWeight: '700',
  },
  safetyBox: {
    backgroundColor: 'rgba(15, 23, 42, 0.6)',
    borderRadius: 8,
    padding: 10,
    marginBottom: 12,
  },
  safetyText: {
    fontSize: 11,
    color: '#93C5FD',
    lineHeight: 16,
  },
  actionButton: {
    borderRadius: 10,
    paddingVertical: 12,
    alignItems: 'center',
  },
  buttonPrimary: {
    backgroundColor: COLORS.primary,
  },
  buttonGranted: {
    backgroundColor: 'rgba(16, 185, 129, 0.2)',
    borderWidth: 1,
    borderColor: 'rgba(16, 185, 129, 0.4)',
  },
  actionButtonText: {
    fontSize: 13,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  refreshButton: {
    borderColor: COLORS.cardBorder,
    borderWidth: 1,
    borderRadius: 12,
    paddingVertical: 14,
    alignItems: 'center',
    marginTop: 10,
  },
  refreshButtonText: {
    fontSize: 13,
    fontWeight: '700',
    color: COLORS.textMuted,
  },
});
