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
  counts();
})();
