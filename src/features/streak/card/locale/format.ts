import type { LocaleTranslations } from '@/features/streak/card/locale/translations';

type TokenFormatter = (date: Date, locale: string) => string;

const WEEKDAY_ABBREVIATIONS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const WEEKDAY_REFERENCE_DATES = WEEKDAY_ABBREVIATIONS.map(
  (_, index) => new Date(Date.UTC(2023, 0, 1 + index))
);
const OPTIONAL_SECTION_PATTERNS = [/\[[^\]]*]/g, /\{[^}]*}/g];
const OPTIONAL_SECTION_CHARS = /[\[\]\{\}]/g;
const TOKEN_MAP: Record<string, TokenFormatter> = {
  Y: (date) => date.getUTCFullYear().toString(),
  y: (date) => date.getUTCFullYear().toString().slice(-2),
  m: (date) => String(date.getUTCMonth() + 1).padStart(2, '0'),
  n: (date) => String(date.getUTCMonth() + 1),
  d: (date) => String(date.getUTCDate()).padStart(2, '0'),
  j: (date) => String(date.getUTCDate()),
  M: (date, locale) =>
    new Intl.DateTimeFormat(locale, {
      month: 'short',
      timeZone: 'UTC',
    }).format(date),
  F: (date, locale) =>
    new Intl.DateTimeFormat(locale, {
      month: 'long',
      timeZone: 'UTC',
    }).format(date),
};

const sanitizeOptionalSections = (
  format: string,
  includeOptional: boolean
): string => {
  if (!includeOptional) {
    return OPTIONAL_SECTION_PATTERNS.reduce(
      (acc, pattern) => acc.replace(pattern, ''),
      format
    );
  }
  return format.replace(OPTIONAL_SECTION_CHARS, '');
};

const formatWithCustomPattern = (
  date: Date,
  pattern: string,
  locale: string
): string => {
  let escapeNext = false;
  let result = '';
  for (const char of pattern) {
    if (escapeNext) {
      result += char;
      escapeNext = false;
      continue;
    }
    if (char === '\\') {
      escapeNext = true;
      continue;
    }
    const formatter = TOKEN_MAP[char];
    result += formatter ? formatter(date, locale) : char;
  }
  if (escapeNext) {
    result += '\\';
  }
  return result;
};

const toUtcDate = (dateString: string): Date => {
  return new Date(`${dateString}T00:00:00Z`);
};

export const getStringTranslation = (
  translationsMap: LocaleTranslations,
  key: string,
  fallback = ''
): string => {
  const value = translationsMap[key];
  return typeof value === 'string' ? value : fallback;
};

/**
 * Convert date from Y-M-D to more human-readable format.
 */
export function formatDate(
  dateString: string,
  format: string | null | undefined,
  locale: string
): string {
  const date = toUtcDate(dateString);
  if (Number.isNaN(date.getTime())) {
    return '';
  }
  const currentYear = new Date().getUTCFullYear();
  const includeOptional = date.getUTCFullYear() !== currentYear;
  if (format) {
    const processedPattern = sanitizeOptionalSections(format, includeOptional);
    return formatWithCustomPattern(date, processedPattern, locale);
  }
  const options: Intl.DateTimeFormatOptions = includeOptional
    ? { year: 'numeric', month: 'short', day: 'numeric', timeZone: 'UTC' }
    : { month: 'short', day: 'numeric', timeZone: 'UTC' };
  return new Intl.DateTimeFormat(locale, options).format(date);
}

/**
 * Translate days of the week to match the locale.
 */
function translateDays(days: string[], locale: string): string[] {
  if (locale === 'en') {
    return days;
  }
  const formatter = new Intl.DateTimeFormat(locale, {
    weekday: 'short',
    timeZone: 'UTC',
  });
  return days.map((day) => {
    const index = WEEKDAY_ABBREVIATIONS.findIndex(
      (abbr) => abbr.toLowerCase() === day.toLowerCase()
    );
    if (index === -1) {
      return day;
    }
    return formatter.format(WEEKDAY_REFERENCE_DATES[index]);
  });
}

/**
 * Get the excluding days text for the locale.
 */
export function getExcludingDaysText(
  excludedDays: string[],
  localeTranslations: LocaleTranslations,
  localeCode: string
): string {
  const separator =
    getStringTranslation(localeTranslations, 'comma_separator') || ', ';
  const translated = translateDays(excludedDays, localeCode).join(separator);
  const template = getStringTranslation(localeTranslations, 'Excluding {days}');
  return template.replace('{days}', translated);
}

/** Format numbers using locale-aware formatting. */
export function formatNumber(
  num: number,
  localeCode: string,
  useShortNumbers: boolean
): string {
  let value = num;
  let suffix = '';
  if (useShortNumbers) {
    const units = ['', 'K', 'M', 'B', 'T'];
    let unitIndex = 0;
    while (value >= 1000 && unitIndex < units.length - 1) {
      value /= 1000;
      unitIndex += 1;
    }
    value = Math.round(value * 10) / 10;
    suffix = units[unitIndex];
  }
  const formatter = new Intl.NumberFormat(localeCode);
  return `${formatter.format(value)}${suffix}`;
}
