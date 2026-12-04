# GitHub README Utils

Add a GitHub contribution streak card or visitor counter to your README.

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

## License and credits

Based on
[GitHub Readme Streak Stats](https://github.com/DenverCoder1/github-readme-streak-stats)
and [GitHub Profile Views Counter](https://github.com/antonkomarev/github-profile-views-counter).

[MIT License](LICENSE).
