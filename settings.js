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
  function render() {
    if (curEl) curEl.textContent = installed || '—';
    show(newRow, !!latest);
    if (newEl) newEl.textContent = latest || '—';
    show(btnDlUpd, state === 'newer');
    if (btnUpd) btnUpd.disabled = state === 'checking';
    if (updMsg) { updMsg.textContent = state === 'idle' ? '' : t(MSG[state]); updMsg.hidden = state === 'idle'; }
  }
  render();
  window.addEventListener('masaha-lang', render);

  if (btnUpd) btnUpd.addEventListener('click', function () {
    if (!installed) { state = 'nover'; render(); return; }
    state = 'checking'; latest = ''; render();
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
        stop(cmpVer(tag, installed) > 0 ? 'newer' : 'latest');
      })
      .catch(function () { clearTimeout(timer); stop('offline'); });
  });

  counts();
})();
