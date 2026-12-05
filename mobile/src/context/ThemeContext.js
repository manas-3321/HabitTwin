import React, { createContext, useContext } from 'react';

export const COLORS = {
  bg: '#0F172A', // slate-900
  bgDark: '#020617', // slate-950
  card: '#1E293B', // slate-800
  cardBorder: '#334155', // slate-700
  cardHover: '#283548',
  text: '#F8FAFC', // slate-50
  textMuted: '#94A3B8', // slate-400
  textSubtle: '#64748B', // slate-500

  // Brand Accents
  primary: '#3B82F6', // sapphire blue
  primaryDark: '#1D4ED8',
  accentGreen: '#10B981', // emerald
  accentPurple: '#8B5CF6', // cosmic violet
  accentOrange: '#F59E0B', // amber
  accentRed: '#EF4444', // crimson
  accentCyan: '#06B6D4', // cyan

  // Status Badges
  badgeAuto: '#10B981',
  badgeTracked: '#3B82F6',
  badgeManual: '#F59E0B',
  badgeEstimated: '#8B5CF6',
};

const ThemeContext = createContext({
  colors: COLORS,
});

export const ThemeProvider = ({ children }) => {
  return (
    <ThemeContext.Provider value={{ colors: COLORS }}>
      {children}
    </ThemeContext.Provider>
  );
};

export const useTheme = () => useContext(ThemeContext);
