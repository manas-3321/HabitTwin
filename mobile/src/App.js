import React, { useState } from 'react';
import {
  SafeAreaView,
  StatusBar,
  StyleSheet,
  View,
  Text,
  TouchableOpacity,
} from 'react-native';
import { ThemeProvider, COLORS } from './context/ThemeContext';
import { AuthProvider, useAuth } from './context/AuthContext';
import { HabitProvider } from './context/HabitContext';

// 13 Required Screens
import LoginScreen from './screens/LoginScreen'; // Screen 1
import ConnectionSetupScreen from './screens/ConnectionSetupScreen'; // Screen 2
import PermissionsDashboardScreen from './screens/PermissionsDashboardScreen'; // Screen 3
import DashboardScreen from './screens/DashboardScreen'; // Screen 4
import ScreenTimeScreen from './screens/ScreenTimeScreen'; // Screen 5
import SleepScreen from './screens/SleepScreen'; // Screen 6
import ActivityScreen from './screens/ActivityScreen'; // Screen 7
import StudyTimerScreen from './screens/StudyTimerScreen'; // Screen 8
import DigitalTwinScreen from './screens/DigitalTwinScreen'; // Screen 9
import FutureComparisonScreen from './screens/FutureComparisonScreen'; // Screen 10
import AiInsightsScreen from './screens/AiInsightsScreen'; // Screen 11
import FutureLetterScreen from './screens/FutureLetterScreen'; // Screen 12
import PrivacySettingsScreen from './screens/PrivacySettingsScreen'; // Screen 13

import TabBar from './components/TabBar';

function MainNavigator() {
  const { isAuthenticated, isLoading } = useAuth();

  // Primary Tab: 'Dashboard' | 'Study' | 'Twin' | 'Gemini' | 'Sensors'
  const [activeTab, setActiveTab] = useState('Dashboard');

  // Sub-screens within tabs
  const [dashSub, setDashSub] = useState('overview'); // 'overview' | 'screentime' | 'sleep' | 'activity'
  const [twinSub, setTwinSub] = useState('avatar'); // 'avatar' | 'comparison'
  const [geminiSub, setGeminiSub] = useState('insights'); // 'insights' | 'letter'
  const [sensorsSub, setSensorsSub] = useState('pairing'); // 'pairing' | 'permissions' | 'privacy'

  if (isLoading) {
    return (
      <View style={styles.loadingContainer}>
        <Text style={styles.loadingLogo}>✨ HABITTWIN</Text>
        <Text style={styles.loadingText}>Initializing Smartphone Sensors...</Text>
      </View>
    );
  }

  if (!isAuthenticated) {
    return <LoginScreen onAuthenticated={() => setActiveTab('Dashboard')} />;
  }

  // Navigation proxy for inner screens
  const navigation = {
    navigate: (target) => {
      if (target === 'ScreenTime') {
        setActiveTab('Dashboard');
        setDashSub('screentime');
      } else if (target === 'Sleep') {
        setActiveTab('Dashboard');
        setDashSub('sleep');
      } else if (target === 'Activity') {
        setActiveTab('Dashboard');
        setDashSub('activity');
      } else if (target === 'StudyTimer') {
        setActiveTab('Study');
      } else if (target === 'PrivacySettings') {
        setActiveTab('Sensors');
        setSensorsSub('privacy');
      } else if (target === 'Permissions') {
        setActiveTab('Sensors');
        setSensorsSub('permissions');
      } else if (target === 'ConnectionSetup') {
        setActiveTab('Sensors');
        setSensorsSub('pairing');
      }
    },
  };

  // Render Sub-Header Navigation Pills
  const renderSubNav = () => {
    if (activeTab === 'Dashboard') {
      return (
        <View style={styles.subNavRow}>
          {[
            { id: 'overview', label: 'Overview' },
            { id: 'screentime', label: '📱 Screen' },
            { id: 'sleep', label: '💤 Sleep' },
            { id: 'activity', label: '🏃 Steps' },
          ].map((item) => (
            <TouchableOpacity
              key={item.id}
              style={[styles.subPill, dashSub === item.id && styles.subPillActive]}
              onPress={() => setDashSub(item.id)}
            >
              <Text style={[styles.subPillText, dashSub === item.id && styles.subPillTextActive]}>
                {item.label}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
      );
    }

    if (activeTab === 'Twin') {
      return (
        <View style={styles.subNavRow}>
          {[
            { id: 'avatar', label: '🧬 Twin Avatar' },
            { id: 'comparison', label: '⚖️ Current vs Improved' },
          ].map((item) => (
            <TouchableOpacity
              key={item.id}
              style={[styles.subPill, twinSub === item.id && styles.subPillActive]}
              onPress={() => setTwinSub(item.id)}
            >
              <Text style={[styles.subPillText, twinSub === item.id && styles.subPillTextActive]}>
                {item.label}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
      );
    }

    if (activeTab === 'Gemini') {
      return (
        <View style={styles.subNavRow}>
          {[
            { id: 'insights', label: '🔍 AI Insights' },
            { id: 'letter', label: '✉️ Future Self Letter' },
          ].map((item) => (
            <TouchableOpacity
              key={item.id}
              style={[styles.subPill, geminiSub === item.id && styles.subPillActive]}
              onPress={() => setGeminiSub(item.id)}
            >
              <Text style={[styles.subPillText, geminiSub === item.id && styles.subPillTextActive]}>
                {item.label}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
      );
    }

    if (activeTab === 'Sensors') {
      return (
        <View style={styles.subNavRow}>
          {[
            { id: 'pairing', label: '📲 Pairing' },
            { id: 'permissions', label: '🛡️ Permissions' },
            { id: 'privacy', label: '⚙️ Privacy & Wipe' },
          ].map((item) => (
            <TouchableOpacity
              key={item.id}
              style={[styles.subPill, sensorsSub === item.id && styles.subPillActive]}
              onPress={() => setSensorsSub(item.id)}
            >
              <Text style={[styles.subPillText, sensorsSub === item.id && styles.subPillTextActive]}>
                {item.label}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
      );
    }

    return null;
  };

  // Render Active Screen Component
  const renderActiveScreen = () => {
    switch (activeTab) {
      case 'Dashboard':
        if (dashSub === 'screentime') return <ScreenTimeScreen />;
        if (dashSub === 'sleep') return <SleepScreen />;
        if (dashSub === 'activity') return <ActivityScreen />;
        return <DashboardScreen navigation={navigation} />;

      case 'Study':
        return <StudyTimerScreen />;

      case 'Twin':
        if (twinSub === 'comparison') return <FutureComparisonScreen />;
        return <DigitalTwinScreen />;

      case 'Gemini':
        if (geminiSub === 'letter') return <FutureLetterScreen />;
        return <AiInsightsScreen />;

      case 'Sensors':
        if (sensorsSub === 'permissions') return <PermissionsDashboardScreen />;
        if (sensorsSub === 'privacy') return <PrivacySettingsScreen navigation={navigation} />;
        return (
          <ConnectionSetupScreen
            onProceedToDashboard={() => {
              setActiveTab('Dashboard');
              setDashSub('overview');
            }}
          />
        );

      default:
        return <DashboardScreen navigation={navigation} />;
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor={COLORS.bgDark} />
      {renderSubNav()}
      <View style={styles.screenBody}>{renderActiveScreen()}</View>
      <TabBar activeTab={activeTab} onSelectTab={setActiveTab} />
    </SafeAreaView>
  );
}

export default function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <HabitProvider>
          <MainNavigator />
        </HabitProvider>
      </AuthProvider>
    </ThemeProvider>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.bgDark,
  },
  screenBody: {
    flex: 1,
  },
  subNavRow: {
    flexDirection: 'row',
    backgroundColor: COLORS.bgDark,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderBottomWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.06)',
    gap: 6,
  },
  subPill: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 8,
    backgroundColor: 'rgba(255, 255, 255, 0.04)',
  },
  subPillActive: {
    backgroundColor: 'rgba(59, 130, 246, 0.2)',
    borderWidth: 1,
    borderColor: COLORS.primary,
  },
  subPillText: {
    fontSize: 11,
    fontWeight: '600',
    color: COLORS.textMuted,
  },
  subPillTextActive: {
    color: '#93C5FD',
    fontWeight: '700',
  },
  loadingContainer: {
    flex: 1,
    backgroundColor: COLORS.bgDark,
    alignItems: 'center',
    justifyContent: 'center',
  },
  loadingLogo: {
    fontSize: 24,
    fontWeight: '900',
    color: COLORS.primary,
    letterSpacing: 2,
    marginBottom: 8,
  },
  loadingText: {
    fontSize: 13,
    color: COLORS.textMuted,
  },
});
