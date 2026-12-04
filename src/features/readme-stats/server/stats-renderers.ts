import 'server-only';

import { createRequire } from 'node:module';

import type {
  CommonOptions,
  GistCardOptions,
  RepoCardOptions,
  StatCardOptions,
  TopLangOptions,
  WakaTimeOptions,
} from 'github-readme-stats/src/cards/types';
import type {
  GistData,
  RepositoryData,
  StatsData,
  TopLangData,
  WakaTimeData,
} from 'github-readme-stats/src/fetchers/types';

type Options<T> = Partial<Omit<T, 'theme'>> & { theme?: string };
type Renderer<Data, Config> = (data: Data, config: Options<Config>) => string;

const require = createRequire(import.meta.url);

// The pinned JavaScript package exposes typed option shapes but no typed entry point.
const upstream = require('github-readme-stats') as {
  renderRepoCard: Renderer<RepositoryData, RepoCardOptions>;
  renderStatsCard: Renderer<StatsData, StatCardOptions>;
  renderTopLanguages: Renderer<TopLangData, TopLangOptions>;
  renderWakatimeCard: Renderer<Partial<WakaTimeData>, WakaTimeOptions>;
  renderError: (options: {
    message: string;
    renderOptions?: Options<CommonOptions>;
  }) => string;
};
const gist = require('github-readme-stats/src/cards/gist.js') as {
  renderGistCard: Renderer<GistData, GistCardOptions>;
};
const locales = require('github-readme-stats/src/translations.js') as {
  isLocaleAvailable: (locale: string) => boolean;
};
const ranking = require('github-readme-stats/src/calculateRank.js') as {
  calculateRank: (input: {
    all_commits: boolean;
    commits: number;
    prs: number;
    issues: number;
    reviews: number;
    repos: number;
    stars: number;
    followers: number;
  }) => StatsData['rank'];
};

function fitCardBackground<Args extends unknown[]>(
  render: (...args: Args) => string
) {
  return (...args: Args) => {
    const svg = render(...args);
    const viewBox = /^\s*<svg\b[^>]*\bviewBox="0 0 [^\s"]+ ([^\s"]+)"/.exec(
      svg
    );
    const height = Number(viewBox?.[1]);
    if (!Number.isFinite(height) || height <= 1) return svg;

    // The background starts at y=0.5 with a 1px stroke. Match the width inset.
    return svg.replace(
      /(<rect\s+data-testid="card-bg"[^>]*?\bheight=)"99%"/,
      (_, prefix: string) => `${prefix}"${height - 1}"`
    );
  };
}

export const renderers = {
  stats: fitCardBackground(upstream.renderStatsCard),
  languages: fitCardBackground(upstream.renderTopLanguages),
  pin: fitCardBackground(upstream.renderRepoCard),
  gist: fitCardBackground(gist.renderGistCard),
  wakatime: fitCardBackground(upstream.renderWakatimeCard),
};

export const { renderError } = upstream;
export const { isLocaleAvailable } = locales;
export const { calculateRank } = ranking;
