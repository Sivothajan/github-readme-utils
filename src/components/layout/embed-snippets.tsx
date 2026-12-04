import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { CopyButton } from '@/components/ui/copy-button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';

export function EmbedSnippets({
  markdown,
  html,
  url,
}: {
  markdown: string;
  html: string;
  url: string;
}) {
  const snippets = [
    ['Markdown', markdown],
    ['HTML', html],
    ['URL', url],
  ];

  return (
    <Card id="codeSection" className="min-w-0">
      <CardHeader>
        <CardTitle role="heading" aria-level={2}>
          Embed code
        </CardTitle>
        <CardDescription>
          Copy the format you need for your README.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <Tabs defaultValue="Markdown" className="min-w-0 flex-col gap-3">
          <TabsList aria-label="Embed format">
            {snippets.map(([label]) => (
              <TabsTrigger key={label} value={label}>
                {label}
              </TabsTrigger>
            ))}
          </TabsList>
          {snippets.map(([label, content]) => (
            <TabsContent key={label} value={label} className="min-w-0">
              <div
                className="flex min-w-0 flex-col gap-2.5 rounded-lg border
                  bg-muted p-2.5 sm:flex-row sm:items-start"
              >
                <pre
                  className="min-w-0 flex-1 overflow-x-auto px-1 py-1.5 text-xs
                    text-foreground"
                  tabIndex={0}
                  aria-label={`${label} code`}
                >
                  <code>{content}</code>
                </pre>
                <div className="shrink-0 self-end">
                  <CopyButton content={content} label={label} />
                </div>
              </div>
            </TabsContent>
          ))}
        </Tabs>
      </CardContent>
    </Card>
  );
}
