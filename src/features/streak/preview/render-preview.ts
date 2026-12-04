import type { CardRequestParams } from '@/features/streak/card/options';
import { pngScale, prepareCardOutput } from '@/features/streak/card/output';
import type { CardStats } from '@/features/streak/contribution-types';

async function imageToPng(svg: string, width: number, height: number) {
  const url = URL.createObjectURL(new Blob([svg], { type: 'image/svg+xml' }));
  try {
    const image = new Image();
    image.src = url;
    await image.decode();
    const canvas = document.createElement('canvas');
    canvas.width = Math.round(width * pngScale);
    canvas.height = Math.round(height * pngScale);
    const context = canvas.getContext('2d');
    if (!context) throw new Error('Canvas is unavailable');
    context.drawImage(image, 0, 0, canvas.width, canvas.height);

    return await new Promise<Blob>((resolve, reject) => {
      canvas.toBlob((blob) => {
        if (blob) resolve(blob);
        else reject(new Error('Failed to encode the preview as PNG'));
      }, 'image/png');
    });
  } finally {
    URL.revokeObjectURL(url);
  }
}

export async function renderPreview(
  stats: CardStats,
  params: CardRequestParams
) {
  const card = await prepareCardOutput(stats, {
    ...params,
    disable_animations: 'true',
  });
  if (card.type !== 'png') return card;

  return {
    type: 'png',
    blob: await imageToPng(card.svg, card.width, card.height),
    width: card.width,
  } as const;
}
