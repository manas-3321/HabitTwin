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
import { useAuth } from '../context/AuthContext';
import { useHabit } from '../context/HabitContext';
import ApiService from '../services/ApiService';

export default function FutureLetterScreen() {
  const { user } = useAuth();
  const { dailySummary } = useHabit();

  const [horizon, setHorizon] = useState('6_months'); // '6_months' | '5_years'
  const [tone, setTone] = useState('motivational'); // 'motivational' | 'honest' | 'gentle'
  const [letterData, setLetterData] = useState(null);
  const [loading, setLoading] = useState(false);

  const generateLetter = async () => {
    setLoading(true);
    try {
      const currentHabits = dailySummary
        ? {
            sleep_hours: dailySummary.sleep_hours || 7.0,
            screen_time_hours: dailySummary.screen_time_hours || 4.5,
            physical_activity_minutes: dailySummary.physical_activity_minutes || 30.0,
            study_hours: dailySummary.study_hours || 3.0,
            daily_spending: dailySummary.daily_spending || 150.0,
          }
        : null;

      const payload = {
        scenario: 'improved',
        horizon: horizon,
        tone: tone,
        user_name: user?.name || 'Explorer',
        user_focus: 'balanced',
        current_habits: currentHabits,
        streak_days: user?.current_streak || 150,
      };
      const res = await ApiService.getFutureLetter(payload);
      setLetterData(res);
    } catch (err) {
      console.warn('Letter generation error:', err);
      // Fallback
      setLetterData({
        title: 'From 2031 With High Alarm: The Five-Year Trap of Doing Nothing',
        theme_badge: '⏳ Sealed Time Capsule • Dispatched From 2031',
        key_quote: 'Small choices made today are either compounding your freedom or compounding your exhaustion.',
        letter_content: `I am writing to you from five years ahead. College was the fork in the road where our trajectory was decided.

Every night you chose to trade sleep for endless doomscrolling, you were borrowing against our adult energy. When you started tracking your screen time and protecting 7.5 hours of rest, our whole world pivoted. Keep showing up. Every Pomodoro session, every walk around campus is building the version of us that stands here today with pride.`,
        suggestions: [
          'Protect 7.5 hours of sleep nightly.',
          'Carve out 1 uninterrupted study hour before lunch.',
          'Review discretionary spending before sleeping.',
        ],
        generated_by: 'simulation_engine_fallback',
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.badge}>CHRONO DISPATCH</Text>
        <Text style={styles.title}>Letter From Your Future Self</Text>
        <Text style={styles.subtitle}>
          A personalized first-person message written back to you based on your actual smartphone habits.
        </Text>
      </View>

      {/* Horizon Selector */}
      <View style={styles.configCard}>
        <Text style={styles.configLabel}>TIME HORIZON</Text>
        <View style={styles.btnRow}>
          <TouchableOpacity
            style={[styles.choiceBtn, horizon === '6_months' && styles.choiceBtnActive]}
            onPress={() => setHorizon('6_months')}
          >
            <Text style={[styles.choiceBtnText, horizon === '6_months' && styles.choiceBtnTextActive]}>
              📅 End of Semester (+6M)
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.choiceBtn, horizon === '5_years' && styles.choiceBtnActive]}
            onPress={() => setHorizon('5_years')}
          >
            <Text style={[styles.choiceBtnText, horizon === '5_years' && styles.choiceBtnTextActive]}>
              ⏳ Adult Career (+5Y)
            </Text>
          </TouchableOpacity>
        </View>

        {/* Tone Selector */}
        <Text style={[styles.configLabel, { marginTop: 14 }]}>CHOSEN TONE</Text>
        <View style={styles.btnRow}>
          {['motivational', 'honest', 'gentle'].map((t) => (
            <TouchableOpacity
              key={t}
              style={[styles.toneBtn, tone === t && styles.toneBtnActive]}
              onPress={() => setTone(t)}
            >
              <Text style={[styles.toneBtnText, tone === t && styles.toneBtnTextActive]}>
                {t.charAt(0).toUpperCase() + t.slice(1)}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        <TouchableOpacity
          style={styles.generateBtn}
          onPress={generateLetter}
          disabled={loading}
          activeOpacity={0.8}
        >
          {loading ? (
            <ActivityIndicator color="#FFFFFF" />
          ) : (
            <Text style={styles.generateBtnText}>✨ Dispatch Letter From Future Self</Text>
          )}
        </TouchableOpacity>
      </View>

      {/* Letter Render Card */}
      {letterData ? (
        <View style={styles.letterCard}>
          {/* Theme Badge */}
          {letterData.theme_badge ? (
            <View style={styles.themePill}>
              <Text style={styles.themeText}>{letterData.theme_badge}</Text>
            </View>
          ) : null}

          <Text style={styles.letterTitle}>{letterData.title}</Text>

          {/* Key Quote Callout */}
          {letterData.key_quote ? (
            <View style={styles.quoteBox}>
              <Text style={styles.quoteText}>"{letterData.key_quote}"</Text>
            </View>
          ) : null}

          {/* Letter Body */}
          <Text style={styles.letterContent}>{letterData.letter_content}</Text>

          {/* Targeted Action Suggestions */}
          {letterData.suggestions && letterData.suggestions.length > 0 ? (
            <View style={styles.suggestionsContainer}>
              <Text style={styles.sugTitle}>NORTH STAR ACTIONS</Text>
              {letterData.suggestions.map((sug, idx) => (
                <View key={idx} style={styles.sugItem}>
                  <Text style={styles.sugBullet}>➔</Text>
                  <Text style={styles.sugText}>{sug}</Text>
                </View>
              ))}
            </View>
          ) : null}

          <Text style={styles.engineTag}>
            Narrative synthesized by {letterData.generated_by || 'Google Gemini AI'}
          </Text>
        </View>
      ) : null}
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
  configCard: {
    backgroundColor: COLORS.card,
    borderRadius: 16,
    padding: 16,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: COLORS.cardBorder,
  },
  configLabel: {
    fontSize: 10,
    fontWeight: '800',
    color: COLORS.textMuted,
    letterSpacing: 1,
    marginBottom: 8,
  },
  btnRow: {
    flexDirection: 'row',
    gap: 8,
  },
  choiceBtn: {
    flex: 1,
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    borderRadius: 8,
    paddingVertical: 10,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: 'transparent',
  },
  choiceBtnActive: {
    backgroundColor: 'rgba(59, 130, 246, 0.15)',
    borderColor: COLORS.primary,
  },
  choiceBtnText: {
    fontSize: 12,
    fontWeight: '600',
    color: COLORS.textMuted,
  },
  choiceBtnTextActive: {
    color: '#93C5FD',
    fontWeight: '700',
  },
  toneBtn: {
    flex: 1,
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    borderRadius: 8,
    paddingVertical: 9,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: 'transparent',
  },
  toneBtnActive: {
    backgroundColor: 'rgba(139, 92, 246, 0.2)',
    borderColor: COLORS.accentPurple,
  },
  toneBtnText: {
    fontSize: 12,
    color: COLORS.textMuted,
    fontWeight: '600',
  },
  toneBtnTextActive: {
    color: '#C4B5FD',
    fontWeight: '700',
  },
  generateBtn: {
    backgroundColor: COLORS.primary,
    borderRadius: 12,
    paddingVertical: 14,
    alignItems: 'center',
    marginTop: 16,
  },
  generateBtnText: {
    fontSize: 14,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  letterCard: {
    backgroundColor: COLORS.card,
    borderRadius: 18,
    padding: 22,
    borderWidth: 1,
    borderColor: 'rgba(139, 92, 246, 0.3)',
    marginBottom: 20,
  },
  themePill: {
    alignSelf: 'flex-start',
    backgroundColor: 'rgba(139, 92, 246, 0.15)',
    borderRadius: 6,
    paddingHorizontal: 8,
    paddingVertical: 4,
    marginBottom: 10,
  },
  themeText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#C4B5FD',
  },
  letterTitle: {
    fontSize: 19,
    fontWeight: '800',
    color: COLORS.text,
    lineHeight: 25,
    marginBottom: 14,
  },
  quoteBox: {
    backgroundColor: 'rgba(15, 23, 42, 0.7)',
    borderRadius: 10,
    borderLeftWidth: 3,
    borderLeftColor: COLORS.primary,
    padding: 12,
    marginBottom: 16,
  },
  quoteText: {
    fontSize: 13,
    fontStyle: 'italic',
    color: '#93C5FD',
    lineHeight: 19,
  },
  letterContent: {
    fontSize: 14,
    color: '#E2E8F0',
    lineHeight: 22,
    marginBottom: 18,
  },
  suggestionsContainer: {
    marginTop: 10,
    paddingTop: 14,
    borderTopWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.08)',
  },
  sugTitle: {
    fontSize: 11,
    fontWeight: '800',
    color: COLORS.accentGreen,
    letterSpacing: 1,
    marginBottom: 8,
  },
  sugItem: {
    flexDirection: 'row',
    marginBottom: 6,
  },
  sugBullet: {
    color: COLORS.accentGreen,
    marginRight: 6,
    fontSize: 12,
  },
  sugText: {
    flex: 1,
    fontSize: 13,
    color: COLORS.textMuted,
    lineHeight: 18,
  },
  engineTag: {
    fontSize: 10,
    color: COLORS.textSubtle,
    textAlign: 'center',
    marginTop: 14,
  },
});
