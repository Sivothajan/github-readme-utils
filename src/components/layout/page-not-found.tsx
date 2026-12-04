import Link from 'next/link';

import { buttonVariants } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';

export function PageNotFound() {
  return (
    <main className="grid min-h-[65vh] place-items-center px-4 py-10">
      <Card className="w-full max-w-md">
        <CardHeader>
          <CardTitle role="heading" aria-level={1}>
            Page not found
          </CardTitle>
          <CardDescription>404</CardDescription>
        </CardHeader>
        <CardContent className="text-sm text-muted-foreground">
          The page you are looking for may have moved or been removed.
        </CardContent>
        <CardFooter>
          <Link href="/" className={buttonVariants()}>
            Return home
          </Link>
        </CardFooter>
      </Card>
    </main>
  );
}
