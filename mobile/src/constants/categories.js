/**
 * Shared category metadata for UsageStatsManager app classification
 * and Study Focus subject tracking.
 */

export const APP_CATEGORIES = {
  education: {
    id: 'education',
    label: 'Education / Learning',
    shortLabel: 'EDUCATION',
    icon: '🎓',
    color: '#6EE7B7',
    bgColor: 'rgba(16, 185, 129, 0.15)',
  },
  productivity: {
    id: 'productivity',
    label: 'Productivity / Coding',
    shortLabel: 'PRODUCTIVITY',
    icon: '💼',
    color: '#93C5FD',
    bgColor: 'rgba(59, 130, 246, 0.15)',
  },
  social_media: {
    id: 'social_media',
    label: 'Social Media / Chat',
    shortLabel: 'SOCIAL MEDIA',
    icon: '💬',
    color: '#FCA5A5',
    bgColor: 'rgba(239, 68, 68, 0.15)',
  },
  entertainment: {
    id: 'entertainment',
    label: 'Entertainment / Games',
    shortLabel: 'ENTERTAINMENT',
    icon: '🍿',
    color: '#C4B5FD',
    bgColor: 'rgba(139, 92, 246, 0.15)',
  },
  other: {
    id: 'other',
    label: 'Other / Utility',
    shortLabel: 'OTHER',
    icon: '⚙️',
    color: '#94A3B8',
    bgColor: 'rgba(255, 255, 255, 0.06)',
  },
};

export function getCategoryMeta(categoryKey) {
  return APP_CATEGORIES[categoryKey] || APP_CATEGORIES.other;
}

export const DEFAULT_SUBJECTS = [
  'General Study',
  'Data Structures & Algorithms',
  'Machine Learning & AI',
  'Operating Systems',
  'Calculus & Linear Algebra',
  'Web & Mobile Development',
];
