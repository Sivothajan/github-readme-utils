'use client';

import { Check, Copy } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';

import { Button } from '@/components/ui/button';
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from '@/components/ui/tooltip';

export function CopyButton({
  content,
  label,
}: {
  content: string;
  label: string;
}) {
  const [status, setStatus] = useState('');
  const timeout = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

  useEffect(() => () => clearTimeout(timeout.current), []);

  async function copy() {
    clearTimeout(timeout.current);
    try {
      await navigator.clipboard.writeText(content);
      setStatus('Copied');
    } catch {
      setStatus('Copy failed');
    }
    timeout.current = setTimeout(() => setStatus(''), 2500);
  }

  return (
    <Tooltip>
      <TooltipTrigger
        render={<Button type="button" size="sm" variant="outline" />}
        aria-label={`Copy ${label}`}
        onClick={copy}
      >
        {status === 'Copied' ? (
          <Check data-icon="inline-start" />
        ) : (
          <Copy data-icon="inline-start" />
        )}
        <span aria-hidden="true">{status || 'Copy'}</span>
        <span role="status" className="sr-only">
          {status}
        </span>
      </TooltipTrigger>
      <TooltipContent>Copy {label} to the clipboard</TooltipContent>
    </Tooltip>
  );
}
