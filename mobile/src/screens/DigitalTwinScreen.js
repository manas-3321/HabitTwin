import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
} from 'react-native';
import { COLORS } from '../context/ThemeContext';
import { useHabit } from '../context/HabitContext';
import AvatarVisualizer from '../components/AvatarVisualizer';

export default function DigitalTwinScreen() {
  const { predictions, routineConsistency, refreshPredictions } = useHabit();
  const [activeHorizon, setActiveHorizon] = useState('6_months'); // '6_months' | '5_years'

  const handleSelectHorizon = (horizon) => {
    setActiveHorizon(horizon);
    refreshPredictions(horizon);
  };

  const currentScenario = predictions?.scenario_a_current;
  const metrics = currentScenario?.metrics || {
    academic_gpa: 8.28,
    health_index: 74.0,
    energy_score: 72.0,
    burnout_risk: 32.0,
    projected_savings: 18400.0,
    overall_lifestyle_score: 78.0,
    mental_grasp_score: 76.0,
    exam_recall_rate: 78.0,
  };

  const avatar = currentScenario?.avatar || {
    posture: 'upright_confident',
    expression: 'smiling',
    aura_color: '#3B82F6',
    aura_intensity: 0.8,
    badge_title: 'Steady Progress Track',
    accessories: ['smartwatch'],
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      {/* Horizon Toggle */}
      <View style={styles.horizonRow}>
        <TouchableOpacity
          style={[styles.horizonBtn, activeHorizon === '6_months' && styles.horizonBtnActive]}
          onPress={() => handleSelectHorizon('6_months')}
          activeOpacity={0.8}
        >
          <Text style={[styles.horizonBtnText, activeHorizon === '6_months' && styles.horizonBtnTextActive]}>
            📅 6-Month Semester Horizon
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.horizonBtn, activeHorizon === '5_years' && styles.horizonBtnActive]}
          onPress={() => handleSelectHorizon('5_years')}
          activeOpacity={0.8}
        >
          <Text style={[styles.horizonBtnText, activeHorizon === '5_years' && styles.horizonBtnTextActive]}>
            ⏳ 5-Year Career Horizon
          </Text>
        </TouchableOpacity>
      </View>

      {/* Avatar Card */}
      <View style={styles.avatarCard}>
        <AvatarVisualizer
          avatarState={avatar}
          lifestyleScore={Math.round(metrics.overall_lifestyle_score)}
          energyLevel={Math.round(metrics.energy_score)}
        />
      </View>

      {/* Core Simulation Metrics Grid */}
      <Text style={styles.sectionHeader}>DIGITAL TWIN PROJECTION ENGINE</Text>

      <View style={styles.metricsGrid}>
        {/* Academic CGPA */}
        <View style={styles.metricItem}>
          <Text style={styles.metricIcon}>🎓</Text>
          <Text style={styles.metricLabel}>PROJECTED CGPA</Text>
          <Text style={[styles.metricVal, { color: COLORS.primary }]}>
            {metrics.academic_gpa?.toFixed(2) || '8.28'}
            <Text style={styles.metricMax}> / 10.0</Text>
          </Text>
          <Text style={styles.metricSub}>Recall rate: {metrics.exam_recall_rate?.toFixed(0)}%</Text>
        </View>

        {/* Vitality & Health */}
        <View style={styles.metricItem}>
          <Text style={styles.metricIcon}>❤️</Text>
          <Text style={styles.metricLabel}>HEALTH INDEX</Text>
          <Text style={[styles.metricVal, { color: COLORS.accentGreen }]}>
            {metrics.health_index?.toFixed(0) || '74'}
            <Text style={styles.metricMax}> / 100</Text>
          </Text>
          <Text style={styles.metricSub}>Energy: {metrics.energy_score?.toFixed(0)}/100</Text>
        </View>

        {/* Burnout Risk */}
        <View style={styles.metricItem}>
          <Text style={styles.metricIcon}>🔥</Text>
          <Text style={styles.metricLabel}>BURNOUT RISK</Text>
          <Text
            style={[
              styles.metricVal,
              { color: metrics.burnout_risk > 50 ? COLORS.accentRed : COLORS.accentOrange },
            ]}
          >
            {metrics.burnout_risk?.toFixed(0) || '32'}%
          </Text>
          <Text style={styles.metricSub}>
            {metrics.burnout_risk < 40 ? 'Well Balanced' : 'Moderate Stress'}
          </Text>
        </View>

        {/* Cumulative Savings */}
        <View style={styles.metricItem}>
          <Text style={styles.metricIcon}>💰</Text>
          <Text style={styles.metricLabel}>FINANCIAL CAPITAL</Text>
          <Text style={[styles.metricVal, { color: '#FCD34D' }]}>
            ₹{Math.round(metrics.projected_savings || 18400).toLocaleString()}
          </Text>
          <Text style={styles.metricSub}>Estimated net savings</Text>
        </View>
      </View>

      {/* Trajectory Timeline Preview */}
      <View style={styles.card}>
        <Text style={styles.cardTitle}>📈 Predictive Simulation Trajectory</Text>
        <Text style={styles.cardDesc}>
          Every time your phone synchronizes sleep, steps, or study blocks, the Ridge regression models update your trajectory forward over 1,825 compounding days.
        </Text>
        {routineConsistency ? (
          <Text style={[styles.metricSub, { marginTop: 8, color: COLORS.accentGreen }]}>
            Active Rhythm: {routineConsistency.avg_active_hours}h/day active · Focus Consistency: {routineConsistency.focus_session_consistency}%
          </Text>
        ) : null}
      </View>

      {/* Mandatory Disclaimer */}
      <View style={styles.disclaimerBox}>
        <Text style={styles.disclaimerTitle}>⚖️ Illustrative Simulation Disclaimer</Text>
        <Text style={styles.disclaimerText}>
          HabitTwin simulations are algorithmic mathematical models designed for personal habit awareness and self-reflection. They do not constitute guaranteed outcomes or certified medical, academic, or financial advisory advice.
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
  horizonRow: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 14,
  },
  horizonBtn: {
    flex: 1,
    paddingVertical: 10,
    backgroundColor: COLORS.card,
    borderRadius: 10,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: COLORS.cardBorder,
  },
  horizonBtnActive: {
    backgroundColor: 'rgba(59, 130, 246, 0.15)',
    borderColor: COLORS.primary,
  },
  horizonBtnText: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.textMuted,
  },
  horizonBtnTextActive: {
    color: '#93C5FD',
  },
  avatarCard: {
    backgroundColor: COLORS.card,
    borderRadius: 18,
    padding: 18,
    marginBottom: 18,
    borderWidth: 1,
    borderColor: COLORS.cardBorder,
  },
  sectionHeader: {
    fontSize: 11,
    fontWeight: '800',
    color: COLORS.textMuted,
    letterSpacing: 1.2,
    marginBottom: 12,
  },
  metricsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
    marginBottom: 16,
  },
  metricItem: {
    width: '48%',
    backgroundColor: COLORS.card,
    borderRadius: 14,
    padding: 14,
    borderWidth: 1,
    borderColor: COLORS.cardBorder,
  },
  metricIcon: {
    fontSize: 18,
    marginBottom: 4,
  },
  metricLabel: {
    fontSize: 9,
    fontWeight: '800',
    color: COLORS.textMuted,
    letterSpacing: 0.6,
    marginBottom: 4,
  },
  metricVal: {
    fontSize: 22,
    fontWeight: '900',
    letterSpacing: -0.5,
  },
  metricMax: {
    fontSize: 12,
    color: COLORS.textMuted,
    fontWeight: '600',
  },
  metricSub: {
    fontSize: 11,
    color: COLORS.textSubtle,
    marginTop: 4,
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
    marginBottom: 6,
  },
  cardDesc: {
    fontSize: 12,
    color: COLORS.textMuted,
    lineHeight: 18,
  },
  disclaimerBox: {
    backgroundColor: 'rgba(15, 23, 42, 0.7)',
    borderRadius: 12,
    padding: 14,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.06)',
  },
  disclaimerTitle: {
    fontSize: 11,
    fontWeight: '700',
    color: COLORS.textSubtle,
    marginBottom: 4,
  },
  disclaimerText: {
    fontSize: 10,
    color: COLORS.textSubtle,
    lineHeight: 15,
  },
});
