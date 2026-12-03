import type { FC, PropsWithChildren } from "hono/jsx";
import { ButtonLink } from "./ui";

const registerServiceWorker = `
if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => navigator.serviceWorker.register('/sw.js'));
}
`;

/** manifest.json の theme_color と offline.html の theme-color もこの値にそろえる(test/pwa.test.ts) */
export const THEME_COLOR = "#171717";

const nav = [
  ["/", "未購入"],
  ["/purchased", "購入済み"],
  ["/budget", "予算で選ぶ"],
  ["/items/new", "追加"],
  ["/settings/mcp", "MCP"],
] as const;

export const Layout: FC<PropsWithChildren<{ title: string }>> = ({
  title,
  children,
}) => (
  <html lang="ja">
    <head>
      <meta charset="utf-8" />
      <meta name="viewport" content="width=device-width, initial-scale=1" />
      <title>{title} - 欲しいものリスト</title>
      <link rel="stylesheet" href="/style.css" />
      <link rel="manifest" href="/manifest.json" />
      <link rel="icon" href="/icons/icon-192.png" />
      <link rel="apple-touch-icon" href="/icons/icon-192.png" />
      <meta name="theme-color" content={THEME_COLOR} />
      <script dangerouslySetInnerHTML={{ __html: registerServiceWorker }} />
    </head>
    <body class="min-h-svh">
      <header class="sticky top-0 z-10 border-b bg-background/80 backdrop-blur">
        <div class="mx-auto flex max-w-4xl flex-wrap items-center gap-x-2 gap-y-1 px-4 py-2">
          <a href="/" class="font-semibold">
            欲しいものリスト
          </a>
          <nav class="-mx-2.5 flex flex-wrap sm:mx-0 sm:ml-auto">
            {nav.map(([href, label]) => (
              <ButtonLink href={href} variant="ghost" size="sm" class="text-muted-foreground">
                {label}
              </ButtonLink>
            ))}
          </nav>
        </div>
      </header>
      <main class="mx-auto flex max-w-4xl flex-col gap-4 p-4">{children}</main>
    </body>
  </html>
);
