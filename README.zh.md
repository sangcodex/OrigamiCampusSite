# 折纸高校官网

这个文件夹是单独的 GitHub 仓库：`OrigamiCampusSite`。游戏源码在另一个仓库。在线官网：<https://sangcodex.github.io/OrigamiCampusSite/>。

《折纸高校》的多页官网。默认中文，可点击切换 English。外观可在白、黑、夜之间切换。

## 页面

- `/` 首页
- `/play.html` 玩法与校园
- `/online.html` 在线试玩，内嵌网页版
- `/download.html` 下载
- `/join.html` 一起开发新学校
- `/contact.html` 意见与合作，直接发邮件

## 上传新版本

1. 把安装包放到 `public/downloads/`
2. 在 `public/releases.json` 的 `releases` 里加一条，字段为 `id`、`version`、`platform`、`href`、`note`
3. `href` 写成 `./downloads/文件名`（相对路径，或 `https://` 链接）

名单为空时，下载页会说明版本稍后上传。

## 在线试玩

`/online.html` 内嵌 `VITE_WEBGAME_URL` 指向的 Unity WebGL 网页版。它可以是一个 `http(s)` 地址，也可以是以 `/` 结尾的同源目录，例如 `/webgame/`。

写成路径时，开发服务器和预览服务器会把这个路径转发到 `WEBGAME_PROXY_TARGET`。先在本地托管网页版，例如：

```sh
python3 -m http.server 4176 --bind 127.0.0.1 --directory ../open-university-game/web
```

## 运行

```sh
cp .env.example .env
```

在 `.env` 里填写 `VITE_CONTACT_EMAIL`、`VITE_RELEASES_TIMEOUT_MS`、`VITE_WEBGAME_URL`、`WEBGAME_PROXY_TARGET`、`DEV_HOST` 和 `DEV_PORT`，然后：

```sh
npm install
npm run dev
```

用终端里打印出的地址打开页面。

```sh
npm run build
npm run preview
```

`npm run build` 会先做类型检查，再把静态站点写到 `dist/`。

## 发布

官网通过 GitHub Pages 从 `web` 分支发布。生产构建读取 `.env.production`，其中在线试玩指向游戏的 GitHub Pages 地址 <https://sangcodex.github.io/OpenUniGames/>。页面链接和资源路径都使用相对路径，因此站点放在域名根目录或子目录都能正常工作。

## 许可

采用 PolyForm Noncommercial 1.0.0，并附加 Claude 限制。全文见 [LICENSE](LICENSE)。

English notes: [README.md](README.md)
