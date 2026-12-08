/* Masaha | GIS: in-app update banner. Checks the latest release on GitHub,
   throttled, and offers the same in-app download + installer flow. */
(function () {
  var APP = window.MasahaApp || null;
  var API = 'https://api.github.com/repos/elkhedawi/masaha-gis/releases/latest';
  var DL = 'https://github.com/elkhedawi/masaha-gis/releases/latest/download/masaha-gis.apk';
  var K_TIME = 'msh_upd_t', K_NEW = 'msh_upd_n', K_SNOOZE = 'msh_upd_s';
  var CHECK_EVERY = 2 * 60 * 1000;      // فرق دقيقتين بين أي محاولتين
  var CHECK_RESUME = 5 * 60 * 1000;     // مع كل رجوع للتطبيق بعد 5 دقايق
  var SNOOZE_FOR = 12 * 3600 * 1000;   // «بعدين» تخفيه 12 ساعة

  function g(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
  function set(k, v) { try { localStorage.setItem(k, v); } catch (e) { } }
  function t(s) { return window.__t ? window.__t(s) : s; }
  function ver(tag) {
    return String(tag || '').replace(/^v/i, '').split('.').map(function (x) { return parseInt(x, 10) || 0; });
  }
  function newer(a, b) {
    var x = ver(a), y = ver(b);
    for (var i = 0; i < 3; i++) { if ((x[i] || 0) > (y[i] || 0)) return true; if ((x[i] || 0) < (y[i] || 0)) return false; }
    return false;
  }
  function installed() {
    try { return APP && APP.version ? String(APP.version() || '') : ''; } catch (e) { return ''; }
  }
  function snoozed() {
    var s = parseInt(g(K_SNOOZE) || '0', 10) || 0;
    return Date.now() < s;
  }

  var bar = null, dot = null;

  function badge(on) {
    var card = document.getElementById('dlCard');
    if (!card) return;
    if (on) card.classList.add('has-new'); else card.classList.remove('has-new');
  }

  function build(tag) {
    if (bar) { bar.remove(); bar = null; }
    bar = document.createElement('div');
    bar.id = 'updBar';
    bar.className = 'updbar';
    bar.innerHTML =
      '<div class="updico"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M20 11a8 8 0 1 0-2.3 6.4"/><path d="M20 5v6h-6"/></svg></div>' +
      '<div class="updtxt"><b>' + t('فيه إصدار جديد') + '</b><span>' + String(tag).replace(/^v/i, '') + ' ' + t('متاح دلوقتي') + '</span></div>' +
      '<button type="button" class="btn-calc" id="updGo">' + t('حدّث') + '</button>' +
      '<button type="button" class="btn-ghost" id="updLater">' + t('بعدين') + '</button>';
    var host = document.querySelector('main') || document.body;
    if (host.firstChild) host.insertBefore(bar, host.firstChild); else host.appendChild(bar);
    bar.querySelector('#updLater').addEventListener('click', function () {
      set(K_SNOOZE, String(Date.now() + SNOOZE_FOR));
      hide();
    });
    bar.querySelector('#updGo').addEventListener('click', function () { install(); });
  }

  function show(tag) {
    if (snoozed()) return;
    build(tag);
    badge(true);
  }

  function hide() {
    if (bar) { bar.remove(); bar = null; }
    badge(false);
  }

  function label(msg) {
    if (!bar) return;
    var go = bar.querySelector('#updGo');
    if (go) go.textContent = msg;
  }

  function install() {
    if (!APP || !APP.installUpdate) {
      window.open(DL, '_blank');
      return;
    }
    try {
      APP.installUpdate(DL);
      label(t('بيتنزّل… 0%'));
    } catch (e) {
      label(t('جرّب تاني'));
    }
  }

  // جسر التقدّم: settings.js بيدمج مع الهاندلرز دي بدل ما يمسحها
  var prev = window.MasahaUpd || {};
  window.MasahaUpd = {
    progress: function (pct) {
      label(t('بيتنزّل… ') + pct + '%');
      if (prev.progress) prev.progress(pct);
    },
    installing: function () {
      label(t('فتح المثبّت'));
      if (prev.installing) prev.installing();
    },
    needPermission: function () {
      label(t('اسمح بالتثبيت'));
      if (prev.needPermission) prev.needPermission();
    },
    fail: function () {
      label(t('جرّب تاني'));
      if (prev.fail) prev.fail();
    }
  };

  function check() {
    if (!window.fetch) return;
    var cur = installed();
    if (!cur) return;            // في المتصفح مفيش نسخة مثبّتة، مفيش بانر
    set(K_TIME, String(Date.now()));
    fetch(API, { cache: 'no-store', headers: { Accept: 'application/vnd.github+json' } })
      .then(function (r) { return r.json(); })
      .then(function (j) {
        var tag = j && j.tag_name ? String(j.tag_name) : '';
        var cur = installed();
        if (tag && cur && newer(tag, cur)) { set(K_NEW, tag); show(tag); }
        else { set(K_NEW, ''); hide(); }
      })
      .catch(function () { });
  }

  function shouldCheck(gap) {
    var last = parseInt(g(K_TIME) || '0', 10) || 0;
    return (Date.now() - last) > gap;
  }

  function boot() {
    var tag = g(K_NEW) || '';
    var cur = installed();
    if (tag && cur && newer(tag, cur)) show(tag);
    // كل فتحة للتطبيق بتسأل من جديد (بحد أدنى دقيقتين بين أي محاولتين)
    if (shouldCheck(CHECK_EVERY)) check();
    // ولما يرجع للتطبيق بعد فترة، بنسأل تاني
    document.addEventListener('visibilitychange', function () {
      if (!document.hidden && shouldCheck(CHECK_RESUME)) check();
    });
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
