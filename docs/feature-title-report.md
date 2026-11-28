# features[].title 限 4 词交付报告

首个 Commit（校验规则 + 首批替换）：`bac2ed89f647a25edc5fcb2b050cd79a23705f59` (master)
收尾修订 Commit：见本次 Orca worker_done 汇报。

## 改动文件与行号

- `apps/cms/plugins/opd-headless/templates/product-prompt.md`
  - 56：新增规则 8「Feature titles stay tight…2–4 words (never more than 4)…」。
  - 77：`# Length Targets` 的 features 行改为带 `title` 2–4 词与 `description` 1–2 句。
- `apps/cms/plugins/opd-headless/inc/product-copy.php`
  - 1011–1017：在 features 数量检查之后，逐条用 `opd_pc_word_array()` 数 `features[].title`，`> 4` 词写入 `$errors[]`；文案 `features[i].title 长度 N 词，最多 4 词：<原标题>`。该文案不匹配任何 hard 前缀，自动落入 soft_errors，force 逻辑未改。
- `docs/feature-title-report.md`：随收尾修订更新最终状态（本次提交）。

15 个 JSON 顶层字段名、占位符注入、硬/软分级与 force、`opd_pc_is_comparison_candidate()`、slug 由标题生成均未改动。`public/images/placeholders/process-01.webp` 未提交。

## 验收 1：5 词标题 → 软错误 + force 可应用

```
=== TEST 1: 5-word feature title -> soft error, force applies ===
errors=["features[0].title 长度 5 词，最多 4 词：Custom Counter Display For Cosmetics"]
soft_errors=["features[0].title 长度 5 词，最多 4 词：Custom Counter Display For Cosmetics"]
hard_errors=[]
features-title-soft=YES
apply(no force): status=400 ok=false error=存在 1 条软错误，确认忽略后可强制应用。
apply(force):    status=200 ok=true slug=custom-transparent-cosmetic-counter-display-unit
temp draft deleted: 316
```

## 验收 2：4 词标题 → 0 条 features 错误

```
=== TEST 2: 4-word feature titles -> 0 features errors ===
feature-related errors=[]
features-error-count=0
all errors=[]
temp draft deleted: 318
```

## 验收 3：4 个产品 features 改前 / 改后（最终状态）

### 201

BEFORE（首批之前）
1. Floor Hook Display Rack Structure (5)
2. Adjustable 17 cm Metal Hooks (5)
3. Contour-Cut Printed Top Header (4)
4. Custom Die-Lines And Pantone Match (5)

AFTER（最终）
1. Floor Hook Rack Structure (4)
2. Adjustable 17 cm Hooks (4)
3. Contour-Cut Printed Top Header (4)
4. Die-Lines And Pantone Match (4)

### 7（全程未改动）

1. Stepped Double Columns (3)
2. Printed Brand Header (3)
3. Castors For Restocking (3)
4. Built For Snack Weight (4)

### 6（全程未改动）

1. Three Deep Shelves (3)
2. Die-Cut Flame Header (3)
3. Side Windows And Handles (4)
4. Print On Black Board (4)

### 5

BEFORE（首批之前）
1. Five Clear Trays (3)
2. Lockable Clear Door (3)
3. Print On Top And Sides (5)
4. Made In Our Dongguan Factory (5)

AFTER（最终）
1. Five Clear Trays (3)
2. Lockable Clear Door (3)
3. Top And Side Printing (4)
4. Made In Dongguan Factory (4)

只改了 `opd_features` 里命中原字符串的 `title`，`description`、顺序、其他产品和其它 meta 均保持原样；每条映射 hits=1。

## 收尾修订：剩余 2 条改到 4 词

```
=== REPLACEMENTS ===
ID 201: 'Adjustable 17 cm Metal Hooks' -> 'Adjustable 17 cm Hooks' hits=1
ID 5: 'Made In Our Dongguan Factory' -> 'Made In Dongguan Factory' hits=1
```

保留 `17 cm` 与 `Dongguan`，只删冗余的 `Metal` / `Our`。

### 16 条标题复验（count( opd_pc_word_array( $title ) )）

```
=== ALL 16 FEATURE TITLES (count via opd_pc_word_array) ===
ID 201:
  F1 (4 words) OK  Floor Hook Rack Structure
  F2 (4 words) OK  Adjustable 17 cm Hooks
  F3 (4 words) OK  Contour-Cut Printed Top Header
  F4 (4 words) OK  Die-Lines And Pantone Match
ID 7:
  F1 (3 words) OK  Stepped Double Columns
  F2 (3 words) OK  Printed Brand Header
  F3 (3 words) OK  Castors For Restocking
  F4 (4 words) OK  Built For Snack Weight
ID 6:
  F1 (3 words) OK  Three Deep Shelves
  F2 (3 words) OK  Die-Cut Flame Header
  F3 (4 words) OK  Side Windows And Handles
  F4 (4 words) OK  Print On Black Board
ID 5:
  F1 (3 words) OK  Five Clear Trays
  F2 (3 words) OK  Lockable Clear Door
  F3 (4 words) OK  Top And Side Printing
  F4 (4 words) OK  Made In Dongguan Factory

total=16 over_limit=0
```

## 验收 4：commit hash

- 校验规则 + 首批替换：`bac2ed89f647a25edc5fcb2b050cd79a23705f59`
- 本轮收尾修订 hash 见 Orca 汇报。

## 其他检查

- `php -l inc/product-copy.php`：No syntax errors detected。
- `npm run check`：0 errors / 0 warnings / 31 hints（既有 deprecated 图标提示）。
- `npm run build`：Build complete。
- 临时脚本均已删除；未启动 dev server、未 push、未开 PR。
