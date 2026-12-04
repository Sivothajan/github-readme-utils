'use client';

import { TriangleAlert } from 'lucide-react';
import { useEffect } from 'react';

import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';

export function ErrorPanel({
  error,
  reset,
  global = false,
}: {
  error: Error;
  reset: () => void;
  global?: boolean;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <main className="grid min-h-[65vh] place-items-center px-4 py-10">
      <Card className="w-full max-w-lg">
        <CardHeader>
          <TriangleAlert className="mb-2 size-5 text-destructive" />
          <CardTitle role="heading" aria-level={1}>
            {global ? '500 – Server error' : 'Something went wrong'}
          </CardTitle>
          <CardDescription>
            An error occurred while processing your request.
          </CardDescription>
        </CardHeader>
        {error.message && (
          <CardContent>
            <pre
              className="max-h-32 overflow-auto rounded-md bg-muted p-3 text-xs"
            >
              {error.message}
            </pre>
          </CardContent>
        )}
        <CardFooter className="gap-2">
          <Button onClick={reset}>Try again</Button>
          {!global && (
            <Button variant="outline" onClick={() => window.location.reload()}>
              Reload page
            </Button>
          )}
        </CardFooter>
      </Card>
    </main>
  );
}
