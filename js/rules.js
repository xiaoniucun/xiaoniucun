/* 賣貨便「訂單匯入」範本（版本 1.6）的欄位規則，客人表單與店家匯入工具共用 */
window.ORDER_RULES = (function () {
  'use strict';
  // 取件人姓名：2~50 字，不可含數字與特殊符號（與官方範本的驗證相同）
  var NAME = /^[^\d\uFF10-\uFF19`~!@#$%&*()\/\\|,.<>?;:_+\-=\[\]{}"'^]+$/;
  function digits(v) { return String(v || '').replace(/[\s\-－()（）]/g, ''); }
  return {
    cleanPhone: digits,
    name: function (v) {
      v = String(v || '').trim();
      if (!v) return '未填';
      if (v.length < 2) return '至少 2 個字';
      if (v.length > 50) return '最多 50 個字';
      if (!NAME.test(v)) return '不能有數字或符號';
      return '';
    },
    phone: function (v) {
      v = digits(v);
      if (!v) return '未填';
      return /^09\d{8}$/.test(v) ? '' : '要是 09 開頭的 10 碼手機號碼';
    },
    store: function (v) {
      v = String(v || '').trim();
      if (!v) return '未填';
      return /^\d{6}$/.test(v) ? '' : '要是 6 碼數字的門市店號';
    },
    goods: function (v) {
      v = String(v || '').trim();
      if (!v) return '未填';
      return v.length > 200 ? '最多 200 個字' : '';
    },
    amount: function (v) {
      v = String(v).trim();
      if (v === '') return '未填';
      if (!/^\d+$/.test(v)) return '要是數字';
      return Number(v) > 20000 ? '最多 20000' : '';
    },
    fee: function (v) {
      v = String(v).trim();
      if (v === '') return '未填';
      if (!/^\d+$/.test(v)) return '要是數字';
      return Number(v) > 130 ? '最多 130' : '';
    },
    // 訂單金額 + 運費的範圍：冷凍 150~20000、常溫 58~20000
    // （範本巨集寫 130 / 55，賣貨便匯入頁目前公告 150 / 58，取較嚴格的）
    total: function (amount, fee, temp) {
      var min = temp === '冷凍' ? 150 : 58, t = Number(amount) + Number(fee);
      return t < min || t > 20000 ? '訂單金額加運費要在 ' + min + '~20000 之間' : '';
    },
    text200: function (v) { return String(v || '').length > 200 ? '最多 200 個字' : ''; },
    date: function (v) { return String(v || '').length > 10 ? '最多 10 個字，例如 2026/12/26' : ''; }
  };
})();
