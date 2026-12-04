'use client';

import { Input as InputPrimitive } from '@base-ui/react/input';

import { cn } from '@/lib/utils';

function Input({
  className,
  ...props
}: Omit<InputPrimitive.Props, 'className'> & { className?: string }) {
  return (
    <InputPrimitive
      data-slot="input"
      className={cn(
        'flex h-5 w-full rounded-md border border-input bg-background px-1 py-2 text-sm placeholder:text-muted-foreground focus-visible:ring-2 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50',
        className
      )}
      {...props}
    />
  );
}

export { Input };
