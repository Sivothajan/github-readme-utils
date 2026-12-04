import { writeFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { getAvailableLocales } from '@/features/streak/card/locale/translations';

// ANSI codes
const RESET = '\x1b[0m';
const BOLD = '\x1b[1m';
const GREEN = '\x1b[32m';
const CYAN = '\x1b[36m';
const YELLOW = '\x1b[33m';

const displayNames = new Intl.DisplayNames('en', {
  type: 'language',
  fallback: 'none',
});
const rows = getAvailableLocales().map((locale): [string, string] => {
  try {
    const languageTag = locale.replaceAll('_', '-');
    return [locale, displayNames.of(languageTag) ?? locale];
  } catch {
    return [locale, locale];
  }
});

// Find max widths for console table
const maxLocaleLength: number = Math.max(
  ...rows.map((r) => r[0].length),
  'Locale code'.length
);
const maxNameLength: number = Math.max(
  ...rows.map((r) => r[1].length),
  'Language Name'.length
);

// Helper to pad strings
const pad = (str: string, length: number): string =>
  str + ' '.repeat(length - str.length);

// Print header
// eslint-disable-next-line no-console
console.log(
  `${BOLD}${GREEN}| ${pad('Locale code', maxLocaleLength)} | ${pad('Language Name', maxNameLength)} |${RESET}`
);
// eslint-disable-next-line no-console
console.log(
  `${GREEN}|-${'-'.repeat(maxLocaleLength)}-|-${'-'.repeat(maxNameLength)}-|${RESET}`
);

// Print rows with colors
rows.forEach(([locale, name]) => {
  // eslint-disable-next-line no-console
  console.log(
    `| ${CYAN}${pad(locale, maxLocaleLength)}${RESET} | ${YELLOW}${pad(name, maxNameLength)}${RESET} |`
  );
});

// Save JSON
const localeObject: Record<string, string> = Object.fromEntries(rows);

// Resolve path relative to project root
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const outputPath = path.resolve(
  __dirname,
  '../src/features/streak/card/locale/locale-display-names.json'
);

writeFileSync(outputPath, JSON.stringify(localeObject, null, 2) + '\n', 'utf8');
// eslint-disable-next-line no-console
console.log(`${BOLD}${GREEN}\nJSON file created: ${outputPath}${RESET}`);
