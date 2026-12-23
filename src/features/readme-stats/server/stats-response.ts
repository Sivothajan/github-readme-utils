import 'server-only';

import { readmeStatsEnv } from '@/config/readme-stats-env';
import type { StatsCardType } from '@/features/readme-stats/preview/stats-card-options';
import {
  fetchGist,
  fetchProfileStats,
  fetchRepository,
  fetchTopLanguages,
} from '@/features/readme-stats/server/github-stats-data';
import {
  isLocaleAvailable,
  renderError,
  renderers,
} from '@/features/readme-stats/server/stats-renderers';
import { resolveStatsTheme } from '@/features/readme-stats/server/stats-themes';
import { topLanguagesJson } from '@/features/readme-stats/server/top-languages-json';
import { fetchWakaTime } from '@/features/readme-stats/server/wakatime-data';

const cacheDays = {
  stats: [1, 0.5, 2],
  languages: [6, 2, 10],
  pin: [10, 1, 10],
  gist: [2, 1, 10],
  wakatime: [1, 0.5, 2],
} as const;

const blockedNames = new Set([
  'renovate-bot',
  'technote-space',
  'sw-yx',
  'yourusername',
  '[yourusername]',
]);

function statsOptions(params: URLSearchParams) {
  const text = (key: string) => params.get(key)?.trim() || undefined;
  const number = (key: string) => {
    const value = Number(text(key));
    return Number.isFinite(value) ? value : undefined;
  };
  const bool = (key: string) => {
    const value = text(key)?.toLowerCase();
    if (value === 'true') return true;
    if (value === 'false') return false;
  };
  const list = (key: string) =>
    text(key)
      ?.split(',')
      .map((entry) => entry.trim())
      .filter(Boolean) ?? [];
  function choice<const T extends string>(
    key: string,
    choices: readonly T[]
  ): T | undefined {
    return choices.find((entry) => entry === text(key));
  }
  return { text, number, bool, list, choice };
}

export function statsResponseFor(card: StatsCardType) {
  return async function GET(request: Request): Promise<Response> {
    const params = new URL(request.url).searchParams;
    const { text, number, bool, list, choice } = statsOptions(params);
    const locale = text('locale')?.toLowerCase();
    const username = text('username');
    const gist = text('id');
    const repo = text('repo');
    const palette = resolveStatsTheme(text('theme'));
    const shared = {
      theme: palette.theme,
      locale,
      title_color: text('title_color') ?? palette.title_color,
      text_color: text('text_color') ?? palette.text_color,
      icon_color: text('icon_color') ?? palette.icon_color,
      bg_color: text('bg_color') ?? palette.bg_color,
      border_color: text('border_color') ?? palette.border_color,
      hide_border: bool('hide_border'),
      border_radius: number('border_radius'),
    };
    const display = {
      ...shared,
      hide: list('hide'),
      hide_title: bool('hide_title'),
      card_width: number('card_width'),
      custom_title: text('custom_title'),
      disable_animations: bool('disable_animations'),
      hide_progress: bool('hide_progress'),
    };
    const json = card === 'languages' && text('type')?.toLowerCase() === 'json';
    let fetchingLanguageData = false;
    const headers = new Headers({
      'Content-Type': json
        ? 'application/json; charset=utf-8'
        : 'image/svg+xml',
      'Cache-Control': 'no-store',
      'Content-Security-Policy':
        "default-src 'none'; style-src 'unsafe-inline'; sandbox",
      'X-Content-Type-Options': 'nosniff',
    });

    try {
      if (locale && !isLocaleAvailable(locale))
        throw new Error('Language not found.');
      if (card === 'gist') {
        if (!gist) throw new Error('A gist ID is required.');
        if (
          readmeStatsEnv.GIST_WHITELIST &&
          !readmeStatsEnv.GIST_WHITELIST.includes(gist)
        ) {
          throw new Error('This gist is outside the allowlist.');
        }
      } else {
        if (!username) throw new Error('A username is required.');
        const allowlist = readmeStatsEnv.WHITELIST;
        if (
          allowlist
            ? !allowlist.some(
                (name) => name.toLowerCase() === username.toLowerCase()
              )
            : card !== 'wakatime' && blockedNames.has(username.toLowerCase())
        ) {
          throw new Error('This username is outside the allowlist.');
        }
        if (card === 'pin' && !repo)
          throw new Error('A repository name is required.');
      }

      const exclude = new Set([
        ...(readmeStatsEnv.EXCLUDE_REPO ?? []),
        ...list('exclude_repo'),
      ]);
      let body: string;
      switch (card) {
        case 'stats': {
          const include_all_commits = bool('include_all_commits') ?? false;
          const rawYear = number('commits_year');
          const year =
            rawYear &&
            Number.isInteger(rawYear) &&
            rawYear >= 2005 &&
            rawYear <= new Date().getUTCFullYear()
              ? rawYear
              : undefined;
          const show = list('show');
          const data = await fetchProfileStats(username!, {
            allCommits: include_all_commits,
            year,
            exclude,
            show,
          });
          body = renderers.stats(data, {
            ...display,
            show,
            include_all_commits,
            commits_year: year,
            hide_rank: bool('hide_rank'),
            show_icons: bool('show_icons'),
            line_height: text('line_height'),
            ring_color: text('ring_color') ?? palette.ring_color,
            text_bold: bool('text_bold'),
            number_format: text('number_format'),
            number_precision: number('number_precision'),
            rank_icon: choice('rank_icon', ['default', 'github', 'percentile']),
          });
          break;
        }
        case 'languages': {
          const layout = choice('layout', [
            'normal',
            'compact',
            'donut',
            'donut-vertical',
            'pie',
          ]);
          const stats_format = choice('stats_format', ['percentages', 'bytes']);
          if (params.has('layout') && !layout)
            throw new Error('Incorrect layout input.');
          if (params.has('stats_format') && !stats_format)
            throw new Error('Incorrect stats format.');
          fetchingLanguageData = true;
          const data = await fetchTopLanguages(username!, {
            exclude,
            sizeWeight: number('size_weight') ?? 1,
            countWeight: number('count_weight') ?? 0,
          });
          if (json) {
            body = JSON.stringify(
              topLanguagesJson(
                username!,
                data,
                display.hide,
                number('langs_count') ??
                  (layout === 'compact' ||
                  layout === 'pie' ||
                  layout === 'donut-vertical'
                    ? 6
                    : 5)
              )
            );
            break;
          }
          body = renderers.languages(data, {
            ...display,
            layout,
            stats_format,
            langs_count: number('langs_count'),
          });
          break;
        }
        case 'pin':
          body = renderers.pin(await fetchRepository(username!, repo!), {
            ...shared,
            show_owner: bool('show_owner'),
            description_lines_count: number('description_lines_count'),
          });
          break;
        case 'gist':
          body = renderers.gist(await fetchGist(gist!), {
            ...shared,
            show_owner: bool('show_owner'),
          });
          break;
        case 'wakatime':
          body = renderers.wakatime(
            await fetchWakaTime(username!, params.get('api_domain')),
            {
              ...display,
              line_height: text('line_height'),
              layout: choice('layout', ['normal', 'compact']),
              langs_count: number('langs_count'),
              display_format: choice('display_format', ['time', 'percent']),
            }
          );
          break;
      }

      const day = 86_400;
      const [normal, minimum, maximum] = cacheDays[card];
      const seconds =
        readmeStatsEnv.CACHE_SECONDS ??
        Math.min(
          maximum * day,
          Math.max(
            minimum * day,
            Math.floor(number('cache_seconds') ?? normal * day)
          )
        );
      if (process.env.NODE_ENV !== 'development' && seconds > 0) {
        headers.set(
          'Cache-Control',
          `public, max-age=${seconds}, s-maxage=${seconds}, stale-while-revalidate=${day}`
        );
      }
      return new Response(body, { headers });
    } catch (error) {
      const message =
        error instanceof Error && error.constructor === Error
          ? error.message
          : 'Card data could not be loaded.';
      if (json)
        return new Response(
          JSON.stringify({
            error: fetchingLanguageData
              ? 'Language data could not be loaded.'
              : message,
          }),
          { status: fetchingLanguageData ? 502 : 400, headers }
        );
      return new Response(renderError({ message, renderOptions: shared }), {
        headers,
      });
    }
  };
}
