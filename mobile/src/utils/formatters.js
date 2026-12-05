/**
 * HabitTwin Mobile Formatting Utilities
 */

/**
 * Formats a duration in minutes into a human-readable "Xh Ym" string.
 * @param {number} totalMinutes
 * @returns {string}
 */
export function formatDurationMinutes(totalMinutes) {
  const mins = Math.max(0, Math.round(Number(totalMinutes) || 0));
  if (mins < 60) {
    return `${mins}m`;
  }
  const hrs = Math.floor(mins / 60);
  const rem = mins % 60;
  return rem > 0 ? `${hrs}h ${rem}m` : `${hrs}h`;
}

/**
 * Formats an INR currency amount cleanly.
 * @param {number} amount
 * @returns {string}
 */
export function formatCurrency(amount) {
  const value = Math.round(Number(amount) || 0);
  return `₹${value.toLocaleString('en-IN')}`;
}

/**
 * Formats an ISO timestamp string to local HH:MM AM/PM.
 * @param {string|null} isoString
 * @returns {string}
 */
export function formatShortTime(isoString) {
  if (!isoString) return 'Not available';
  const d = new Date(isoString);
  if (Number.isNaN(d.getTime())) return 'Not available';
  return d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
}

/**
 * Returns local calendar date in YYYY-MM-DD format.
 * @param {Date} date
 * @returns {string}
 */
export function getLocalDateIso(date = new Date()) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

/**
 * Maps a 0-100 consistency score to a human-readable tier label.
 * @param {number} score
 * @returns {{ label: string, color: string }}
 */
export function getConsistencyLabel(score) {
  const val = Number(score) || 0;
  if (val >= 85) return { label: 'Highly Consistent', color: '#10B981' };
  if (val >= 70) return { label: 'Steady Rhythm', color: '#3B82F6' };
  if (val >= 50) return { label: 'Moderate Drift', color: '#F59E0B' };
  return { label: 'Irregular Schedule', color: '#EF4444' };
}
