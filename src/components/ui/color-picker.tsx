'use client';

import { Pipette } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { type RgbaColor, RgbaColorPicker } from 'react-colorful';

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
        className="group flex aspect-square items-center justify-center rounded-full bg-linear-to-br from-pink-300/20 via-violet-300/20 to-indigo-300/20 p-[0.2rem] md:p-[0.2vw]"
        disabled={disabled}
      >
        <span className="flex aspect-square h-8 items-center justify-center rounded-full bg-linear-to-br from-pink-300 via-violet-300 to-indigo-300 group-focus-visible:ring-2 group-focus-visible:ring-ring md:h-[2vw]">
          <Pipette className="aspect-square w-4 text-white md:w-[1vw]" />
        </span>
      </PopoverTrigger>
      <PopoverContent
        align="center"
        side="top"
        className="flex h-75 flex-col items-center justify-between"
      >
        <PopoverTitle className="text-xl font-medium">
          Colour Picker
        </PopoverTitle>
        <RgbaColorPicker
          color={color}
          onChange={handleColorChange}
          className="aspect-square w-full!"
        />
        <div className="mt-2 flex h-10 w-full items-center justify-center md:mt-[0.5vw] md:h-[2.5vw]">
          <label htmlFor={id} className="mr-2 md:mr-[0.5vw]">
            HEX
          </label>
          <Input
            id={id}
            className="w-full rounded-r-none tracking-widest"
            value={value}
            onValueChange={(nextValue) => {
              clearTimeout(timeout.current);
              onChange(nextValue);
            }}
            disabled={disabled}
          />
          <Input
            aria-label="Opacity"
            type="text"
            inputMode="decimal"
            value={alphaDraft ?? color.a.toFixed(2)}
            onValueChange={handleAlphaChange}
            onBlur={() => setAlphaDraft(undefined)}
            className="w-20 rounded-l-none pr-0 pl-1 tracking-widest md:w-[5vw]"
            disabled={disabled}
          />
        </div>
      </PopoverContent>
    </Popover>
  );
}
