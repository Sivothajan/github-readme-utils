# Agent instructions

Read [README.md](README.md) and check `git status` before editing. Preserve work
already in the tree. For Next.js changes, read the relevant version-matched
guide in `node_modules/next/dist/docs/`.

## Code

- Use Bun for installs, scripts, and the app runtime. Run tools with
  `bun run --bun`. Use lowercase kebab-case for source files and verb-first
  names for scripts. Follow Next.js names for route files.
- Keep routes in `src/app`, shared UI in `src/components`, and feature logic in
  `src/features`. Import app modules through `@/` and standard library modules through
  `node:`.
- Parse environment variables in `src/config` with T3 Env and Zod. Use
  `server-only` for code that needs secrets, network credentials, or
  server-specific dependencies. Keep browser preview code usable in the browser.
- Use shadcn components built on Base UI. Define UI colors in
  `src/app/globals.css` and use semantic Tailwind utilities. The site has light
  and dark modes.
- Keep card and badge output in their renderers. Regenerate assets using the
  owning script. Check both the builder and the matching endpoint when changing
  image formats or embed behavior.

## Skills and checks

Use relevant skills in `.agents/skills/` when they are installed. Restore the
project skills with `bunx --bun skills install --agent codex --frozen-lockfile`.
Track `skills-lock.json` and keep the installed `.agents/` directory local.
Review commands in skills before running them.

Run the checks that fit the change. For a repo-wide change, run
`bun run --bun lint`, `bun run --bun typecheck`, `bun run --bun format:check`,
`bun run --bun knip`, and `bun run --bun build`. Report which checks ran and
which require live services.
