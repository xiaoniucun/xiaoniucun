/* 店家工具：把官網表單產生的 LINE 訂單訊息，轉成賣貨便「訂單匯入」檔 */
(function () {
  'use strict';
  var S = window.SHOP, R = window.ORDER_RULES, CFG = S.orderImport;
  var $ = function (id) { return document.getElementById(id); };
  var orders = [], seq = 0;

  var HEADERS = ['＊取件人姓名', '＊取件人手機', '＊取件門市', '* 溫層', '＊商品', '＊訂單金額', '＊運費金額',
    '買家下訂日期', '商品備註', '其他資訊\n(FB/LINE/IG帳號)', 'excel驗證結果說明'];

  var FIELDS = [
    { k: 'name', label: '取件人姓名', cls: 'c2', rule: R.name, ac: 'off' },
    { k: 'phone', label: '取件人手機', cls: 'c2', rule: R.phone, mode: 'tel' },
    { k: 'store', label: '取件門市店號（6 碼）', cls: 'c2', rule: R.store, mode: 'numeric' },
    { k: 'goods', label: '商品', cls: 'c6', rule: R.goods },
    { k: 'amount', label: '訂單金額（不含運費）', cls: 'c2', rule: R.amount, mode: 'numeric' },
    { k: 'fee', label: '運費金額', cls: 'c2', rule: R.fee, mode: 'numeric' },
    { k: 'date', label: '買家下訂日期', cls: 'c2', rule: R.date },
    { k: 'note', label: '商品備註', cls: 'c3', rule: R.text200 },
    { k: 'extra', label: '其他資訊', cls: 'c3', rule: R.text200 }
  ];

  function el(tag, attrs, text) {
    var e = document.createElement(tag);
    if (attrs) Object.keys(attrs).forEach(function (k) { e.setAttribute(k, attrs[k]); });
    if (text != null) e.textContent = text;
    return e;
  }

  function today() {
    var d = new Date();
    return d.getFullYear() + '/' + (d.getMonth() + 1) + '/' + d.getDate();
  }

  function blank() {
    return { id: ++seq, name: '', phone: '', store: '', storeText: '', goods: '', amount: '',
      fee: String(CFG.fee), date: today(), note: '', extra: CFG.source, warns: [], qty: {}, manual: false };
  }

  /* ---------- 解析 LINE 訊息 ---------- */
  function parse(text) {
    var re = /【冷凍包訂購[^】]*】/g, m, marks = [];
    while ((m = re.exec(text))) marks.push({ at: m.index, head: m[0] });
    var byName = {};
    S.products.forEach(function (p) { byName[p.name] = p; });

    return marks.map(function (mk, n) {
      var body = text.slice(mk.at + mk.head.length, n + 1 < marks.length ? marks[n + 1].at : text.length);
      var lines = body.split(/\r?\n/).map(function (l) { return l.trim(); }).filter(Boolean);
      var o = blank(), items = [], sum = 0, unknown = [];

      function field(label) {
        for (var i = 0; i < lines.length; i++) {
          var mm = new RegExp('^' + label + '\\s*[：:]\\s*(.*)$').exec(lines[i]);
          if (mm) return mm[1].trim();
        }
        return '';
      }

      for (var i = 0; i < lines.length; i++) {
        if (/^(收件人|共\s*\d+\s*份)/.test(lines[i])) break;
        var it = /^[・•·\-－]?\s*(.+?)\s*[×xX*＊]\s*(\d+)$/.exec(lines[i]);
        if (!it) continue;
        var p = byName[it[1]], q = Number(it[2]);
        items.push(it[1] + '*' + q);
        if (p && p.price != null) { sum += p.price * q; o.qty[p.id] = (o.qty[p.id] || 0) + q; } else unknown.push(it[1]);
      }

      o.name = field('收件人');
      o.phone = R.cleanPhone(field('電話'));
      o.storeText = field('取貨門市');
      var id = /(^|\D)(\d{6})(\D|$)/.exec(o.storeText);
      o.store = id ? id[2] : '';
      o.note = field('備註');
      o.goods = items.join('、');
      o.amount = items.length && !unknown.length ? String(sum) : '';

      if (/宅配/.test(mk.head)) o.warns.push('這筆是宅配訂單。訂單匯入只支援 7-11 取貨，請不要匯入，另外跟客人聯絡。');
      if (!items.length) o.warns.push('讀不到品項，請自己填「商品」和「訂單金額」。');
      if (unknown.length) o.warns.push('這些品項不在設定檔裡，請自己確認金額：' + unknown.join('、'));
      return o;
    });
  }

  function sameOrder(a, b) {
    return a.name === b.name && a.phone === b.phone && a.goods === b.goods && a.storeText === b.storeText;
  }

  /* ---------- 驗證 ---------- */
  function errorsOf(o) {
    var e = {};
    FIELDS.forEach(function (f) { var msg = f.rule(o[f.k]); if (msg) e[f.k] = msg; });
    if (!e.amount && !e.fee) {
      var t = R.total(o.amount, o.fee, CFG.temp);
      if (t) e.total = t;
    }
    return e;
  }

  function refreshCard(o) {
    var card = document.querySelector('.order[data-id="' + o.id + '"]');
    if (!card) return;
    var e = errorsOf(o);
    FIELDS.forEach(function (f) {
      var input = card.querySelector('input[data-k="' + f.k + '"]');
      card.querySelector('.err[data-k="' + f.k + '"]').textContent = e[f.k] || '';
      if (e[f.k]) input.setAttribute('aria-invalid', 'true'); else input.removeAttribute('aria-invalid');
    });
    var pay = card.querySelector('.pay');
    if (e.total) pay.textContent = e.total;
    else if (e.amount || e.fee) pay.textContent = '';
    else pay.textContent = '客人取貨時付 $' + (Number(o.amount) + Number(o.fee)).toLocaleString('en-US') + '（含運費 $' + Number(o.fee) + '）';
    pay.style.color = e.total ? 'var(--red)' : '';
    card.classList.toggle('bad', Object.keys(e).length > 0);
  }

  function refreshSummary() {
    var bad = orders.filter(function (o) { return Object.keys(errorsOf(o)).length; }).length;
    var n = orders.length, msg = $('sumMsg');
    $('empty').hidden = n > 0;
    var ok = n > 0 && bad === 0 && n <= 500;
    $('dlBtn').disabled = !ok; $('copyBtn').disabled = !ok;
    msg.className = 'msg ' + (ok ? 'good' : 'bad');
    if (!n) { msg.textContent = ''; return; }
    if (n > 500) msg.textContent = '共 ' + n + ' 筆。賣貨便一次最多匯入 500 筆，請分批處理。';
    else if (bad) msg.textContent = '共 ' + n + ' 筆，其中 ' + bad + ' 筆還有欄位要修正（紅框）。';
    else msg.textContent = '共 ' + n + ' 筆，都可以匯出了。';
  }

  /* ---------- 畫面 ---------- */
  function render() {
    var box = $('orders');
    box.textContent = '';
    orders.forEach(function (o, idx) {
      var card = el('section', { class: 'order', 'data-id': o.id });
      var head = el('header');
      head.appendChild(el('b', null, '第 ' + (idx + 1) + ' 筆'));
      var del = el('button', { type: 'button', class: 'ghost small' }, '刪除這筆');
      del.addEventListener('click', function () {
        orders = orders.filter(function (x) { return x !== o; });
        render();
      });
      head.appendChild(del);
      card.appendChild(head);

      var grid = el('div', { class: 'grid' });
      FIELDS.forEach(function (f) {
        var lab = el('label', { class: f.cls }, f.label);
        var input = el('input', { type: 'text', 'data-k': f.k, autocomplete: 'off' });
        if (f.mode) input.setAttribute('inputmode', f.mode);
        input.value = o[f.k];
        input.addEventListener('input', function () {
          o[f.k] = input.value;
          refreshCard(o); refreshSummary();
        });
        lab.appendChild(input);
        if (f.k === 'store') {
          var hint = el('span', { class: 'hint' }, o.storeText ? '客人寫的：' + o.storeText + '　' : '');
          var a = el('a', { href: 'https://emap.pcsc.com.tw/', target: '_blank', rel: 'noopener' }, '查店號');
          hint.appendChild(a);
          lab.appendChild(hint);
        }
        lab.appendChild(el('span', { class: 'err', 'data-k': f.k, role: 'alert' }));
        grid.appendChild(lab);
      });
      card.appendChild(grid);
      card.appendChild(picker(o, card));
      card.appendChild(el('p', { class: 'pay' }));
      o.warns.forEach(function (w) { card.appendChild(el('p', { class: 'warn' }, w)); });
      box.appendChild(card);
      refreshCard(o);
    });
    refreshSummary();
  }

  // 品項選單：代客人填單時用點的，自動帶出「商品」和「訂單金額」
  function picker(o, card) {
    var box = el('details', { class: 'pick' });
    if (o.manual) box.setAttribute('open', '');
    box.appendChild(el('summary', null, '用品項選單填商品和金額'));
    var list = el('div', { class: 'picklist' });
    S.products.forEach(function (p) {
      if (p.price == null) return;
      var row = el('div', { class: 'pickrow' });
      row.appendChild(el('span', null, p.name + '　$' + p.price));
      var minus = el('button', { type: 'button', class: 'ghost small', 'aria-label': p.name + ' 減少一份' }, '−');
      var out = el('output', null, String(o.qty[p.id] || 0));
      var plus = el('button', { type: 'button', class: 'ghost small', 'aria-label': p.name + ' 增加一份' }, '+');
      function set(n) {
        o.qty[p.id] = Math.max(0, Math.min(99, n));
        out.textContent = o.qty[p.id];
        var items = [], sum = 0;
        S.products.forEach(function (x) {
          var q = o.qty[x.id] || 0;
          if (q) { items.push(x.name + '*' + q); sum += x.price * q; }
        });
        o.goods = items.join('、');
        o.amount = items.length ? String(sum) : '';
        card.querySelector('input[data-k="goods"]').value = o.goods;
        card.querySelector('input[data-k="amount"]').value = o.amount;
        refreshCard(o); refreshSummary();
      }
      minus.addEventListener('click', function () { set((o.qty[p.id] || 0) - 1); });
      plus.addEventListener('click', function () { set((o.qty[p.id] || 0) + 1); });
      row.appendChild(minus); row.appendChild(out); row.appendChild(plus);
      list.appendChild(row);
    });
    box.appendChild(list);
    return box;
  }

  /* ---------- 匯出 ---------- */
  function rows() {
    return orders.map(function (o) {
      return [o.name.trim(), R.cleanPhone(o.phone), o.store.trim(), CFG.temp, o.goods.trim(),
        String(Number(o.amount)), String(Number(o.fee)), o.date.trim(), o.note.trim(), o.extra.trim()];
    });
  }

  function download() {
    var data = { 1: ['賣貨便- 訂單匯入檢核'], 6: HEADERS };
    rows().forEach(function (r, i) { data[7 + i] = r; });
    var blob = window.XLSXLite.build([
      { name: '訂單匯入', widths: [18, 16, 12, 9, 34, 13, 13, 14, 22, 22, 40], rows: data },
      { name: '填寫說明', widths: [12, 12], rows: { 1: ['版本號：', CFG.templateVersion] } }
    ]);
    var d = new Date(), pad = function (n) { return (n < 10 ? '0' : '') + n; };
    var a = el('a', { href: URL.createObjectURL(blob),
      download: 'myship-order-import-' + d.getFullYear() + pad(d.getMonth() + 1) + pad(d.getDate()) + '.xlsx' });
    document.body.appendChild(a); a.click(); document.body.removeChild(a);
    setTimeout(function () { URL.revokeObjectURL(a.href); }, 2000);
    say('outMsg', '已下載 ' + orders.length + ' 筆。上傳成功後，記得用 LINE 回覆客人訂單已成立。', true);
  }

  function copyRows() {
    var tsv = rows().map(function (r) {
      return r.map(function (v) { return v.replace(/[\t\r\n]+/g, ' '); }).join('\t');
    }).join('\n');
    var done = function () { say('outMsg', '已複製 ' + orders.length + ' 筆。到官方範本的 A7 儲存格貼上。', true); };
    var fail = function () { say('outMsg', '無法自動複製，請改用下載檔案。', false); };
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(tsv).then(done, fail);
    else fail();
  }

  function say(id, text, good) {
    var m = $(id);
    m.textContent = text;
    m.className = 'msg ' + (good ? 'good' : 'bad');
  }

  /* ---------- 事件 ---------- */
  $('parseBtn').addEventListener('click', function () {
    var text = $('paste').value, found = parse(text);
    if (!text.trim()) return say('parseMsg', '請先貼上訂單訊息。', false);
    if (!found.length) return say('parseMsg', '找不到訂單。請確認貼上的是客人用官網表單傳來的訊息（開頭是【冷凍包訂購…】）。', false);
    var added = 0, dup = 0;
    found.forEach(function (o) {
      if (orders.some(function (x) { return sameOrder(x, o); })) dup++; else { orders.push(o); added++; }
    });
    $('paste').value = '';
    say('parseMsg', '加入 ' + added + ' 筆' + (dup ? '，略過 ' + dup + ' 筆重複的' : '') + '。', added > 0);
    render();
  });
  $('blankBtn').addEventListener('click', function () {
    var o = blank();
    o.manual = true;
    o.extra = '電話或現場代訂';
    orders.push(o); render();
    var card = document.querySelector('.order[data-id="' + o.id + '"]');
    card.scrollIntoView({ block: 'start' });
    card.querySelector('input[data-k="name"]').focus({ preventScroll: true });
  });
  $('dlBtn').addEventListener('click', download);
  $('copyBtn').addEventListener('click', copyRows);
  render();
})();
