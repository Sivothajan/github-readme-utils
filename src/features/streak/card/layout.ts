import {
  formatDate,
  formatNumber,
  getExcludingDaysText,
  getStringTranslation,
} from '@/features/streak/card/locale/format';
import {
  getTranslation,
  type LocaleTranslations,
} from '@/features/streak/card/locale/translations';
import {
  cardDefaults,
  type CardRequestParams,
  getNumberParam,
  getParamValue,
} from '@/features/streak/card/options';
import { getRequestedTheme } from '@/features/streak/card/theme';
import type {
  CardStats,
  DailyStreakStats,
} from '@/features/streak/contribution-types';

const utf8WordWrap = (
  text: string,
  width = 75,
  breakStr = '\n',
  cutLongWords = false
): string => {
  if (width <= 0) {
    return text;
  }
  const wrapRegex = new RegExp(`(.{1,${width}})(?:\\s|$)`, 'gus');
  let wrapped = text.replace(
    wrapRegex,
    (_, chunk: string) => `${chunk}${breakStr}`
  );
  if (cutLongWords) {
    const longWordRegex = new RegExp(`(\\S{${width}})(?=\\S)`, 'gu');
    wrapped = wrapped.replace(longWordRegex, `$1${breakStr}`);
  }
  return wrapped.endsWith(breakStr)
    ? wrapped.slice(0, -breakStr.length)
    : wrapped;
};

const utf8Strlen = (text: string): number => {
  return Array.from(text).length;
};

function splitLines(text: string, maxChars: number): string[] {
  let processed = text;
  if (
    maxChars > 0 &&
    utf8Strlen(processed) > maxChars &&
    !processed.includes('\n')
  ) {
    processed = processed.includes(' - ')
      ? processed.replace(' - ', '\n- ')
      : utf8WordWrap(processed, maxChars, '\n', true);
  }
  return processed.split('\n');
}

/** Get the card width from params. */
export function getCardWidth(
  params: CardRequestParams,
  numColumns = 3
): number {
  const minimumWidth = 100 * numColumns;
  const requestedWidth = getNumberParam(
    params,
    'card_width',
    cardDefaults.card_width
  );
  return Math.max(1, minimumWidth, requestedWidth);
}

/** Get the card height from params. */
export function getCardHeight(params: CardRequestParams): number {
  const minimumHeight = 170;
  const requestedHeight = getNumberParam(
    params,
    'card_height',
    cardDefaults.card_height
  );
  return Math.max(minimumHeight, requestedHeight);
}

const getStreakText = (
  localeTranslations: LocaleTranslations,
  stats: CardStats,
  cardWidth: number,
  numColumns: number
) => {
  const maxChars =
    numColumns > 0 ? Math.floor(cardWidth / numColumns / 7.5) : 0;
  const totalText = splitLines(
    getStringTranslation(localeTranslations, 'Total Contributions'),
    maxChars
  );
  const isWeekly = stats.mode === 'weekly';
  const currentKey = isWeekly ? 'Week Streak' : 'Current Streak';
  const longestKey = isWeekly ? 'Longest Week Streak' : 'Longest Streak';
  const currentText = splitLines(
    getStringTranslation(localeTranslations, currentKey),
    maxChars
  );
  const longestText = splitLines(
    getStringTranslation(localeTranslations, longestKey),
    maxChars
  );
  return { totalText, currentText, longestText };
};

const getRangeText = (
  text: string,
  cardWidth: number,
  numColumns: number
): string[] => {
  const maxChars = numColumns > 0 ? Math.floor(cardWidth / numColumns / 6) : 0;
  return splitLines(text, maxChars);
};

const hasExcludedDays = (stats: CardStats): stats is DailyStreakStats => {
  return stats.mode === 'daily' && Array.isArray(stats.excludedDays);
};

type ColumnKind = 'total' | 'current' | 'longest';

interface CardColumn {
  kind: ColumnKind;
  value: string;
  label: string[];
  range: string[];
}

export function getCardLayout(stats: CardStats, params: CardRequestParams) {
  const theme = getRequestedTheme(params);
  const locale = getParamValue(params, 'locale') ?? cardDefaults.locale;
  const translations = getTranslation(locale);
  const direction = translations.rtl ? 'rtl' : 'ltr';
  const dateFormat =
    getParamValue(params, 'date_format') ??
    (typeof translations.date_format === 'string'
      ? translations.date_format
      : undefined);
  const shortNumbers = getParamValue(params, 'short_numbers') === 'true';
  const active = [
    getParamValue(params, 'hide_total_contributions') !== 'true',
    getParamValue(params, 'hide_current_streak') !== 'true',
    getParamValue(params, 'hide_longest_streak') !== 'true',
  ];
  const count = active.filter(Boolean).length;
  const width = getCardWidth(params, count);
  const height = getCardHeight(params);
  const radius = getNumberParam(
    params,
    'border_radius',
    cardDefaults.border_radius
  );
  const labels = getStreakText(translations, stats, width, count);

  function range(start: string, end: string) {
    const first = formatDate(start, dateFormat, locale);
    const last = formatDate(end, dateFormat, locale);
    return getRangeText(
      first === last ? first : `${first} - ${last}`,
      width,
      count
    );
  }

  const columns: CardColumn[] = [
    {
      kind: 'total',
      value: formatNumber(stats.totalContributions, locale, shortNumbers),
      label: labels.totalText,
      range: getRangeText(
        `${formatDate(stats.firstContribution, dateFormat, locale)} - ${getStringTranslation(translations, 'Present')}`,
        width,
        count
      ),
    },
    {
      kind: 'current',
      value: formatNumber(stats.currentStreak.length, locale, shortNumbers),
      label: labels.currentText,
      range: range(stats.currentStreak.start, stats.currentStreak.end),
    },
    {
      kind: 'longest',
      value: formatNumber(stats.longestStreak.length, locale, shortNumbers),
      label: labels.longestText,
      range: range(stats.longestStreak.start, stats.longestStreak.end),
    },
  ];
  const visible = columns.filter((_, index) => active[index]);
  if (direction === 'rtl') visible.reverse();

  return {
    width,
    height,
    radius,
    direction,
    theme,
    columns: visible,
    excludedDays:
      hasExcludedDays(stats) && stats.excludedDays?.length
        ? getExcludingDaysText(stats.excludedDays, translations, locale)
        : undefined,
  } as const;
}
