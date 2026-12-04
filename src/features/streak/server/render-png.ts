import 'server-only';

import { Buffer } from 'node:buffer';

import sharp from 'sharp';

import { pngScale } from '@/features/streak/card/output';

export function renderPng(svg: string): Promise<Buffer> {
  return sharp(Buffer.from(svg), { density: 72 * pngScale })
    .png()
    .toBuffer();
}
