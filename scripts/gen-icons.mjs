// PWA のアイコン(public/icons/icon-192.png・icon-512.png)を作り直す。
// 色を変えたら THEME_COLOR(src/components/Layout.tsx)・manifest.json とそろえる。
// sharp は依存に入れていないので、一時ディレクトリに入れてから実行する:
//   pnpm --dir <一時ディレクトリ> add sharp
//   NODE_PATH は ESM に効かないので、このファイルを一時ディレクトリへ写して
//   node <一時ディレクトリ>/gen-icons.mjs <このリポジトリの public/icons>
import { join } from "node:path";
import sharp from "sharp";

const bg = "#171717";
const fg = "#ffffff";
// 512 四方の座標。全面の地(maskable で切り抜かれても欠けないよう、図柄は中央の円に収める)
const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512">
  <rect width="512" height="512" fill="${bg}"/>
  <circle cx="256" cy="256" r="176" fill="${fg}"/>
  <rect x="226" y="146" width="60" height="220" fill="${bg}"/>
  <rect x="146" y="226" width="220" height="60" fill="${bg}"/>
</svg>`;

const outDir = process.argv[2] ?? "public/icons";
for (const size of [192, 512]) {
  await sharp(Buffer.from(svg)).resize(size, size).png().toFile(join(outDir, `icon-${size}.png`));
}
