'use client';

import { useEffect, useState } from 'react';

import { Alert, AlertDescription } from '@/components/ui/alert';
import { Skeleton } from '@/components/ui/skeleton';
import type { CardRequestParams } from '@/features/streak/card/options';
import type { CardStats } from '@/features/streak/contribution-types';
import { renderPreview } from '@/features/streak/preview/render-preview';

type Preview =
  | { type: 'svg' | 'json'; value: string }
  | { type: 'png'; value: string; width: number }
  | { type: 'error' };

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
          setPreview({ type: 'png', value: objectUrl, width: result.width });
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

  if (!preview) return <Skeleton className="aspect-[5/2] w-full max-w-lg" />;
  if (preview.type === 'error')
    return (
      <Alert variant="destructive">
        <AlertDescription>Could not generate the preview.</AlertDescription>
      </Alert>
    );
  if (preview.type === 'json') {
    return (
      <pre
        className="max-w-full self-start overflow-auto font-mono text-xs
          whitespace-pre-wrap text-foreground md:text-sm"
      >
        {preview.value}
      </pre>
    );
  }
  if (preview.type === 'png') {
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img
        alt="Streaks PNG Preview"
        src={preview.value}
        width={preview.width}
      />
    );
  }
  return <div dangerouslySetInnerHTML={{ __html: preview.value }} />;
}
