/* 小牛村 冷凍包訂購頁：品項清單、訂購方式切換、LINE 訂單訊息 */
(function () {
  'use strict';
  var S = window.SHOP, R = window.ORDER_RULES;
  var $ = function (id) { return document.getElementById(id); };
  var qty = {};
  var way = 'myship';

  function money(n) { return '$' + Number(n).toLocaleString('en-US'); }

  // 開啟官方帳號聊天室並預先帶入文字
  function lineUrl(text) {
    return 'https://line.me/R/oaMessage/%40' + S.lineId + '/?' + encodeURIComponent(text);
  }

  function el(tag, attrs, text) {
    var e = document.createElement(tag);
    if (attrs) Object.keys(attrs).forEach(function (k) { e.setAttribute(k, attrs[k]); });
    if (text != null) e.textContent = text;
    return e;
  }

  /* ---------- 固定連結與文字 ---------- */
  function setup() {
    if (S.draft) $('draft').hidden = false;
    ['goMyship', 'goMyship2', 'barMyship'].forEach(function (id) { $(id).href = S.myship.frozen; });
    $('goAmbient').href = S.myship.ambient;
    $('lineAdd').href = S.lineAddUrl;
    var ask = lineUrl('你好，我想訂冷凍包，想請問：');
    ['lineHelp', 'lineHelp2', 'barLine'].forEach(function (id) { $(id).href = ask; });

    $('faqFee').textContent = S.cvs.feeText ||
      '運費是 7-11 公告的冷凍取貨運費，目前每筆 ' + S.orderImport.fee + ' 元，由訂購人負擔，取貨時和商品金額一起付。7-11 調整時以賣貨便結帳畫面為準。';
    $('faqArrive').textContent = '7-11 取貨：出貨後 2 到 5 天送到你選的門市，到店當天會收到取貨簡訊。' +
      (S.cvs.pickupDays ? '請在到店後 ' + S.cvs.pickupDays + ' 天內取貨，' : '請在通知的期限內取貨，') +
      '超過期限包裹會被退回。宅配到家：出貨後 2 到 3 個工作天由黑貓送達。';

    var h = S.homeDelivery;
    var homeText = {
      myship: '可以，由黑貓宅急便冷凍配送，只送台灣本島。一樣在賣貨便下單，配送方式選「黑貓宅配」並填地址，下單時用信用卡線上付款（沒有貨到付款）。',
      off: '目前只提供 7-11 門市取貨。門市有冷凍櫃保管，不用在家等貨車，隨時可以去領。',
      ask: '可以詢問。選上面的「想要宅配到家」填好資料，用 LINE 傳給我們，我們會回覆運費與出貨時間。'
    };
    $('faqHome').textContent = homeText[h.mode] || homeText.ask;
    $('faqPay').textContent = '到 7-11 領包裹時付現金就可以（櫃檯不能刷卡），不用先匯款，也不用線上刷卡。' +
      (h.mode === 'myship' ? '宅配到家則要在下單時先用信用卡線上付款，沒有貨到付款。' : '');
    $('homeFee').textContent = (h.feeText || '宅配運費以賣貨便結帳畫面為準') + '，比 7-11 取貨高一些。';

    document.body.classList.add('has-bar');
  }

  /* ---------- 品項 ---------- */
  function renderGoods() {
    var box = $('goods'), ul = null, group = null;
    S.products.forEach(function (p) {
      if (p.group !== group) {
        group = p.group;
        if (group) box.appendChild(el('h3', { class: 'grp' }, group));
        ul = el('ul', { class: 'goods' });
        box.appendChild(ul);
      }
      var li = el('li');
      li.appendChild(el('b', null, p.name));
      if (p.desc) li.appendChild(el('span', null, p.desc));
      li.appendChild(el('span', { class: 'price' }, p.price == null ? '價格請洽店家' : money(p.price)));
      ul.appendChild(li);
    });
  }

  function renderItems() {
    var box = $('items'), group = null;
    S.products.forEach(function (p) {
      if (p.group && p.group !== group) { group = p.group; box.appendChild(el('h4', { class: 'grp' }, group)); }
      qty[p.id] = 0;
      var row = el('div', { class: 'item' });
      var nm = el('div', { class: 'nm' });
      nm.appendChild(el('b', null, p.name));
      nm.appendChild(el('span', null, [p.desc, p.price == null ? '' : money(p.price)].filter(Boolean).join('・')));
      var q = el('div', { class: 'qty' });
      var minus = el('button', { type: 'button', 'aria-label': p.name + ' 減少一份' }, '−');
      var out = el('output', { 'aria-label': p.name + ' 數量' }, '0');
      var plus = el('button', { type: 'button', 'aria-label': p.name + ' 增加一份' }, '+');
      minus.disabled = true;
      function set(n) {
        qty[p.id] = Math.max(0, Math.min(99, n));
        out.textContent = qty[p.id];
        minus.disabled = qty[p.id] === 0;
        renderTotal();
        $('e-items').textContent = '';
      }
      minus.addEventListener('click', function () { set(qty[p.id] - 1); });
      plus.addEventListener('click', function () { set(qty[p.id] + 1); });
      q.appendChild(minus); q.appendChild(out); q.appendChild(plus);
      row.appendChild(nm); row.appendChild(q);
      box.appendChild(row);
    });
    renderTotal();
  }

  function summary() {
    var count = 0, sum = 0, unknown = false, lines = [];
    S.products.forEach(function (p) {
      var n = qty[p.id];
      if (!n) return;
      count += n;
      if (p.price == null) unknown = true; else sum += p.price * n;
      lines.push('・' + p.name + ' × ' + n);
    });
    return { count: count, sum: sum, unknown: unknown, lines: lines };
  }

  function renderTotal() {
    var s = summary(), t = $('total');
    t.textContent = '';
    if (!s.count) { t.textContent = '尚未選擇品項'; return; }
    var fee = S.orderImport.fee, cvs = way !== 'home';
    t.appendChild(document.createTextNode('共 ' + s.count + ' 份' + (s.unknown ? '' : '　小計 ' + money(s.sum) + (cvs ? '　運費 ' + money(fee) : ''))));
    var h = S.homeDelivery, tail = s.unknown ? '金額與運費由店家回覆確認' : '運費另計，由店家回覆確認';
    if (cvs && !s.unknown) tail = '到 7-11 取貨時付 ' + money(s.sum + fee) + '（現金）。運費是 7-11 公告價，若有調整我們會在 LINE 告訴你。';
    if (way === 'home' && h.minAmount && !s.unknown && s.sum < h.minAmount) {
      tail = '宅配需滿 ' + money(h.minAmount) + '，還差 ' + money(h.minAmount - s.sum);
    }
    t.appendChild(el('small', null, tail));
  }

  /* ---------- 訂購方式切換 ---------- */
  function showWay(w, scroll) {
    var h = S.homeDelivery;
    way = w;
    var radio = document.querySelector('input[name=way][value=' + w + ']');
    if (radio) radio.checked = true;

    var formOn = w === 'line' || (w === 'home' && h.mode === 'ask');
    $('p-myship').hidden = w !== 'myship';
    $('p-form').hidden = !formOn;
    $('p-home-myship').hidden = !(w === 'home' && h.mode === 'myship');
    $('p-home-off').hidden = !(w === 'home' && h.mode === 'off');
    $('bar').hidden = formOn; // 填表時收起底部按鈕，避免擋到鍵盤

    if (formOn) {
      var home = w === 'home';
      $('g-store').hidden = home;
      $('g-addr').hidden = !home;
      $('formTitle').textContent = home ? '填好宅配資料，用 LINE 傳給我們' : '填好後用 LINE 傳給我們';
      var lead = home
        ? ['宅配到府由我們另外安排出貨。', h.shipDay ? h.shipDay + '統一出貨。' : '',
           h.minAmount ? '需滿 ' + money(h.minAmount) + '。' : '',
           h.feeText ? h.feeText + '。' : '運費與出貨時間我們會用 LINE 回覆你。'].join('')
        : '不用註冊、不用下載。選好品項、留下取貨門市，我們幫你在賣貨便下單、寄到 7-11，取貨時再付現金。';
      $('formLead').textContent = lead;
      renderTotal();
    }
    if (scroll) $('how').scrollIntoView();
  }

  /* ---------- 表單 ---------- */
  var fields = [
    { id: 'f-name', err: 'e-name', msg: '請填收件人本名，不要加數字或符號', ok: function (v) { return !R.name(v); } },
    { id: 'f-phone', err: 'e-phone', msg: '請填 09 開頭的 10 碼手機號碼，到貨簡訊會寄到這支手機', ok: function (v) { return !R.phone(v); } },
    { id: 'f-store', err: 'e-store', msg: '請填取貨的 7-11 門市名稱或地址', ok: function (v) { return v.length >= 2; }, when: function () { return way !== 'home'; } },
    { id: 'f-addr', err: 'e-addr', msg: '請填完整的收件地址', ok: function (v) { return v.length >= 6; }, when: function () { return way === 'home'; } }
  ];

  function val(id) { return $(id).value.trim(); }

  function validate() {
    var first = null, s = summary();
    if (!s.count) {
      $('e-items').textContent = '請先選擇要買的品項和數量';
      first = document.querySelector('#items button[aria-label$="增加一份"]');
    }
    fields.forEach(function (f) {
      var input = $(f.id), on = !f.when || f.when();
      var bad = on && !f.ok(val(f.id));
      $(f.err).textContent = bad ? f.msg : '';
      if (bad) input.setAttribute('aria-invalid', 'true'); else input.removeAttribute('aria-invalid');
      if (bad && !first) first = input;
    });
    if (first) { first.focus(); return false; }
    return true;
  }

  function orderText() {
    var s = summary(), home = way === 'home';
    var out = [home ? '【冷凍包訂購｜宅配】' : '【冷凍包訂購｜7-11 取貨】'].concat(s.lines);
    if (s.unknown) out.push('共 ' + s.count + ' 份（金額請店家回覆）');
    else if (home) out.push('共 ' + s.count + ' 份，小計 ' + money(s.sum) + '（運費另計）');
    else out.push('共 ' + s.count + ' 份，小計 ' + money(s.sum) + '，運費 ' + money(S.orderImport.fee) + '，取貨時付 ' + money(s.sum + S.orderImport.fee));
    out.push('');
    out.push('收件人：' + val('f-name'));
    out.push('電話：' + R.cleanPhone(val('f-phone')));
    out.push(home ? '地址：' + val('f-addr') : '取貨門市：' + val('f-store'));
    if (val('f-note')) out.push('備註：' + val('f-note'));
    return out.join('\n');
  }

  function showSent(msg, text) {
    $('sentMsg').textContent = msg;
    $('preview').textContent = text;
    $('sent').hidden = false;
  }

  function copy(text) {
    if (navigator.clipboard && navigator.clipboard.writeText) return navigator.clipboard.writeText(text);
    return new Promise(function (resolve, reject) {
      var ta = el('textarea');
      ta.value = text; ta.style.position = 'fixed'; ta.style.opacity = '0';
      document.body.appendChild(ta); ta.select();
      try { document.execCommand('copy') ? resolve() : reject(); } catch (e) { reject(e); }
      document.body.removeChild(ta);
    });
  }

  function bindForm() {
    $('orderForm').addEventListener('submit', function (e) {
      e.preventDefault();
      if (!validate()) return;
      var text = orderText();
      showSent('正在打開 LINE，請在 LINE 裡按下傳送。', text);
      window.location.href = lineUrl(text);
    });
    $('copyBtn').addEventListener('click', function () {
      if (!validate()) return;
      var text = orderText();
      copy(text).then(
        function () { showSent('已複製訂單文字，請貼到小牛村的 LINE 傳送。', text); },
        function () { showSent('無法自動複製，請長按下方文字手動複製。', text); }
      );
    });
    fields.forEach(function (f) {
      $(f.id).addEventListener('input', function () {
        $(f.err).textContent = '';
        $(f.id).removeAttribute('aria-invalid');
      });
    });
  }

  /* ---------- 啟動 ---------- */
  setup();
  renderGoods();
  renderItems();
  bindForm();

  Array.prototype.forEach.call(document.querySelectorAll('input[name=way]'), function (r) {
    r.addEventListener('change', function () {
      showWay(r.value, false);
      history.replaceState(null, '', '#' + r.value);
    });
  });

  // 可以直接傳 frozen.html#line 或 #home 給客人，打開就是對應的方式
  function fromHash(scroll) {
    var w = location.hash.replace('#', '');
    if (w === 'myship' || w === 'line' || w === 'home') showWay(w, scroll);
  }
  window.addEventListener('hashchange', function () { fromHash(true); });
  showWay('myship', false);
  fromHash(true);
})();
