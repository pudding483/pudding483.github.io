import { playlist } from "./playlist";

export default {
  site: {
    title: "483's Blog",
    subtitle: "483 的小天地",
    description: "CTF player | 象棋愛好者",
    keywords: "483, blog, astro, theme",
    author: "483", // 影響 Sidebar 中的名稱(有大頭貼的)， Footer 中的版權聲明
    language: "zh-TW",
    icon: "/images/favicon.ico", // 頁籤中的 favicon
  },

  sidebar: {
    avatar: "/images/avatar.webp",
    position: "left", // left or right
  },

  // 側欄最上方的音樂播放器，預設收合，按下播放才會載入音樂
  player: {
    enable: true,
    volume: 50, // 初始音量 0 ~ 100
    loop: "off", // 循環按鈕的初始狀態："off" 播完歌單就停、"all" 整個歌單、"one" 單曲
    albums: playlist, // 歌單在 src/playlist.ts
  },

  // widgets: ["recent_posts", "category", "tag", "tagcloud"],
  // 最新文章、分類、標籤已經收進側欄的 SAO 選單，這裡不重複顯示
  widgets: [],

  menu: [
    { name: "home", url: "/", icon: "fa6-solid:house" },
    { name: "archives", url: "/archives", icon: "fa6-solid:book" },
    { name: "about", url: "/about", icon: "fa6-solid:user" },
    { name: "friends", url: "/friends", icon: "fa6-solid:user-group" },
  ],

  banner: "/images/banner.webp", // which means themes/reimu/source/images/banner.webp
  // You can also write it in the form of the following url
  // banner: "https://example.com"

  // If you want to use the srcset attribute, please enable it
  banner_srcset: {
    enable: true,
    srcset: [
      { src: "/images/banner-600w.webp", media: "(max-width: 479px)" },
      { src: "/images/banner-800w.webp", media: "(max-width: 799px)" },
      { src: "/images/banner.webp", media: "(min-width: 800px)" },
    ],
  },

  // 新增這個區塊，專門控制翻譯功能
  translation: {
    enable: false,
  },

  bottom_banner: {
    enable: true,
    src: "/images/bottom-banner.webp", // 首頁，也是其他頁面的預設圖
    // 各分頁自己的底部圖；position 是圖片的對齊位置，避免人物的頭被切掉
    pages: {
      archives: {
        src: "/images/bottom-banners/archives.webp",
        position: "center 75%",
      },
      about: { src: "/images/bottom-banners/about.webp" },
      friends: {
        src: "/images/bottom-banners/friends.webp",
        position: "center 12%",
      },
    },
  },

  footer: {
    since: "2026/02", // 已經修改成吃字串的形式
    powered: true,
    count: true,
    busuanzi: true,
  },

  analytics: {
    // baidu_analytics: false,
    google_analytics: false,
    clarity: false,
  },

  social: {
    email: "mailto:andyshen.backup@gmail.com",
    github: "https://github.com/pudding483",
    discord: "https://discord.com/users/1544597904461668462",
    // google: "https://plus.google.com/yourname",
    // twitter: "https://twitter.com/yourname",
    // facebook: "https://www.facebook.com/yourname",
    // instagram: https://www.instagram.com/yourname
    // linkedin: https://www.linkedin.com/in/yourname
    // pinterest: https://www.pinterest.com/yourname
    // youtube: https://www.youtube.com/channel/yourname
    // vimeo: https://vimeo.com/yourname
    // flickr: https://www.flickr.com/photos/yourname
    // dribbble: https://dribbble.com/yourname
    // behance: https://www.behance.net/yourname
    // bilibili: https://space.bilibili.com/yourname
    // weibo: https://weibo.com/yourname
    // zhihu: https://www.zhihu.com/people/yourname
    // reddit: https://www.reddit.com/user/yourname
    // tumblr: https://yourname.tumblr.com
    // medium: https://medium.com/@yourname
    // deviantart: https://yourname.deviantart.com
    // keybase: https://keybase.io/yourname
    // telegram: https://t.me/yourname
    // steam: https://steamcommunity.com/id/yourname
  },

  // https://valine.js.org
  valine: {
    enable: false, // if you want to use valine,please set this value is true
    appId: "", // leancloud application app id
    appKey: "", // leancloud application app key
    pageSize: 10, // comment list page size
    avatar: "mp", // gravatar style https://valine.js.org/#/avatar
    lang: "zh-cn", // i18n: zh-cn/en
    placeholder: "Just go go", // valine comment input placeholder(like: Please leave your footprints )
    guest_info: "nick,mail,link", //valine comment header info
    recordIP: true, // whether to record the IP address of the commenters
    highlight: true, // whether to highlight the code blocks
    visitor: false, // whether to display the number of visitors
    serverURLs: "", // leancloud server url
  },

  // https://waline.js.org/
  waline: {
    enable: false,
    serverURL: "",
    lang: "zh-CN",
    locale: {}, // https://waline.js.org/guide/features/i18n.html#%E8%87%AA%E5%AE%9A%E4%B9%89%E8%AF%AD%E8%A8%80
    emoji: [
      "https://unpkg.com/@waline/emojis@1.2.0/weibo",
      "https://unpkg.com/@waline/emojis@1.2.0/alus",
      "https://unpkg.com/@waline/emojis@1.2.0/bilibili",
      "https://unpkg.com/@waline/emojis@1.2.0/qq",
      "https://unpkg.com/@waline/emojis@1.2.0/tieba",
      "https://unpkg.com/@waline/emojis@1.2.0/tw-emoji",
    ],
    meta: ["nick", "mail", "link"],
    requiredMeta: ["nick", "mail"],
    wordLimit: 0,
    pageSize: 10,
    pageview: true,
  },

  // https://github.com/gitalk/gitalk/blob/master/readme-cn.md
  gitalk: {
    enable: false,
    clientID: "",
    clientSecret: "",
    repo: "",
    owner: "",
    admin: [],
  },

  // https://giscus.app/zh-CN
  giscus: {
    enable: false,
    repo: "",
    repoId: "",
    category: "",
    categoryId: "",
    mapping: "pathname",
    strict: 0,
    reactionsEnabled: 1,
    emitMetadata: 0,
    inputPosition: "bottom",
  },

  // https://utteranc.es
  utterances: {
    enable: false,
    repo: "owner/repo", // Change this to "Your GitHub Username/The Repository Name" used for storing blog comments
    issue_term: "title",
    theme: "auto", // auto means to automatically adapt to dark and light themes, you can also use specific themes like github-light, github-dark, preferred-color-scheme, etc.
  },

  // https://twikoo.js.org
  twikoo: {
    enable: false,
    envId: "", // 腾讯云环境填 envId；Vercel 环境填地址（https://xxx.vercel.app）
    region: "",
  },

  // https://disqus.com
  disqus: {
    enable: false,
    shortname: "", // your disqus shortname
    count: true,
  },

  friend: [
    {
      name: "CHW",
      url: "https://chw41.github.io/",
      desc: "Red Team | Party Engineer",
      avatar: "/images/friend-avatars/CHW.webp",
    },
    {
      name: "Adb2",
      url: "https://adb2.pages.dev/",
      desc: "CTF player | Reverser",
      avatar: "/images/friend-avatars/Adb2.webp",
    },
    {
      name: "dkri3c1",
      url: "https://dkri3c1.github.io/",
      desc: "Pentest Learner",
      avatar: "/images/friend-avatars/dkri3c1.webp",
    },
    {
      name: "M4RVjN",
      url: "https://m4rvjn.github.io/",
      desc: "CTF player",
      avatar: "/images/friend-avatars/M4RVjN.webp",
    },
    {
      name: "Penguin",
      url: "https://lyccyc.github.io/",
      desc: "CTF player | Weber | Pwner",
      avatar: "/images/friend-avatars/Penguin.webp",
    },
  ],

  copyright: {
    enable: true,
    content: {
      author: true,
      link: true,
      title: true,
      date: false,
      updated: false,
      license: true,
      license_type: "by-nc-sa",
    },
  },

  preloader: {
    enable: true,
    text: "LINK START",
    rotate: true, // whether to rotate the icon
  },

  // see https://github.com/D-Sketon/mouse-firework
  firework: {
    enable: true,
    disable_on_mobile: false,
    options: {
      excludeElements: ["a", "button"],
      particles: [
        {
          shape: "circle",
          move: ["emit"],
          easing: "easeOutExpo",
          colors: [
            "var(--theme-1)",
            "var(--theme-2)",
            "var(--theme-3)",
            "var(--theme-4)",
          ],
          number: 20,
          duration: [1200, 1800],
          shapeOptions: {
            radius: [16, 32],
            alpha: [0.3, 0.5],
          },
        },
        {
          shape: "circle",
          move: ["diffuse"],
          easing: "easeOutExpo",
          colors: ["var(--theme-0)"],
          number: 1,
          duration: [1200, 1800],
          shapeOptions: {
            radius: 20,
            alpha: [0.2, 0.5],
            lineWidth: 6,
          },
        },
      ],
    },
  },
  // show categories card on home page
  home_categories: {
    enable: true,
    content: [
      {
        categories: "CTF-WEB",
        cover: "/images/SAO_2014.webp",
      },
    ],
  },
  triangle_badge: {
    enable: true,
    type: "github",
    link: "https://github.com/pudding483/pudding483.github.io",
  },
  // whether to display the notification when the article is outdated
  outdate: {
    enable: false,
    daysAgo: 180, // The number of days after which the article is considered outdated
  },

  // share: ["weibo", "twitter", "facebook", "linkedin", "reddit", "qq", "weixin"],
  share: ["facebook"],

  sponsor: {
    enable: false,
    qr: [
      { name: "支付宝", src: "/sponsor/alipay.jpg" },
      { name: "微信", src: "/sponsor/wechat.png" },
    ],
  },
};
