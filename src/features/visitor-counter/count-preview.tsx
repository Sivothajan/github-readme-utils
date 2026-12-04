'use client';

import { Minus, Plus, RotateCcw } from 'lucide-react';
import { useEffect, useState } from 'react';

import { EmbedSnippets } from '@/components/layout/embed-snippets';
import { PageFooter } from '@/components/layout/page-footer';
import { PageHeader } from '@/components/layout/page-header';
import { PreviewCard } from '@/components/layout/preview-card';
import { Button, buttonVariants } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import {
  Field,
  FieldDescription,
  FieldGroup,
  FieldLabel,
} from '@/components/ui/field';
import { Input } from '@/components/ui/input';
import { Separator } from '@/components/ui/separator';
import { Skeleton } from '@/components/ui/skeleton';
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from '@/components/ui/tooltip';
import { publicEnv } from '@/config/public-env';
import { renderCounterBadge } from '@/features/visitor-counter/counter-badge';

export default function CountPreview() {
  const [count, setCount] = useState(1520);
  const [identifier, setIdentifier] = useState('');
  const [badge, setBadge] = useState('');

  useEffect(() => {
    let active = true;
    renderCounterBadge(count).then(
      (svg) => {
        if (active) setBadge(svg);
      },
      () => {
        if (active) setBadge('');
      }
    );
    return () => {
      active = false;
    };
  }, [count]);

  const baseUrl = publicEnv.NEXT_PUBLIC_BASE_URL.replace(/\/$/, '');
  const path = identifier.trim().replace(/^\/+/, '');
  const url = `${baseUrl}/count${path ? `/${path}` : ''}`;

  return (
    <main
      className="mx-auto flex min-h-screen w-full max-w-7xl flex-col px-4 pt-5
        sm:px-6 lg:px-8"
    >
      <PageHeader
        active="/count-preview"
        title="Visitor counter builder"
        description="Choose a counter path, test the badge, and copy the embed."
        action={
          <a
            href="#previewSection"
            className={buttonVariants({
              variant: 'secondary',
              className: 'lg:hidden',
            })}
          >
            Jump to preview
          </a>
        }
      />
      <div
        className="grid min-w-0 flex-1 items-start gap-5
          lg:grid-cols-[minmax(0,1fr)_minmax(0,1.06fr)] lg:gap-6"
      >
        <Card id="optionsSection" tabIndex={-1} className="scroll-mt-5">
          <CardHeader>
            <CardTitle role="heading" aria-level={2}>
              Counter settings
            </CardTitle>
            <CardDescription>
              The preview count changes locally.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <FieldGroup>
              <Field>
                <FieldLabel htmlFor="identifier">Identifier / path</FieldLabel>
                <Input
                  id="identifier"
                  placeholder="username or owner/repository"
                  value={identifier}
                  onValueChange={setIdentifier}
                  aria-describedby="counter-path-description"
                />
                <FieldDescription id="counter-path-description">
                  Leave this blank to use the global counter at{' '}
                  <code>/count</code>.
                </FieldDescription>
              </Field>
              <Separator />
              <Field>
                <FieldLabel htmlFor="preview-count">Preview count</FieldLabel>
                <Input
                  id="preview-count"
                  type="number"
                  min={0}
                  inputMode="numeric"
                  value={count}
                  onValueChange={(value) => {
                    const parsed = Number(value);
                    if (Number.isSafeInteger(parsed) && parsed >= 0)
                      setCount(parsed);
                  }}
                />
              </Field>
              <div className="flex flex-wrap gap-2">
                <Button
                  type="button"
                  disabled={count === Number.MAX_SAFE_INTEGER}
                  onClick={() => setCount((value) => value + 1)}
                >
                  <Plus data-icon="inline-start" /> Increase
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  disabled={count === 0}
                  onClick={() => setCount((value) => Math.max(0, value - 1))}
                >
                  <Minus data-icon="inline-start" /> Decrease
                </Button>
                <Tooltip>
                  <TooltipTrigger
                    render={
                      <Button type="button" variant="ghost" size="icon" />
                    }
                    aria-label="Reset to 0"
                    onClick={() => setCount(0)}
                  >
                    <RotateCcw />
                  </TooltipTrigger>
                  <TooltipContent>Reset the preview count to 0</TooltipContent>
                </Tooltip>
              </div>
            </FieldGroup>
          </CardContent>
        </Card>

        <div className="flex min-w-0 flex-col gap-4 lg:sticky lg:top-5">
          <PreviewCard
            format="SVG"
            description="The badge updates as you change the preview count."
          >
            {badge ? (
              <div dangerouslySetInnerHTML={{ __html: badge }} />
            ) : (
              <Skeleton className="h-9 w-50" />
            )}
          </PreviewCard>
          <EmbedSnippets
            markdown={`![Visitor Count](${url})`}
            html={`<img src="${url}" alt="Visitor Count" />`}
            url={url}
          />
        </div>
      </div>
      <PageFooter />
    </main>
  );
}
