'use client';

import { Pipette } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { type RgbaColor, RgbaColorPicker } from 'react-colorful';

import { Button } from '@/components/ui/button';
import { Field, FieldGroup, FieldLabel } from '@/components/ui/field';
import { Input } from '@/components/ui/input';
import {
  Popover,
  PopoverContent,
  PopoverTitle,
  PopoverTrigger,
} from '@/components/ui/popover';

const DEFAULT_COLOR: RgbaColor = { r: 255, g: 255, b: 255, a: 1 };

type ColorPickerProps = {
  id: string;
  label: string;
  value: string;
  onChange: (value: string) => void;
  disabled?: boolean;
};

function rgbaToHex({ r, g, b, a }: RgbaColor) {
  const toHex = (channel: number) => channel.toString(16).padStart(2, '0');
  const alpha = Math.round(a * 255);

  return `#${toHex(r)}${toHex(g)}${toHex(b)}${alpha === 255 ? '' : toHex(alpha)}`;
}

function hexToRgba(value: string): RgbaColor | undefined {
  let hex = value.replace(/^#/, '');
  if (/^[\da-f]{3}$/i.test(hex)) {
    hex = [...hex].map((digit) => digit.repeat(2)).join('');
  }
  if (!/^[\da-f]{6}(?:[\da-f]{2})?$/i.test(hex)) return;

  return {
    r: parseInt(hex.slice(0, 2), 16),
    g: parseInt(hex.slice(2, 4), 16),
    b: parseInt(hex.slice(4, 6), 16),
    a: hex.length === 8 ? parseInt(hex.slice(6), 16) / 255 : 1,
  };
}

export default function ColorPicker({
  id,
  label,
  value,
  onChange,
  disabled,
}: ColorPickerProps) {
  const color = hexToRgba(value) ?? DEFAULT_COLOR;
  const [alphaDraft, setAlphaDraft] = useState<string>();
  const timeout = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

  useEffect(() => () => clearTimeout(timeout.current), []);

  function handleColorChange(nextColor: RgbaColor) {
    setAlphaDraft(undefined);
    clearTimeout(timeout.current);
    timeout.current = setTimeout(() => onChange(rgbaToHex(nextColor)), 50);
  }

  function handleAlphaChange(value: string) {
    clearTimeout(timeout.current);
    setAlphaDraft(value);
    const alpha = Number(value);
    if (value.trim() && alpha >= 0 && alpha <= 1) {
      onChange(rgbaToHex({ ...color, a: alpha }));
    }
  }

  return (
    <Popover>
      <PopoverTrigger
        aria-label={`Open ${label} colour picker`}
        render={<Button type="button" variant="outline" size="icon-sm" />}
        disabled={disabled}
      >
        <Pipette />
      </PopoverTrigger>
      <PopoverContent align="center" side="top" className="gap-3 p-3">
        <PopoverTitle>Colour Picker</PopoverTitle>
        <RgbaColorPicker
          color={color}
          onChange={handleColorChange}
          className="w-full!"
        />
        <FieldGroup
          className="grid grid-cols-[minmax(0,2fr)_minmax(0,1fr)] gap-2"
        >
          <Field>
            <FieldLabel htmlFor={id}>HEX</FieldLabel>
            <Input
              id={id}
              value={value}
              onValueChange={(nextValue) => {
                clearTimeout(timeout.current);
                onChange(nextValue);
              }}
              disabled={disabled}
            />
          </Field>
          <Field>
            <FieldLabel htmlFor={`${id}-opacity`}>Opacity</FieldLabel>
            <Input
              id={`${id}-opacity`}
              type="text"
              inputMode="decimal"
              value={alphaDraft ?? color.a.toFixed(2)}
              onValueChange={handleAlphaChange}
              onBlur={() => setAlphaDraft(undefined)}
              disabled={disabled}
            />
          </Field>
        </FieldGroup>
      </PopoverContent>
    </Popover>
  );
}
