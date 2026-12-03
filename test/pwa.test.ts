import { env } from "cloudflare:test";
import { describe, expect, it } from "vitest";
import manifest from "../public/manifest.json";
import offlinePage from "../public/offline.html?raw";
import { THEME_COLOR } from "../src/components/Layout";
import { app } from "../src/index";

describe("PWA対応", () => {
  it("HTML内にmanifestリンクとService Worker登録スクリプトが含まれる", async () => {
    const res = await app.request("/", {}, env);
    const body = await res.text();
    expect(body).toContain('<link rel="manifest" href="/manifest.json"/>');
    expect(body).toContain("serviceWorker.register('/sw.js')");
  });

  it("テーマカラーを manifest・画面・オフライン画面でそろえる", async () => {
    expect(manifest.theme_color).toBe(THEME_COLOR);
    const body = await (await app.request("/", {}, env)).text();
    expect(body).toContain(`<meta name="theme-color" content="${THEME_COLOR}"/>`);
    expect(offlinePage).toContain(`<meta name="theme-color" content="${THEME_COLOR}" />`);
  });
});
