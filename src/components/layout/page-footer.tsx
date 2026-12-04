import Link from 'next/link';

export function PageFooter() {
  const links = [
    { href: '/license', label: 'License and credits' },
    { href: 'https://github.com/sivothajan', label: 'Sivothajan' },
  ];

  return (
    <footer
      className="mt-10 flex flex-wrap items-center justify-between gap-x-8
        gap-y-3 border-t py-5 text-sm text-muted-foreground"
    >
      <p>GitHub README Utils</p>
      <div className="flex flex-wrap gap-4">
        {links.map(({ href, label }) => (
          <Link
            key={href}
            href={href}
            className="rounded-sm underline-offset-4 hover:text-foreground
              hover:underline focus-visible:outline-2
              focus-visible:outline-offset-4 focus-visible:outline-ring"
          >
            {label}
          </Link>
        ))}
      </div>
    </footer>
  );
}
