import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { COLORS } from '../context/ThemeContext';

export default function SourceBadge({ source, compact = false }) {
  let label = compact ? 'Estimated' : '📊 Estimated';
  let bgColor = 'rgba(139, 92, 246, 0.15)'; // purple
  let textColor = '#C4B5FD';
  let borderColor = 'rgba(139, 92, 246, 0.3)';

  if (source === 'AUTOMATIC_USAGE_STATS') {
    label = compact ? 'Auto: Usage' : '⚡ Auto: Usage Access';
    bgColor = 'rgba(16, 185, 129, 0.15)'; // green
    textColor = '#6EE7B7';
    borderColor = 'rgba(16, 185, 129, 0.3)';
  } else if (source === 'AUTOMATIC_HEALTH_CONNECT') {
    label = compact ? 'Auto: Health' : '💚 Auto: Health Connect';
    bgColor = 'rgba(16, 185, 129, 0.15)';
    textColor = '#6EE7B7';
    borderColor = 'rgba(16, 185, 129, 0.3)';
  } else if (source === 'TRACKED_FOCUS_SESSION') {
    label = compact ? 'Tracked' : '⏱️ Tracked Focus';
    bgColor = 'rgba(59, 130, 246, 0.15)'; // blue
    textColor = '#93C5FD';
    borderColor = 'rgba(59, 130, 246, 0.3)';
  } else if (source === 'MANUAL_ENTRY') {
    label = compact ? 'Manual' : '✍️ Manual Entry';
    bgColor = 'rgba(245, 158, 11, 0.15)'; // amber
    textColor = '#FCD34D';
    borderColor = 'rgba(245, 158, 11, 0.3)';
  }

  return (
    <View style={[styles.badge, compact && styles.badgeCompact, { backgroundColor: bgColor, borderColor }]}>
      <Text style={[styles.badgeText, compact && styles.badgeTextCompact, { color: textColor }]}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
    borderWidth: 1,
    alignSelf: 'flex-start',
  },
  badgeCompact: {
    paddingHorizontal: 6,
    paddingVertical: 2,
  },
  badgeText: {
    fontSize: 11,
    fontWeight: '600',
    letterSpacing: 0.2,
  },
  badgeTextCompact: {
    fontSize: 10,
  },
});
