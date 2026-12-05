import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ActivityIndicator } from 'react-native';
import { COLORS } from '../context/ThemeContext';
import { useHabit } from '../context/HabitContext';

export default function SyncBanner() {
  const { isSyncing, lastSyncTime, pendingOfflineCount, triggerSync } = useHabit();

  return (
    <View style={styles.container}>
      <View style={styles.infoRow}>
        <View
          style={[
            styles.statusDot,
            pendingOfflineCount > 0 && { backgroundColor: COLORS.accentOrange },
          ]}
        />
        <View>
          <Text style={styles.statusText}>
            {isSyncing
              ? 'Synchronizing lifestyle data...'
              : pendingOfflineCount > 0
              ? 'Offline Sync Queue Pending'
              : 'Smartphone Connected'}
          </Text>
          <Text style={styles.timestampText}>
            {lastSyncTime ? `Last sync: ${lastSyncTime}` : 'Background WorkManager active'}
            {pendingOfflineCount > 0 ? ` • ${pendingOfflineCount} queued offline` : ''}
          </Text>
        </View>
      </View>

      <TouchableOpacity
        onPress={triggerSync}
        disabled={isSyncing}
        style={styles.syncButton}
        activeOpacity={0.8}
      >
        {isSyncing ? (
          <ActivityIndicator size="small" color="#FFFFFF" />
        ) : (
          <Text style={styles.syncButtonText}>Sync Now</Text>
        )}
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: 'rgba(30, 41, 59, 0.7)',
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 10,
    marginHorizontal: 16,
    marginBottom: 14,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.08)',
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  statusDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: COLORS.accentGreen,
    marginRight: 10,
  },
  statusText: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.text,
  },
  timestampText: {
    fontSize: 11,
    color: COLORS.textMuted,
    marginTop: 2,
  },
  syncButton: {
    backgroundColor: COLORS.primary,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 8,
  },
  syncButtonText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#FFFFFF',
  },
});
