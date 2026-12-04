import {
  type CardRequestParams,
  getParamValue,
  isParamTrue,
} from '@/features/streak/card/options';
import {
  generateCard,
  generateErrorCard,
} from '@/features/streak/card/render-svg';
import type { CardStats } from '@/features/streak/contribution-types';

export const pngScale = 2;

export async function prepareCardOutput(
  output: string | CardStats,
  params: CardRequestParams
) {
  const requested = getParamValue(params, 'type')?.toLowerCase();
  if (requested === 'json') {
    return {
      type: 'json',
      body: JSON.stringify(
        typeof output === 'string' ? { error: output } : output
      ),
    } as const;
  }

  const type = requested === 'png' ? 'png' : 'svg';
  const card =
    typeof output === 'string'
      ? await generateErrorCard(output, params)
      : await generateCard(
          output,
          params,
          type === 'svg' &&
            !isParamTrue(getParamValue(params, 'disable_animations'))
        );
  return type === 'png'
    ? ({ type: 'png', ...card } as const)
    : ({ type: 'svg', ...card } as const);
}
