import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  TextInput,
  Alert,
} from 'react-native';
import { COLORS } from '../context/ThemeContext';
import { useAuth } from '../context/AuthContext';
import { useHabit } from '../context/HabitContext';
import ApiService from '../services/ApiService';
import UsageStatsService from '../services/UsageStatsService';
import HealthConnectService from '../services/HealthConnectService';
import { formatShortTime } from '../utils/formatters';
import { BACKEND_PRESETS } from '../config/apiConfig';

export default function PrivacySettingsScreen({ navigation }) {
  const { user, logout } = useAuth();
  const { permissions, syncHistory, refreshSyncHistory, refreshDailySummary } = useHabit();

  const [backendUrl, setBackendUrl] = useState('');
  const [saveMsg, setSaveMsg] = useState(null);

  useEffect(() => {
    loadSettings();
    refreshSyncHistory(10);
  }, []);

  const loadSettings = async () => {
    const url = await ApiService.getBaseUrl();
    setBackendUrl(url);
  };

  const handleSaveUrl = async () => {
    if (!backendUrl.trim()) return;
    await ApiService.setBaseUrl(backendUrl.trim());
    setSaveMsg('Backend URL updated successfully.');
    setTimeout(() => setSaveMsg(null), 3000);
  };

  const handleDeleteData = async () => {
    try {
      await ApiService.deleteMobileData();
      Alert.alert(
        'Data Purged',
        'All smartphone usage logs, study sessions, and mobile telemetry have been permanently deleted.'
      );
      await refreshDailySummary();
    } catch (err) {
      Alert.alert('Error', err.message || 'Failed to delete telemetry.');
    }
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <View style={styles.header}>
        <Text style={styles.badge}>DATA SOVEREIGNTY</Text>
        <Text style={styles.title}>Privacy & Data Settings</Text>
        <Text style={styles.subtitle}>
          HabitTwin is engineered around strict minimal data collection. You own your telemetry and can disconnect or delete it at any time.
        </Text>
      </View>

      {/* Account Info */}
      <View style={styles.card}>
        <Text style={styles.cardTitle}>Account Identity</Text>
        <Text style={styles.metaRow}>
          <Text style={styles.metaLabel}>Signed in as: </Text>
          <Text style={styles.metaVal}>{user?.name || 'Explorer'}</Text>
        </Text>
        <Text style={styles.metaRow}>
          <Text style={styles.metaLabel}>Email: </Text>
          <Text style={styles.metaVal}>{user?.email || 'alex@habittwin.ai'}</Text>
        </Text>
        <Text style={styles.metaRow}>
          <Text style={styles.metaLabel}>Active Streak: </Text>
          <Text style={styles.metaVal}>{user?.current_streak || 0} consecutive days</Text>
        </Text>

        <TouchableOpacity style={styles.logoutBtn} onPress={logout} activeOpacity={0.8}>
          <Text style={styles.logoutBtnText}>Sign Out</Text>
        </TouchableOpacity>
      </View>

      {/* Backend Server Configuration */}
      <View style={styles.card}>
        <Text style={styles.cardTitle}>Backend Server Connection</Text>
        <Text style={styles.cardDesc}>
          Set to http://10.0.2.2:8000 for Android emulator, your PC's LAN IP (e.g. http://192.168.1.5:8000) for a physical phone, or cloud URL:
        </Text>
        <TextInput
          style={styles.textInput}
          value={backendUrl}
          onChangeText={setBackendUrl}
          placeholder="http://10.0.2.2:8000"
          placeholderTextColor={COLORS.textSubtle}
          autoCapitalize="none"
          autoCorrect={false}
        />
        <View style={{ flexDirection: 'row', gap: 8, marginTop: 10 }}>
          {BACKEND_PRESETS.map((preset) => (
            <TouchableOpacity
              key={preset.url}
              style={styles.permActionBtn}
              onPress={() => setBackendUrl(preset.url)}
            >
              <Text style={styles.permActionText}>{preset.label}</Text>
            </TouchableOpacity>
          ))}
        </View>
        {saveMsg ? <Text style={styles.savedAlert}>✓ {saveMsg}</Text> : null}
        <TouchableOpacity style={styles.saveUrlBtn} onPress={handleSaveUrl} activeOpacity={0.8}>
          <Text style={styles.saveUrlBtnText}>Save Connection Endpoint</Text>
        </TouchableOpacity>
      </View>

      {/* Sensor Permissions */}
      <View style={styles.card}>
        <Text style={styles.cardTitle}>Active Integrations</Text>

        <View style={styles.permRow}>
          <View style={styles.permTextCol}>
            <Text style={styles.permName}>Android Usage Access</Text>
            <Text style={styles.permDesc}>Screen time and app launch frequency</Text>
          </View>
          <TouchableOpacity
            style={styles.permActionBtn}
            onPress={() => UsageStatsService.requestUsageAccess()}
          >
            <Text style={styles.permActionText}>
              {permissions.usage_access_granted ? 'Review' : 'Enable'}
            </Text>
          </TouchableOpacity>
        </View>

        <View style={styles.permRow}>
          <View style={styles.permTextCol}>
            <Text style={styles.permName}>Android Health Connect</Text>
            <Text style={styles.permDesc}>Sleep intervals and step movements</Text>
          </View>
          <TouchableOpacity
            style={styles.permActionBtn}
            onPress={() => HealthConnectService.openSettings()}
          >
            <Text style={styles.permActionText}>
              {permissions.health_connect_granted ? 'Review' : 'Enable'}
            </Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* Privacy Commitments */}
      <View style={styles.card}>
        <Text style={styles.cardTitle}>🛡️ HabitTwin Privacy Manifesto</Text>
        <Text style={styles.manifestoItem}>
          • Zero Keylogging: HabitTwin never captures keyboard input or passwords.
        </Text>
        <Text style={styles.manifestoItem}>
          • Zero Content Scraping: Notification text and private messaging bodies are never accessed.
        </Text>
        <Text style={styles.manifestoItem}>
          • Secure Key Management: Gemini AI API keys remain locked on the backend server and are never delivered to the client.
        </Text>
        <Text style={styles.manifestoItem}>
          • Encrypted Transport: All telemetry communication is cryptographically protected.
        </Text>
      </View>

      {/* Sync Audit History */}
      <View style={styles.card}>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
          <Text style={[styles.cardTitle, { marginBottom: 0 }]}>🕒 Recent Synchronization Audit Log</Text>
          <TouchableOpacity onPress={() => refreshSyncHistory(10)} style={styles.permActionBtn}>
            <Text style={styles.permActionText}>Refresh</Text>
          </TouchableOpacity>
        </View>
        {(syncHistory && syncHistory.length > 0) ? (
          syncHistory.slice(0, 5).map((item, idx) => (
            <View key={item.sync_id || idx} style={styles.permRow}>
              <View style={styles.permTextCol}>
                <Text style={styles.permName}>{item.date} · {item.sync_mode}</Text>
                <Text style={styles.permDesc}>
                  Updated: {(item.records_updated || []).join(', ') || 'telemetry'}
                </Text>
              </View>
              <Text style={styles.permDesc}>{formatShortTime(item.timestamp)}</Text>
            </View>
          ))
        ) : (
          <Text style={styles.cardDesc}>No synchronization events logged yet.</Text>
        )}
      </View>

      {/* 1-Click Permanent Telemetry Wipe */}
      <View style={styles.dangerCard}>
        <Text style={styles.dangerTitle}>Permanent Telemetry Wipe</Text>
        <Text style={styles.dangerDesc}>
          Erase all smartphone usage stats, app breakdowns, and focus session records from the HabitTwin server.
        </Text>
        <TouchableOpacity style={styles.wipeBtn} onPress={handleDeleteData} activeOpacity={0.8}>
          <Text style={styles.wipeBtnText}>🗑️ Purge All Mobile Telemetry Data</Text>
        </TouchableOpacity>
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
  badge: {
    fontSize: 10,
    fontWeight: '800',
    color: COLORS.primary,
    letterSpacing: 1.5,
    marginBottom: 4,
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
  card: {
    backgroundColor: COLORS.card,
    borderRadius: 14,
    padding: 16,
    marginBottom: 14,
    borderWidth: 1,
    borderColor: COLORS.cardBorder,
  },
  cardTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: COLORS.text,
    marginBottom: 10,
  },
  cardDesc: {
    fontSize: 12,
    color: COLORS.textMuted,
    lineHeight: 16,
    marginBottom: 10,
  },
  metaRow: {
    marginBottom: 6,
  },
  metaLabel: {
    fontSize: 13,
    color: COLORS.textMuted,
  },
  metaVal: {
    fontSize: 13,
    fontWeight: '700',
    color: COLORS.text,
  },
  logoutBtn: {
    marginTop: 12,
    alignSelf: 'flex-start',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 8,
    backgroundColor: 'rgba(239, 68, 68, 0.15)',
    borderWidth: 1,
    borderColor: 'rgba(239, 68, 68, 0.3)',
  },
  logoutBtnText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#FCA5A5',
  },
  textInput: {
    backgroundColor: 'rgba(15, 23, 42, 0.6)',
    borderRadius: 8,
    borderWidth: 1,
    borderColor: COLORS.cardBorder,
    paddingHorizontal: 12,
    paddingVertical: 10,
    color: COLORS.text,
    fontSize: 13,
  },
  savedAlert: {
    fontSize: 12,
    color: COLORS.accentGreen,
    fontWeight: '600',
    marginTop: 6,
  },
  saveUrlBtn: {
    backgroundColor: COLORS.primary,
    borderRadius: 8,
    paddingVertical: 10,
    alignItems: 'center',
    marginTop: 10,
  },
  saveUrlBtnText: {
    fontSize: 13,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  permRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.05)',
  },
  permTextCol: {
    flex: 1,
    marginRight: 10,
  },
  permName: {
    fontSize: 13,
    fontWeight: '700',
    color: COLORS.text,
  },
  permDesc: {
    fontSize: 11,
    color: COLORS.textMuted,
    marginTop: 2,
  },
  permActionBtn: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 6,
    backgroundColor: 'rgba(255, 255, 255, 0.08)',
  },
  permActionText: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.text,
  },
  manifestoItem: {
    fontSize: 12,
    color: COLORS.textMuted,
    lineHeight: 18,
    marginBottom: 6,
  },
  dangerCard: {
    backgroundColor: 'rgba(239, 68, 68, 0.08)',
    borderRadius: 14,
    padding: 16,
    borderWidth: 1,
    borderColor: 'rgba(239, 68, 68, 0.25)',
  },
  dangerTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: '#F87171',
    marginBottom: 4,
  },
  dangerDesc: {
    fontSize: 12,
    color: COLORS.textMuted,
    lineHeight: 16,
    marginBottom: 12,
  },
  wipeBtn: {
    backgroundColor: 'rgba(239, 68, 68, 0.2)',
    borderColor: 'rgba(239, 68, 68, 0.4)',
    borderWidth: 1,
    borderRadius: 8,
    paddingVertical: 12,
    alignItems: 'center',
  },
  wipeBtnText: {
    fontSize: 13,
    fontWeight: '700',
    color: '#FCA5A5',
  },
});
