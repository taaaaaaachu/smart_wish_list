import type { FC } from "hono/jsx";
import {
  USAGE_FREQ_CRITERIA,
  WANT_LEVEL_CRITERIA,
  findCriterion,
  type RatingCriterion,
} from "../lib/ratingCriteria";
import { yenInputHandler } from "../lib/yen";
import { Alert, Button, Card, CardContent, Input, Label } from "./ui";

export type ItemFormValues = {
  title?: string;
  url?: string;
  price?: string;
  wantLevel?: string;
  usageFreq?: string;
};

// スライダー操作時に隣の数値表示と現在値の凡例テキストを更新する。
// ブラウザ向けの JS はビルドしないため、フォーム内にインラインで1度だけ定義する。
const updateCriteriaScript = `
function wishlistUpdateCriteria(input) {
  var criteria = JSON.parse(input.dataset.criteria);
  var value = Number(input.value);
  var match = criteria.find(function (c) {
    if (c.level.indexOf('〜') !== -1) {
      var parts = c.level.split('〜').map(Number);
      return value >= parts[0] && value <= parts[1];
    }
    return Number(c.level) === value;
  });
  var output = input.nextElementSibling;
  if (output) output.value = input.value;
  var desc = input.closest('[data-field]').querySelector('[data-criteria-current]');
  if (desc && match) desc.textContent = match.level + ' = ' + match.description;
}
`;

const RangeField: FC<{
  name: string;
  value?: string;
  criteria: RatingCriterion[];
}> = ({ name, value, criteria }) => {
  const current = value ?? "5";
  const currentCriterion = findCriterion(criteria, Number(current));
  return (
    <>
      <div class="flex items-center gap-2.5">
        <input
          type="range"
          name={name}
          min="1"
          max="10"
          step="1"
          required
          value={current}
          data-criteria={JSON.stringify(criteria)}
          oninput="wishlistUpdateCriteria(this)"
          class="h-8 w-full accent-primary"
        />
        <output class="min-w-[2ch] text-right font-semibold tabular-nums">{current}</output>
      </div>
      <p data-criteria-current class="min-h-[1.2em] rounded-lg bg-muted px-2.5 py-1.5 text-xs font-normal text-muted-foreground">
        {currentCriterion
          ? `${currentCriterion.level} = ${currentCriterion.description}`
          : ""}
      </p>
    </>
  );
};

export const ItemForm: FC<{
  action: string;
  submitLabel: string;
  values?: ItemFormValues;
  error?: string;
  showContinueAdd?: boolean;
}> = ({ action, submitLabel, values, error, showContinueAdd }) => (
  <Card class="max-w-md">
    <CardContent>
      <form method="post" action={action} class="flex flex-col gap-4">
        {error && <Alert>{error}</Alert>}
        <Label>
          タイトル
          <Input type="text" name="title" required value={values?.title ?? ""} />
        </Label>
        <Label>
          販売ページURL
          <Input type="url" name="url" value={values?.url ?? ""} />
        </Label>
        <Label>
          値段(円)
          <Input
            type="text"
            inputmode="numeric"
            name="price"
            required
            oninput={yenInputHandler}
            oncompositionend={yenInputHandler}
            value={values?.price ?? ""}
          />
        </Label>
        <div data-field class="grid gap-1.5 text-sm font-medium">
          欲しい度(1〜10)
          <RangeField name="wantLevel" value={values?.wantLevel} criteria={WANT_LEVEL_CRITERIA} />
        </div>
        <div data-field class="grid gap-1.5 text-sm font-medium">
          使用頻度(1〜10)
          <RangeField name="usageFreq" value={values?.usageFreq} criteria={USAGE_FREQ_CRITERIA} />
        </div>
        <div class="flex items-center gap-2">
          <Button type="submit">{submitLabel}</Button>
          {showContinueAdd && (
            <Button type="submit" name="continueAdding" value="1" variant="outline">
              連続追加
            </Button>
          )}
        </div>
        <script dangerouslySetInnerHTML={{ __html: updateCriteriaScript }} />
      </form>
    </CardContent>
  </Card>
);
