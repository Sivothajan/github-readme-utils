import { ChevronDown } from 'lucide-react';
import type { Dispatch, SetStateAction } from 'react';

import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Checkbox } from '@/components/ui/checkbox';
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from '@/components/ui/collapsible';
import ColorPicker from '@/components/ui/color-picker';
import {
  Combobox,
  ComboboxContent,
  ComboboxEmpty,
  ComboboxInput,
  ComboboxItem,
  ComboboxList,
} from '@/components/ui/combobox';
import {
  Field,
  FieldDescription,
  FieldGroup,
  FieldLabel,
  FieldLegend,
  FieldSet,
} from '@/components/ui/field';
import { Input } from '@/components/ui/input';
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Separator } from '@/components/ui/separator';
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group';
import {
  getAvailableLocales,
  getLocaleDisplayName,
} from '@/features/streak/card/locale/translations';
import {
  cardDefaults,
  type StreakOptions,
} from '@/features/streak/card/options';
import { getAllThemeNames } from '@/features/streak/card/themes/themes';
import {
  dateFormatValues,
  formatToday,
  outputTypesValues,
  weekdays,
} from '@/features/streak/preview/preview-options';

const themeItems = getAllThemeNames().map((value) => ({
  value,
  label: value
    .split('-')
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(' '),
}));

const localeItems = getAvailableLocales().map((value) => ({
  value,
  label: getLocaleDisplayName(value),
}));

const dateItems = dateFormatValues.map((value) => ({
  value: value ?? '',
  label: formatToday(value),
}));

const visibilityOptions = [
  ['hide_total_contributions', 'Hide total contributions'],
  ['hide_current_streak', 'Hide current streak'],
  ['hide_longest_streak', 'Hide longest streak'],
] as const;

const colorOptions = [
  ['background', 'Background'],
  ['border', 'Border'],
  ['stroke', 'Dividers'],
  ['ring', 'Ring'],
  ['fire', 'Flame'],
  ['currStreakNum', 'Current streak number'],
  ['sideNums', 'Side numbers'],
  ['currStreakLabel', 'Current streak label'],
  ['sideLabels', 'Side labels'],
  ['dates', 'Dates'],
  ['excludeDaysLabel', 'Excluded days'],
] as const;

function SelectSetting<Value extends string>({
  id,
  label,
  items,
  value,
  onChange,
  disabled,
}: {
  id: string;
  label: string;
  items: { value: Value; label: string }[];
  value: Value;
  onChange: (value: Value) => void;
  disabled?: boolean;
}) {
  return (
    <Field data-disabled={disabled}>
      <FieldLabel htmlFor={id}>{label}</FieldLabel>
      <Select
        items={items}
        value={value}
        disabled={disabled}
        onValueChange={(next) => {
          if (next !== null) onChange(next);
        }}
      >
        <SelectTrigger id={id} className="w-full">
          <SelectValue />
        </SelectTrigger>
        <SelectContent alignItemWithTrigger={false}>
          <SelectGroup>
            {items.map((item) => (
              <SelectItem key={item.value} value={item.value}>
                {item.label}
              </SelectItem>
            ))}
          </SelectGroup>
        </SelectContent>
      </Select>
    </Field>
  );
}

function SearchSetting({
  id,
  label,
  items,
  value,
  onChange,
  disabled,
}: {
  id: string;
  label: string;
  items: { value: string; label: string }[];
  value: string;
  onChange: (value: string) => void;
  disabled: boolean;
}) {
  return (
    <Field data-disabled={disabled} className="min-w-0">
      <FieldLabel htmlFor={id}>{label}</FieldLabel>
      <Combobox
        items={items}
        value={items.find((item) => item.value === value) ?? null}
        itemToStringValue={(item) => item.label}
        onValueChange={(item) => {
          if (item) onChange(item.value);
        }}
        autoHighlight
        disabled={disabled}
      >
        <ComboboxInput
          id={id}
          className="w-full"
          placeholder={`Search ${label.toLowerCase()}…`}
          disabled={disabled}
        />
        <ComboboxContent>
          <ComboboxEmpty>No matches.</ComboboxEmpty>
          <ComboboxList>
            {(item: { value: string; label: string }) => (
              <ComboboxItem key={item.value} value={item}>
                {item.label}
              </ComboboxItem>
            )}
          </ComboboxList>
        </ComboboxContent>
      </Combobox>
    </Field>
  );
}

function CheckSetting({
  id,
  label,
  checked,
  onChange,
  disabled,
}: {
  id: string;
  label: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
  disabled?: boolean;
}) {
  return (
    <Field orientation="horizontal" data-disabled={disabled}>
      <Checkbox
        id={id}
        checked={checked}
        onCheckedChange={onChange}
        disabled={disabled}
      />
      <FieldLabel htmlFor={id}>{label}</FieldLabel>
    </Field>
  );
}

export function StreakSettings({
  options,
  setOptions,
}: {
  options: StreakOptions;
  setOptions: Dispatch<SetStateAction<StreakOptions>>;
}) {
  const isJson = options.type === 'json';

  function update<Key extends keyof StreakOptions>(
    key: Key,
    value: StreakOptions[Key]
  ) {
    setOptions((previous) => ({ ...previous, [key]: value }));
  }

  return (
    <div
      id="optionsSection"
      tabIndex={-1}
      className="flex min-w-0 scroll-mt-5 flex-col gap-5"
    >
      <Card>
        <CardHeader>
          <CardTitle role="heading" aria-level={2}>
            Streak settings
          </CardTitle>
          <CardDescription>
            Choose which contributions to show and how to display them.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <FieldGroup>
            <Field>
              <FieldLabel htmlFor="username">Username</FieldLabel>
              <Input
                id="username"
                placeholder="Sivothajan"
                value={options.user}
                onValueChange={(value) => update('user', value)}
                pattern="^[A-Za-z\d-]{0,39}[A-Za-z\d]$"
                autoComplete="off"
              />
            </Field>
            <FieldSet>
              <FieldLegend variant="label">Streak mode</FieldLegend>
              <ToggleGroup
                aria-label="Streak mode"
                variant="outline"
                value={[options.streak_mode ?? cardDefaults.streak_mode]}
                onValueChange={([mode]) => {
                  if (mode === 'daily' || mode === 'weekly')
                    update('streak_mode', mode);
                }}
              >
                <ToggleGroupItem value="daily">Daily</ToggleGroupItem>
                <ToggleGroupItem value="weekly">Weekly</ToggleGroupItem>
              </ToggleGroup>
            </FieldSet>
            <div className="grid gap-4 sm:grid-cols-2">
              <SearchSetting
                id="theme"
                label="Card theme"
                items={themeItems}
                value={options.theme ?? cardDefaults.theme}
                onChange={(value) => update('theme', value)}
                disabled={isJson}
              />
              <SearchSetting
                id="locale"
                label="Locale"
                items={localeItems}
                value={options.locale ?? cardDefaults.locale}
                onChange={(value) => update('locale', value)}
                disabled={isJson}
              />
              <SelectSetting
                id="date_format"
                label="Date format"
                items={dateItems}
                value={options.date_format ?? cardDefaults.date_format}
                onChange={(value) => update('date_format', value)}
                disabled={isJson}
              />
              <Field data-disabled={isJson}>
                <FieldLabel htmlFor="border_radius">Border radius</FieldLabel>
                <Input
                  id="border_radius"
                  type="number"
                  min={0}
                  step={0.1}
                  value={options.border_radius ?? ''}
                  onValueChange={(value) =>
                    update('border_radius', value ? Number(value) : undefined)
                  }
                  disabled={isJson}
                />
              </Field>
              <CheckSetting
                id="hide_border"
                label="Hide border"
                checked={options.hide_border ?? false}
                onChange={(checked) => update('hide_border', checked)}
                disabled={isJson}
              />
              <CheckSetting
                id="short_numbers"
                label="Short numbers"
                checked={options.short_numbers ?? false}
                onChange={(checked) => update('short_numbers', checked)}
                disabled={isJson}
              />
            </div>
            <Separator />
            <FieldSet>
              <FieldLegend variant="label">Exclude days</FieldLegend>
              <ToggleGroup
                aria-label="Exclude days"
                multiple
                variant="outline"
                spacing={1}
                className="flex-wrap"
                value={options.exclude_days ?? []}
                onValueChange={(days) => {
                  update(
                    'exclude_days',
                    weekdays
                      .map((day) => day.short)
                      .filter((day) => days.includes(day))
                  );
                }}
              >
                {weekdays.map((day) => (
                  <ToggleGroupItem
                    key={day.short}
                    value={day.short}
                    aria-label={`Exclude ${day.full}`}
                  >
                    {day.short}
                  </ToggleGroupItem>
                ))}
              </ToggleGroup>
              <FieldDescription>
                Selected days are removed from streak calculations.
              </FieldDescription>
            </FieldSet>
          </FieldGroup>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle role="heading" aria-level={2}>
            Card output
          </CardTitle>
          <CardDescription>
            Set the output format, card dimensions, and colours.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <FieldGroup>
            <FieldSet>
              <FieldLegend variant="label">Output type</FieldLegend>
              <ToggleGroup
                aria-label="Output type"
                variant="outline"
                value={[options.type ?? cardDefaults.type]}
                onValueChange={([type]) => {
                  if (type === 'svg' || type === 'png' || type === 'json')
                    update('type', type);
                }}
              >
                {outputTypesValues.map((type) => (
                  <ToggleGroupItem key={type} value={type}>
                    {type.toUpperCase()}
                  </ToggleGroupItem>
                ))}
              </ToggleGroup>
            </FieldSet>
            <div className="grid gap-4 sm:grid-cols-2">
              {(
                [
                  {
                    key: 'card_width',
                    label: 'Card width',
                    min: 300,
                    max: 800,
                  },
                  {
                    key: 'card_height',
                    label: 'Card height',
                    min: 170,
                    max: 400,
                  },
                ] as const
              ).map(({ key, label, min, max }) => (
                <Field key={key} data-disabled={isJson}>
                  <FieldLabel htmlFor={key}>{label}</FieldLabel>
                  <Input
                    id={key}
                    type="number"
                    min={min}
                    max={max}
                    value={options[key] ?? ''}
                    onValueChange={(value) =>
                      update(key, value ? Number(value) : undefined)
                    }
                    disabled={isJson}
                  />
                </Field>
              ))}
            </div>
            <FieldSet>
              <FieldLegend variant="label">Visibility</FieldLegend>
              <div className="grid gap-3 sm:grid-cols-2">
                {visibilityOptions.map(([id, label]) => (
                  <CheckSetting
                    key={id}
                    id={id}
                    label={label}
                    checked={options[id] ?? false}
                    onChange={(checked) => update(id, checked)}
                    disabled={isJson}
                  />
                ))}
              </div>
            </FieldSet>
            <Separator />
            <Collapsible>
              <CollapsibleTrigger
                render={
                  <Button
                    type="button"
                    variant="ghost"
                    className="group w-full justify-between"
                  />
                }
                disabled={isJson}
              >
                Custom colours
                <ChevronDown
                  data-icon="inline-end"
                  className="transition-transform
                    group-aria-expanded:rotate-180"
                />
              </CollapsibleTrigger>
              <CollapsibleContent className="pt-3">
                <FieldDescription>
                  Choose an override for any colour. An empty HEX value uses the
                  card theme.
                </FieldDescription>
                <div className="mt-3 grid gap-2 sm:grid-cols-2">
                  {colorOptions.map(([key, label]) => {
                    const hex = options[key] ? `#${options[key]}` : '';
                    return (
                      <div
                        key={key}
                        className="flex items-center justify-between gap-2"
                      >
                        <span
                          className="min-w-0 truncate text-sm"
                          title={label}
                        >
                          {label}
                        </span>
                        <div className="flex shrink-0 items-center gap-2">
                          <span
                            aria-hidden="true"
                            className="size-4 rounded-sm border bg-background"
                            style={{ backgroundColor: hex || undefined }}
                          />
                          <ColorPicker
                            label={label}
                            id={key}
                            value={hex}
                            onChange={(value) =>
                              update(key, value.replace(/^#/, ''))
                            }
                            disabled={isJson}
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
              </CollapsibleContent>
            </Collapsible>
          </FieldGroup>
        </CardContent>
      </Card>
    </div>
  );
}
