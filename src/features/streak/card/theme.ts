import { getAllColors } from '@/features/streak/card/colors/colors';
import {
  type CardRequestParams,
  getParamValue,
  isParamTrue,
} from '@/features/streak/card/options';
import { getTheme } from '@/features/streak/card/themes/themes';

const cssColors = new Set(getAllColors().map((color) => color.toLowerCase()));
const HEX_COLOR_PATTERN =
  /^([a-f0-9]{3}|[a-f0-9]{4}|[a-f0-9]{6}|[a-f0-9]{8})$/i;
const BACKGROUND_GRADIENT_PATTERN =
  /^-?\d+,(?:[a-f0-9]{3,8})(?:,[a-f0-9]{3,8})+$/i;
/** Normalize a theme name. */
function normalizeThemeName(theme: string): string {
  return theme.toLowerCase().replace(/_/g, '-');
}

/**
 * Check theme and color customization parameters to generate a theme mapping.
 */
export function getRequestedTheme(
  params: CardRequestParams
): Record<string, string> {
  const selectedTheme = normalizeThemeName(
    getParamValue(params, 'theme') ?? 'default'
  );
  const theme = { ...getTheme(selectedTheme) } as Record<string, string>;
  Object.keys(theme).forEach((prop) => {
    const rawValue = getParamValue(params, prop);
    if (!rawValue) {
      return;
    }
    const normalized = rawValue.toLowerCase();
    if (HEX_COLOR_PATTERN.test(normalized)) {
      theme[prop] = `#${normalized}`;
      return;
    }
    if (cssColors.has(normalized)) {
      theme[prop] = normalized;
      return;
    }
    if (prop === 'background' && BACKGROUND_GRADIENT_PATTERN.test(normalized)) {
      theme[prop] = normalized;
    }
  });
  if (isParamTrue(getParamValue(params, 'hide_border'))) {
    theme.border = '#0000';
  }
  const [angle, ...colors] = theme.background.split(',');
  if (colors.length >= 2) {
    theme.background = `linear-gradient(${Number(angle) + 90}deg, ${colors.map((color) => '#' + color).join(', ')})`;
  }
  return theme;
}
