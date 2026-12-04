import { renderSvgLayout } from '@/lib/render-svg-layout';

const width = 200;
const height = 36;

async function renderCounterFrame() {
  return renderSvgLayout(
    <div
      style={{
        display: 'flex',
        width,
        height,
        borderRadius: 8,
        overflow: 'hidden',
      }}
    >
      <div style={{ width: 110, height, background: '#555' }} />
      <div style={{ width: 90, height, background: '#4c1' }} />
      <div
        style={{
          position: 'absolute',
          inset: 0,
          backgroundImage: 'linear-gradient(#bbbbbb1a, #0000001a)',
        }}
      />
    </div>,
    width,
    height,
    'Profile Views'
  );
}

let frame: Promise<string> | undefined;

export async function renderCounterBadge(count: number | string) {
  const label = count === 'Error' || /^\d+$/.test(String(count)) ? count : 0;
  frame ??= renderCounterFrame().catch((error: unknown) => {
    frame = undefined;
    throw error;
  });

  return (await frame).replace(
    /<\/svg>$/,
    `<g fill="#fff" font-family="Verdana, sans-serif" font-size="14" text-anchor="middle">
      <text x="55" y="23" fill="#010101" fill-opacity=".3">Profile Views</text>
      <text x="55" y="22">Profile Views</text>
      <text x="155" y="23" fill="#010101" fill-opacity=".3">${label}</text>
      <text x="155" y="22">${label}</text>
    </g></svg>`
  );
}
