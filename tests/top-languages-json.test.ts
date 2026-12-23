import { expect, test } from 'bun:test';

import { topLanguagesJson } from '../src/features/readme-stats/server/top-languages-json';

test('ranks, filters and normalizes selected languages', () => {
  const data = {
    TypeScript: { name: 'TypeScript', color: '#3178c6', size: 8 },
    CSS: { name: 'CSS', color: '#563d7c', size: 2 },
    Python: { name: 'Python', color: '#3572a5', size: 1 },
  };
  const result = topLanguagesJson('example', data, [' python '], 2);
  expect(result).toEqual({
    username: 'example',
    languages: [
      { name: 'TypeScript', color: '#3178c6', percentage: 80 },
      { name: 'CSS', color: '#563d7c', percentage: 20 },
    ],
  });
});
test('empty data stays empty and limit is respected', () => {
  expect(topLanguagesJson('example', {}, [], 10).languages).toEqual([]);
  expect(
    topLanguagesJson(
      'example',
      {
        A: { name: 'A', color: null, size: 4 },
        B: { name: 'B', color: null, size: 1 },
      },
      [],
      1
    ).languages
  ).toEqual([{ name: 'A', color: null, percentage: 100 }]);
});
