/* مساحة | GIS — شريط تنقل سفلي بسبعة عناصر، والأدوات في النص */
(function () {
  var P = document.body.getAttribute('data-page') || '';
  var IC = {
    home: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" aria-hidden="true"><path d="M4 11l8-7 8 7v9a1 1 0 0 1-1 1h-4v-6H9v6H5a1 1 0 0 1-1-1z"/></svg>',
    book: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" aria-hidden="true"><path d="M4 5a2 2 0 0 1 2-2h13v18H6a2 2 0 0 1-2-2z"/><path d="M8 7h7M8 11h7"/></svg>',
    layers: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" aria-hidden="true"><path d="M12 3 3 7.5 12 12l9-4.5z"/><path d="m3 12 9 4.5 9-4.5"/><path d="m3 16.5 9 4.5 9-4.5"/></svg>',
    ruler: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linejoin="round" aria-hidden="true"><path d="M3 15 15 3l6 6L9 21z"/><path d="m7 11 2 2M10 8l2 2M13 5l2 2"/></svg>',
    map: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" aria-hidden="true"><path d="M9 4 3 6v14l6-2 6 2 6-2V4l-6 2-6-2z"/><path d="M9 4v14M15 6v14"/></svg>',
    user: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="8" r="3.5"/><path d="M5 20c1.5-3.5 4-5 7-5s5.5 1.5 7 5"/></svg>',
    id: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><rect x="3.5" y="5" width="17" height="14" rx="2.5"/><circle cx="9" cy="11" r="2.2"/><path d="M5.8 16.2c.7-1.6 1.8-2.4 3.2-2.4s2.5.8 3.2 2.4"/><path d="M15.5 10h3M15.5 13.2h2"/></svg>',
    gear: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="3.2"/><path d="M19.4 15a1.7 1.7 0 0 0 .34 1.87l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.7 1.7 0 0 0-1.87-.34 1.7 1.7 0 0 0-1.03 1.56V21a2 2 0 1 1-4 0v-.09A1.7 1.7 0 0 0 8.9 19.3a1.7 1.7 0 0 0-1.87.34l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.7 1.7 0 0 0 .34-1.87 1.7 1.7 0 0 0-1.56-1.03H3a2 2 0 1 1 0-4h.09A1.7 1.7 0 0 0 4.7 8.9a1.7 1.7 0 0 0-.34-1.87l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.7 1.7 0 0 0 1.87.34H9.1a1.7 1.7 0 0 0 1.03-1.56V3a2 2 0 1 1 4 0v.09a1.7 1.7 0 0 0 1.03 1.56 1.7 1.7 0 0 0 1.87-.34l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.7 1.7 0 0 0-.34 1.87V9.1a1.7 1.7 0 0 0 1.56 1.03H21a2 2 0 1 1 0 4h-.09a1.7 1.7 0 0 0-1.51 1.03z"/></svg>'
  };
  function tab(href, ic, label, on) {
    return '<a class="it' + (on ? ' on' : '') + '" href="' + href + '">' + IC[ic] + '<span>' + label + '</span></a>';
  }
  var ITEMS = [
    ['index.html', 'home', 'الرئيسية', 'home'],
    ['tools.html', 'ruler', 'الأدوات', 'tools'],
    ['maps.html', 'map', 'الخرايط', 'maps'],
    ['sources.html', 'layers', 'المصادر', 'sources'],
    ['courses.html', 'book', 'الكورسات', 'courses'],
    ['about.html', 'user', 'عنّي', 'about'],
    ['settings.html', 'gear', 'الإعدادات', 'settings']
  ];
  var nav = '<nav class="bnav" aria-label="التنقل">' + ITEMS.map(function (it) {
    var on = P === it[3] || (it[3] === 'tools' && P === 'field');
    return '<a class="it' + (on ? ' on' : '') + '" href="' + it[0] + '" aria-label="' + it[2] + '">' + IC[it[1]] + '<span>' + it[2] + '</span></a>';
  }).join('') + '</nav>';
  document.body.insertAdjacentHTML('beforeend', nav);

  /* استجابة فورية عند أول لمسة + تحميل مسبق للصفحات */
  function prefetch(href) {
    try {
      if (!href || href.charAt(0) === '#' || document.querySelector('link[rel="prefetch"][href="' + href + '"]')) return;
      var l = document.createElement('link');
      l.rel = 'prefetch';
      l.href = href;
      document.head.appendChild(l);
    } catch (e) {}
  }
  function clearPress() {
    [].forEach.call(document.querySelectorAll('.bnav .press'), function (a) { a.classList.remove('press'); });
  }
  document.addEventListener('pointerdown', function (e) {
    var a = e.target && e.target.closest ? e.target.closest('.bnav a') : null;
    if (!a) return;
    clearPress();
    a.classList.add('press');
    prefetch(a.getAttribute('href'));
  }, { passive: true });
  document.addEventListener('pointerup', clearPress, { passive: true });
  document.addEventListener('pointercancel', clearPress, { passive: true });
  document.addEventListener('scroll', clearPress, { passive: true });
  (function idle(fn) {
    return window.requestIdleCallback ? window.requestIdleCallback(fn, { timeout: 2500 }) : setTimeout(fn, 1500);
  })(function () {
    [].forEach.call(document.querySelectorAll('.bnav a'), function (a) { prefetch(a.getAttribute('href')); });
  });
})();

/* تسجيل الـservice worker: تنقل فوري بين التابات (بيتجاهل نفسه لو مش http/https، زي داخل الـWebView بملفات محلية) */
(function () {
  try {
    if ('serviceWorker' in navigator && /^https?:$/.test(location.protocol)) {
      window.addEventListener('load', function () { navigator.serviceWorker.register('sw.js').catch(function () {}); });
    }
  } catch (e) {}
})();

/* إخفاء الشريط السفلي وزر الشات بوت لما الكيبورد يفتح (visualViewport) */
(function () {
  var vv = window.visualViewport;
  if (!vv) return;
  var root = document.documentElement;
  var THRESHOLD = 150;
  var base = Math.max(window.innerHeight || 0, vv.height || 0);
  var isOpen = false;
  var timer = 0;
  function kbHeight() {
    var h = window.innerHeight || 0;
    var vh = vv.height || h;
    var shrink = base - Math.min(h, vh);
    var pan = vv.offsetTop || 0;
    return Math.max(shrink, pan);
  }
  function apply() {
    var open = kbHeight() > THRESHOLD;
    if (open === isOpen) return;
    isOpen = open;
    if (open) { root.classList.add('kb-open'); } else { root.classList.remove('kb-open'); }
  }
  function schedule() {
    if (timer) return;
    timer = window.setTimeout(function () { timer = 0; apply(); }, 50);
  }
  function current() { return Math.max(window.innerHeight || 0, vv.height || 0); }
  window.addEventListener('orientationchange', function () { base = current(); schedule(); });
  window.addEventListener('resize', function () { if (current() > base) base = current(); schedule(); });
  vv.addEventListener('resize', schedule);
  vv.addEventListener('scroll', schedule);
  document.addEventListener('focusout', function () {
    window.setTimeout(function () {
      var a = document.activeElement;
      var typing = a && /^(INPUT|TEXTAREA|SELECT)$/.test(a.tagName);
      if (!typing && !(kbHeight() > THRESHOLD)) { isOpen = false; root.classList.remove('kb-open'); }
    }, 140);
  });
  apply();
})();

/* شاشة البداية جوه التطبيق: شعار + بلوك الحقوق والنسبة تحت */
(function () {
  try {
    if (!window.MasahaApp) return;
    if (sessionStorage.getItem('msh_splash')) return;
    sessionStorage.setItem('msh_splash', '1');
    var mark = '<svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"><circle cx="12" cy="12" r="9"/><path d="M12 3v3M12 18v3M3 12h3M18 12h3"/><path d="m15 9-2.2 5.2L9 15l2.2-5.2z"/></svg>';
    var el = document.createElement('div');
    el.id = 'masahaSplash';
    el.innerHTML = '<span class="sp-mark">' + mark + '</span>' +
      '<div class="sp-name">مساحة | GIS</div>' +
      '<div class="sp-sub">منصة مهندسي المساحة والطلاب</div>' +
      '<div class="sp-bot">' +
        '<span>مساحة | GIS</span>' +
        '<span>جميع الحقوق محفوظة © 2026</span>' +
        '<span>تصميم وتطوير وإشراف: المهندس/ سيف أحمد التهامي</span>' +
      '</div>';
    document.body.appendChild(el);
    window.setTimeout(function () {
      el.className = 'out';
      window.setTimeout(function () { if (el.parentNode) el.parentNode.removeChild(el); }, 420);
    }, 1400);
  } catch (e) {}
})();
