// 现场猜价资料集中在这里。增删数组条目即可使用 2–3 件藏品。
// 未取得真实价格时使用 price: null，sourceUrl: ''，image: ''；页面会显示占位，不生成估值。
// price 是下列来源公布的历史成交价，保留原币种，不折算人民币，不代表 AI 估值。
window.RIVEX_LOTS = [
  {
    id: 'patek-6300a',
    title: '百达翡丽 Grandmaster Chime',
    description: 'Ref. 6300A-010 · Only Watch 2019 特别款',
    image: 'assets/lot-patek.jpg',
    imageCredit: '佳士得原拍品图 · 同一只表正反面',
    price: 31000000,
    currency: 'CHF',
    priceType: '公开拍卖成交价',
    date: '2019-11-09',
    sourceName: '佳士得 · Only Watch 2019 · Lot 28',
    sourceUrl: 'https://www.christies.com/en/lot/lot-6227458',
    analysis: '为慈善拍卖专门制作的唯一不锈钢版本，配有 20 项复杂功能。独一件属性和拍卖背景都应纳入价格讨论。'
  },
  {
    id: 'macallan-1926',
    title: '麦卡伦 1926 · 60 年',
    description: 'Valerio Adami 酒标 · 1986 年装瓶',
    image: 'assets/lot-macallan.jpg',
    imageCredit: '图片：苏富比官方案例文章',
    price: 2187500,
    currency: 'GBP',
    priceType: '公开拍卖成交价',
    date: '2023-11-18',
    sourceName: '苏富比 · 2023 Whisky Weekender',
    sourceUrl: 'https://www.sothebys.com/en/articles/the-macallan-valerio-adami-60-year-old-revisiting-the-most-expensive-whisky-ever-sold',
    analysis: '1926 年份总共仅装瓶 40 瓶，其中 12 瓶使用 Adami 酒标。这瓶在上拍前经酒厂修复并检测，稀缺性与可追溯状态是讨论重点。'
  }
];
