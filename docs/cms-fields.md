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

## 4. 重跑种子脚本

脚本按 slug 匹配（`get_term_by` / `get_page_by_path`），重复执行只更新不新增，可安全重跑。

本地：

```sh
wsl -d Ubuntu-22.04 -u root -- bash -s <<'SCRIPT'
wp --path=/var/www/opd-wp --allow-root eval-file \
  "/mnt/c/Users/Administrator/WorkBuddy/Headless WordPress + Astro/apps/cms/seed/seed.php"
SCRIPT
```

线上或任意环境（把两个路径换成实际位置）：

```sh
wp --path=<wordpress-root> --allow-root eval-file <repo>/apps/cms/seed/seed.php
```

预期输出：

```
Seed complete.
Display types: 8
Industries: 8
Products: 3 (5, 6, 7)
```

## 5. 验证清单

```sh
# REST 条数与字段
curl -s "http://localhost:8080/wp-json/wp/v2/product?per_page=10"

# 分类数量
wp --path=/var/www/opd-wp --allow-root term list product_category --format=count  # 8
wp --path=/var/www/opd-wp --allow-root term list industry --format=count          # 8

# 后台未被破坏
curl -I http://localhost:8080/wp-admin/   # 302 -> wp-login.php
```

本次实测：REST `X-WP-Total: 3`；3 个产品 slug 与 `src/data/products.ts` 完全一致；
每个产品 features=4、specs=9、faqs=6、highlights=4；从 REST 取出的 114 个文案值全部能在
`products.ts` 里逐字找到；后台仍 302。

案例（case_study）和新闻（内置 post）尚未灌数据。
