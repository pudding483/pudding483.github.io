// 關於頁的活動經歷，新的年份和活動寫在上面，畫面會照這裡的順序顯示
//
// name 是活動名稱，type 是名稱旁的標籤（例如競賽、研習、營隊、社群）。
// 下面兩個選填，沒有就不用寫：
//   note: 補充，例如組別、名次、擔任的角色
//   posts: 相關文章，填 /blog/ 後面的路徑，標題會自動帶入。檔名 _ 開頭的草稿不能填

type Activity = {
  name: string;
  type: string;
  note?: string;
  posts?: string[];
};

type ActivityYear = {
  year: number;
  items: Activity[];
};

export const activities: ActivityYear[] = [
  {
    year: 2026,
    items: [
      // 2026.12
      {
        name: "115 年象棋冬季段位檢定",
        type: "競賽",
        note: "第一名 (升初段)",
      },
      // 2026.10
      {
        name: "115 年度資安精英攻防實戰演練",
        type: "競賽",
        note: "銅質獎 (rk. 3)",
      },
      // 2026.09 ~ 2027.09
      { name: "第十一屆臺灣好厲駭", type: "課程", note: "高階培訓" },
      // 2026.08
      { name: "HITCON 2026", type: "研討會", note: "會眾" },
      // 2026.07.20 ~ 2026.07.26
      {
        name: "2026 AIS3 新型態資安暑期課程、最佳專題",
        type: "課程",
        note: "AI 資安應用實作與模型安全",
      },
      // 2026.05
      { name: "CYBERSEC 2026 臺灣資安大會", type: "活動", note: "會眾" },
      // 2026.04 ~ 2026.10
      {
        name: "行政院 115 年網路攻防演練攻擊手",
        type: "演練",
        note: "學研攻擊手",
      },
      // 2026.03 ~ 2026.09
      {
        name: "115 年度教育體系資安攻防演練",
        type: "演練",
        note: "學研攻擊手",
      },
    ],
  },
  {
    year: 2025,
    items: [
      // 2025.09 ~ 2026.09
      { name: "第十屆臺灣好厲駭", type: "課程", note: "高階培訓" },
      // 2025.08
      { name: "HITCON 2025", type: "研討會", note: "學研參展攤位" },
      // 2025.04
      { name: "CYBERSEC 2025 臺灣資安大會", type: "活動", note: "會眾" },
      // 2025.03
      { name: "SITCON 2025", type: "研討會", note: "會眾" },
    ],
  },
  {
    year: 2024,
    items: [
      // 2024.02
      { name: "iPAS 資訊安全工程師", type: "證照", note: "初級" },
    ],
  },
];
