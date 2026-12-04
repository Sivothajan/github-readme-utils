'use client';

import { useEffect, useState } from 'react';

import type { CardRequestParams } from '@/features/streak/card/options';
import type { CardStats } from '@/features/streak/contribution-types';
import { renderPreview } from '@/features/streak/preview/render-preview';

type Preview =
  { type: 'svg' | 'json' | 'png'; value: string } | { type: 'error' };

export function StreakPreviewOutput({
  stats,
  params,
}: {
  stats: CardStats;
  params: CardRequestParams;
}) {
  const [preview, setPreview] = useState<Preview>();

  useEffect(() => {
    let cancelled = false;
    let objectUrl: string | undefined;

    renderPreview(stats, params).then(
      (result) => {
        if (cancelled) return;
        if (result.type === 'png') {
          objectUrl = URL.createObjectURL(result.blob);
          setPreview({ type: 'png', value: objectUrl });
        } else if (result.type === 'json') {
          setPreview({
            type: 'json',
            value: JSON.stringify(JSON.parse(result.body), null, 2),
          });
        } else {
          setPreview({ type: 'svg', value: result.svg });
        }
      },
      () => {
        if (!cancelled) setPreview({ type: 'error' });
      }
    );

    return () => {
      cancelled = true;
      if (objectUrl) URL.revokeObjectURL(objectUrl);
    };
  }, [stats, params]);

  if (!preview) return null;
  if (preview.type === 'error')
    return <p role="status">Error generating preview</p>;
  if (preview.type === 'json') {
    return (
      <pre className="whitespace-pre-wrap font-mono text-xs text-emerald-600 md:text-sm dark:text-emerald-400">
        {preview.value}
      </pre>
    );
  }
  if (preview.type === 'png') {
    // eslint-disable-next-line @next/next/no-img-element
    return <img alt="Streaks PNG Preview" src={preview.value} />;
  }
  return <div dangerouslySetInnerHTML={{ __html: preview.value }} />;
}
