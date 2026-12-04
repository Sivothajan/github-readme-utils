import 'server-only';

import { Buffer } from 'node:buffer';

import sharp from 'sharp';

export function renderPng(svg: string): Promise<Buffer> {
  return sharp(Buffer.from(svg)).png().toBuffer();
}
