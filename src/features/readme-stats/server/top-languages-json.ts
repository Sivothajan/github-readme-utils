export type TopLanguage = { name: string; color: string | null; size: number };

export function topLanguagesJson(
  username: string,
  data: Record<string, TopLanguage>,
  hidden: string[],
  limit = 5
) {
  const excluded = new Set(hidden.map((name) => name.trim().toLowerCase()));
  const languages = Object.values(data)
    .filter(
      (language) =>
        !excluded.has(language.name.trim().toLowerCase()) &&
        Number.isFinite(language.size) &&
        language.size > 0
    )
    .sort((a, b) => b.size - a.size)
    .slice(0, Math.max(1, Math.min(20, Math.floor(limit))));
  const total = languages.reduce((sum, language) => sum + language.size, 0);
  return {
    username,
    languages: languages.map(({ name, color, size }) => ({
      name,
      color,
      percentage: (size / total) * 100,
    })),
  };
}
