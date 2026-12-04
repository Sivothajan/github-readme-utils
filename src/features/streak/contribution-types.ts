import type { StreakOptions } from '@/features/streak/card/options';

type GitHubStreak = {
  start: string;
  end: string;
  length: number;
};

export type DailyStreakStats = {
  mode: 'daily';
  totalContributions: number;
  firstContribution: string;
  longestStreak: GitHubStreak;
  currentStreak: GitHubStreak;
  excludedDays: StreakOptions['exclude_days'];
};

export type WeeklyStreakStats = {
  mode: 'weekly';
  totalContributions: number;
  firstContribution: string;
  longestStreak: GitHubStreak;
  currentStreak: GitHubStreak;
};

export type CardStats = DailyStreakStats | WeeklyStreakStats;
