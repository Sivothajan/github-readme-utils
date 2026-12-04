export const statsCards = {
  stats: { label: 'Profile stats', path: '/stats' },
  languages: { label: 'Top languages', path: '/stats/top-langs' },
  pin: { label: 'Repository pin', path: '/stats/pin' },
  gist: { label: 'Gist pin', path: '/stats/gist' },
  wakatime: { label: 'WakaTime', path: '/stats/wakatime' },
} as const;

export type StatsCardType = keyof typeof statsCards;

export type StatsThemeOption = { value: string; label: string };

export function isStatsCardType(value: string): value is StatsCardType {
  return Object.hasOwn(statsCards, value);
}
