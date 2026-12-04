# GitHub README Utils

Add GitHub stats, a contribution streak card, or a visitor counter to your README.

## Use it

Open the [streak card builder](https://readme-utils.vercel.app/streak-preview)
or the [visitor counter builder](https://readme-utils.vercel.app/count-preview).
Set your options and copy the embed.

```markdown
![GitHub streak](https://readme-utils.vercel.app/streak?user=your-username)
![Visitor count](https://readme-utils.vercel.app/count/your-username)
```

Streak cards use SVG by default. Choose PNG or JSON in the builder or set the
`type` query parameter. PNGs render at twice the card dimensions. Set the HTML
image width to the card width to display it at that size.

## GitHub stats cards

Open the [stats card builder](https://readme-utils.vercel.app/stats-preview) to
preview any of the five cards and copy its embed.

Use these GitHub Readme Stats routes on the same deployment. Replace the host
in an existing embed to keep its options.

| Card           | Example path                                     |
| -------------- | ------------------------------------------------ |
| Profile stats  | `/api?username=your-username`                    |
| Top languages  | `/api/top-langs?username=your-username`          |
| Repository pin | `/api/pin?username=your-username&repo=your-repo` |
| Gist pin       | `/api/gist?id=your-gist-id`                      |
| WakaTime       | `/api/wakatime?username=your-username`           |

Use a GitHub token limited to public data. The stats routes use
`GITHUB_TOKEN` by default and support numbered `PAT_` tokens for fallback.
Set `WAKATIME_API_HOST` to allow an alternate HTTPS host in the `api_domain`
option. Public health is at `/api/status/up`. Token diagnostics at
`/api/status/pat-info` require the bearer token set in
`README_STATS_STATUS_TOKEN`.

## Run locally

Use Node.js 24+ and the Bun version in [.bun-version](.bun-version).
Copy [`.env.example`](.env.example) to `.env` and fill in `GITHUB_TOKEN`.
Add the Redis credentials to enable visitor counts. Set
`NEXT_PUBLIC_BASE_URL` to your deployed URL when self-hosting.

```sh
bun install --frozen-lockfile
bun run dev
```

Run `bun run lint`, `bun run typecheck`, `bun run format:check`, and
`bun run knip` before submitting changes. See [AGENTS.md](AGENTS.md) for
project conventions and local agent skills.

## Deploy

Import this repo as one Next.js site on Vercel or Netlify. Use Node.js 24,
Bun 1.4.5, and the settings in [`.env.example`](.env.example) for build and
runtime. Set `NEXT_PUBLIC_BASE_URL` to your site's URL.

- Vercel detects the Next.js project and Bun lockfile.
- On Netlify, use the Next.js preset and build command
  `bun install --frozen-lockfile && bun run build`.

## License and credits

Based on
[GitHub Readme Streak Stats](https://github.com/DenverCoder1/github-readme-streak-stats)
and [GitHub Profile Views Counter](https://github.com/antonkomarev/github-profile-views-counter).
Stats cards come from
[GitHub Readme Stats](https://github.com/anuraghazra/github-readme-stats).

[MIT License](LICENSE).
