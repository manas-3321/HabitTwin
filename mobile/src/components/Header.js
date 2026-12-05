import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ActivityIndicator } from 'react-native';
import { COLORS } from '../context/ThemeContext';
import { useAuth } from '../context/AuthContext';
import { useHabit } from '../context/HabitContext';

export default function Header({ title, subtitle = null, onSettingsPress }) {
  const { user } = useAuth();
  const { isSyncing, triggerSync } = useHabit();

  const streakDays = user?.current_streak || 0;

  return (
    <View style={styles.container}>
      <View>
        <Text style={styles.brandTitle}>HABITTWIN</Text>
        <Text style={styles.screenTitle}>{title}</Text>
        {subtitle ? <Text style={styles.screenSubtitle}>{subtitle}</Text> : null}
      </View>

      <View style={styles.actionsRow}>
        {/* Streak Pill */}
        <View style={styles.streakPill}>
          <Text style={styles.streakFire}>🔥</Text>
          <Text style={styles.streakCount}>{streakDays}d</Text>
        </View>

        {/* Sync Trigger Button */}
        <TouchableOpacity
          onPress={triggerSync}
          disabled={isSyncing}
          style={styles.iconButton}
          activeOpacity={0.7}
        >
          {isSyncing ? (
            <ActivityIndicator size="small" color={COLORS.primary} />
          ) : (
            <Text style={styles.actionIcon}>🔄</Text>
          )}
        </TouchableOpacity>

        {/* Settings button if provided */}
        {onSettingsPress ? (
          <TouchableOpacity
            onPress={onSettingsPress}
            style={styles.iconButton}
            activeOpacity={0.7}
          >
            <Text style={styles.actionIcon}>⚙️</Text>
          </TouchableOpacity>
        ) : null}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingTop: 12,
    paddingBottom: 10,
    backgroundColor: COLORS.bgDark,
    borderBottomWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.06)',
  },
  brandTitle: {
    fontSize: 10,
    fontWeight: '800',
    color: COLORS.primary,
    letterSpacing: 1.5,
  },
  screenTitle: {
    fontSize: 20,
    fontWeight: '800',
    color: COLORS.text,
    letterSpacing: -0.3,
  },
  screenSubtitle: {
    fontSize: 11,
    color: COLORS.textMuted,
    marginTop: 1,
  },
  actionsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  streakPill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(245, 158, 11, 0.15)',
    borderColor: 'rgba(245, 158, 11, 0.3)',
    borderWidth: 1,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 14,
  },
  streakFire: {
    fontSize: 12,
    marginRight: 4,
  },
  streakCount: {
    fontSize: 12,
    fontWeight: '700',
    color: '#FCD34D',
  },
  iconButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: COLORS.card,
    borderWidth: 1,
    borderColor: COLORS.cardBorder,
    alignItems: 'center',
    justifyContent: 'center',
  },
  actionIcon: {
    fontSize: 14,
  },
});
