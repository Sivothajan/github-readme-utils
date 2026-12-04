import {
  getCardHeight,
  getCardLayout,
  getCardWidth,
} from '@/features/streak/card/layout';
import {
  cardDefaults,
  type CardRequestParams,
  getNumberParam,
} from '@/features/streak/card/options';
import { getRequestedTheme } from '@/features/streak/card/theme';
import type { CardStats } from '@/features/streak/contribution-types';
import { escapeSvgText, renderSvgLayout } from '@/lib/render-svg-layout';

const FIRE =
  'M1.5.67C1.5.67 2.24 3.32 2.24 5.47C2.24 7.53.89 9.2-1.17 9.2C-3.23 9.2-4.79 7.53-4.79 5.47L-4.76 5.11C-6.78 7.51-8 10.62-8 13.99C-8 18.41-4.42 22 0 22C4.42 22 8 18.41 8 13.99C8 8.6 5.41 3.79 1.5.67ZM-.29 19C-2.07 19-3.51 17.6-3.51 15.86C-3.51 14.24-2.46 13.1-.7 12.74C1.07 12.38 2.9 11.53 3.92 10.16C4.31 11.45 4.51 12.81 4.51 16.85C4.51 18.7 2.36 19-.29 19Z';
const ANIMATIONS =
  '<style>@keyframes streak-fade{from{opacity:0}to{opacity:1}}@keyframes streak-pop{0%{font-size:3px;opacity:.2}80%{font-size:34px;opacity:1}100%{font-size:28px;opacity:1}}</style>';

type CardFrameProps = {
  width: number;
  height: number;
  radius: number;
  background: string;
  border: string;
  dividerColor: string;
  columns: number;
};

function CardFrame({
  width,
  height,
  radius,
  background,
  border,
  dividerColor,
  columns,
}: CardFrameProps) {
  const heightOffset = (height - 195) / 2;
  const gradient = background.startsWith('linear-gradient(');
  return (
    <div
      style={{
        display: 'flex',
        width,
        height,
        boxSizing: 'border-box',
        borderRadius: Math.max(0, radius),
        borderWidth: 1,
        borderStyle: 'solid',
        borderColor: border,
        backgroundColor: gradient ? undefined : background,
        backgroundImage: gradient ? background : undefined,
        overflow: 'hidden',
      }}
    >
      {Array.from({ length: Math.max(0, columns - 1) }, (_, index) => (
        <div
          key={index}
          style={{
            position: 'absolute',
            left: (width / columns) * (index + 1) - 1,
            top: 28 + heightOffset / 2,
            width: 1,
            height: 142 + heightOffset / 2,
            backgroundColor: dividerColor,
          }}
        />
      ))}
    </div>
  );
}

function fade(enabled: boolean, delay: number) {
  return enabled
    ? ` style="opacity:0;animation:streak-fade .5s linear ${delay}s forwards"`
    : '';
}

type LabelOptions = {
  x: number;
  y: number;
  size: number;
  color: string;
  bold?: boolean;
  anchor?: 'start' | 'middle' | 'end';
  lineOffset?: number;
  animation?: string;
};

function text(lines: string[], options: LabelOptions) {
  const {
    x,
    y,
    size,
    color,
    bold,
    anchor = 'middle',
    lineOffset = 0,
    animation = '',
  } = options;
  const body =
    lines.length === 1
      ? escapeSvgText(lines[0])
      : lines
          .map(
            (line, index) =>
              `<tspan x="${x}" dy="${index === 0 ? lineOffset : 16}">${escapeSvgText(line)}</tspan>`
          )
          .join('');
  return `<text x="${x}" y="${y}" font-family="Segoe UI, Ubuntu, sans-serif" font-size="${size}" font-weight="${bold ? 700 : 400}" text-anchor="${anchor}" fill="${escapeSvgText(color)}"${animation}>${body}</text>`;
}

export async function generateCard(
  stats: CardStats,
  params: CardRequestParams = {},
  animated = true
) {
  const { width, height, radius, direction, theme, columns, excludedDays } =
    getCardLayout(stats, params);
  const heightOffset = (height - 195) / 2;
  const marks = columns.map(({ kind, value, label, range }, index) => {
    const x = (width / columns.length) * (index + 0.5);
    const current = kind === 'current';
    const delay = kind === 'longest' ? 1.2 : 0.6;
    const top = 19.5 + heightOffset;
    const ring = current
      ? `<path d="M ${x + 15} ${34 + heightOffset} A 40 40 0 1 1 ${x - 15} ${34 + heightOffset}" fill="none" stroke="${escapeSvgText(theme.ring)}" stroke-width="5"${fade(animated, 0.4)}/><path d="${FIRE}" transform="translate(${x} ${top})" fill="${escapeSvgText(theme.fire)}"${fade(animated, 0.6)}/>`
      : '';
    return (
      ring +
      text([value], {
        x,
        y: 80 + heightOffset,
        size: 28,
        bold: true,
        color: current ? theme.currStreakNum : theme.sideNums,
        animation:
          current && animated
            ? ' style="animation:streak-pop .6s linear forwards"'
            : fade(animated, delay),
      }) +
      text(label, {
        x,
        y: (current ? 140 : 116) + heightOffset,
        size: 14,
        bold: current,
        lineOffset: -9,
        color: current ? theme.currStreakLabel : theme.sideLabels,
        animation: fade(animated, current ? 0.9 : delay + 0.1),
      }) +
      text(range, {
        x,
        y: (current ? 166 : 146) + heightOffset,
        size: 12,
        color: theme.dates,
        animation: fade(animated, current ? 0.9 : delay + 0.2),
      })
    );
  });
  if (excludedDays) {
    marks.push(
      text([`* ${excludedDays}`], {
        x: direction === 'rtl' ? width - 5 : 5,
        y: height - 8,
        size: 10,
        anchor: 'start',
        color: theme.excludeDaysLabel,
        animation: fade(animated, 0.9),
      })
    );
  }

  const svg = await renderSvgLayout(
    <CardFrame
      width={width}
      height={height}
      radius={radius}
      background={theme.background}
      border={theme.border}
      dividerColor={theme.stroke}
      columns={columns.length}
    />,
    width,
    height,
    'GitHub contribution streak',
    (animated ? ANIMATIONS : '') + marks.join(''),
    direction
  );
  return { svg, width, height };
}

export async function generateErrorCard(
  message: string,
  params: CardRequestParams = {}
) {
  const theme = getRequestedTheme(params);
  const width = getCardWidth(params);
  const height = getCardHeight(params);
  const radius = getNumberParam(
    params,
    'border_radius',
    cardDefaults.border_radius
  );
  const face = `<g transform="translate(${width / 2} ${height / 2 - 16})" fill="none" stroke="${escapeSvgText(theme.fire)}" stroke-width="5"><circle r="43"/><path d="M-16 16 Q0 -2 16 16"/><path d="M-15 -10h2m26 0h2" stroke-linecap="round"/></g>`;
  const messageText = text([message], {
    x: width / 2,
    y: height / 2 + 64,
    size: 14,
    color: theme.sideLabels,
  });
  const svg = await renderSvgLayout(
    <CardFrame
      width={width}
      height={height}
      radius={radius}
      background={theme.background}
      border={theme.border}
      dividerColor={theme.stroke}
      columns={0}
    />,
    width,
    height,
    message,
    face + messageText
  );
  return { svg, width, height };
}
