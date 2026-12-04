import { ExternalLink, Info } from 'lucide-react';

import licenses from '@/app/license/_data/licenses.json';
import { PageFooter } from '@/components/layout/page-footer';
import { PageHeader } from '@/components/layout/page-header';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Badge } from '@/components/ui/badge';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Separator } from '@/components/ui/separator';

const MITLicenseSection = () => {
  const year = new Date().getFullYear();
  const holder = 'Sivothayan Sivasiva';

  return (
    <div
      className="flex flex-col gap-4 font-mono text-sm leading-relaxed
        text-muted-foreground selection:bg-primary/10"
    >
      <p>
        Copyright © {year} {holder}
      </p>
      <p>
        Permission is hereby granted, free of charge, to any person obtaining a
        copy of this software and associated documentation files (the
        &quot;Software&quot;), to deal in the Software without restriction,
        including without limitation the rights to use, copy, modify, merge,
        publish, distribute, sublicense, and/or sell copies of the Software, and
        to permit persons to whom the Software is furnished to do so, subject to
        the following conditions:
      </p>
      <p>
        The above copyright notice and this permission notice shall be included
        in all copies or substantial portions of the Software.
      </p>
      <p className="pt-2 font-semibold text-foreground/80 uppercase">
        The software is provided &quot;as is&quot;, without warranty of any
        kind, express or implied, including but not limited to the warranties of
        merchantability, fitness for a particular purpose and noninfringement.
        In no event shall the authors or copyright holders be liable for any
        claim, damages or other liability, whether in an action of contract,
        tort or otherwise, arising from, out of or in connection with the
        software or the use or other dealings in the software.
      </p>
    </div>
  );
};

type DependencyGroup = {
  license: string;
  packages: string[];
};

function DependencySection({
  title,
  groups,
}: {
  title: string;
  groups: DependencyGroup[];
}) {
  return (
    <div className="flex flex-col gap-4">
      <h3 className="text-lg font-semibold">{title}</h3>
      {groups.map((group) => (
        <div key={group.license} className="flex flex-col gap-2">
          <h4 className="text-sm font-medium">{group.license}</h4>
          <div className="flex flex-wrap gap-2">
            {group.packages.map((pkg) => (
              <Badge key={pkg} variant="outline" className="font-mono">
                {pkg}
              </Badge>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}

export default function LicensePage() {
  return (
    <main
      className="mx-auto flex min-h-screen w-full max-w-5xl flex-col px-4 py-8
        sm:px-6 lg:px-8"
    >
      <PageHeader
        title="License & Legal"
        description="Open source permissions and third-party software credits."
      />
      <div className="flex flex-col gap-6">
        <Card>
          <CardHeader>
            <CardTitle role="heading" aria-level={2}>
              MIT License
            </CardTitle>
            <CardDescription>Project permissions</CardDescription>
          </CardHeader>
          <CardContent>
            <MITLicenseSection />
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle role="heading" aria-level={2}>
              Third-party software notice
            </CardTitle>
            <CardDescription>Credits and attributions</CardDescription>
          </CardHeader>
          <CardContent className="flex flex-col gap-6">
            <Alert role="note">
              <Info />
              <AlertTitle>Generated license list</AlertTitle>
              <AlertDescription>
                This list is generated from the installed project dependencies.
              </AlertDescription>
            </Alert>
            <p className="text-sm text-muted-foreground">
              This project includes third-party software licensed under
              open-source licenses. Each component remains subject to its
              license. No ownership of these components is claimed by{' '}
              <a
                href="https://sivothayan.com"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 font-medium
                  text-foreground underline underline-offset-4"
              >
                Sivothayan Sivasiva{' '}
                <ExternalLink className="size-3" aria-hidden="true" />
              </a>
              .
            </p>
            <Separator />
            <DependencySection
              title="Production dependencies"
              groups={licenses.productionDeps}
            />
            <Separator />
            <DependencySection
              title="Development dependencies"
              groups={licenses.devDeps}
            />
            <Separator />
            <div className="flex flex-col gap-2 text-sm text-muted-foreground">
              <h3 className="font-medium text-foreground">Notes</h3>
              <ul className="flex list-disc flex-col gap-2 pl-5">
                <li>
                  All listed third-party licenses permit inclusion in
                  proprietary software.
                </li>
                <li>
                  Full license texts for each component can be found in{' '}
                  <code>node_modules/</code>.
                </li>
                <li>
                  Changes to third-party components are limited to normal build,
                  compilation, or bundling processes.
                </li>
              </ul>
            </div>
          </CardContent>
        </Card>
      </div>
      <PageFooter />
    </main>
  );
}
