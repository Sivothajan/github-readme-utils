import type { StreakOptions } from '@/features/streak/card/options';
import type {
  DailyStreakStats,
  WeeklyStreakStats,
} from '@/features/streak/contribution-types';

const WEEKDAY_ABBREVIATIONS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

/**
 * Normalize GitHub weekday names to three-letter abbreviations.
 */
export function normalizeGitHubDays(
  days: string[]
): StreakOptions['exclude_days'] {
  const normalized = days
    .map((day) => day.trim())
    .map((day) => day.slice(0, 3).toLowerCase())
    .map((day) => {
      const index = WEEKDAY_ABBREVIATIONS.findIndex(
        (abbr) => abbr.toLowerCase() === day
      );
      return index === -1 ? null : WEEKDAY_ABBREVIATIONS[index];
    })
    .filter((day): day is NonNullable<StreakOptions['exclude_days']>[number] =>
      Boolean(day)
    );

  return normalized as StreakOptions['exclude_days'];
}

/**
 * Determine if a GitHub contribution date should be excluded.
 */
function isGitHubExcludedDay(date: string, excludedDays: string[]): boolean {
  if (!excludedDays.length) {
    return false;
  }
  const weekday = getGitHubWeekdayAbbreviation(date);
  return excludedDays.includes(weekday);
}

/**
 * Build GitHub contribution stats with streak information.
 */
export function getGitHubContributionStats(
  contributions: Record<string, number>,
  excludedDays: StreakOptions['exclude_days'] = []
): DailyStreakStats {
  const dates = Object.keys(contributions).sort();
  if (!dates.length) {
    throw new Error('No contributions found.');
  }
  const today = dates[dates.length - 1];
  const first = dates[0];
  const stats: DailyStreakStats = {
    mode: 'daily',
    totalContributions: 0,
    firstContribution: '',
    longestStreak: { start: first, end: first, length: 0 },
    currentStreak: { start: first, end: first, length: 0 },
    excludedDays,
  };
  for (const date of dates) {
    const count = contributions[date];
    stats.totalContributions += count;
    if (
      count > 0 ||
      (stats.currentStreak.length > 0 &&
        isGitHubExcludedDay(date, excludedDays))
    ) {
      stats.currentStreak.length += 1;
      stats.currentStreak.end = date;
      if (stats.currentStreak.length === 1) {
        stats.currentStreak.start = date;
      }
      if (!stats.firstContribution) {
        stats.firstContribution = date;
      }
      if (stats.currentStreak.length > stats.longestStreak.length) {
        stats.longestStreak = {
          start: stats.currentStreak.start,
          end: stats.currentStreak.end,
          length: stats.currentStreak.length,
        };
      }
    } else if (date !== today) {
      stats.currentStreak = { start: today, end: today, length: 0 };
    }
  }
  if (!stats.firstContribution) {
    stats.firstContribution = first;
  }
  return stats;
}

/**
 * Calculate the previous Sunday for a GitHub contribution date.
 */
function getGitHubPreviousSunday(date: string): string {
  const parsed = new Date(`${date}T00:00:00Z`);
  const dayOfWeek = parsed.getUTCDay();
  parsed.setUTCDate(parsed.getUTCDate() - dayOfWeek);
  return formatGitHubDate(parsed);
}

/**
 * Build weekly GitHub contribution stats with streak information.
 */
export function getGitHubWeeklyContributionStats(
  contributions: Record<string, number>
): WeeklyStreakStats {
  const dates = Object.keys(contributions).sort();
  if (!dates.length) {
    throw new Error('No contributions found.');
  }
  const thisWeek = getGitHubPreviousSunday(dates[dates.length - 1]);
  const firstDate = dates[0];
  const firstWeek = getGitHubPreviousSunday(firstDate);
  const stats: WeeklyStreakStats = {
    mode: 'weekly',
    totalContributions: 0,
    firstContribution: '',
    longestStreak: { start: firstWeek, end: firstWeek, length: 0 },
    currentStreak: { start: firstWeek, end: firstWeek, length: 0 },
  };
  const weeks: Record<string, number> = {};
  for (const date of dates) {
    const week = getGitHubPreviousSunday(date);
    if (!Object.prototype.hasOwnProperty.call(weeks, week)) {
      weeks[week] = 0;
    }
    const count = contributions[date];
    if (count > 0) {
      weeks[week] += count;
      if (!stats.firstContribution) {
        stats.firstContribution = date;
      }
    }
  }
  const orderedWeeks = Object.keys(weeks).sort();
  for (const week of orderedWeeks) {
    const count = weeks[week];
    stats.totalContributions += count;
    if (count > 0) {
      stats.currentStreak.length += 1;
      stats.currentStreak.end = week;
      if (stats.currentStreak.length === 1) {
        stats.currentStreak.start = week;
      }
      if (stats.currentStreak.length > stats.longestStreak.length) {
        stats.longestStreak = {
          start: stats.currentStreak.start,
          end: stats.currentStreak.end,
          length: stats.currentStreak.length,
        };
      }
    } else if (week !== thisWeek) {
      stats.currentStreak = { start: thisWeek, end: thisWeek, length: 0 };
    }
  }
  if (!stats.firstContribution) {
    stats.firstContribution = firstDate;
  }
  return stats;
}

function getGitHubWeekdayAbbreviation(date: string): string {
  const parsed = new Date(`${date}T00:00:00Z`);
  const dayIndex = parsed.getUTCDay();
  return WEEKDAY_ABBREVIATIONS[dayIndex];
}

/**
 * Format a Date instance as a GitHub-friendly YYYY-MM-DD string.
 */
export function formatGitHubDate(date: Date): string {
  return date.toISOString().slice(0, 10);
}
