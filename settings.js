/* مساحة | GIS — صفحة الإعدادات */
(function () {
  var root = document.documentElement;
  function curTheme() {
    if (window.MasahaTheme && window.MasahaTheme.pref) return window.MasahaTheme.pref();
    return root.getAttribute('data-theme') === 'light' ? 'light' : 'dark';
  }
  function curLang() {
    if (window.MasahaLang && window.MasahaLang.get) return window.MasahaLang.get();
    return root.getAttribute('lang') === 'en' ? 'en' : 'ar';
  }
  var tb = document.getElementById('themeBtn'), lb = document.getElementById('langBtn');
  var tSeg = document.getElementById('themeSeg'), lSeg = document.getElementById('langSeg');

  function paint() {
    if (tSeg) [].forEach.call(tSeg.querySelectorAll('button'), function (b) {
      b.classList.toggle('on', b.getAttribute('data-v') === curTheme());
    });
    if (lSeg) [].forEach.call(lSeg.querySelectorAll('button'), function (b) {
      b.classList.toggle('on', b.getAttribute('data-v') === curLang());
    });
  }
  function pick(e, want, btn, getter) {
    var b = e.target && e.target.closest ? e.target.closest('button') : null;
    if (!b) return;
    if (b.getAttribute('data-v') !== getter() && btn) btn.click();
    paint();
  }
  if (tSeg) tSeg.addEventListener('click', function (e) {
    var b = e.target && e.target.closest ? e.target.closest('button') : null;
    if (!b) return;
    var v = b.getAttribute('data-v');
    if (v !== curTheme()) {
      if (window.MasahaTheme && window.MasahaTheme.set) window.MasahaTheme.set(v);
      else if (tb) tb.click();
    }
    paint();
  });
  if (lSeg) lSeg.addEventListener('click', function (e) {
    var b = e.target && e.target.closest ? e.target.closest('button') : null;
    if (!b) return;
    var v = b.getAttribute('data-v');
    if (v !== curLang()) {
      if (window.MasahaLang && window.MasahaLang.set) window.MasahaLang.set(v);
      else if (lb) lb.click();
    }
    paint();
  });
  window.addEventListener('masaha-lang', paint);
  paint();

  function counts() {
    if (!window.MG) return;
    var d = document.getElementById('doneCount'), s = document.getElementById('savedCount');
    if (d) d.textContent = MG.doneCount();
    if (s) s.textContent = (MG.saved() || []).length;
  }
  function msg(t) {
    var m = document.getElementById('dataMsg');
    if (!m) return;
    m.textContent = t;
    m.hidden = !t;
  }
  var r = document.getElementById('btnReset');
  if (r) r.addEventListener('click', function () {
    if (!window.MG) return;
    if (!window.confirm('هتمسح تقدّم كل الكورسات من الجهاز ده. متأكد؟')) return;
    MG.clearDone(); counts(); msg('تم مسح تقدّم الكورسات.');
  });
  var c = document.getElementById('btnClear');
  if (c) c.addEventListener('click', function () {
    if (!window.MG) return;
    if (!window.confirm('هتمسح كل النتائج المحفوظة من الجهاز ده. متأكد؟')) return;
    MG.clearSaved(); counts(); msg('تم مسح النتائج المحفوظة.');
  });

  // ---- تحميل التطبيق (على الموقع) / تحديث التطبيق (جوه التطبيق) ----
  var APP = window.MasahaApp || null;
  var API = 'https://api.github.com/repos/elkhedawi/masaha-gis/releases/latest';
  function t(s) { return window.__t ? window.__t(s) : s; }
  function show(el, on) {
    if (!el) return;
    el.hidden = !on;
    el.style.display = on ? '' : 'none';
  }
  function cmpVer(a, b) {
    var pa = String(a || '').replace(/^v/, '').split('.');
    var pb = String(b || '').replace(/^v/, '').split('.');
    for (var i = 0; i < 3; i++) {
      var x = parseInt(pa[i] || '0', 10) || 0;
      var y = parseInt(pb[i] || '0', 10) || 0;
      if (x !== y) return x > y ? 1 : -1;
    }
    return 0;
  }
  var installed = '';
  if (APP && APP.version) { try { installed = String(APP.version() || ''); } catch (e) { installed = ''; } }
  var verEl = document.getElementById('appVer');
  if (installed && verEl) verEl.textContent = installed;
  show(document.getElementById('dlCard'), !APP);
  show(document.getElementById('updCard'), !!APP);

  var curEl = document.getElementById('updCur');
  var newRow = document.getElementById('updNewRow');
  var newEl = document.getElementById('updNew');
  var updMsg = document.getElementById('updMsg');
  var btnUpd = document.getElementById('btnUpd');
  var btnDlUpd = document.getElementById('btnDlUpd');
  var latest = '';
  var state = installed ? 'idle' : 'nover';
  var MSG = {
    idle: '',
    nover: 'مش عارف أقرأ رقم الإصدار المثبت.',
    checking: 'بيدوّر على آخر إصدار…',
    latest: 'إنت على آخر نسخة.',
    newer: 'فيه تحديث جديد — اضغط «تحميل التحديث».',
    offline: 'مفيش نت دلوقتي، جرّب تاني.'
  };
  var LBL = {
    idle: 'اتأكد من التحديث', nover: 'اتأكد من التحديث', checking: 'بيدوّر…',
    latest: 'إعادة الفحص', newer: 'إعادة الفحص', offline: 'جرّب تاني'
  };
  var CKEY = 'masaha.updcheck';
  function cacheGet() {
    try {
      var o = JSON.parse(sessionStorage.getItem(CKEY) || 'null');
      if (o && o.tag && (Date.now() - o.ts) < 600000) return o.tag;
    } catch (e) {}
    return '';
  }
  function cacheSet(tag) { try { sessionStorage.setItem(CKEY, JSON.stringify({ tag: tag, ts: Date.now() })); } catch (e) {} }

  function render() {
    if (curEl) curEl.textContent = installed || '—';
    show(newRow, !!latest);
    if (newEl) newEl.textContent = latest || '—';
    show(btnDlUpd, state === 'newer');
    if (btnUpd) {
      btnUpd.disabled = state === 'checking';
      btnUpd.textContent = t(LBL[state] || LBL.idle);
    }
    if (updMsg) {
      updMsg.textContent = state === 'idle' ? '' : t(MSG[state]);
      updMsg.hidden = state === 'idle';
      updMsg.className = 'hint' + (state === 'latest' ? ' ok-msg' : state === 'newer' ? ' warn-msg' : '');
    }
  }
  function check() {
    if (!installed) { state = 'nover'; render(); return; }
    if (state === 'checking') return;
    state = 'checking'; render();
    var finished = false;
    var stop = function (next) { if (finished) return; finished = true; state = next; render(); };
    var timer = setTimeout(function () { stop('offline'); }, 12000);
    fetch(API, { headers: { Accept: 'application/vnd.github+json' }, cache: 'no-store' })
      .then(function (r) { if (!r.ok) throw new Error('http ' + r.status); return r.json(); })
      .then(function (j) {
        clearTimeout(timer);
        var tag = String((j && j.tag_name) || '').replace(/^v/, '');
        if (!tag) throw new Error('no tag');
        latest = tag;
        cacheSet(tag);
        stop(cmpVer(tag, installed) > 0 ? 'newer' : 'latest');
      })
      .catch(function () { clearTimeout(timer); stop('offline'); });
  }
  render();
  window.addEventListener('masaha-lang', render);
  if (btnUpd) btnUpd.addEventListener('click', check);

  // ---- تنزيل التحديث وتثبيته جوه التطبيق (1.3.5+) ----
  var DLURL = 'https://github.com/elkhedawi/masaha-gis/releases/latest/download/masaha-gis.apk';
  function dlSay(msg, cls) {
    if (!updMsg) return;
    updMsg.textContent = msg || '';
    updMsg.hidden = !msg;
    updMsg.className = 'hint' + (cls || '');
  }
  function dlLabel(msg) { if (btnDlUpd) btnDlUpd.textContent = msg; }
  window.MasahaUpd = {
    progress: function (pct) {
      dlLabel(t('بيتنزّل… ') + pct + '%');
      dlSay(t('بيتنزّل التحديث… ') + pct + '%');
    },
    installing: function () {
      dlLabel(t('فتح المثبّت'));
      dlSay(t('خلص التنزيل — كمّل التثبيت من النافذة اللي فتحت.'), ' ok-msg');
    },
    needPermission: function () {
      dlLabel(t('اسمح بالتثبيت'));
      if (btnDlUpd) btnDlUpd.setAttribute('data-perm', '1');
      dlSay(t('محتاج تسمح للتطبيق إنه يثبّت: اضغط «اسمح بالتثبيت» وبعدها جرّب تاني.'), ' warn-msg');
    },
    fail: function () {
      dlLabel(t('جرّب تاني'));
      dlSay(t('التنزيل فشل. اتأكد من النت وجرّب تاني.'), ' warn-msg');
    }
  };
  if (btnDlUpd) btnDlUpd.addEventListener('click', function (e) {
    if (!APP || !APP.installUpdate) return;
    e.preventDefault();
    if (btnDlUpd.getAttribute('data-perm') === '1') {
      btnDlUpd.removeAttribute('data-perm');
      if (APP.openInstallSettings) APP.openInstallSettings();
      dlLabel(t('تحميل التحديث'));
      dlSay(t('بعد ما تسمح بالتثبيت، اضغط «تحميل التحديث» تاني.'));
      return;
    }
    dlLabel(t('بيتنزّل… 0%'));
    dlSay(t('بيبدأ التنزيل…'));
    try { APP.installUpdate(DLURL); } catch (err) { dlSay(t('التنزيل فشل. جرّب تاني.'), ' warn-msg'); }
  });

  // الفحص التلقائي عند فتح الإعدادات (بكاش 10 دقايق عشان مانضربش حدود GitHub)
  if (installed) {
    var cachedTag = cacheGet();
    if (cachedTag) {
      latest = cachedTag;
      state = cmpVer(cachedTag, installed) > 0 ? 'newer' : 'latest';
      render();
    } else {
      setTimeout(check, 500);
    }
  }

  // ---- نسخة احتياطية: كود أوفلاين جوه التطبيق بس ----
  show(document.getElementById('bakCard'), !!APP);
  var bakCard = document.getElementById('bakCard');
  var bakCode = document.getElementById('bakCode');
  var bakMsg = document.getElementById('bakMsg');
  var btnBakCopy = document.getElementById('btnBakCopy');
  var btnBakRestore = document.getElementById('btnBakRestore');
  var PREFIX = 'MSH1-';
  function b64enc(str) { return btoa(unescape(encodeURIComponent(str))); }
  function b64dec(str) { return decodeURIComponent(escape(atob(str))); }
  function bakSay(s, ok) {
    if (!bakMsg) return;
    bakMsg.textContent = s;
    bakMsg.hidden = !s;
    bakMsg.className = 'hint' + (ok ? ' ok-msg' : '');
  }
  function buildCode() {
    if (!window.MG) return '';
    var data = { v: 1, n: MG.name(), d: MG.done(), s: MG.saved() };
    return PREFIX + b64enc(JSON.stringify(data));
  }
  if (btnBakCopy) btnBakCopy.addEventListener('click', function () {
    if (!window.MG || !MG.available) { bakSay(t('التخزين مش متاح في المتصفح ده.')); return; }
    var code = buildCode();
    if (bakCode) { bakCode.value = code; bakCode.select(); }
    var copied = false;
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(code);
        copied = true;
      }
    } catch (e) { copied = false; }
    if (!copied && bakCode) { try { document.execCommand('copy'); copied = true; } catch (e2) { copied = false; } }
    bakSay(t(copied ? 'اتنسخ الكود — احفظه في مكان آمن.' : 'الكود جاهز تحت — انسخه واحفظه في مكان آمن.'), true);
  });
  if (btnBakRestore) btnBakRestore.addEventListener('click', function () {
    if (!window.MG || !MG.available) { bakSay(t('التخزين مش متاح في المتصفح ده.')); return; }
    var raw = bakCode ? String(bakCode.value || '').trim() : '';
    if (!raw) { bakSay(t('الصق الكود الأول.')); return; }
    if (raw.indexOf(PREFIX) !== 0) raw = PREFIX + raw;
    var obj = null;
    try { obj = JSON.parse(b64dec(raw.slice(PREFIX.length))); } catch (e) { obj = null; }
    if (!obj || obj.v !== 1) { bakSay(t('الكود مش صالح. اتأكد إنك لصقت الكود كله.')); return; }
    if (!obj.n && !obj.d && !obj.s) { bakSay(t('مفيش بيانات في الكود.')); return; }
    if (!window.confirm(t('الاسترجاع هيمسح الاسم والتقدّم والنتائج اللي على الجهاز ده ويحط بيانات الكود. نكمل؟'))) return;
    if (obj.n) MG.setName(String(obj.n));
    MG.clearDone();
    var d = obj.d || {};
    Object.keys(d).forEach(function (k) {
      var it = d[k] || {};
      MG.setDone(k, true, it.title || '');
    });
    MG.clearSaved();
    var arr = obj.s || [];
    for (var i = arr.length - 1; i >= 0; i--) { if (arr[i]) MG.addSaved(arr[i]); }
    counts();
    bakSay(t('تم الاسترجاع — الاسم والتقدّم والنتائج رجعوا.'), true);
  });

  counts();
})();
