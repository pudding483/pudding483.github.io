<div align = center>
  <h1>483's Blog</h1>
  <img alt="version" src="https://img.shields.io/github/package-json/v/pudding483/pudding483.github.io?label=version">
  <img alt="GitHub License" src="https://img.shields.io/github/license/pudding483/pudding483.github.io">
  <img alt="GitHub Repo stars" src="https://img.shields.io/github/stars/pudding483/pudding483.github.io">

⚔️ LINK START ⚔️

483 的小天地：CTF player | 象棋愛好者

<a href="https://pudding483.github.io">https://pudding483.github.io</a>

<img alt="483's Blog 首頁截圖" src="./screenshot.png"/>
</div>

---

- 代辦事項：
  - PreLoadering 動畫不管是否載入完成，均有最短時間
  - 麵包屑導航 (可略)
  - 為甚麼要建這個 blog => 放在關於
  - 除了 writeup 其他類別的文章

---

本部落格以 [astro-theme-reimu](https://github.com/D-Sketon/astro-theme-reimu) 為基礎，外觀改成《刀劍神域》（SAO）遊戲介面的風格。以下是原主題的說明：

本主題是 [hexo-theme-reimu](https://github.com/D-Sketon/hexo-theme-reimu) 的 Astro 移植版本，一款博麗靈夢風格的 Astro 主題。

| 框架                         | 儲存庫                                                             | 版本                                                                                                                                                                                        | 星數                                                                                               |
| ---------------------------- | ------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------- |
| [Hexo](https://hexo.io/)     | [hexo-theme-reimu](https://github.com/D-Sketon/hexo-theme-reimu)   | <img alt="version" src="https://img.shields.io/badge/dynamic/json?url=https%3A%2F%2Fgithub.com%2FD-Sketon%2Fhexo-theme-reimu%2Fraw%2Fmain%2Fpackage.json&query=%24.version&label=version">  | <img alt="GitHub Repo stars" src="https://img.shields.io/github/stars/D-Sketon/hexo-theme-reimu">  |
| [Hugo](https://gohugo.io)    | [hugo-theme-reimu](https://github.com/D-Sketon/hugo-theme-reimu)   | <img alt="version" src="https://img.shields.io/badge/dynamic/json?url=https%3A%2F%2Fgithub.com%2FD-Sketon%2Fhugo-theme-reimu%2Fraw%2Fmain%2Fpackage.json&query=%24.version&label=version">  | <img alt="GitHub Repo stars" src="https://img.shields.io/github/stars/D-Sketon/hugo-theme-reimu">  |
| [Astro](https://astro.build) | [astro-theme-reimu](https://github.com/D-Sketon/astro-theme-reimu) | <img alt="version" src="https://img.shields.io/badge/dynamic/json?url=https%3A%2F%2Fgithub.com%2FD-Sketon%2Fastro-theme-reimu%2Fraw%2Fmain%2Fpackage.json&query=%24.version&label=version"> | <img alt="GitHub Repo stars" src="https://img.shields.io/github/stars/D-Sketon/astro-theme-reimu"> |

### 專案結構

```plain
/
├── .github/
│   ├── workflows/
│   │   └── build.yml          # 建置與部署到 GitHub Pages
│   └── dependabot.yml         # 套件更新設定
├── public/                    # 靜態資源
│   ├── images/                # banner、文章封面、頭像、網站圖示
│   │   └── friend-avatars/    # 友鏈頭像
│   └── robots.txt
├── src/
│   ├── assets/
│   │   ├── blog-images/       # 文章圖片（建置時最佳化）
│   │   └── LXGWWenKaiScreen.ttf  # 霞鶩文楷字型
│   ├── components/            # Astro／React 元件
│   │   ├── mdx/               # 文章內可用的元件
│   │   ├── partial/           # 頁首、載入畫面、回到頂端等共用元件
│   │   ├── post/              # 文章頁元件
│   │   ├── sidebar/           # 側欄元件
│   │   │   └── SaoMenu.astro  # SAO 風格的兩層選單
│   │   └── widget/            # 側欄小工具
│   ├── content/
│   │   └── blog/              # 部落格文章（MDX）
│   ├── hooks/                 # React Hooks
│   ├── languages/             # i18n 語言檔
│   │   ├── en.ts
│   │   ├── ja.ts
│   │   ├── zh-cn.ts
│   │   └── zh-tw.ts
│   ├── layouts/               # 頁面版型
│   ├── pages/                 # 頁面路由
│   │   ├── [...page].astro    # 首頁與分頁
│   │   ├── 404.astro          # 找不到頁面
│   │   ├── about.astro        # 關於頁面
│   │   ├── friends.astro      # 友圈頁面
│   │   ├── archives/          # 歸檔頁面
│   │   ├── blog/              # 文章頁面
│   │   ├── categories/        # 分類頁面
│   │   ├── en/                # 英文版（施工中）
│   │   ├── tags/              # 標籤頁面
│   │   └── rss.xml.js         # RSS 訂閱
│   ├── plugins/               # Markdown 外掛
│   ├── styles/                # 樣式檔（色彩變數在 global.css）
│   ├── utils/                 # 工具函式
│   ├── config.ts              # 網站設定檔
│   ├── content.config.ts      # 文章 frontmatter 格式設定
│   ├── covers.ts              # 隨機封面設定
│   ├── env.d.ts               # 型別宣告
│   └── global.d.ts
├── astro.config.mjs           # Astro 設定
├── eslint.config.js           # ESLint 設定
├── package.json
└── tsconfig.json              # TypeScript 設定
```
