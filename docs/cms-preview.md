# OPD CMS 本地预览（Astro SSR ← WordPress）

Astro 不再从 `src/data/` 构建静态 HTML，而是在请求时打 WP REST（默认
`http://localhost:8080/wp-json`），映射成组件原本就用的 `Product` / `CaseStudy` /
`Category` / `NewsPost` 形状。后台保存后刷新页面就是新内容，**不需要重新构建**。

## 1. 启动顺序

1. 启动 WSL 里的 WordPress（service 方式即可，systemd 已开）：

   ```sh
   wsl -d Ubuntu-22.04 -u root -- bash -lc "service apache2 start"
   curl -s -o /dev/null -w "%{http_code}\n" http://localhost:8080/wp-login.php   # 200
   ```

2. 确认 WP 端的失效通知常量（写在 `/var/www/opd-wp/wp-config.php`，见
   `docs/cms-local-setup.md`）：

   ```php
   define( 'OPD_ASTRO_REVALIDATE_URL', 'http://172.30.96.1:4321/api/revalidate/' );
   define( 'OPD_ASTRO_REVALIDATE_SECRET', 'opd-local-revalidate-secret-2026' );
   ```

   > 本机 WSL**不能**用 `localhost` 访问 Windows 上的 Astro（实测不通），
   > 要用 WSL 的默认网关 IP（`ip route show default | awk '{print $3}'`）。
   > 网关 IP 可能随宿主网络变化，变了就更新这个常量。

3. 配置 Astro：复制 `.env.example` 为 `.env`，按需改：

   ```ini
   WP_API_BASE=http://localhost:8080/wp-json
   OPD_REVALIDATE_SECRET=opd-local-revalidate-secret-2026
   ```

4. 启动 Astro：

   ```sh
   npm run dev
   ```

   打开 **http://localhost:4321**。后台在 http://localhost:8080/wp-admin/。

## 2. 哪些页面是 SSR，哪些还是静态

`astro.config.mjs` 为 `output: 'server'` + `@astrojs/node`（standalone）。
默认所有路由 SSR，只有显式写了 `export const prerender = true` 的页面在
`npm run build` 时产出静态 HTML。

| SSR（每次请求读 WP） | 静态 prerender |
| --- | --- |
| `/`、`/pop-retail-displays/`、`/pop-retail-displays/page/[page]`、`/pop-retail-displays/[slug]`（产品 + 分类页） | `/404/`、`/about-us/`、`/contact/`、`/customer-testimonials/`、`/faq/`、`/jack-li/` |
| `/case-studies/`、`/case-studies/page/[page]`、`/case-studies/[slug]` | `/order-process/`、`/order-process/[stage]`、`/privacy-policy/`、`/quality/`、`/thank-you/`、`/videos/` |
| `/news/`、`/news/[slug]`、`/api/revalidate` | — |

后台改产品/案例/新闻/分类 → 对应 SSR 页面与列表刷新即变。

## 3. 缓存与失效

- `src/lib/cms.ts` 里是**进程内内存缓存**，TTL **45 秒**（`CACHE_TTL_MS`）。
  每个 REST URL 一个条目，命中就不打 WP。
- WP 插件 `opd-headless` 的 `save_post` / `edited_term` / `delete_post` 钩子会
  POST 到 `/api/revalidate/`（常量没配就静默跳过，不影响后台保存）。
- 手动清缓存：

  ```sh
  curl -X POST http://localhost:4321/api/revalidate/ \
    -H 'content-type: application/json' \
    -d '{"secret":"opd-local-revalidate-secret-2026","slug":"custom-3-tier-black-pvc-hot-sauce-floor-display-stand-flame-header"}'
  # {"ok":true,"target":"...","cleared":4}
  ```

  `slug` 也可以换成 `path`。命中具体 URL 的条目会被清掉；列表端点
  （URL 带 `per_page`）总是跟着一起清，因为一条内容变化也可能改卡片、面包屑或筛选项。

- WP 不可用时的行为：打一次 warn 后回退到 `src/data/` 的本地数据，页面照常 200，
  不会白屏；WP 恢复后缓存过期或手动 revalidate 即恢复线上数据。

## 4. 什么时候要重启 / 重新构建

| 改动 | 需要做什么 |
| --- | --- |
| 后台改内容（产品/案例/新闻/分类） | 什么都不用做，刷新页面；最多等 45 秒或调用 revalidate |
| 改 `.env`（WP 地址、密钥） | 重启 `npm run dev` |
| 改 `src/pages/api/revalidate.ts` 或 `astro.config.mjs` | 重启 `npm run dev` |
| 改组件 / Tailwind 样式 | Vite HMR 自动生效 |
| 上线部署 | `npm run build` 一次，之后常驻 Node 进程 |

## 5. 线上部署要求

构建产物是 **Node 服务**，不能放到纯静态托管（Netlify 静态目录、S3、
`astro preview` 也不是生产用法）：

```sh
npm run build
HOST=0.0.0.0 PORT=4321 node ./dist/server/entry.mjs
```

要求：

- 长期运行的 Node 22+ 进程（systemd / PM2 / 容器均可），有权限访问 WP REST。
- 环境变量 `WP_API_BASE`、`OPD_REVALIDATE_SECRET` 在服务端设置；生产环境务必
  换成强随机密钥，并与 WP 的 `OPD_ASTRO_REVALIDATE_SECRET` 一致。
- 反代把 `/api/revalidate` 也转发到 Node 服务，否则 WP 保存后无法即时失效。
- 内存缓存是单进程内的；多实例部署时每个实例的缓存互不相通，需要改成共享
  store（Redis 等）或让 revalidate 广播到所有实例。

## 6. 已知取舍

- WP 媒体库目前为空，图片仍用 `src/data/images.ts` 的路径按 slug 匹配，
  所以视觉与改动前一致；以后上传图片后可在 `cms.ts` 的图片映射处接入 REST 附件。
- `specGroups`（规格分组标题）没有 WP 字段，前端继续渲染平铺规格表。
- 文章正文从 `post_content` 的 h2/p/li 解析成 `ContentSection[]`；
  新闻继续用区块编辑器，新增复杂区块时需要扩展 `htmlToSections`。
