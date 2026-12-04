// Define a type for hex color values
// when sending HEX colors, the '#' is omitted
export type HexValue = string;

export interface StreakOptions {
  // Basic Properties
  user: string;
  theme?: string;
  hide_border?: boolean;
  border_radius?: number;
  locale?: string;
  short_numbers?: boolean;

  date_format?:
    'M j[, Y]' | 'j M[ Y]' | '[Y ]M j' | 'j/n[/Y]' | 'n/j[/Y]' | '[Y.]n.j' | '';

  streak_mode?: 'daily' | 'weekly';

  exclude_days?: Array<'Mon' | 'Tue' | 'Wed' | 'Thu' | 'Fri' | 'Sat' | 'Sun'>;

  hide_total_contributions?: boolean;
  hide_current_streak?: boolean;
  hide_longest_streak?: boolean;

  card_width?: number;
  card_height?: number;
  type?: 'svg' | 'png' | 'json';

  // Advanced Properties
  background?: HexValue;
  border?: HexValue;
  stroke?: HexValue;
  ring?: HexValue;
  fire?: HexValue;
  currStreakNum?: HexValue;
  sideNums?: HexValue;
  currStreakLabel?: HexValue;
  sideLabels?: HexValue;
  dates?: HexValue;
  excludeDaysLabel?: HexValue;
}

export type CardRequestParams = Record<string, string | undefined>;

export const cardDefaults = {
  theme: 'default',
  locale: 'en',
  type: 'svg',
  streak_mode: 'daily',
  border_radius: 4.5,
  card_width: 495,
  card_height: 195,
  hide_border: false,
  hide_total_contributions: false,
  hide_current_streak: false,
  hide_longest_streak: false,
  short_numbers: false,
  date_format: '',
} satisfies Omit<StreakOptions, 'user'>;

export function serializeCardOptions(options: StreakOptions): URLSearchParams {
  const query = new URLSearchParams();
  for (const [key, value] of Object.entries(options)) {
    if (
      value === undefined ||
      value === '' ||
      value === cardDefaults[key as keyof typeof cardDefaults]
    )
      continue;
    if (Array.isArray(value) && value.length === 0) continue;
    query.set(key, Array.isArray(value) ? value.join(',') : String(value));
  }
  return query;
}

export function readCardOptions(query: URLSearchParams): CardRequestParams {
  const params: CardRequestParams = Object.create(null);
  for (const [key, value] of query) {
    if (!Object.hasOwn(params, key)) params[key] = value;
  }
  return params;
}

export function getStreakMode(params: CardRequestParams): 'daily' | 'weekly' {
  return (params.streak_mode ?? params.mode) === 'weekly'
    ? 'weekly'
    : cardDefaults.streak_mode;
}

export function getParamValue(
  params: CardRequestParams,
  key: string
): string | undefined {
  return Object.hasOwn(params, key) ? params[key] : undefined;
}

export function isParamTrue(value?: string): boolean {
  return value?.toLowerCase() === 'true';
}

export function getNumberParam(
  params: CardRequestParams,
  key: string,
  fallback: number
): number {
  const raw = getParamValue(params, key);
  if (!raw) return fallback;
  const parsed = Number(raw);
  return Number.isFinite(parsed) ? parsed : fallback;
}
