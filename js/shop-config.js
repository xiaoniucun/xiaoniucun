/*
 * 小牛村 冷凍包訂購頁 設定檔
 * ---------------------------------------------------------------
 * 要改品項、價格、宅配規則，只要改這個檔案，
 * frozen.html（訂購頁）、staff.html（店家小抄）會一起更新。
 */
window.SHOP = {
  // true = 頁面最上方顯示「草稿」提示。
  draft: false,

  name: '小牛村',
  phone: '08-8883064',
  siteUrl: 'https://xiaoniucun.github.io/xiaoniucun/',

  // LINE 官方帳號（不含 @）
  lineId: '544lsfwj',
  lineAddUrl: 'https://liff.line.me/1645278921-kWRPP32q/?accountId=544lsfwj',

  // 賣貨便賣場
  myship: {
    frozen: 'https://myship.7-11.com.tw/general/detail/GM2202012558732',
    ambient: 'https://myship.7-11.com.tw/general/detail/GM2209149608090a'
  },

  // 7-11 門市取貨（冷凍）
  cvs: {
    // 運費文字。留空字串 = 顯示「以賣貨便結帳畫面為準」
    feeText: '',
    // 到店後幾天內要取貨（賣貨便官方：冷凍 4 天、常溫 7 天）。null = 不顯示天數
    pickupDays: 4
  },

  // 賣貨便「訂單匯入」（代客下單，只支援 7-11 取貨 + 取貨付款）
  orderImport: {
    temp: '冷凍',
    // 向客人收的運費 = 7-11 公告的冷凍店取運費（2026/12 為 129）。7-11 調整時請改這裡。
    // 會顯示在客人表單的金額試算、常見問題，並帶入匯入工具（每筆可再改，範本上限 130）。
    fee: 129,
    // 寫進「其他資訊」欄，方便在賣貨便後台辨識這筆是代訂
    source: '官網 LINE 代訂',
    // 官方範本的版本號（填寫說明 B1）。賣貨便更新範本時要跟著改。
    templateVersion: '1.6'
  },

  // 宅配到府
  homeDelivery: {
    // 'off'    = 不提供宅配，只說明 7-11 取貨（目前設定：賣場只開取貨付款）
    // 'myship' = 走賣貨便「黑貓宅配」（買家只能用信用卡線上付款），請客人在賣貨便結帳時選黑貓宅配
    //            ⚠ 賣場開啟「黑貓宅配」並開通信用卡收款之後，才改成這個
    // 'ask'    = 客人填表後用 LINE 詢問，由店家回覆
    mode: 'off',
    // （以下兩項只在 mode: 'ask' 時使用）
    // 固定出貨日，例如 '每週二'。留空 = 不顯示
    shipDay: '',
    // 宅配最低訂購金額（數字）。null = 不限
    minAmount: null,
    // 運費說明，例如 '冷凍宅配運費 $190'。留空 = 顯示「以賣貨便結帳畫面為準」
    feeText: ''
  },

  // 品項。資料來源：賣貨便冷凍賣場（2026/12/26 讀取）。改價或增減品項請同步修改這裡。
  // group = 分類標題；price 填數字，填 null 會顯示「價格請洽店家」。
  products: [
    { id: 'hongshao', group: '牛肉湯冷凍包', name: '紅燒牛肉湯', desc: '700g・小辣', price: 130 },
    { id: 'qingdun', group: '牛肉湯冷凍包', name: '清燉牛肉湯', desc: '650g・不辣', price: 130 },
    { id: 'congshao', group: '牛肉湯冷凍包', name: '蔥燒牛肉湯', desc: '700g・不辣', price: 130 },
    { id: 'chuanwei', group: '牛肉湯冷凍包', name: '川味牛肉湯', desc: '700g・中辣', price: 130 },
    { id: 'niujian', group: '秘製滷味', name: '滷牛腱', desc: '約 150g', price: 200 },
    { id: 'niudu', group: '秘製滷味', name: '滷牛肚', desc: '約 125g', price: 150 },
    { id: 'huasheng', group: '秘製滷味', name: '香滷花生', desc: '約 250g', price: 100 },
    { id: 'dougan', group: '秘製滷味', name: '老滷豆干', desc: '約 260g', price: 60 },
    { id: 'beefjerky', group: '肉乾・辣油', name: '香辣牛肉乾', desc: '200g', price: 220 },
    { id: 'porkjerky', group: '肉乾・辣油', name: '碳烤豬肉乾', desc: '200g', price: 200 },
    { id: 'chilioil', group: '肉乾・辣油', name: '特製香辣油', desc: '每罐', price: 100 }
  ]
};
