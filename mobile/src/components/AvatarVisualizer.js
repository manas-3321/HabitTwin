import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { COLORS } from '../context/ThemeContext';

export default function AvatarVisualizer({ avatarState, lifestyleScore = 75, energyLevel = 80 }) {
  const avatar = avatarState || {
    posture: 'upright_confident',
    expression: 'smiling',
    aura_color: '#3B82F6',
    aura_intensity: 0.75,
    badge_title: 'Steady Progress Track',
    accessories: ['smartwatch'],
    environment_theme: 'balanced_workspace',
  };

  const auraColor = avatar.aura_color || '#3B82F6';
  const postureLabel = avatar.posture === 'slouched' ? 'Slouched (Fatigued)' : avatar.posture === 'upright_confident' ? 'Upright & Confident' : 'Neutral Posture';
  const expressionIcon = avatar.expression === 'exhausted' ? '😫' : avatar.expression === 'stressed' ? '😰' : avatar.expression === 'radiant' ? '✨😃' : avatar.expression === 'smiling' ? '😊' : '😐';

  return (
    <View style={styles.container}>
      {/* Dynamic Aura Glow Backdrop */}
      <View
        style={[
          styles.auraCircle,
          {
            borderColor: auraColor,
            shadowColor: auraColor,
            backgroundColor: `${auraColor}15`,
          },
        ]}
      >
        {/* Avatar Figure Graphic */}
        <View style={styles.figureBox}>
          <Text style={styles.expressionEmoji}>{expressionIcon}</Text>
          <View style={[styles.bodyBlock, avatar.posture === 'slouched' && styles.slouchedBody]}>
            <Text style={styles.bodyIcon}>
              {avatar.posture === 'upright_confident' ? '🦾 👔' : avatar.posture === 'slouched' ? '📉 🧎' : '🧍'}
            </Text>
          </View>
        </View>

        {/* Floating Accessories */}
        <View style={styles.accessoriesRow}>
          {(avatar.accessories || []).map((acc, idx) => {
            let icon = '⚡';
            let name = acc;
            if (acc === 'caffeine_mug') icon = '☕';
            if (acc === 'dark_circles') icon = '👁️';
            if (acc === 'smartwatch') icon = '⌚';
            if (acc === 'graduation_cap') icon = '🎓';
            if (acc === 'investment_badge') icon = '📈';
            if (acc === 'golden_sparkles') icon = '✨';
            if (acc === 'smartphone_glow') icon = '📱';
            return (
              <View key={idx} style={styles.accessoryPill}>
                <Text style={styles.accessoryIcon}>{icon}</Text>
              </View>
            );
          })}
        </View>
      </View>

      {/* Twin Title Badge */}
      <View style={[styles.badgePill, { borderColor: auraColor }]}>
        <Text style={[styles.badgeTitle, { color: auraColor }]}>{avatar.badge_title || 'Digital Future Self'}</Text>
      </View>

      {/* Posture & Vitality Details */}
      <View style={styles.statsRow}>
        <View style={styles.statItem}>
          <Text style={styles.statLabel}>TWIN POSTURE</Text>
          <Text style={styles.statValue}>{postureLabel}</Text>
        </View>
        <View style={styles.statItem}>
          <Text style={styles.statLabel}>ENERGY RATING</Text>
          <Text style={[styles.statValue, { color: COLORS.accentGreen }]}>{energyLevel}/100</Text>
        </View>
        <View style={styles.statItem}>
          <Text style={styles.statLabel}>LIFESTYLE SCORE</Text>
          <Text style={[styles.statValue, { color: COLORS.primary }]}>{lifestyleScore}/100</Text>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    marginVertical: 12,
  },
  auraCircle: {
    width: 170,
    height: 170,
    borderRadius: 85,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.8,
    shadowRadius: 16,
    elevation: 8,
    position: 'relative',
  },
  figureBox: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  expressionEmoji: {
    fontSize: 42,
    marginBottom: 4,
  },
  bodyBlock: {
    alignItems: 'center',
  },
  slouchedBody: {
    transform: [{ rotate: '8deg' }],
  },
  bodyIcon: {
    fontSize: 24,
  },
  accessoriesRow: {
    position: 'absolute',
    bottom: -6,
    flexDirection: 'row',
    gap: 4,
  },
  accessoryPill: {
    backgroundColor: COLORS.card,
    borderRadius: 12,
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderWidth: 1,
    borderColor: COLORS.cardBorder,
  },
  accessoryIcon: {
    fontSize: 14,
  },
  badgePill: {
    marginTop: 18,
    paddingHorizontal: 14,
    paddingVertical: 5,
    borderRadius: 20,
    borderWidth: 1,
    backgroundColor: 'rgba(15, 23, 42, 0.9)',
  },
  badgeTitle: {
    fontSize: 13,
    fontWeight: '700',
    letterSpacing: 0.5,
  },
  statsRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    width: '100%',
    marginTop: 16,
    paddingTop: 12,
    borderTopWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.08)',
  },
  statItem: {
    alignItems: 'center',
  },
  statLabel: {
    fontSize: 10,
    fontWeight: '700',
    color: COLORS.textMuted,
    letterSpacing: 0.5,
    marginBottom: 3,
  },
  statValue: {
    fontSize: 13,
    fontWeight: '700',
    color: COLORS.text,
  },
});
