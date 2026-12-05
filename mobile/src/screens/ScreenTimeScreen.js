import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Modal,
} from 'react-native';
import { COLORS } from '../context/ThemeContext';
import { useHabit } from '../context/HabitContext';
import SourceBadge from '../components/SourceBadge';
import UsageStatsService from '../services/UsageStatsService';

export default function ScreenTimeScreen() {
  const { dailySummary, refreshDailySummary } = useHabit();

  const [selectedApp, setSelectedApp] = useState(null);
  const [modalVisible, setModalVisible] = useState(false);

  const summary = dailySummary || {
    screen_time_hours: 4.5,
    screen_time_source: 'AUTOMATIC_USAGE_STATS',
    top_apps: [],
  };

  const appUsage = summary.top_apps || [
    { package_name: 'com.github.android', app_name: 'GitHub Mobile', category: 'productivity', usage_minutes: 75.0, launch_count: 8 },
    { package_name: 'org.coursera.android', app_name: 'Coursera', category: 'education', usage_minutes: 50.0, launch_count: 3 },
    { package_name: 'com.instagram.android', app_name: 'Instagram', category: 'social_media', usage_minutes: 45.0, launch_count: 12 },
    { package_name: 'com.google.android.youtube', app_name: 'YouTube', category: 'entertainment', usage_minutes: 35.0, launch_count: 4 },
  ];

  const socialMins = appUsage
    .filter((a) => a.category === 'social_media')
    .reduce((acc, curr) => acc + (curr.usage_minutes || 0), 0);

  const studyMins = appUsage
    .filter((a) => a.category === 'education' || a.category === 'productivity')
    .reduce((acc, curr) => acc + (curr.usage_minutes || 0), 0);

  const entertainmentMins = appUsage
    .filter((a) => a.category === 'entertainment')
    .reduce((acc, curr) => acc + (curr.usage_minutes || 0), 0);

  const handleEditCategory = (app) => {
    setSelectedApp(app);
    setModalVisible(true);
  };

  const saveCustomCategory = async (newCategory) => {
    if (selectedApp) {
      await UsageStatsService.setAppCategoryOverride(selectedApp.package_name, newCategory);
      setModalVisible(false);
      setSelectedApp(null);
      await refreshDailySummary();
    }
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      {/* Header Card */}
      <View style={styles.heroCard}>
        <View style={styles.badgeRow}>
          <Text style={styles.sectionTag}>USAGESTATSMANAGER</Text>
          <SourceBadge source={summary.screen_time_source || 'AUTOMATIC_USAGE_STATS'} />
        </View>

        <Text style={styles.screenTimeNumber}>
          {summary.screen_time_hours?.toFixed(1) || '0.0'}
          <Text style={styles.screenTimeUnit}> hrs</Text>
        </Text>
        <Text style={styles.screenTimeSub}>Total Foreground Screen Duration Today</Text>

        {/* Category Breakdown Bar */}
        <View style={styles.breakdownRow}>
          <View style={styles.categoryItem}>
            <Text style={styles.catDotSocial}>● Social</Text>
            <Text style={styles.catVal}>{Math.round(socialMins)}m</Text>
          </View>
          <View style={styles.categoryItem}>
            <Text style={styles.catDotStudy}>● Study/Work</Text>
            <Text style={styles.catVal}>{Math.round(studyMins)}m</Text>
          </View>
          <View style={styles.categoryItem}>
            <Text style={styles.catDotEnt}>● Media</Text>
            <Text style={styles.catVal}>{Math.round(entertainmentMins)}m</Text>
          </View>
        </View>
      </View>

      {/* App List */}
      <View style={styles.listHeaderRow}>
        <Text style={styles.listTitle}>APPLICATIONS USED TODAY</Text>
        <Text style={styles.tapHint}>Tap app to re-categorize</Text>
      </View>

      {appUsage.map((app, index) => {
        let catColor = COLORS.textSubtle;
        let catBg = 'rgba(255,255,255,0.06)';
        if (app.category === 'education' || app.category === 'productivity') {
          catColor = '#6EE7B7';
          catBg = 'rgba(16, 185, 129, 0.15)';
        } else if (app.category === 'social_media') {
          catColor = '#FCA5A5';
          catBg = 'rgba(239, 68, 68, 0.15)';
        } else if (app.category === 'entertainment') {
          catColor = '#C4B5FD';
          catBg = 'rgba(139, 92, 246, 0.15)';
        }

        return (
          <TouchableOpacity
            key={app.package_name || index}
            style={styles.appRow}
            onPress={() => handleEditCategory(app)}
            activeOpacity={0.7}
          >
            <View style={styles.rankCol}>
              <Text style={styles.rankText}>#{index + 1}</Text>
            </View>

            <View style={styles.appMeta}>
              <Text style={styles.appName}>{app.app_name || app.package_name}</Text>
              <View style={[styles.catBadge, { backgroundColor: catBg }]}>
                <Text style={[styles.catBadgeText, { color: catColor }]}>
                  {app.category?.toUpperCase() || 'OTHER'}
                </Text>
              </View>
            </View>

            <View style={styles.usageCol}>
              <Text style={styles.usageMinutes}>{Math.round(app.usage_minutes || 0)} min</Text>
              <Text style={styles.launchCount}>{app.launch_count || 0} launches</Text>
            </View>
          </TouchableOpacity>
        );
      })}

      {/* Privacy Notice */}
      <View style={styles.privacyCard}>
        <Text style={styles.privacyTitle}>🔒 Zero Private Inspection</Text>
        <Text style={styles.privacyDesc}>
          HabitTwin only reads package duration and launch frequency via the official Android UsageStatsManager.
          In-app messages, chat conversations, passwords, and browser histories are strictly never accessed.
        </Text>
      </View>

      {/* Category Customization Modal */}
      <Modal
        visible={modalVisible}
        transparent={true}
        animationType="fade"
        onRequestClose={() => setModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalCard}>
            <Text style={styles.modalTitle}>Customize App Category</Text>
            <Text style={styles.modalApp}>{selectedApp?.app_name || selectedApp?.package_name}</Text>
            <Text style={styles.modalDesc}>Select how this app affects your digital twin:</Text>

            <TouchableOpacity
              style={styles.categoryOption}
              onPress={() => saveCustomCategory('education')}
            >
              <Text style={styles.catOptionIcon}>🎓</Text>
              <Text style={styles.catOptionText}>Education / Learning</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.categoryOption}
              onPress={() => saveCustomCategory('productivity')}
            >
              <Text style={styles.catOptionIcon}>💼</Text>
              <Text style={styles.catOptionText}>Productivity / Coding</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.categoryOption}
              onPress={() => saveCustomCategory('social_media')}
            >
              <Text style={styles.catOptionIcon}>💬</Text>
              <Text style={styles.catOptionText}>Social Media / Chat</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.categoryOption}
              onPress={() => saveCustomCategory('entertainment')}
            >
              <Text style={styles.catOptionIcon}>🍿</Text>
              <Text style={styles.catOptionText}>Entertainment / Games</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.categoryOption}
              onPress={() => saveCustomCategory('other')}
            >
              <Text style={styles.catOptionIcon}>⚙️</Text>
              <Text style={styles.catOptionText}>Other / System Utility</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.cancelBtn}
              onPress={() => setModalVisible(false)}
            >
              <Text style={styles.cancelBtnText}>Cancel</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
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
  heroCard: {
    backgroundColor: COLORS.card,
    borderRadius: 16,
    padding: 20,
    marginBottom: 20,
    borderWidth: 1,
    borderColor: COLORS.cardBorder,
  },
  badgeRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  sectionTag: {
    fontSize: 10,
    fontWeight: '800',
    color: COLORS.primary,
    letterSpacing: 1.5,
  },
  screenTimeNumber: {
    fontSize: 44,
    fontWeight: '900',
    color: COLORS.text,
    letterSpacing: -1,
  },
  screenTimeUnit: {
    fontSize: 20,
    fontWeight: '600',
    color: COLORS.textMuted,
  },
  screenTimeSub: {
    fontSize: 13,
    color: COLORS.textMuted,
    marginTop: 2,
    marginBottom: 16,
  },
  breakdownRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingTop: 14,
    borderTopWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.08)',
  },
  categoryItem: {
    alignItems: 'center',
  },
  catDotSocial: {
    fontSize: 11,
    fontWeight: '700',
    color: '#F87171',
    marginBottom: 2,
  },
  catDotStudy: {
    fontSize: 11,
    fontWeight: '700',
    color: '#34D399',
    marginBottom: 2,
  },
  catDotEnt: {
    fontSize: 11,
    fontWeight: '700',
    color: '#A78BFA',
    marginBottom: 2,
  },
  catVal: {
    fontSize: 14,
    fontWeight: '800',
    color: COLORS.text,
  },
  listHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  listTitle: {
    fontSize: 11,
    fontWeight: '800',
    color: COLORS.textMuted,
    letterSpacing: 1,
  },
  tapHint: {
    fontSize: 11,
    color: COLORS.textSubtle,
  },
  appRow: {
    backgroundColor: COLORS.card,
    borderRadius: 12,
    padding: 14,
    marginBottom: 8,
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: COLORS.cardBorder,
  },
  rankCol: {
    width: 28,
  },
  rankText: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.textSubtle,
  },
  appMeta: {
    flex: 1,
    marginRight: 10,
  },
  appName: {
    fontSize: 14,
    fontWeight: '700',
    color: COLORS.text,
    marginBottom: 4,
  },
  catBadge: {
    alignSelf: 'flex-start',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
  },
  catBadgeText: {
    fontSize: 9,
    fontWeight: '800',
    letterSpacing: 0.5,
  },
  usageCol: {
    alignItems: 'flex-end',
  },
  usageMinutes: {
    fontSize: 15,
    fontWeight: '800',
    color: COLORS.text,
  },
  launchCount: {
    fontSize: 11,
    color: COLORS.textSubtle,
    marginTop: 2,
  },
  privacyCard: {
    backgroundColor: 'rgba(15, 23, 42, 0.7)',
    borderRadius: 12,
    padding: 14,
    marginTop: 16,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.06)',
  },
  privacyTitle: {
    fontSize: 12,
    fontWeight: '700',
    color: '#93C5FD',
    marginBottom: 4,
  },
  privacyDesc: {
    fontSize: 11,
    color: COLORS.textMuted,
    lineHeight: 16,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.7)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  modalCard: {
    backgroundColor: COLORS.card,
    borderRadius: 18,
    padding: 22,
    width: '100%',
    maxWidth: 340,
    borderWidth: 1,
    borderColor: COLORS.cardBorder,
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: COLORS.text,
    marginBottom: 4,
  },
  modalApp: {
    fontSize: 14,
    fontWeight: '700',
    color: COLORS.primary,
    marginBottom: 12,
  },
  modalDesc: {
    fontSize: 12,
    color: COLORS.textMuted,
    marginBottom: 16,
  },
  categoryOption: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    paddingHorizontal: 10,
    borderRadius: 8,
    backgroundColor: 'rgba(255, 255, 255, 0.04)',
    marginBottom: 8,
  },
  catOptionIcon: {
    fontSize: 18,
    marginRight: 10,
  },
  catOptionText: {
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.text,
  },
  cancelBtn: {
    marginTop: 10,
    alignItems: 'center',
    paddingVertical: 10,
  },
  cancelBtnText: {
    fontSize: 13,
    color: COLORS.textMuted,
    fontWeight: '600',
  },
});
