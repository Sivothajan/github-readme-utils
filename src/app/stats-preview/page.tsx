import StatsPreview from '@/features/readme-stats/preview/stats-preview';
import { statsThemeOptions } from '@/features/readme-stats/server/stats-themes';

export default function StatsPreviewPage() {
  return <StatsPreview themes={statsThemeOptions} />;
}
