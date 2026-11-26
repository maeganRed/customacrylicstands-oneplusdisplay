# OPD CMS — 字段映射与种子脚本

> 内容模型由 `apps/cms/plugins/opd-headless/` 提供，种子脚本在 `apps/cms/seed/seed.php`。
> 插件代码不含任何 `/mnt/c` 或本机绝对路径，可直接拷到线上；WSL 里用软链只是为了本地开发。

## 1. 装插件 / 上线部署

本地（Windows 仓库通过 `/mnt/c` 挂进 WSL）：

```sh
wsl -d Ubuntu-22.04 -u root -- bash -s <<'SCRIPT'
ln -s "/mnt/c/Users/Administrator/WorkBuddy/Headless WordPress + Astro/apps/cms/plugins/opd-headless" \
  /var/www/opd-wp/wp-content/plugins/opd-headless
wp --path=/var/www/opd-wp --allow-root plugin activate opd-headless
SCRIPT
```

线上：把 `apps/cms/plugins/opd-headless/` 整个目录复制到 `wp-content/plugins/`，再
`wp plugin activate opd-headless`。不需要软链。

激活后后台出现 **Products** 和 **Case Studies** 菜单；产品编辑页有三组 metabox：
`A. 产品事实卡（生成器输入）`、`B. 文案字段（生成结果，可手工改）`、`C. 媒体（特色图 + 图库）`。

## 2. WP 字段 ↔ Astro 前端字段

REST 入口：`GET /wp-json/wp/v2/product?per_page=10`。所有自定义字段都在 `meta` 对象里。

| WP（meta key / REST） | Astro 目标 | 说明 |
| --- | --- | --- |
| `title.rendered`（文章标题） | `Product.name` | 卡片标签、菜单、sitemap；种子里与 H1 相同 |
| `opd_h1` | `Product.title` | H1 覆盖值；显示字符计数 60–90 |
| `opd_meta_title` | `Product.meta.title` | ≤60 字符 |
| `opd_meta_description` | `Product.meta.description` | 140–155 字符 |
| `opd_description` | `Product.description` | H1 下第一段；45–80 词 |
| `opd_look` | `Product.overview` | 事实卡"长什么样"，种子里即现有 overview 原文 |
| `opd_highlights` | `Product.highlights[].title` | 4 行字符串，每行 2–4 词 |
| `opd_features` | `Product.features[]` | `{title, description}`，4 组 |
| `opd_specs` | `Product.specs[]` | `{label, value}` → 前端渲染时拼回 `"Label: Value"` |
| `opd_spec_note` | `Product.specNote` | 留空时前端用 `productPage.ts` 的 `productSpecNote` 全局默认 |
| `opd_faqs` | `Product.faqs[]` | `{question, answer}`，5–6 组 |
| `opd_gallery` | `Product.images[].src` | 附件 ID 数组，按数组顺序取图；本单未灌图片 |
| `_thumbnail_id`（特色图） | `Product.images[0].src` | 卡片图与社交分享图；用 WP 原生特色图面板 |
| `product_category_slugs`（REST 自定义字段） | `Product.categorySlug` | 展示类型，单值；对应 `style` 分类 |
| `industry_slugs`（REST 自定义字段） | `Product.industrySlugs[]` | 行业，多值；对应 `industry` 分类 |

**只进生成器、Astro 暂无对应字段**（V3.1 生成器的输入）：`opd_cn_name`、`opd_keywords`、
`opd_buyer`、`opd_put_inside`、`opd_special`、`opd_differentiator`、`opd_objection`。
其中 `opd_look` 既给生成器也映射到 `product.overview`。

已知缺口：`products.ts` 的 `specGroups` 没有对应 WP 字段，前端在缺少该字段时渲染平铺规格表，
现有 3 个产品仍是平铺表，因此不影响当前一致性；若以后要分组展示需另设字段。

分类法对照（`src/data/categories.ts`）：

| WP 分类法 | Astro `Category.group` | 数量 | slug 例子 |
| --- | --- | --- | --- |
| `product_category` | `style` | 8 | `custom-acrylic-displays`、`floor-standing-displays` |
| `industry` | `industry` | 8 | `vape-cbd-displays`、`food-bakery-displays` |

产品最终 URL `/pop-retail-displays/<slug>/` 由 Astro 生成，WordPress 的 `post_name` 只保证
slug 一致，不负责对外路由。

## 3. REST 暴露方式与坑

- 全部字段用 `register_post_meta('product', ...)`，`single => true`，不依赖 ACF / Pods。
- **数组 meta 必须给完整 schema**：WP 7.1 对 `type => array` 的 meta 要求显式
  `show_in_rest.schema.items`；对象数组（features / specs / faqs）还要求 `items.properties`
  里逐个声明子字段，否则 REST 会拒绝或丢字段。实现见 `inc/meta.php`，已实测 REST 正常返回。
- 数字数组（图库）用 `items.type = integer`，字符串数组（highlights）用 `items.type = string`。
- `register_rest_field` 额外输出 `product_category_slugs` / `industry_slugs`，避免前端为每个
  产品再请求一次分类接口拿 slug。
- 计数护栏在 `assets/admin.js`：字符数用 `data-count="chars"`，词数用 `data-count="words"`，
  超出 `data-min` / `data-max` 时数字变红。生成器请复用同一套口径。

## 4. 编辑器模式

`use_block_editor_for_post_type` 过滤器让 `product` 和 `case_study` 强制走**经典编辑器**，
内置 `post`（新闻）保留**区块编辑器**。只改编辑器，不动 `show_in_rest`，所以 REST 正常。

| 类型 | 编辑器 | 原因 |
| --- | --- | --- |
| `product` | 经典 | 内容几乎都在 A/B/C metabox，区块画布挡住它们 |
| `case_study` | 经典 | 同上，字段都在 metabox 里 |
| `post`（新闻） | 区块 | 长文写作、图文排版更顺 |

## 5. 案例字段 ↔ Astro 字段

案例正文的三个多行字段来自 `src/data/cases.ts` 的 `body`（`ContentSection[]`）：
`body[0]`（The brief）→ `opd_case_challenge`；中间各段（What we built 及工艺/检验段）→
`opd_case_work`；最后一段（Where it stands now）→ `opd_case_result`。
每段写成"标题 + 段落 + `- ` 开头的要点"，编辑可直接改。

| WP（meta key / 原生字段） | Astro 目标 | 说明 |
| --- | --- | --- |
| `post_title` | `CaseStudy.title` | 详情标题 |
| `post_name` | `CaseStudy.slug` | 路由 slug，种子保持一致 |
| `post_excerpt` | `CaseStudy.description` | 卡片摘要 |
| `opd_case_country` | `CaseStudy.country` | 国家 / 市场 |
| `opd_case_client` | `CaseStudy.company` | 客户名（实际是客户画像，不含品牌名） |
| `opd_case_industry` | `CaseStudy.industry` | 纯文本；`industry` 分类法只挂 `product`，不重复 |
| `opd_case_year` | `CaseStudy.year` | 年份 |
| `opd_case_volume` | `CaseStudy.volume` | 交付数量 |
| `opd_case_featured` | `CaseStudy.featured` | `1` = 首页案例网格展示 |
| `opd_case_description` | `CaseStudy.description` | 与 excerpt 同源，便于编辑单独改卡片文案 |
| `opd_case_challenge` | `CaseStudy.body[0]` | 需求 / 挑战 |
| `opd_case_work` | `CaseStudy.body[1..n-2]` | 我们做了什么 + 工艺 / 检验段 |
| `opd_case_result` | `CaseStudy.body[n-1]` | 结果 |
| `opd_case_metrics` | `CaseStudy.results[]` | `{label, value}`，可增删行 |
| `opd_case_quote` | `CaseStudy.quote` | 目前是工程团队项目笔记，非客户签署证言 |
| `opd_case_quote_by` | `CaseStudy.quoteBy` | 证言署名 |
| `opd_case_gallery` / 特色图 | `CaseStudy.image` / 图库 | 附件 ID，本单未灌图片 |

## 6. 新闻字段 ↔ Astro 字段

| WP（meta key / 原生字段） | Astro 目标 | 说明 |
| --- | --- | --- |
| `post_title` | `NewsPost.title` | 文章标题 |
| `post_name` | `NewsPost.slug` | 路由 slug，种子保持一致 |
| `post_content` | `NewsPost.body[]` | `ContentSection[]` 渲染为 h2 + p + ul，区块编辑器可改 |
| `post_excerpt` | `NewsPost.excerpt` | 摘要（原生 excerpt 面板） |
| `post_date` / `post_modified` | `NewsPost.date` / `updated` | ISO 日期由种子写入 |
| 特色图 | `NewsPost.image` | 封面图，本单未灌 |
| 内置 `category` | `NewsPost.category` | Material Guide / Ordering / Shipping & Packing |
| 内置 `post_tag` | — | 已启用，源数据暂无标签 |
| `opd_news_author` | `NewsPost.author` | 作者显示名 |
| `opd_news_read_minutes` | `NewsPost.readMinutes` | 留空时前端自动估算 |
| `opd_news_related_products` | （新增，Astro 暂无对应字段） | 关联产品 ID 数组，多选 |

## 7. 谁写字段：生成器 vs 编辑

| 归属 | 字段 | 说明 |
| --- | --- | --- |
| 生成器写入 | `opd_cn_name`、`opd_keywords`、`opd_buyer`、`opd_look`、`opd_put_inside`、`opd_special`、`opd_differentiator`、`opd_objection` | V3.1 事实卡输入，编辑可校准 |
| 生成器写入、编辑可手工改 | `opd_h1`、`opd_meta_title`、`opd_meta_description`、`opd_description`、`opd_highlights`、`opd_features`、`opd_specs`、`opd_spec_note`、`opd_faqs` | 生成结果落在这些字段，计数护栏统一口径 |
| 编辑手填（产品） | `opd_gallery`、特色图、分类法关联 | 媒体与归类 |
| 编辑手填（案例） | 案例全部字段 | 现有内容是工程团队笔记，证言需换成客户签署版本 |
| 编辑手填（新闻） | `opd_news_author`、`opd_news_read_minutes`、`opd_news_related_products`、正文、摘要、封面、分类/标签 | 新闻不经过生成器 |

## 8. 重跑种子脚本

脚本按 slug 匹配（`get_term_by` / `get_page_by_path`），重复执行只更新不新增，可安全重跑。
案例/新闻的数据放在 `apps/cms/seed/data/*.json`，由 `generate-data.mjs` 从 `src/data/*.ts`
抽取；改过站点文案后先在仓库根目录跑 `node apps/cms/seed/generate-data.mjs` 再重跑 PHP 种子。

本地：

```sh
wsl -d Ubuntu-22.04 -u root -- bash -s <<'SCRIPT'
BASE="/mnt/c/Users/Administrator/WorkBuddy/Headless WordPress + Astro/apps/cms/seed"
wp --path=/var/www/opd-wp --allow-root eval-file "$BASE/seed.php"
wp --path=/var/www/opd-wp --allow-root eval-file "$BASE/seed-cases.php"
wp --path=/var/www/opd-wp --allow-root eval-file "$BASE/seed-news.php"
SCRIPT
```

线上或任意环境（把路径换成实际位置）：

```sh
wp --path=<wordpress-root> --allow-root eval-file <repo>/apps/cms/seed/seed-cases.php
wp --path=<wordpress-root> --allow-root eval-file <repo>/apps/cms/seed/seed-news.php
```

预期输出：

```
Seed complete. / Display types: 8 / Industries: 8 / Products: 3
Case studies seeded: 6
News posts seeded: 3
```

## 9. 验证清单

```sh
# REST 条数与字段
curl -s "http://localhost:8080/wp-json/wp/v2/product?per_page=10"
curl -s "http://localhost:8080/wp-json/wp/v2/case_study?per_page=100"
curl -s "http://localhost:8080/wp-json/wp/v2/posts?per_page=100"

# 数量
wp --path=/var/www/opd-wp --allow-root post list --post_type=case_study --format=count  # 6
wp --path=/var/www/opd-wp --allow-root post list --post_type=post --format=count        # 3
wp --path=/var/www/opd-wp --allow-root term list product_category --format=count         # 8
wp --path=/var/www/opd-wp --allow-root term list industry --format=count                 # 8

# 编辑器模式
wp --path=/var/www/opd-wp --allow-root eval 'echo use_block_editor_for_post_type("product")?"block":"classic";'      # classic
wp --path=/var/www/opd-wp --allow-root eval 'echo use_block_editor_for_post_type("case_study")?"block":"classic";'   # classic
wp --path=/var/www/opd-wp --allow-root eval 'echo use_block_editor_for_post_type("post")?"block":"classic";'         # block

# 后台未被破坏
curl -I http://localhost:8080/wp-admin/   # 302 -> wp-login.php
```

本次实测：产品 REST `X-WP-Total: 3`，案例 6、新闻 3，slug 全部与 `src/data/` 一致；
每个产品 features=4、specs=9、faqs=6、highlights=4；从 REST 取出的 114 个产品文案值全部能在
`products.ts` 里逐字找到；6 个案例都有关键指标行、三段正文与客户/行业/年份/数量字段；
3 篇新闻的作者、阅读时长、日期、分类与正文标题均正确；三个种子脚本重跑不新增重复项；
编辑器切换与后台 302 均通过。
