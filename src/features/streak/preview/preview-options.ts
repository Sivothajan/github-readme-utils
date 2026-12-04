import {
  cardDefaults,
  type StreakOptions,
} from '@/features/streak/card/options';
import type { CardStats } from '@/features/streak/contribution-types';

export const defaultOptions: StreakOptions = {
  ...cardDefaults,
  user: 'Sivothajan',
  exclude_days: [],
};

export const defaultDailyStats: CardStats = {
  mode: 'daily',
  totalContributions: 1798,
  firstContribution: '2021-05-23',
  longestStreak: {
    start: '2025-06-19',
    end: '2025-07-15',
    length: 27,
  },
  currentStreak: {
    start: '2025-11-19',
    end: '2025-11-19',
    length: 0,
  },
  excludedDays: [],
};

export const defaultWeeklyStats: CardStats = {
  mode: 'weekly',
  totalContributions: 1798,
  firstContribution: '2021-05-23',
  longestStreak: {
    start: '2025-01-19',
    end: '2025-11-16',
    length: 44,
  },
  currentStreak: {
    start: '2025-01-19',
    end: '2025-11-16',
    length: 44,
  },
};

export function formatToday(fmt: StreakOptions['date_format']): string {
  if (!fmt) {
    return 'Default';
  }

  const ymdt = new Date('2025-05-23T12:00:00Z');
  const tokens: Record<string, string | number> = {
    M: ymdt.toLocaleString('en', { month: 'short' }),
    j: ymdt.getDate(),
    Y: ymdt.getFullYear(),
    n: ymdt.getMonth() + 1,
  };

  let formatted: string = String(fmt);
  formatted = formatted.replace(/\[(.*?)\]/g, (_match, inner: string) => {
    const replaced = inner.replace(/[MjYn]/g, (t) => String(tokens[t]));
    return replaced.trim() ? replaced : '';
  });

  formatted = formatted.replace(/[MjYn]/g, (t) => String(tokens[t]));
  return formatted;
}

export const dateFormatValues: StreakOptions['date_format'][] = [
  '',
  'M j[, Y]',
  'j M[ Y]',
  '[Y ]M j',
  'j/n[/Y]',
  'n/j[/Y]',
  '[Y.]n.j',
];

export const outputTypesValues: StreakOptions['type'][] = [
  'svg',
  'png',
  'json',
];

export const weekdays: { short: string; full: string }[] = [
  { short: 'Mon', full: 'Monday' },
  { short: 'Tue', full: 'Tuesday' },
  { short: 'Wed', full: 'Wednesday' },
  { short: 'Thu', full: 'Thursday' },
  { short: 'Fri', full: 'Friday' },
  { short: 'Sat', full: 'Saturday' },
  { short: 'Sun', full: 'Sunday' },
];
