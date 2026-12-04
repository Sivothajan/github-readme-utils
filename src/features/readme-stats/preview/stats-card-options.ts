export const statsCards = {
  stats: { label: 'Profile stats', path: '/api' },
  languages: { label: 'Top languages', path: '/api/top-langs' },
  pin: { label: 'Repository pin', path: '/api/pin' },
  gist: { label: 'Gist pin', path: '/api/gist' },
  wakatime: { label: 'WakaTime', path: '/api/wakatime' },
} as const;

export type StatsCardType = keyof typeof statsCards;

export const statsThemes = [
  { value: 'default', label: 'Default' },
  { value: 'github_dark', label: 'GitHub Dark' },
  { value: 'github_dark_dimmed', label: 'GitHub Dark Dimmed' },
  { value: 'transparent', label: 'Transparent' },
  { value: 'tokyonight', label: 'Tokyo Night' },
  { value: 'catppuccin_mocha', label: 'Catppuccin Mocha' },
  { value: 'radical', label: 'Radical' },
] as const;

export function isStatsCardType(value: string): value is StatsCardType {
  return Object.hasOwn(statsCards, value);
}
