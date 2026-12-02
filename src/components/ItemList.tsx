import type { FC } from "hono/jsx";
import type { Item } from "../db";
import { calcPriority } from "../lib/priority";
import {
  Button,
  ButtonLink,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "./ui";

export const ItemList: FC<{
  items: Item[];
  emptyMessage: string;
  variant: "unpurchased" | "purchased";
}> = ({ items, emptyMessage, variant }) => {
  if (items.length === 0) {
    return <p class="text-sm text-muted-foreground">{emptyMessage}</p>;
  }

  return (
    <div class="rounded-xl bg-card px-2 ring-1 ring-foreground/10">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>タイトル</TableHead>
            <TableHead class="text-right">値段</TableHead>
            <TableHead class="text-right">欲しい度</TableHead>
            <TableHead class="text-right">使用頻度</TableHead>
            <TableHead class="text-right">優先度</TableHead>
            {variant === "purchased" && <TableHead>購入日</TableHead>}
            <TableHead>
              <span class="sr-only">操作</span>
            </TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {items.map((item) => (
            <TableRow>
              <TableCell class="font-medium">
                {item.url ? (
                  <a
                    href={item.url}
                    target="_blank"
                    rel="noreferrer"
                    class="underline underline-offset-4"
                  >
                    {item.title}
                  </a>
                ) : (
                  item.title
                )}
              </TableCell>
              <TableCell class="text-right tabular-nums">{item.price.toLocaleString()}円</TableCell>
              <TableCell class="text-right tabular-nums">{item.wantLevel}</TableCell>
              <TableCell class="text-right tabular-nums">{item.usageFreq}</TableCell>
              <TableCell class="text-right tabular-nums">
                {calcPriority(
                  item.price,
                  item.wantLevel,
                  item.usageFreq,
                ).toFixed(1)}
              </TableCell>
              {variant === "purchased" && <TableCell>{item.purchasedAt ?? "-"}</TableCell>}
              <TableCell>
                <div class="flex items-center justify-end gap-1">
                  {variant === "unpurchased" ? (
                    <>
                      <ButtonLink href={`/items/${item.id}/edit`} variant="outline" size="sm">
                        編集
                      </ButtonLink>
                      <form method="post" action={`/items/${item.id}/purchase`}>
                        <Button type="submit" size="sm">
                          購入済みにする
                        </Button>
                      </form>
                      <form method="post" action={`/items/${item.id}/delete`}>
                        <Button type="submit" variant="destructive" size="sm">
                          削除
                        </Button>
                      </form>
                    </>
                  ) : (
                    <form method="post" action={`/items/${item.id}/unpurchase`}>
                      <Button type="submit" variant="outline" size="sm">
                        購入を取り消す
                      </Button>
                    </form>
                  )}
                </div>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
};
