# GitHub README Utils

A modern collection of utilities to enhance your GitHub README files with dynamic, visually appealing components. Generate streak cards, visitor counters, and more to make your profile stand out.

[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)

[![Deploy with Vercel](https://vercel.com/button)](https://vercel.com/new/clone?repository-url=https%3A%2F%2Fgithub.com%2FSivothajan%2Fgithub-readme-utils&project-env=NEXT_PUBLIC_BASE_URL:your_base_url_here&project-env=GITHUB_TOKEN:your_github_token_here&project-env=KV_REST_API_URL:your_kv_url_here&project-env=KV_REST_API_TOKEN:your_kv_token_here)

## 🚀 Features

- **📊 Streak Cards**: Display GitHub contribution streaks with customizable themes and styling.
- **👁️ Visitor Counter**: Track profile or repository visits with animated SVG counters.
- **⚡ Modern Stack**: Rebuilt from the ground up using **Next.js 16**, **TypeScript**, and **Serverless Functions**.
- **🎨 Live Preview**: Real-time preview dashboard to generate your URLs.
- **🌓 Theme Support**: Dark and light mode compatible with preset themes.
- **🎯 Highly Customizable**: Control colors, locales, borders, and animations via URL parameters.

## 📋 Table of Contents

- [Demo](#-demo)
- [Getting Started](#-getting-started)
- [Usage](#-usage)
  - [Streak Card](#streak-card)
  - [Visitor Counter](#visitor-counter)
- [Available Themes](#-available-themes)
- [API Endpoints](#-api-endpoints)
- [Development](#%EF%B8%8F-development)
- [Deployment](#-deployment)
- [Credits & Inspiration](#-credits--inspiration)
- [License](#-license)

## 🌐 Demo

Visit the live application to try the interactive builders:  
**[https://readme-utils.vercel.app](https://readme-utils.vercel.app)**

## 🏁 Getting Started

### Prerequisites

- Node.js 24 or later
- Bun 1.4.5 or later (see `.bun-version`)
- A GitHub token for live streak cards and a Redis instance for live visitor counters

### Installation

1. **Clone the repository:**

   ```bash
   git clone https://github.com/Sivothajan/github-readme-utils.git
   cd github-readme-utils
   ```

2. **Install dependencies:**

   ```bash
   bun install --frozen-lockfile
   ```

3. **Configure Environment:**
   Create a `.env` file in the root directory:

   ```env
   # Required for generating absolute URLs
   NEXT_PUBLIC_BASE_URL=http://localhost:3000/

   # Required by the app for GitHub contribution requests
   GITHUB_TOKEN=your_github_token

   # Optional Redis REST credentials for live visitor counts
   KV_REST_API_URL=https://your-redis-endpoint.example
   KV_REST_API_TOKEN=your_redis_token
   ```

   T3 Env validates the public and server settings with Zod. Both URLs use HTTP or HTTPS.
   The app serves an error badge when either Redis setting is missing.

4. **Run the development server:**

   ```bash
   bun run dev
   ```

   Open [http://localhost:3000](http://localhost:3000) in your browser.

## 📖 Usage

### Streak Card

Display your GitHub contribution streak with a beautiful card.

![Streak Card Example](https://readme-utils.vercel.app/streak?user=Sivothajan&theme=dark)

```markdown
![GitHub Streak](https://readme-utils.vercel.app/streak?user=your-username)
```

#### Customization Options

| Parameter       | Type    | Description                 | Default       |
| --------------- | ------- | --------------------------- | ------------- |
| `user`          | string  | GitHub username             | **Required**  |
| `theme`         | string  | Theme name (see list below) | `default`     |
| `hide_border`   | boolean | Hide card border            | `false`       |
| `border_radius` | number  | Border radius in pixels     | `4.5`         |
| `background`    | hex     | Background color            | Theme default |
| `date_format`   | string  | PHP-style date format       | `M j[, Y]`    |
| `mode`          | string  | `daily` or `weekly`         | `daily`       |

_For a full list of parameters including specific color overrides, visit the [/streak-preview](https://readme-utils.vercel.app/streak-preview) page._

### Visitor Counter

Track visits to your GitHub profile or repositories.

![Visitor Count](https://readme-utils.vercel.app/count/demo)

**Global Profile Counter:**

```markdown
![Visitor Count](https://readme-utils.vercel.app/count)
```

**Repository Specific Counter:**

```markdown
![Visitor Count](https://your-domain.com/count/username/repo-name)
```

## 🎨 Available Themes

The Streak Card supports various built-in themes. You can also use the [Streak Preview](https://readme-utils.vercel.app/streak-preview) Page to create your own.

| Theme            | Description                                                                                 |
| ---------------- | ------------------------------------------------------------------------------------------- |
| `default`        | Standard gray/white theme                                                                   |
| `dark`           | Dark mode optimized                                                                         |
| `highcontrast`   | High contrast for accessibility                                                             |
| `radical`        | Cyberpunk style colors                                                                      |
| `tokyonight`     | Tokyo Night color palette                                                                   |
| `solarized-dark` | Solarized Dark palette                                                                      |
| ...              | _Check the [Streak Preview](https://readme-utils.vercel.app/streak-preview) for all themes_ |

## 🔌 API Endpoints

### `GET /streak`

Renders a GitHub contribution streak card.

- **Returns:** `image/svg+xml` (default), `application/json`, or `image/png`

### `GET /count`

Returns an SVG displaying the visitor count.

- **Returns:** `image/svg+xml`
- **Logic:** Increments on view. Uses smart logic to avoid double-counting reload spams if configured.

## 🛠️ Development

### Project Structure

```text
src/
├── app/                       # Routes, metadata, and route-owned assets
├── components/                # Shared UI, layouts, and icons
├── config/                    # Public and server environment settings
├── features/
│   ├── streak/
│   │   ├── preview/           # Settings, fixture data, and browser previews
│   │   ├── card/              # Shared options, layout, and SVG rendering
│   │   └── server/            # Octokit, access rules, and Sharp
│   └── visitor-counter/       # Preview and badge with server-only Redis access
└── lib/                       # Cross-feature utilities
scripts/                       # Asset and license generation
```

Add URLs under `src/app` and put feature-specific code under `src/features/<feature>`.
Group feature files by responsibility and put provider access and credentials in
`server`. Keep shared card rendering and options usable from both runtimes.
Import application modules through `@/` and Node built-ins through `node:`.
Use lowercase kebab-case for source filenames and verb-first names for scripts.
Use the prescribed names for Next.js routes, tool configuration, and repository
documents such as `README.md` and `LICENSE`.

The streak endpoint uses Octokit GraphQL for GitHub contributions. The endpoint
and the browser preview share the same card layout and Satori SVG renderer.
Localized labels stay as SVG text so the host can use its available fonts. PNG
output uses Sharp on the server and Canvas in the browser. Both render PNGs at
twice the configured width and height for sharper display. To display the PNG
at its configured card size in a README, set the HTML image width to the card
width.

### Key Technologies

- **Framework**: [Next.js 16](https://nextjs.org/) (App Router)
- **Language**: [TypeScript](https://www.typescriptlang.org/)
- **Styling**: [Tailwind CSS 4](https://tailwindcss.com/)
- **UI primitives**: [Base UI](https://base-ui.com/) and [shadcn/ui](https://ui.shadcn.com/)
- **Database**: Redis KV DB

### Checks

```bash
bun run lint
bun run typecheck
bun run format:check
bun run knip
bun run build
```

Use `bun run dev:portless` for a named local URL.

## 🚀 Deployment

The easiest way to deploy is via Vercel.

1. Click the "Deploy" button at the top of this README.
2. Connect your GitHub repository.
3. Create a Redis KV database (Storage tab) and link it to the project.
4. Add your `NEXT_PUBLIC_BASE_URL`.

## 💡 Credits & Inspiration

This project is a modern TypeScript/Next.js port inspired by the amazing work of the open-source community.

**Original Projects:**

1. **[GitHub Readme Streak Stats](https://github.com/DenverCoder1/github-readme-streak-stats)** by [Jonah Lawrence](https://github.com/DenverCoder1)  
   _The original PHP implementation of the Streak Card._

2. **[GitHub Profile Views Counter](https://github.com/antonkomarev/github-profile-views-counter)** by [Anton Komarev](https://github.com/antonkomarev)  
   _The inspiration for the visitor counter logic._

This project aims to bring these utilities to a unified **Next.js** environment for easier self-hosting and extension.

## 📝 License

This project is licensed under the **MIT License** - see the [LICENSE](LICENSE) file for details.

---

Made with ❤️ and ☕ by [Sivothayan](https://github.com/Sivothajan)
