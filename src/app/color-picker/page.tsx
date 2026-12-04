'use client';

import { useState } from 'react';

import { PageFooter } from '@/components/layout/page-footer';
import { PageHeader } from '@/components/layout/page-header';
import {
  Card,
  CardAction,
  CardContent,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import ColorPicker from '@/components/ui/color-picker';
import { CopyButton } from '@/components/ui/copy-button';

export default function ColourPickerPage() {
  const [colour, setColour] = useState('#CADBA2');
  return (
    <main
      className="mx-auto flex min-h-screen w-full max-w-7xl flex-col px-4 pt-5
        sm:px-6 lg:px-8"
    >
      <PageHeader
        title="Colour picker"
        description="Try a colour and copy its HEX value."
      />
      <Card className="w-full max-w-xl">
        <CardHeader>
          <CardTitle role="heading" aria-level={2}>
            Colour sample
          </CardTitle>
          <CardAction>
            <ColorPicker
              label="background"
              id="backgroundColor"
              value={colour}
              onChange={setColour}
            />
          </CardAction>
        </CardHeader>
        <CardContent className="flex flex-col gap-3">
          <div
            className="h-44 overflow-hidden rounded-lg border preview-surface"
          >
            <div className="size-full" style={{ backgroundColor: colour }} />
          </div>
          <div
            className="flex items-center justify-between gap-3 rounded-lg border
              bg-muted px-3 py-2"
          >
            <code className="text-sm">{colour}</code>
            <CopyButton content={colour} label="HEX value" />
          </div>
        </CardContent>
      </Card>
      <PageFooter />
    </main>
  );
}
