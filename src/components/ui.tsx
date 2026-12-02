import type { FC, JSX, PropsWithChildren } from "hono/jsx";

/**
 * shadcn/ui(radix-nova・neutral)のクラス指定を Hono JSX に写した部品。
 * 画面は SSR だけでブラウザ側の React が無いので、Radix に頼る振る舞いは持たない。
 * tailwind-merge は使わないので、呼び出し側の class は既定のクラスとぶつからないものだけを足す。
 * (同じ性質のクラスが2つあると、どちらが効くかは CSS の出力順で決まる。枠の色を variant ごとに持たせているのはそのため)
 */

type Props<T extends keyof JSX.IntrinsicElements> = Omit<JSX.IntrinsicElements[T], "class"> & {
  class?: string;
};

export const cn = (...classes: (string | false | null | undefined)[]) => classes.filter(Boolean).join(" ");

const buttonBase =
  "group/button inline-flex shrink-0 items-center justify-center rounded-lg border bg-clip-padding text-sm font-medium whitespace-nowrap transition-all outline-none select-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 active:translate-y-px disabled:pointer-events-none disabled:opacity-50 aria-invalid:border-destructive aria-invalid:ring-3 aria-invalid:ring-destructive/20 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4";

const buttonVariants = {
  default: "border-transparent bg-primary text-primary-foreground hover:bg-primary/80",
  outline: "border-border bg-background hover:bg-muted hover:text-foreground",
  secondary: "border-transparent bg-secondary text-secondary-foreground hover:bg-[color-mix(in_oklch,var(--secondary),var(--foreground)_5%)]",
  ghost: "border-transparent hover:bg-muted hover:text-foreground",
  destructive:
    "border-transparent bg-destructive/10 text-destructive hover:bg-destructive/20 focus-visible:border-destructive/40 focus-visible:ring-destructive/20",
  link: "border-transparent text-primary underline-offset-4 hover:underline",
};

const buttonSizes = {
  default: "h-8 gap-1.5 px-2.5",
  sm: "h-7 gap-1 rounded-[min(var(--radius-md),12px)] px-2.5 text-[0.8rem]",
  lg: "h-9 gap-1.5 px-2.5",
};

type ButtonStyle = { variant?: keyof typeof buttonVariants; size?: keyof typeof buttonSizes };

const buttonClass = ({ variant = "default", size = "default" }: ButtonStyle, extra?: string) =>
  cn(buttonBase, buttonVariants[variant], buttonSizes[size], extra);

export const Button: FC<Props<"button"> & ButtonStyle> = ({ variant, size, class: extra, children, ...props }) => (
  <button data-slot="button" class={buttonClass({ variant, size }, extra)} {...props}>
    {children}
  </button>
);

/** 見た目がボタンのリンク(shadcn の Button asChild + a にあたる) */
export const ButtonLink: FC<Props<"a"> & ButtonStyle> = ({ variant, size, class: extra, children, ...props }) => (
  <a data-slot="button" class={buttonClass({ variant, size }, extra)} {...props}>
    {children}
  </a>
);

export const Input: FC<Props<"input">> = ({ class: extra, ...props }) => (
  <input
    data-slot="input"
    class={cn(
      "h-8 w-full min-w-0 rounded-lg border border-input bg-transparent px-2.5 py-1 text-base transition-colors outline-none placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 disabled:pointer-events-none disabled:cursor-not-allowed disabled:bg-input/50 disabled:opacity-50 read-only:bg-muted/50 aria-invalid:border-destructive aria-invalid:ring-3 aria-invalid:ring-destructive/20 md:text-sm",
      extra,
    )}
    {...props}
  />
);

/** 入力欄を包むラベル。ラベル文字の下に欄を縦に並べる */
export const Label: FC<Props<"label">> = ({ class: extra, children, ...props }) => (
  <label data-slot="label" class={cn("grid gap-1.5 text-sm font-medium", extra)} {...props}>
    {children}
  </label>
);

export const Card: FC<Props<"div">> = ({ class: extra, children, ...props }) => (
  <div
    data-slot="card"
    class={cn(
      "group/card flex flex-col gap-(--card-spacing) overflow-hidden rounded-xl bg-card py-(--card-spacing) text-sm text-card-foreground ring-1 ring-foreground/10 [--card-spacing:--spacing(4)]",
      extra,
    )}
    {...props}
  >
    {children}
  </div>
);

export const CardHeader: FC<Props<"div">> = ({ class: extra, children, ...props }) => (
  <div
    data-slot="card-header"
    class={cn("grid auto-rows-min items-start gap-1 rounded-t-xl px-(--card-spacing)", extra)}
    {...props}
  >
    {children}
  </div>
);

export const CardTitle: FC<PropsWithChildren<{ class?: string }>> = ({ class: extra, children }) => (
  <div data-slot="card-title" class={cn("font-heading text-base leading-snug font-medium", extra)}>
    {children}
  </div>
);

export const CardDescription: FC<PropsWithChildren<{ class?: string }>> = ({ class: extra, children }) => (
  <div data-slot="card-description" class={cn("text-sm text-muted-foreground", extra)}>
    {children}
  </div>
);

export const CardContent: FC<Props<"div">> = ({ class: extra, children, ...props }) => (
  <div data-slot="card-content" class={cn("px-(--card-spacing)", extra)} {...props}>
    {children}
  </div>
);

export const Alert: FC<PropsWithChildren<{ class?: string }>> = ({ class: extra, children }) => (
  <div
    data-slot="alert"
    role="alert"
    class={cn("w-full rounded-lg border bg-card px-2.5 py-2 text-left text-sm text-destructive", extra)}
  >
    {children}
  </div>
);

export const Table: FC<PropsWithChildren> = ({ children }) => (
  <div data-slot="table-container" class="relative w-full overflow-x-auto">
    <table data-slot="table" class="w-full caption-bottom text-sm">
      {children}
    </table>
  </div>
);

export const TableHeader: FC<PropsWithChildren> = ({ children }) => (
  <thead data-slot="table-header" class="[&_tr]:border-b">
    {children}
  </thead>
);

export const TableBody: FC<PropsWithChildren> = ({ children }) => (
  <tbody data-slot="table-body" class="[&_tr:last-child]:border-0">
    {children}
  </tbody>
);

export const TableRow: FC<PropsWithChildren> = ({ children }) => (
  <tr data-slot="table-row" class="border-b transition-colors hover:bg-muted/50">
    {children}
  </tr>
);

export const TableHead: FC<PropsWithChildren<{ align?: "left" | "right" }>> = ({ align = "left", children }) => (
  <th
    data-slot="table-head"
    class={cn(
      "h-10 px-2 align-middle font-medium whitespace-nowrap text-foreground",
      align === "right" ? "text-right" : "text-left",
    )}
  >
    {children}
  </th>
);

export const TableCell: FC<PropsWithChildren<{ class?: string }>> = ({ class: extra, children }) => (
  <td data-slot="table-cell" class={cn("p-2 align-middle whitespace-nowrap", extra)}>
    {children}
  </td>
);
