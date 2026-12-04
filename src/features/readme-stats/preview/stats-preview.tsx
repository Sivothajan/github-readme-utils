'use client';

import { ArrowDown, Eye } from 'lucide-react';
import { useCallback, useState } from 'react';

import { EmbedSnippets } from '@/components/layout/embed-snippets';
import { PageFooter } from '@/components/layout/page-footer';
import { PageHeader } from '@/components/layout/page-header';
import { PreviewCard } from '@/components/layout/preview-card';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Button, buttonVariants } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import {
  Combobox,
  ComboboxContent,
  ComboboxEmpty,
  ComboboxInput,
  ComboboxItem,
  ComboboxList,
} from '@/components/ui/combobox';
import {
  Field,
  FieldDescription,
  FieldGroup,
  FieldLabel,
} from '@/components/ui/field';
import { Input } from '@/components/ui/input';
import { Skeleton } from '@/components/ui/skeleton';
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group';
import { publicEnv } from '@/config/public-env';
import {
  isStatsCardType,
  statsCards,
  type StatsCardType,
  type StatsThemeOption,
} from '@/features/readme-stats/preview/stats-card-options';

function StatsImage({ src, label }: { src: string; label: string }) {
  const [state, setState] = useState<'loading' | 'loaded' | 'error'>('loading');
  const syncImage = useCallback((image: HTMLImageElement | null) => {
    if (image?.complete) setState(image.naturalWidth ? 'loaded' : 'error');
  }, []);
  if (state === 'error') {
    return (
      <Alert variant="destructive">
        <AlertDescription>Could not load the card.</AlertDescription>
      </Alert>
    );
  }

  return (
    <div
      className="grid w-full place-items-center"
      aria-busy={state === 'loading'}
    >
      {state === 'loading' && (
        <Skeleton className="aspect-[5/2] w-full max-w-sm" />
      )}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        ref={syncImage}
        hidden={state === 'loading'}
        src={src}
        alt={label}
        onLoad={() => setState('loaded')}
        onError={() => setState('error')}
      />
    </div>
  );
}

export default function StatsPreview({
  themes,
}: {
  themes: StatsThemeOption[];
}) {
  const [card, setCard] = useState<StatsCardType>('stats');
  const [githubUser, setGitHubUser] = useState('');
  const [wakatimeUser, setWakaTimeUser] = useState('');
  const [repo, setRepo] = useState('');
  const [gist, setGist] = useState('');
  const [theme, setTheme] = useState<string>('default');
  const [layout, setLayout] = useState('normal');
  const [submitted, setSubmitted] = useState<{
    path: string;
    attempt: number;
  }>();
  const { label, path } = statsCards[card];
  const user = card === 'wakatime' ? wakatimeUser : githubUser;
  const hasLayout = card === 'languages' || card === 'wakatime';
  const options = new URLSearchParams();
  if (theme !== 'default') options.set('theme', theme);
  if (hasLayout && layout !== 'normal') options.set('layout', layout);

  const sample = new URLSearchParams(options);
  sample.set('card', card);

  const ready =
    card === 'gist'
      ? Boolean(gist.trim())
      : Boolean(user.trim() && (card !== 'pin' || repo.trim()));
  if (card === 'gist') options.set('id', gist.trim());
  else options.set('username', user.trim());
  if (card === 'pin') options.set('repo', repo.trim());
  const livePath = `${path}?${options}`;
  const live = ready && submitted?.path === livePath;
  const previewPath = live ? livePath : `/stats-preview/sample?${sample}`;
  const embedUrl = new URL(livePath, publicEnv.NEXT_PUBLIC_BASE_URL).href;

  return (
    <main
      className="mx-auto flex min-h-screen w-full max-w-7xl flex-col px-4 pt-5
        sm:px-6 lg:px-8"
    >
      <PageHeader
        active="/stats-preview"
        title="GitHub stats card builder"
        description="Choose a card, preview it, and copy the embed for your README."
        action={
          <a
            href="#previewSection"
            className={buttonVariants({
              variant: 'secondary',
              className: 'lg:hidden',
            })}
          >
            Jump to preview <ArrowDown data-icon="inline-end" />
          </a>
        }
      />
      <div
        className="grid min-w-0 flex-1 items-start gap-5
          lg:grid-cols-[minmax(0,1fr)_minmax(0,1.06fr)] lg:gap-6"
      >
        <Card id="optionsSection" tabIndex={-1} className="min-w-0 scroll-mt-5">
          <CardHeader>
            <CardTitle role="heading" aria-level={2}>
              Card settings
            </CardTitle>
          </CardHeader>
          <CardContent>
            <form
              onSubmit={(event) => {
                event.preventDefault();
                if (ready) {
                  setSubmitted((previous) => ({
                    path: livePath,
                    attempt: (previous?.attempt ?? 0) + 1,
                  }));
                  if (window.matchMedia('(width < 64rem)').matches)
                    document.getElementById('previewSection')?.focus();
                }
              }}
            >
              <FieldGroup>
                <Field>
                  <FieldLabel id="stats-card-type">Card type</FieldLabel>
                  <ToggleGroup
                    aria-labelledby="stats-card-type"
                    variant="outline"
                    value={[card]}
                    onValueChange={([value]) => {
                      if (value && isStatsCardType(value)) setCard(value);
                    }}
                    className="w-full flex-wrap"
                  >
                    {Object.entries(statsCards).map(([value, item]) => (
                      <ToggleGroupItem key={value} value={value}>
                        {item.label}
                      </ToggleGroupItem>
                    ))}
                  </ToggleGroup>
                </Field>
                {card === 'gist' ? (
                  <Field>
                    <FieldLabel htmlFor="stats-gist">Gist ID</FieldLabel>
                    <Input
                      id="stats-gist"
                      required
                      value={gist}
                      onChange={(event) => setGist(event.target.value)}
                      aria-describedby="stats-gist-help"
                    />
                    <FieldDescription id="stats-gist-help">
                      Use the last part of a public gist URL.
                    </FieldDescription>
                  </Field>
                ) : (
                  <Field>
                    <FieldLabel htmlFor="stats-username">
                      {card === 'wakatime'
                        ? 'WakaTime username'
                        : 'GitHub username'}
                    </FieldLabel>
                    <Input
                      id="stats-username"
                      required
                      autoCapitalize="none"
                      spellCheck={false}
                      value={user}
                      onChange={(event) => {
                        const value = event.target.value;
                        if (card === 'wakatime') setWakaTimeUser(value);
                        else setGitHubUser(value);
                      }}
                    />
                  </Field>
                )}
                {card === 'pin' && (
                  <Field>
                    <FieldLabel htmlFor="stats-repo">
                      Repository name
                    </FieldLabel>
                    <Input
                      id="stats-repo"
                      required
                      autoCapitalize="none"
                      spellCheck={false}
                      value={repo}
                      onChange={(event) => setRepo(event.target.value)}
                    />
                  </Field>
                )}
                <Field>
                  <FieldLabel htmlFor="stats-theme">Card theme</FieldLabel>
                  <Combobox
                    items={themes}
                    value={themes.find(({ value }) => value === theme) ?? null}
                    itemToStringValue={(item) => item.label}
                    autoHighlight
                    onValueChange={(item) => {
                      if (item) setTheme(item.value);
                    }}
                  >
                    <ComboboxInput
                      id="stats-theme"
                      className="w-full"
                      placeholder="Search themes…"
                    />
                    <ComboboxContent>
                      <ComboboxEmpty>No matching themes.</ComboboxEmpty>
                      <ComboboxList>
                        {(item: StatsThemeOption) => (
                          <ComboboxItem key={item.value} value={item}>
                            {item.label}
                          </ComboboxItem>
                        )}
                      </ComboboxList>
                    </ComboboxContent>
                  </Combobox>
                </Field>
                {hasLayout && (
                  <Field>
                    <FieldLabel id="stats-layout">Layout</FieldLabel>
                    <ToggleGroup
                      aria-labelledby="stats-layout"
                      variant="outline"
                      value={[layout]}
                      onValueChange={([value]) => {
                        if (value) setLayout(value);
                      }}
                    >
                      <ToggleGroupItem value="normal">Normal</ToggleGroupItem>
                      <ToggleGroupItem value="compact">Compact</ToggleGroupItem>
                    </ToggleGroup>
                  </Field>
                )}
                <Button type="submit" disabled={!ready} className="self-start">
                  <Eye data-icon="inline-start" />
                  Preview with live data
                </Button>
              </FieldGroup>
            </form>
          </CardContent>
        </Card>
        <div className="flex min-w-0 flex-col gap-4 lg:sticky lg:top-5">
          <PreviewCard
            format="SVG"
            description={
              live
                ? 'Showing the result from the card endpoint.'
                : 'Showing sample data.'
            }
          >
            <StatsImage
              key={live ? `${previewPath}:${submitted.attempt}` : previewPath}
              src={previewPath}
              label={`${label} preview`}
            />
          </PreviewCard>
          {ready && (
            <EmbedSnippets
              markdown={`![${label}](${embedUrl})`}
              html={`<img alt="${label}" src="${embedUrl.replaceAll('&', '&amp;')}" />`}
              url={embedUrl}
            />
          )}
        </div>
      </div>
      <PageFooter />
    </main>
  );
}
