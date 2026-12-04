import type { ReactNode } from 'react';
import satori from 'satori';

const xmlEntities: Record<string, string> = {
  '&': '&amp;',
  '<': '&lt;',
  '>': '&gt;',
  '"': '&quot;',
  "'": '&#39;',
};

export function escapeSvgText(value: string): string {
  return value.replace(/[&<>"']/g, (character) => xmlEntities[character]);
}

export async function renderSvgLayout(
  layout: ReactNode,
  width: number,
  height: number,
  label: string,
  overlay = '',
  direction: 'ltr' | 'rtl' = 'ltr'
): Promise<string> {
  const svg = await satori(layout, { width, height, fonts: [] });
  // Keep labels as SVG text so the host can use its fonts for every locale.
  return svg
    .replace(
      '<svg ',
      `<svg role="img" direction="${direction}" aria-label="${escapeSvgText(label)}" `
    )
    .replace(/<\/svg>$/, () => overlay + '</svg>');
}
