import 'server-only';

import { createRequire } from 'node:module';

import type { StatsThemeOption } from '@/features/readme-stats/preview/stats-card-options';
import {
  getAllThemeNames,
  getTheme,
} from '@/features/streak/card/themes/themes';

const require = createRequire(import.meta.url);
const { themes } = require('github-readme-stats/themes/index.js') as {
  themes: Record<string, unknown>;
};

const streakNames = new Set(getAllThemeNames());
const streakPrefix = 'streak:';
const displayNames = new Map([
  ['github', 'GitHub'],
  ['tokyonight', 'Tokyo Night'],
  ['onedark', 'One Dark'],
  ['nord', 'Nord'],
]);

function themeLabel(name: string) {
  return name
    .split(/[-_]+/)
    .map(
      (word) =>
        displayNames.get(word) ?? word.charAt(0).toUpperCase() + word.slice(1)
    )
    .join(' ');
}

const byLabel = (a: StatsThemeOption, b: StatsThemeOption) =>
  a.label.localeCompare(b.label);

export const statsThemeOptions: StatsThemeOption[] = [
  { value: 'default', label: 'Default' },
  ...Object.keys(themes)
    .filter((name) => name !== 'default')
    .map((name) => ({ value: name, label: themeLabel(name) }))
    .sort(byLabel),
  ...[...streakNames]
    .map((name) => ({
      value: streakPrefix + name,
      label: `${themeLabel(name)} (Streak)`,
    }))
    .sort(byLabel),
];

type StatsThemeColors = {
  theme: string;
  title_color?: string;
  text_color?: string;
  icon_color?: string;
  bg_color?: string;
  border_color?: string;
  ring_color?: string;
};

export function resolveStatsTheme(value?: string | null): StatsThemeColors {
  const name = value?.trim().toLowerCase() || 'default';
  if (Object.hasOwn(themes, name)) return { theme: name };

  const upstreamAlias = name.replaceAll('-', '_');
  if (Object.hasOwn(themes, upstreamAlias)) return { theme: upstreamAlias };

  const streakName = name.startsWith(streakPrefix)
    ? name.slice(streakPrefix.length)
    : name;
  const streakSlug = streakName.replaceAll('_', '-');
  if (!streakNames.has(streakSlug)) return { theme: 'default' };

  const palette = getTheme(streakSlug);
  return {
    theme: 'default',
    title_color: palette.currStreakLabel.replace(/^#/, ''),
    text_color: palette.sideNums.replace(/^#/, ''),
    icon_color: palette.fire.replace(/^#/, ''),
    bg_color: palette.background.replace(/^#/, ''),
    border_color: palette.border.replace(/^#/, ''),
    ring_color: palette.ring.replace(/^#/, ''),
  };
}
