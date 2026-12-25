/*
 * 小牛村 冷凍包訂購頁 設定檔
 * ---------------------------------------------------------------
 * 要改品項、價格、宅配規則，只要改這個檔案，
 * frozen.html（訂購頁）、staff.html（店家小抄）會一起更新。
 */
window.SHOP = {
  // true = 頁面最上方顯示「草稿」提示。品項、價格確認後改成 false 再上線。
  draft: true,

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
    // 到店後幾天內要取貨。null = 不顯示天數
    pickupDays: null
  },

  // 宅配到府
  homeDelivery: {
    // 'ask'    = 客人填表後用 LINE 詢問，由店家回覆（預設）
    // 'myship' = 賣貨便賣場已開「店到宅」，直接請客人在賣貨便結帳時選宅配
    // 'off'    = 不提供宅配，只說明 7-11 取貨
    mode: 'ask',
    // 固定出貨日，例如 '每週二'。留空 = 不顯示
    shipDay: '',
    // 宅配最低訂購金額（數字）。null = 不限
    minAmount: null,
    // 運費說明，例如 '冷凍宅配運費 $225 起'。留空 = 顯示「運費由店家回覆」
    feeText: ''
  },

  // 冷凍包品項。price 填數字；填 null 會顯示「價格請洽店家」。
  // ⚠ 以下為範例，請換成實際販售的品項與價格。
  products: [
    { id: 'qingdun', name: '清燉牛肉湯冷凍包', desc: '不辣', price: null },
    { id: 'congshao', name: '蔥燒牛肉湯冷凍包', desc: '不辣', price: null },
    { id: 'hongshao', name: '紅燒牛肉湯冷凍包', desc: '小辣', price: null },
    { id: 'chuanwei', name: '川味牛肉湯冷凍包', desc: '中辣', price: null }
  ]
};
