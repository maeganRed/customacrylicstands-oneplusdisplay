# OPD CMS — 本地 WordPress 环境搭建（WSL2 Ubuntu 22.04）

> 目标：在本机 WSL2 里跑起一个干净的 WordPress，浏览器能打开 `http://localhost:8080/wp-login.php`。
> 这是"搬到线上"的底稿，命令按实际执行顺序记录，照做即可复现。
> 本次实测日期：2026-11-26。WP 装在 **WSL 内部** 的 `/var/www/opd-wp`，Windows 项目目录里不放任何 WP 核心文件。

## 0. 环境事实与约定

| 项 | 值 |
| --- | --- |
| Windows 侧 | 无 PHP / MySQL / Docker；有 Node 24、winget、choco |
| WSL 发行版 | `Ubuntu-22.04`（Ubuntu 22.04.5 LTS） |
| WSL 版本 | 2.6.3.0，内核 6.6.87.2-microsoft-standard-WSL2 |
| 登录用户 | 默认用户 `maegan` 的 sudo 密码未知 → **全部用 root** |
| 进入方式 | `wsl -d Ubuntu-22.04 -u root -- ...` |
| 站点端口 | 8080（Windows 与 WSL 两侧 localhost 都通） |

**关键坑：不要通过 `bash -lc '...'` 传含 `$(...)` 的多行脚本。**
在 Windows Git Bash 里，单引号参数中的 `$(...)` 会被传到 WSL 后失效（实测变量为空、`>` 重定向丢失）。
正确做法是用**引号包裹的 heredoc 走 stdin**：

```sh
wsl -d Ubuntu-22.04 -u root -- bash -s <<'SCRIPT'
# 这里的所有内容原样进入 WSL bash，$()、heredoc、重定向都正常
SCRIPT
```

下文所有"在 WSL 中执行"的块都用这个形式。

---

## 1. 打开 systemd

`/etc/wsl.conf` 里已经有 `[network] generateResolvConf = false`，要保留；加上 `[boot] systemd=true`：

```sh
wsl -d Ubuntu-22.04 -u root -- bash -s <<'SCRIPT'
cat > /etc/wsl.conf << 'EOF'
[boot]
systemd=true

[network]
generateResolvConf = false
EOF
cat /etc/wsl.conf
SCRIPT
```

Windows 侧完全关闭 WSL，再进来验证：

```sh
wsl --shutdown
sleep 4   # 等 WSL 重启
wsl -d Ubuntu-22.04 -u root -- systemctl is-system-running
```

期望输出 `running`（不能是 `offline` 或 `degraded`）。

> 注：WSL 2.6.3.0 不识别 `[wsl2] localhostForwarding=true`，写进去会有 `Unknown key` 警告。
> localhost 转发默认就是开启的，**不要加这一节**。实测 Windows 侧 `curl http://localhost:8080/...` 正常。

---

## 2. apt：Apache + PHP 8.1 + MariaDB + 工具

```sh
wsl -d Ubuntu-22.04 -u root -- bash -s <<'SCRIPT'
export DEBIAN_FRONTEND=noninteractive
apt-get update -qq
apt-get install -y -qq \
  apache2 \
  php8.1 php8.1-mysql php8.1-mbstring php8.1-curl php8.1-xml \
  php8.1-zip php8.1-gd php8.1-intl php8.1-imagick \
  libapache2-mod-php8.1 \
  mariadb-server \
  unzip curl ca-certificates
SCRIPT
```

`php8.1-imagick` 在 Ubuntu 22.04 仓库里可用，已一并安装。

实测版本：PHP 8.1.2-1ubuntu2.29 / Apache 2.4.52 / MariaDB 10.6.23。
必需 PHP 模块确认：`mysqli pdo_mysql mbstring curl SimpleXML xml xmlreader xmlwriter zip gd intl imagick`。

---

## 3. MariaDB：库、用户、凭据文件

密码用 `openssl rand -hex 24` 生成（48 位十六进制，足够强且不含会破坏配置的特殊字符）。
**只把密码写进 `/root/.opd-wp-credentials`（chmod 600），不要写进任何会被 git 跟踪的文件，也不要贴进聊天/工单。**

```sh
wsl -d Ubuntu-22.04 -u root -- bash -s <<'SCRIPT'
DBPASS=$(openssl rand -hex 24)
ADMINPASS=$(openssl rand -hex 24)

cat > /root/.opd-wp-credentials << EOF
# OPD WordPress local credentials (WSL2 Ubuntu 22.04), generated 2026-11-26
DB_NAME=opd_wp
DB_USER=opd_wp_user
DB_PASSWORD=$DBPASS
ADMIN_USER=opd_admin
ADMIN_PASSWORD=$ADMINPASS
EOF
chmod 600 /root/.opd-wp-credentials

systemctl enable --now mariadb

mysql -u root << SQL
CREATE DATABASE IF NOT EXISTS opd_wp DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
CREATE USER IF NOT EXISTS "opd_wp_user"@"localhost" IDENTIFIED BY "$DBPASS";
CREATE USER IF NOT EXISTS "opd_wp_user"@"127.0.0.1" IDENTIFIED BY "$DBPASS";
GRANT ALL PRIVILEGES ON opd_wp.* TO "opd_wp_user"@"localhost";
GRANT ALL PRIVILEGES ON opd_wp.* TO "opd_wp_user"@"127.0.0.1";
FLUSH PRIVILEGES;
SQL

# 验证：用应用账号能连上、能看到库
mysql -u opd_wp_user -p"$DBPASS" -h 127.0.0.1 -e "SHOW DATABASES;"
systemctl is-active mariadb
systemctl is-enabled mariadb
SCRIPT
```

期望：`mariadb` 为 `active` + `enabled`，`SHOW DATABASES` 里能看到 `opd_wp`。

> 重跑提示：如果之前建过空密码用户，先 `DROP USER IF EXISTS "opd_wp_user"@"localhost";` 等再 CREATE。

---

## 4. 安装 WP-CLI

```sh
wsl -d Ubuntu-22.04 -u root -- bash -s <<'SCRIPT'
curl -fsSL https://raw.githubusercontent.com/wp-cli/builds/gh-pages/phar/wp-cli.phar -o /usr/local/bin/wp
chmod +x /usr/local/bin/wp
wp --info --allow-root | head -8
SCRIPT
```

因为全程 root，后面每条 `wp` 命令都要带 `--allow-root`。

---

## 5. 安装 WordPress 到 /var/www/opd-wp

```sh
wsl -d Ubuntu-22.04 -u root -- bash -s <<'SCRIPT'
set -e
DBPASS=$(grep '^DB_PASSWORD=' /root/.opd-wp-credentials | cut -d= -f2)
ADMINPASS=$(grep '^ADMIN_PASSWORD=' /root/.opd-wp-credentials | cut -d= -f2)

mkdir -p /var/www/opd-wp
cd /var/www/opd-wp

# 英文包即可，不装中文包
wp core download --locale=en_US --allow-root

wp config create \
  --dbname=opd_wp \
  --dbuser=opd_wp_user \
  --dbpass="$DBPASS" \
  --dbhost=127.0.0.1 \
  --allow-root

# 第 3 步已建库；这里删掉再由 WP-CLI 重建，保证 wp db create 可复现
mysql -u root -e "DROP DATABASE IF EXISTS opd_wp;"
wp db create --allow-root

wp core install \
  --url=http://localhost:8080 \
  --title="OPD CMS" \
  --admin_user=opd_admin \
  --admin_password="$ADMINPASS" \
  --admin_email=inquiry@oneplusdisplay.com \
  --skip-email \
  --allow-root

wp rewrite structure '/%postname%/' --hard --allow-root

# 先列出 ID 再删（默认内容随 WP 版本变化，不要写死）
wp post list --post_type=post,page --allow-root
# 实测：1 = Hello world!, 2 = Sample Page, 3 = Privacy Policy(draft)
wp post delete 1 --force --allow-root
wp post delete 2 --force --allow-root
wp post delete 3 --force --allow-root
SCRIPT
```

实测装到 WordPress **7.1.5**。`--hard` 会提示
`Regenerating a .htaccess file requires special configuration`（无 .htaccess 自动生成），
按第 6 步手工写入标准规则即可，重写本身是生效的。

验证安装结果：

```sh
wsl -d Ubuntu-22.04 -u root -- bash -s <<'SCRIPT'
cd /var/www/opd-wp
wp post list --post_type=post,page --allow-root   # 应为空
wp option get permalink_structure --allow-root    # 应为 /%postname%/
wp option get home --allow-root                   # http://localhost:8080
wp option get siteurl --allow-root                # http://localhost:8080
SCRIPT
```

---

## 6. Apache：8080 端口、vhost、重写、权限

```sh
wsl -d Ubuntu-22.04 -u root -- bash -s <<'SCRIPT'
set -e
cat > /etc/apache2/ports.conf << 'EOF'
# OPD WordPress local site - listen on 8080 only
Listen 8080
EOF

cat > /etc/apache2/sites-available/000-default.conf << 'EOF'
<VirtualHost *:8080>
	ServerAdmin webmaster@localhost
	DocumentRoot /var/www/opd-wp

	<Directory /var/www/opd-wp>
		Options FollowSymLinks
		AllowOverride All
		Require all granted
	</Directory>

	ErrorLog ${APACHE_LOG_DIR}/error.log
	CustomLog ${APACHE_LOG_DIR}/access.log combined
</VirtualHost>
EOF

a2enmod rewrite
chown -R www-data:www-data /var/www/opd-wp
systemctl restart apache2

# WP-CLI 不会自动生成 .htaccess，手工写标准规则
cat > /var/www/opd-wp/.htaccess << 'EOF'
# BEGIN WordPress
<IfModule mod_rewrite.c>
RewriteEngine On
RewriteRule .* - [E=HTTP_AUTHORIZATION:%{HTTP:Authorization}]
RewriteBase /
RewriteRule ^index\.php$ - [L]
RewriteCond %{REQUEST_FILENAME} !-f
RewriteCond %{REQUEST_FILENAME} !-d
RewriteRule . /index.php [L]
</IfModule>
# END WordPress
EOF
chown www-data:www-data /var/www/opd-wp/.htaccess

systemctl is-active apache2
systemctl is-enabled apache2
ss -ltnp | grep ':8080'
SCRIPT
```

---

## 7. 验证（实测结果）

WSL 内：

```sh
wsl -d Ubuntu-22.04 -u root -- bash -s <<'SCRIPT'
curl -s -I http://localhost:8080/wp-admin/
curl -s -o /dev/null -w "wp-login: %{http_code}\n" http://localhost:8080/wp-login.php
curl -s -o /dev/null -w "front:    %{http_code}\n" http://localhost:8080/
curl -s http://localhost:8080/this-page-does-not-exist | grep -o '<title>[^<]*</title>'
SCRIPT
```

Windows 侧：

```sh
curl -s -o /dev/null -w "%{http_code}\n" http://localhost:8080/wp-login.php
```

本次实测：

| 检查 | 结果 |
| --- | --- |
| `curl -I http://localhost:8080/wp-admin/`（WSL） | `302`，`Location: .../wp-login.php?redirect_to=...` |
| `curl .../wp-login.php`（WSL） | `200` |
| `curl .../wp-login.php`（Windows） | `200` |
| `curl http://localhost:8080/`（两侧） | `200` |
| 不存在的 pretty URL | `404`，标题 `Page not found – OPD CMS`（说明 WP 重写接管） |
| `systemctl is-system-running` | `running` |

localhost 转发正常，**不需要**用 WSL 内部 IP（实测 `172.30.107.11`）。
若 Windows 侧不通，再查 `wsl -d Ubuntu-22.04 -u root -- hostname -I` 并用该 IP + `:8080` 访问。

---

## 8. 账号与凭据

- 后台：`http://localhost:8080/wp-admin/`
- 管理员：`opd_admin` / 临时强密码在 `/root/.opd-wp-credentials` 的 `ADMIN_PASSWORD`
  （本次已单独发给协调者；老板首次登录后立即改掉）
- 数据库：`opd_wp` / 用户 `opd_wp_user`（`utf8mb4`）
- DB 密码：**只**在 `/root/.opd-wp-credentials`（`DB_PASSWORD`，chmod 600），不要外传

读取方式：

```sh
wsl -d Ubuntu-22.04 -u root -- cat /root/.opd-wp-credentials
```

---

## 9. 搬到线上时要改什么

1. `wp option update home <正式域名>`、`wp option update siteurl <正式域名>`（或直接改库）。
2. 重建 `wp-config.php` 的 DB 名/用户/密码/host，并换强密码、限制数据库账号来源。
3. `/etc/wsl.conf`、Apache 8080 与 `.htaccess` 属于本地方案，线上换成正式 vhost + HTTPS（443）。
4. 第 5 步删默认文章的 ids 是按本次 WP 7.1.5 实测的；换版本后先 `wp post list` 再删。
5. 管理员临时密码上线前必须轮换；`ADMIN_EMAIL` 换成真实收件箱。

---

## 12. 访问顺序（Astro 已从 WP 取数）

先起 WordPress，再起 Astro：

```sh
wsl -d Ubuntu-22.04 -u root -- bash -lc "service apache2 start"
# 仓库根目录
cp .env.example .env      # 按需改 WP_API_BASE / OPD_REVALIDATE_SECRET
npm run dev               # http://localhost:4321
```

后台 http://localhost:8080/wp-admin/，站点 http://localhost:4321。
SSR、缓存与失效、线上 Node 运行时要求见 `docs/cms-preview.md`。
