# TendonAI 下载与介绍站点

纯静态站点，面向 TendonAI 的 **Android 端** 与 **Windows 端**，部署在 Cloudflare Pages；安装包全部由 GitHub Releases 分发，站点本身不托管二进制文件。

## 目录结构

```
web site/
├── index.html            单页介绍 + 下载 + 架构 + 快速开始 + FAQ
├── favicon.svg           站点图标
├── _headers              Cloudflare Pages 安全响应头与 CSP
├── _redirects            短跳转规则
├── robots.txt
└── assets/
    ├── config.js         GitHub 仓库与 Release 附件匹配规则（唯一需要改的配置）
    ├── styles.css        品牌配色沿用 Android 端 colors.xml（墨绿 + 米白）
    ├── app.js            动态读取 GitHub Release 最新版本与附件
    └── images/           来自 pc/desktop/assets 的官方客户端图标
```

## 本地预览

```bash
cd "D:\Codes\web site"
python -m http.server 8080
# 打开 http://localhost:8080
```

> 不建议直接双击 `index.html` 预览：以 `file://` 打开时 `/assets/*` 绝对路径会失效，请用本地静态服务器。

## 部署到 Cloudflare Pages

### 方式 A：Direct Upload（最快）

1. 登录 Cloudflare Dashboard → **Workers & Pages** → **Create** → **Pages** → **Direct Upload**。
2. 项目名例如 `tendonai`，直接把整个 `web site` 文件夹拖入上传框。
3. **Build command 留空**，**Build output directory 填 `/`**（无构建步骤）。
4. 部署后得到一个 `*.pages.dev` 域名，可在 **Custom domains** 绑定自己的域名，HTTPS 自动签发。

### 方式 B：Git 集成（推荐长期维护）

1. 把本目录单独初始化为一个 GitHub 仓库（例如 `For_Tendon_Web`）：
   ```bash
   cd "D:\Codes\web site"
   git init
   git add .
   git commit -m "feat: TendonAI 下载介绍站点"
   ```
2. Cloudflare Pages → **Create** → **Connect to Git** → 选择该仓库。
3. Framework preset 选 **None**，Build command 留空，Build output directory 填 `/`。
4. 之后每次 `git push` 自动重新部署，并有 Preview 环境。

> 不建议把站点目录提交进 `D:\Codes\Tendon device` 主仓库：主仓库是固件/App/后端一体化源码，站点独立发布更清晰。

## 发布 GitHub Release（让下载按钮自动生效）

站点启动时会请求 `https://api.github.com/repos/Amyhappy132/For_Tendon/releases/latest`，按 `assets/config.js` 中的正则匹配附件。发版时按以下命名上传即可，不需要改网站代码：

| 平台 | 推荐附件名示例 | 匹配规则 |
|---|---|---|
| Android | `TendonAI-v2.0-release.apk` | `.apk`，优先含 `release`，自动避开 `debug` / `unaligned` |
| Windows 套件 | `WristGuard-win-v1.0.0.zip` | `.zip` 或 `.exe`，优先含 `win` / `wristguard` |
| Windows 三件套（可选单独上传） | `WristGuard-patient.zip`、`WristGuard-doctor.zip`、`WristGuard-admin.zip` | 分别出现在患者端 / 医生端 / 管理端独立下载行 |

命令行示例：

```bash
cd "D:\Codes\Tendon device"
gh release create v2.0 \
  "Android_app/dist/Tendon-v2.0-release.apk#TendonAI-v2.0-release.apk" \
  "path/to/WristGuard-win-v1.0.0.zip" \
  --title "TendonAI v2.0" --notes "Android 2.0 + Windows 桌面端"
```

如果某个平台还没有上传附件，按钮会自动回退为「前往 Releases 下载」并指向 `https://github.com/Amyhappy132/For_Tendon/releases`，不会出现死链。

## 需要注意

- GitHub 未认证 API 对同一 IP 有 60 次/小时限流；触发限流或离线时站点会显示提示并回退到 Releases 直链，不影响下载。不要把带权限的 Token 写进前端代码。
- 修改仓库名或附件命名规则时，只需改 `assets/config.js` 中的 `repo`、`android.assetPatterns`、`windows.assetPatterns` 与 `slots`，然后重新部署。
- Cloudflare Pages 免费额度对这类纯静态站点足够；实际带宽与访问量限制以 Cloudflare 当前套餐为准。
