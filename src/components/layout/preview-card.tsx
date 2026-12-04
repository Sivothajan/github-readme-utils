import type { ReactNode } from 'react';

import { Badge } from '@/components/ui/badge';
import { buttonVariants } from '@/components/ui/button';
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';

export function PreviewCard({
  children,
  format,
  description,
}: {
  children: ReactNode;
  format: string;
  description: string;
}) {
  return (
    <Card id="previewSection" tabIndex={-1} className="scroll-mt-5">
      <CardHeader>
        <CardTitle role="heading" aria-level={2}>
          Live preview
        </CardTitle>
        <CardDescription>{description}</CardDescription>
        <CardAction>
          <Badge variant="secondary">{format}</Badge>
        </CardAction>
      </CardHeader>
      <CardContent>
        <div
          id="previewImageSection"
          className="flex min-h-40 min-w-0 items-center justify-center
            overflow-hidden rounded-lg border preview-surface p-3 sm:min-h-48
            sm:p-5 [&_img]:h-auto [&_img]:max-w-full [&_svg]:h-auto
            [&_svg]:max-w-full"
        >
          {children}
        </div>
        <a
          href="#optionsSection"
          className={buttonVariants({
            variant: 'link',
            className: 'mt-2 lg:hidden',
          })}
        >
          Edit settings
        </a>
      </CardContent>
    </Card>
  );
}
