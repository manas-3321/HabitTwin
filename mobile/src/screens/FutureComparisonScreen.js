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

export default function FutureComparisonScreen() {
  const { predictions, refreshPredictions } = useHabit();

  const [sleepSlider, setSleepSlider] = useState(7.8);
  const [screenSlider, setScreenSlider] = useState(4.0);
  const [studySlider, setStudySlider] = useState(4.5);
  const [exerciseSlider, setExerciseSlider] = useState(45.0);

  const cur = predictions?.scenario_a_current?.metrics || {
    academic_gpa: 8.28,
    health_index: 74.0,
    energy_score: 70.0,
    burnout_risk: 34.0,
    projected_savings: 18400.0,
    overall_lifestyle_score: 76.0,
  };

  const imp = predictions?.scenario_b_improved?.metrics || {
    academic_gpa: 9.20,
    health_index: 88.0,
    energy_score: 86.0,
    burnout_risk: 14.0,
    projected_savings: 52000.0,
    overall_lifestyle_score: 91.0,
  };

  const delta = predictions?.delta_summary || {
    gpa_gain: +(imp.academic_gpa - cur.academic_gpa).toFixed(2),
    health_gain: +(imp.health_index - cur.health_index).toFixed(1),
    burnout_reduction: +(cur.burnout_risk - imp.burnout_risk).toFixed(1),
    savings_differential: +(imp.projected_savings - cur.projected_savings).toFixed(2),
  };

  const applyCustomWhatIf = async () => {
    await refreshPredictions('6_months', {
      sleep_hours: sleepSlider,
      screen_time_hours: screenSlider,
      physical_activity_minutes: exerciseSlider,
      study_hours: studySlider,
      daily_spending: 120.0,
      monthly_income: 15000.0,
    });
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <View style={styles.header}>
        <Text style={styles.badge}>PREDICTIVE CONTRAST</Text>
        <Text style={styles.title}>Current vs Improved Future</Text>
        <Text style={styles.subtitle}>
          Comparing your current path with an optimized routine over a 6-month compounding horizon.
        </Text>
      </View>

      {/* Delta Highlights Banner */}
      <View style={styles.deltaCard}>
        <Text style={styles.deltaTitle}>🚀 6-MONTH COMPOUND ADVANTAGE</Text>
        <View style={styles.deltaRow}>
          <View style={styles.deltaItem}>
            <Text style={styles.deltaVal}>+{delta.gpa_gain?.toFixed(2) || '0.92'}</Text>
            <Text style={styles.deltaLabel}>CGPA GAIN</Text>
          </View>
          <View style={styles.deltaItem}>
            <Text style={styles.deltaVal}>+{delta.health_gain?.toFixed(0) || '14'} pts</Text>
            <Text style={styles.deltaLabel}>VITALITY</Text>
          </View>
          <View style={styles.deltaItem}>
            <Text style={[styles.deltaVal, { color: '#6EE7B7' }]}>
              -{delta.burnout_reduction?.toFixed(0) || '20'}%
            </Text>
            <Text style={styles.deltaLabel}>LESS BURNOUT</Text>
          </View>
          <View style={styles.deltaItem}>
            <Text style={[styles.deltaVal, { color: '#FCD34D' }]}>
              +₹{Math.round(delta.savings_differential || 33600).toLocaleString()}
            </Text>
            <Text style={styles.deltaLabel}>NET SAVINGS</Text>
          </View>
        </View>
      </View>

      {/* Side-by-Side Comparison Cards */}
      <View style={styles.compareRow}>
        {/* Scenario A: Current Path */}
        <View style={[styles.scenarioCard, styles.cardCurrent]}>
          <Text style={styles.scenarioTag}>PATH A</Text>
          <Text style={styles.scenarioName}>Current Path</Text>
          <Text style={styles.scenarioSub}>Based on existing tracked phone usage</Text>

          <View style={styles.metricRow}>
            <Text style={styles.mLabel}>CGPA</Text>
            <Text style={styles.mVal}>{cur.academic_gpa?.toFixed(2)}</Text>
          </View>

          <View style={styles.metricRow}>
            <Text style={styles.mLabel}>Health</Text>
            <Text style={styles.mVal}>{cur.health_index?.toFixed(0)}/100</Text>
          </View>

          <View style={styles.metricRow}>
            <Text style={styles.mLabel}>Burnout</Text>
            <Text style={[styles.mVal, { color: COLORS.accentOrange }]}>
              {cur.burnout_risk?.toFixed(0)}%
            </Text>
          </View>

          <View style={styles.metricRow}>
            <Text style={styles.mLabel}>Savings</Text>
            <Text style={styles.mVal}>₹{Math.round(cur.projected_savings).toLocaleString()}</Text>
          </View>

          <View style={styles.routineSummary}>
            <Text style={styles.routineTitle}>Assumed Routine:</Text>
            <Text style={styles.routineText}>• Sleep: 6.8h</Text>
            <Text style={styles.routineText}>• Screen: 5.8h</Text>
            <Text style={styles.routineText}>• Exercise: 25m</Text>
            <Text style={styles.routineText}>• Study: 2.5h</Text>
          </View>
        </View>

        {/* Scenario B: Improved Path */}
        <View style={[styles.scenarioCard, styles.cardImproved]}>
          <Text style={[styles.scenarioTag, { color: COLORS.accentGreen }]}>PATH B</Text>
          <Text style={styles.scenarioName}>Improved Path</Text>
          <Text style={styles.scenarioSub}>Disciplined sleep & focus sprints</Text>

          <View style={styles.metricRow}>
            <Text style={styles.mLabel}>CGPA</Text>
            <Text style={[styles.mVal, { color: COLORS.primary }]}>
              {imp.academic_gpa?.toFixed(2)}
            </Text>
          </View>

          <View style={styles.metricRow}>
            <Text style={styles.mLabel}>Health</Text>
            <Text style={[styles.mVal, { color: COLORS.accentGreen }]}>
              {imp.health_index?.toFixed(0)}/100
            </Text>
          </View>

          <View style={styles.metricRow}>
            <Text style={styles.mLabel}>Burnout</Text>
            <Text style={[styles.mVal, { color: COLORS.accentGreen }]}>
              {imp.burnout_risk?.toFixed(0)}%
            </Text>
          </View>

          <View style={styles.metricRow}>
            <Text style={styles.mLabel}>Savings</Text>
            <Text style={[styles.mVal, { color: '#FCD34D' }]}>
              ₹{Math.round(imp.projected_savings).toLocaleString()}
            </Text>
          </View>

          <View style={styles.routineSummary}>
            <Text style={styles.routineTitle}>Optimal Regimen:</Text>
            <Text style={styles.routineText}>• Sleep: 7.8h (+1.0h)</Text>
            <Text style={styles.routineText}>• Screen: 4.0h (-1.8h)</Text>
            <Text style={styles.routineText}>• Exercise: 45m (+20m)</Text>
            <Text style={styles.routineText}>• Study: 4.5h (+2.0h)</Text>
          </View>
        </View>
      </View>

      {/* Interactive What-If Adjuster */}
      <View style={styles.card}>
        <Text style={styles.cardTitle}>🎛️ Interactive What-If Simulator</Text>
        <Text style={styles.cardDesc}>
          Simulate how minor daily adjustments compound over a full academic semester.
        </Text>

        {/* Slider 1: Sleep */}
        <View style={styles.sliderControl}>
          <View style={styles.sliderHeader}>
            <Text style={styles.sliderLabel}>Target Sleep</Text>
            <Text style={styles.sliderValue}>{sleepSlider.toFixed(1)} hrs</Text>
          </View>
          <View style={styles.stepBtnRow}>
            <TouchableOpacity
              style={styles.stepBtn}
              onPress={() => setSleepSlider(Math.max(4.0, sleepSlider - 0.5))}
            >
              <Text style={styles.stepBtnText}>- 30m</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.stepBtn}
              onPress={() => setSleepSlider(Math.min(10.0, sleepSlider + 0.5))}
            >
              <Text style={styles.stepBtnText}>+ 30m</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Slider 2: Study */}
        <View style={styles.sliderControl}>
          <View style={styles.sliderHeader}>
            <Text style={styles.sliderLabel}>Target Focused Study</Text>
            <Text style={styles.sliderValue}>{studySlider.toFixed(1)} hrs</Text>
          </View>
          <View style={styles.stepBtnRow}>
            <TouchableOpacity
              style={styles.stepBtn}
              onPress={() => setStudySlider(Math.max(1.0, studySlider - 0.5))}
            >
              <Text style={styles.stepBtnText}>- 30m</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.stepBtn}
              onPress={() => setStudySlider(Math.min(10.0, studySlider + 0.5))}
            >
              <Text style={styles.stepBtnText}>+ 30m</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Slider 3: Screen Time */}
        <View style={styles.sliderControl}>
          <View style={styles.sliderHeader}>
            <Text style={styles.sliderLabel}>Target Daily Screen Time</Text>
            <Text style={styles.sliderValue}>{screenSlider.toFixed(1)} hrs</Text>
          </View>
          <View style={styles.stepBtnRow}>
            <TouchableOpacity
              style={styles.stepBtn}
              onPress={() => setScreenSlider(Math.max(1.0, screenSlider - 0.5))}
            >
              <Text style={styles.stepBtnText}>- 30m</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.stepBtn}
              onPress={() => setScreenSlider(Math.min(14.0, screenSlider + 0.5))}
            >
              <Text style={styles.stepBtnText}>+ 30m</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Slider 4: Exercise */}
        <View style={styles.sliderControl}>
          <View style={styles.sliderHeader}>
            <Text style={styles.sliderLabel}>Target Daily Exercise</Text>
            <Text style={styles.sliderValue}>{exerciseSlider.toFixed(0)} min</Text>
          </View>
          <View style={styles.stepBtnRow}>
            <TouchableOpacity
              style={styles.stepBtn}
              onPress={() => setExerciseSlider(Math.max(0.0, exerciseSlider - 15))}
            >
              <Text style={styles.stepBtnText}>- 15m</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.stepBtn}
              onPress={() => setExerciseSlider(Math.min(180.0, exerciseSlider + 15))}
            >
              <Text style={styles.stepBtnText}>+ 15m</Text>
            </TouchableOpacity>
          </View>
        </View>

        <TouchableOpacity
          style={styles.applyBtn}
          onPress={applyCustomWhatIf}
          activeOpacity={0.8}
        >
          <Text style={styles.applyBtnText}>Recalculate Custom Projection ➔</Text>
        </TouchableOpacity>

        {predictions?.scenario_custom?.metrics ? (
          <View style={[styles.routineSummary, { marginTop: 14 }]}>
            <Text style={[styles.routineTitle, { color: COLORS.primary }]}>
              CUSTOM SCENARIO RESULT:
            </Text>
            <Text style={styles.routineText}>
              CGPA: {predictions.scenario_custom.metrics.academic_gpa?.toFixed(2)} · Health: {predictions.scenario_custom.metrics.health_index?.toFixed(0)}/100 · Lifestyle: {predictions.scenario_custom.metrics.overall_lifestyle_score?.toFixed(0)}/100
            </Text>
          </View>
        ) : null}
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
  deltaCard: {
    backgroundColor: 'rgba(59, 130, 246, 0.12)',
    borderRadius: 14,
    padding: 16,
    borderWidth: 1,
    borderColor: 'rgba(59, 130, 246, 0.3)',
    marginBottom: 16,
  },
  deltaTitle: {
    fontSize: 11,
    fontWeight: '800',
    color: COLORS.primary,
    letterSpacing: 1,
    marginBottom: 10,
  },
  deltaRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  deltaItem: {
    alignItems: 'center',
  },
  deltaVal: {
    fontSize: 16,
    fontWeight: '900',
    color: '#93C5FD',
  },
  deltaLabel: {
    fontSize: 9,
    fontWeight: '700',
    color: COLORS.textMuted,
    marginTop: 2,
  },
  compareRow: {
    flexDirection: 'row',
    gap: 10,
    marginBottom: 16,
  },
  scenarioCard: {
    flex: 1,
    backgroundColor: COLORS.card,
    borderRadius: 14,
    padding: 14,
    borderWidth: 1,
    borderColor: COLORS.cardBorder,
  },
  cardCurrent: {
    borderColor: 'rgba(255, 255, 255, 0.1)',
  },
  cardImproved: {
    borderColor: 'rgba(16, 185, 129, 0.4)',
    backgroundColor: 'rgba(16, 185, 129, 0.05)',
  },
  scenarioTag: {
    fontSize: 10,
    fontWeight: '800',
    color: COLORS.textMuted,
    letterSpacing: 1,
  },
  scenarioName: {
    fontSize: 16,
    fontWeight: '800',
    color: COLORS.text,
    marginTop: 2,
    marginBottom: 2,
  },
  scenarioSub: {
    fontSize: 11,
    color: COLORS.textSubtle,
    marginBottom: 12,
  },
  metricRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 5,
    borderBottomWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.05)',
  },
  mLabel: {
    fontSize: 12,
    color: COLORS.textMuted,
    fontWeight: '600',
  },
  mVal: {
    fontSize: 13,
    color: COLORS.text,
    fontWeight: '800',
  },
  routineSummary: {
    marginTop: 12,
    paddingTop: 8,
    borderTopWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.08)',
  },
  routineTitle: {
    fontSize: 10,
    fontWeight: '700',
    color: COLORS.textMuted,
    marginBottom: 4,
  },
  routineText: {
    fontSize: 11,
    color: COLORS.textSubtle,
    lineHeight: 16,
  },
  card: {
    backgroundColor: COLORS.card,
    borderRadius: 14,
    padding: 16,
    borderWidth: 1,
    borderColor: COLORS.cardBorder,
  },
  cardTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: COLORS.text,
    marginBottom: 4,
  },
  cardDesc: {
    fontSize: 12,
    color: COLORS.textMuted,
    marginBottom: 16,
  },
  sliderControl: {
    marginBottom: 14,
  },
  sliderHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 6,
  },
  sliderLabel: {
    fontSize: 13,
    fontWeight: '600',
    color: COLORS.text,
  },
  sliderValue: {
    fontSize: 14,
    fontWeight: '800',
    color: COLORS.primary,
  },
  stepBtnRow: {
    flexDirection: 'row',
    gap: 8,
  },
  stepBtn: {
    flex: 1,
    backgroundColor: 'rgba(255, 255, 255, 0.06)',
    paddingVertical: 8,
    borderRadius: 8,
    alignItems: 'center',
  },
  stepBtnText: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.text,
  },
  applyBtn: {
    backgroundColor: COLORS.primary,
    borderRadius: 10,
    paddingVertical: 12,
    alignItems: 'center',
    marginTop: 8,
  },
  applyBtnText: {
    fontSize: 13,
    fontWeight: '700',
    color: '#FFFFFF',
  },
});
