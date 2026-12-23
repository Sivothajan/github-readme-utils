# GitHub README Utils

GitHub stats cards, contribution streaks, and visitor counters for your README.

## Use it

Open a builder, preview your card, and copy its Markdown, HTML, or URL.

- [Stats cards](https://readme-utils.vercel.app/stats-preview)
- [Streak cards](https://readme-utils.vercel.app/streak-preview)
- [Visitor counters](https://readme-utils.vercel.app/count-preview)
- [Color picker](https://readme-utils.vercel.app/color-picker)

| Card           | Example URL path                               |
| -------------- | ---------------------------------------------- |
| Profile stats  | `/stats?username=octocat`                      |
| Top languages  | `/stats/top-langs?username=octocat`            |
| Repository pin | `/stats/pin?username=octocat&repo=Hello-World` |
| Gist pin       | `/stats/gist?id=your-gist-id`                  |
| WakaTime       | `/stats/wakatime?username=your-wakatime-name`  |
| Streak         | `/streak?user=octocat`                         |
| Visitor count  | `/count/octocat`                               |

All cards use SVG by default. Streaks also support `type=png` and `type=json`.
Top Languages also supports type=json at /stats/top-langs?username=octocat&type=json. JSON returns username and ranked languages (name, color, percentage), calculated with the same weights and filters as the SVG card. Percentages represent shares among displayed languages. Existing SVG links are unchanged.

PNGs render at twice the card size. Set the HTML image width to the card width.
To share a streak palette with a stats card, use `theme=streak:github-dark`.

## Run locally

Install the Bun version in [.bun-version](.bun-version).
Copy [`.env.example`](.env.example) to `.env`. Set `GITHUB_TOKEN` to one
public-access GitHub token or a comma-separated list in fallback order. Streak
and stats cards share this list. Add both Redis REST settings for visitor counts.

```sh
bun install --frozen-lockfile
bun run --bun dev
```

Open [localhost:3000](http://localhost:3000). See [AGENTS.md](AGENTS.md) for
project conventions and checks.

## Deploy

Set the variables in [`.env.example`](.env.example) and point
`NEXT_PUBLIC_BASE_URL` at the deployed site. To self-host, run
`bun run --bun build` and `bun run --bun start`. For Vercel, follow its
[Bun runtime setup](https://vercel.com/docs/functions/runtimes/bun).

For a custom WakaTime host, set `WAKATIME_API_HOST` and
pass it as `api_domain`. Health is at `/stats/status/up`. Access to
`/stats/status/pat-info` requires `README_STATS_STATUS_TOKEN` as a bearer token.

## Credits

Based on [GitHub Readme Streak Stats](https://github.com/DenverCoder1/github-readme-streak-stats),
[GitHub Profile Views Counter](https://github.com/antonkomarev/github-profile-views-counter),
and [GitHub Readme Stats](https://github.com/anuraghazra/github-readme-stats).

[MIT License](LICENSE).
