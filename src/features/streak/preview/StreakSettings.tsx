import type { Dispatch, SetStateAction } from 'react';

import ColorPicker from '@/components/ui/color-picker';
import {
  getAvailableLocales,
  getLocaleDisplayName,
} from '@/features/streak/card/locale/translations';
import {
  cardDefaults,
  type HexValue,
  type StreakOptions,
} from '@/features/streak/card/options';
import { getAllThemeNames } from '@/features/streak/card/themes/themes';
import {
  dateFormatValues,
  formatToday,
  outputTypesValues,
  weekdays,
} from '@/features/streak/preview/preview-options';

export function StreakSettings({
  options,
  setOptions,
}: {
  options: StreakOptions;
  setOptions: Dispatch<SetStateAction<StreakOptions>>;
}) {
  const optionsTypeBoolean = options.type === 'json';
  const toggleDay = (
    day: NonNullable<StreakOptions['exclude_days']>[number]
  ) => {
    setOptions((prev) => {
      const exclude = prev.exclude_days || [];
      return {
        ...prev,
        exclude_days: exclude.includes(day)
          ? exclude.filter((d) => d !== day)
          : [...exclude, day],
      };
    });
  };

  return (
    <div
      id="optionsSection"
      className="grid grid-cols-1 xl:grid-cols-12 gap-8 bg-white dark:bg-slate-900 p-6 sm:p-8 rounded-2xl shadow-sm border border-slate-200 dark:border-slate-800 transition-colors duration-300 mb-8"
    >
      {/* Left Column (Main Settings) */}
      <div className="xl:col-span-5 space-y-6">
        <div className="space-y-5">
          <div>
            <label
              htmlFor="username"
              className="block text-sm font-semibold text-slate-700 dark:text-slate-300 mb-1.5 ml-1"
            >
              Username
            </label>
            <input
              id="username"
              type="text"
              placeholder="Sivothajan"
              value={options.user}
              onChange={(e) => setOptions({ ...options, user: e.target.value })}
              pattern="^[A-Za-z\d-]{0,39}[A-Za-z\d]$"
              className="input input-bordered w-full h-11 bg-slate-50 dark:bg-slate-950 dark:border-slate-700 dark:text-white focus:bg-white dark:focus:bg-slate-900 transition-all focus:ring-2 focus:ring-offset-1 dark:focus:ring-offset-slate-900 focus:ring-blue-500/20 rounded-lg"
              autoComplete="off"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            <div>
              <label
                htmlFor="theme"
                className="block text-sm font-semibold text-slate-700 dark:text-slate-300 mb-1.5 ml-1"
              >
                Theme
              </label>
              <select
                id="theme"
                value={optionsTypeBoolean ? '' : options.theme}
                onChange={(e) =>
                  setOptions({ ...options, theme: e.target.value })
                }
                disabled={optionsTypeBoolean}
                className="select select-bordered w-full h-11 bg-slate-50 dark:bg-slate-950 dark:border-slate-700 dark:text-white focus:bg-white dark:focus:bg-slate-900 transition-all rounded-lg disabled:opacity-50"
              >
                {getAllThemeNames().map((themeName) => (
                  <option key={themeName} value={themeName}>
                    {themeName
                      .split('-')
                      .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
                      .join(' ')}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="locale"
                className="block text-sm font-semibold text-slate-700 dark:text-slate-300 mb-1.5 ml-1"
              >
                Locale
              </label>
              <select
                id="locale"
                value={optionsTypeBoolean ? '' : options.locale}
                onChange={(e) =>
                  setOptions({ ...options, locale: e.target.value })
                }
                disabled={optionsTypeBoolean}
                className="select select-bordered w-full h-11 bg-slate-50 dark:bg-slate-950 dark:border-slate-700 dark:text-white focus:bg-white dark:focus:bg-slate-900 transition-all rounded-lg disabled:opacity-50"
              >
                {getAvailableLocales().map((locale) => (
                  <option key={locale} value={locale}>
                    {getLocaleDisplayName(locale)}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            <div>
              <label
                htmlFor="border_radius"
                className="block text-sm font-semibold text-slate-700 dark:text-slate-300 mb-1.5 ml-1"
              >
                Border Radius
              </label>
              <input
                id="border_radius"
                type="number"
                value={
                  optionsTypeBoolean
                    ? 0
                    : (options.border_radius ?? cardDefaults.border_radius)
                }
                step={0.1}
                min={0}
                onChange={(e) =>
                  setOptions({
                    ...options,
                    border_radius: parseFloat(e.target.value),
                  })
                }
                disabled={optionsTypeBoolean}
                className="input input-bordered w-full h-11 bg-slate-50 dark:bg-slate-950 dark:border-slate-700 dark:text-white focus:bg-white dark:focus:bg-slate-900 transition-all rounded-lg disabled:opacity-50"
              />
            </div>
            <div className="flex items-center pt-6">
              <label
                htmlFor="hide_border"
                className="flex items-center space-x-3 cursor-pointer group p-2 -ml-2 rounded-md hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors w-full"
              >
                <input
                  id="hide_border"
                  type="checkbox"
                  checked={optionsTypeBoolean ? false : options.hide_border}
                  onChange={(e) =>
                    setOptions({
                      ...options,
                      hide_border: e.target.checked,
                    })
                  }
                  disabled={optionsTypeBoolean}
                  className="checkbox checkbox-sm checkbox-primary rounded border-slate-300 dark:border-slate-600"
                />
                <span className="text-sm font-medium text-slate-600 dark:text-slate-300 group-hover:text-slate-900 dark:group-hover:text-white">
                  Hide Border
                </span>
              </label>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            <div>
              <label
                htmlFor="date_format"
                className="block text-sm font-semibold text-slate-700 dark:text-slate-300 mb-1.5 ml-1"
              >
                Date Format
              </label>
              <select
                id="date_format"
                value={optionsTypeBoolean ? '' : (options.date_format ?? '')}
                onChange={(e) =>
                  setOptions({
                    ...options,
                    date_format: e.target.value as StreakOptions['date_format'],
                  })
                }
                disabled={optionsTypeBoolean}
                className="select select-bordered w-full h-11 bg-slate-50 dark:bg-slate-950 dark:border-slate-700 dark:text-white focus:bg-white dark:focus:bg-slate-900 transition-all rounded-lg disabled:opacity-50"
              >
                {dateFormatValues.map((df) => (
                  <option key={df} value={df}>
                    {formatToday(df)}
                  </option>
                ))}
              </select>
            </div>
            <div className="flex items-center pt-6">
              <label
                htmlFor="short_numbers"
                className="flex items-center space-x-3 cursor-pointer group p-2 -ml-2 rounded-md hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors w-full"
              >
                <input
                  id="short_numbers"
                  type="checkbox"
                  checked={optionsTypeBoolean ? false : options.short_numbers}
                  onChange={(e) =>
                    setOptions({
                      ...options,
                      short_numbers: e.target.checked,
                    })
                  }
                  disabled={optionsTypeBoolean}
                  className="checkbox checkbox-sm checkbox-primary rounded border-slate-300 dark:border-slate-600"
                />
                <span className="text-sm font-medium text-slate-600 dark:text-slate-300 group-hover:text-slate-900 dark:group-hover:text-white">
                  Short Numbers
                </span>
              </label>
            </div>
          </div>

          <div>
            <label
              htmlFor="streak_mode"
              className="block text-sm font-semibold text-slate-700 dark:text-slate-300 mb-1.5 ml-1"
            >
              Streak Mode
            </label>
            <select
              id="streak_mode"
              value={options.streak_mode}
              onChange={(e) =>
                setOptions({
                  ...options,
                  streak_mode: e.target.value as StreakOptions['streak_mode'],
                })
              }
              className="select select-bordered w-full h-11 bg-slate-50 dark:bg-slate-950 dark:border-slate-700 dark:text-white focus:bg-white dark:focus:bg-slate-900 transition-all rounded-lg"
            >
              <option value="daily">Daily</option>
              <option value="weekly">Weekly</option>
            </select>
          </div>
        </div>
      </div>

      {/* Right Column (Additional Settings) */}
      <div className="xl:col-span-7 space-y-8">
        {/* Exclude Days */}
        <div className="bg-slate-50 dark:bg-slate-950/50 p-5 rounded-xl border border-slate-100 dark:border-slate-800">
          <span className="block text-sm font-semibold text-slate-700 dark:text-slate-300 mb-3 ml-1">
            Exclude Days
          </span>
          <div className="flex flex-wrap gap-3">
            {weekdays.map((day) => {
              const isExcluded = options.exclude_days?.includes(
                day.short as NonNullable<StreakOptions['exclude_days']>[number]
              );
              return (
                <label
                  key={day.short}
                  className={`
                        relative flex items-center justify-center px-4 py-2 rounded-lg text-sm font-medium cursor-pointer transition-all select-none border
                        ${
                          isExcluded
                            ? 'bg-red-50 dark:bg-red-900/20 border-red-200 dark:border-red-900 text-red-600 dark:text-red-400 shadow-sm'
                            : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-400 hover:border-slate-300 dark:hover:border-slate-600 hover:bg-white dark:hover:bg-slate-800'
                        }
                      `}
                >
                  <input
                    id={day.short}
                    type="checkbox"
                    checked={isExcluded ?? false}
                    onChange={() =>
                      toggleDay(
                        day.short as NonNullable<
                          StreakOptions['exclude_days']
                        >[number]
                      )
                    }
                    className="sr-only"
                  />
                  <span title={`Exclude ${day.full}`}>{day.short}</span>
                </label>
              );
            })}
          </div>
          <p className="text-xs text-slate-400 dark:text-slate-500 mt-2 ml-1">
            Selected days will be removed from streak calculations.
          </p>
        </div>

        {/* Show Sections */}
        <div>
          <span className="block text-sm font-semibold text-slate-700 dark:text-slate-300 mb-3 ml-1">
            Visibility
          </span>
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
            {[
              'hide_total_contributions',
              'hide_current_streak',
              'hide_longest_streak',
            ].map((key) => {
              const labelMap: Record<string, string> = {
                hide_total_contributions: 'Total Contributions',
                hide_current_streak: 'Current Streak',
                hide_longest_streak: 'Longest Streak',
              };
              return (
                <label
                  key={key}
                  htmlFor={key}
                  className="flex items-center space-x-3 p-3 rounded-lg border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 transition-all cursor-pointer"
                >
                  <input
                    id={key}
                    type="checkbox"
                    checked={
                      optionsTypeBoolean
                        ? false
                        : Boolean(options[key as keyof typeof options])
                    }
                    onChange={(e) =>
                      setOptions({ ...options, [key]: e.target.checked })
                    }
                    disabled={optionsTypeBoolean}
                    className="checkbox checkbox-sm checkbox-primary rounded border-slate-300 dark:border-slate-600"
                  />
                  <span
                    className="text-sm text-slate-600 dark:text-slate-300"
                    title={labelMap[key]}
                  >
                    {labelMap[key]}
                  </span>
                </label>
              );
            })}
          </div>
        </div>

        {/* Card Dimensions and Output */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
          <div>
            <label
              htmlFor="card_width"
              className="block text-sm font-semibold text-slate-700 dark:text-slate-300 mb-1.5 ml-1"
            >
              Card Width
            </label>
            <input
              id="card_width"
              type="number"
              value={
                optionsTypeBoolean
                  ? 0
                  : (options.card_width ?? cardDefaults.card_width)
              }
              min={300}
              max={800}
              step={1}
              onChange={(e) =>
                setOptions({
                  ...options,
                  card_width: parseInt(e.target.value),
                })
              }
              disabled={optionsTypeBoolean}
              className="input input-bordered w-full h-11 bg-slate-50 dark:bg-slate-950 dark:border-slate-700 dark:text-white focus:bg-white dark:focus:bg-slate-900 transition-all rounded-lg disabled:opacity-50"
            />
          </div>

          <div>
            <label
              htmlFor="card_height"
              className="block text-sm font-semibold text-slate-700 dark:text-slate-300 mb-1.5 ml-1"
            >
              Card Height
            </label>
            <input
              id="card_height"
              type="number"
              value={
                optionsTypeBoolean
                  ? 0
                  : (options.card_height ?? cardDefaults.card_height)
              }
              min={170}
              max={400}
              step={1}
              onChange={(e) =>
                setOptions({
                  ...options,
                  card_height: parseInt(e.target.value),
                })
              }
              disabled={optionsTypeBoolean}
              className="input input-bordered w-full h-11 bg-slate-50 dark:bg-slate-950 dark:border-slate-700 dark:text-white focus:bg-white dark:focus:bg-slate-900 transition-all rounded-lg disabled:opacity-50"
            />
          </div>

          <div>
            <label
              htmlFor="output_type"
              className="block text-sm font-semibold text-slate-700 dark:text-slate-300 mb-1.5 ml-1"
            >
              Output Type
            </label>
            <select
              id="output_type"
              value={options.type}
              onChange={(e) => {
                const newType = e.target.value as StreakOptions['type'];
                setOptions({ ...options, type: newType });
              }}
              className="select select-bordered w-full h-11 bg-slate-50 dark:bg-slate-950 dark:border-slate-700 dark:text-white focus:bg-white dark:focus:bg-slate-900 transition-all rounded-lg"
            >
              {outputTypesValues.map((ot) => (
                <option key={ot} value={ot}>
                  {String(ot).toUpperCase()}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Custom Colors Section */}
        <div className="pt-2 border-t border-slate-100 dark:border-slate-800">
          <summary className="list-none text-sm font-semibold text-slate-700 dark:text-slate-300 mb-4 ml-1 block">
            Custom Colors
          </summary>
          {/* Grid layout for color cards */}
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
            {(() => {
              const colorMap = {
                background: 'Background',
                border: 'Border',
                stroke: 'Stroke',
                ring: 'Ring',
                fire: 'Fire',
                currStreakNum: 'Streak Num',
                sideLabels: 'Labels',
                dates: 'Dates',
                excludeDaysLabel: 'Excluded',
              } as const;
              const entries = Object.entries(colorMap) as [
                keyof StreakOptions,
                string,
              ][];
              return entries.map(([key, label]) => (
                <label
                  key={String(key)}
                  className="flex items-center justify-between p-3 rounded-lg bg-slate-50 dark:bg-slate-950/50 border border-slate-100 dark:border-slate-800/50 hover:border-slate-300 dark:hover:border-slate-600 transition-all cursor-pointer"
                >
                  <div className="flex flex-col justify-center pr-2 min-w-0 flex-1">
                    {/* Aligned & Bold Label */}
                    <span className="text-sm font-bold text-slate-700 dark:text-slate-200 leading-tight truncate">
                      {label}
                    </span>
                    {/* Aligned & Clear Hex Code */}
                    <span className="text-xs font-mono font-medium text-slate-500 dark:text-slate-400 mt-1 uppercase tracking-wide">
                      #{(options[key] as string) || 'FFFFFF'}
                    </span>
                  </div>

                  <div className="flex items-center gap-4">
                    {/* Color Preview Box (Small) */}
                    <div
                      className="w-6 h-6 rounded shadow-sm border border-slate-200 dark:border-slate-600 shrink-0"
                      style={{
                        backgroundColor: `#${options[key] || 'FFFFFF'}`,
                      }}
                    />

                    {/* Color Picker Component */}
                    <div className="relative overflow-hidden rounded-full shadow-sm ring-1 ring-slate-200 dark:ring-slate-700 shrink-0">
                      <ColorPicker
                        label={label}
                        id={String(key)}
                        value={(options[key] as string) ?? '#ffffff'}
                        onChange={(e: string) =>
                          setOptions((current) => ({
                            ...current,
                            [key]: e.replace('#', '') as HexValue,
                          }))
                        }
                        disabled={optionsTypeBoolean}
                      />
                    </div>
                  </div>
                </label>
              ));
            })()}
          </div>
        </div>
      </div>
    </div>
  );
}
