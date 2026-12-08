/* مساحة | GIS — شريط تنقل سفلي: الرئيسية، الكورسات، [الأدوات]، المصادر، الخرايط + قائمة المزيد */
(function () {
  var P = document.body.getAttribute('data-page') || '';
  var IC = {
    home: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" aria-hidden="true"><path d="M4 11l8-7 8 7v9a1 1 0 0 1-1 1h-4v-6H9v6H5a1 1 0 0 1-1-1z"/></svg>',
    book: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" aria-hidden="true"><path d="M4 5a2 2 0 0 1 2-2h13v18H6a2 2 0 0 1-2-2z"/><path d="M8 7h7M8 11h7"/></svg>',
    layers: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" aria-hidden="true"><path d="M12 3 3 7.5 12 12l9-4.5z"/><path d="m3 12 9 4.5 9-4.5"/><path d="m3 16.5 9 4.5 9-4.5"/></svg>',
    ruler: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linejoin="round" aria-hidden="true"><path d="M3 15 15 3l6 6L9 21z"/><path d="m7 11 2 2M10 8l2 2M13 5l2 2"/></svg>',
    map: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" aria-hidden="true"><path d="M9 4 3 6v14l6-2 6 2 6-2V4l-6 2-6-2z"/><path d="M9 4v14M15 6v14"/></svg>',
    bot: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="4" y="8" width="16" height="12" rx="4"/><path d="M12 4v4M8.5 13.5h.01M15.5 13.5h.01M9.5 17h5"/></svg>',
    user: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="8" r="3.5"/><path d="M5 20c1.5-3.5 4-5 7-5s5.5 1.5 7 5"/></svg>',
    gear: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="3.2"/><path d="M19.4 15a1.7 1.7 0 0 0 .34 1.87l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.7 1.7 0 0 0-1.87-.34 1.7 1.7 0 0 0-1.03 1.56V21a2 2 0 1 1-4 0v-.09A1.7 1.7 0 0 0 8.9 19.3a1.7 1.7 0 0 0-1.87.34l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.7 1.7 0 0 0 .34-1.87 1.7 1.7 0 0 0-1.56-1.03H3a2 2 0 1 1 0-4h.09A1.7 1.7 0 0 0 4.7 8.9a1.7 1.7 0 0 0-.34-1.87l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.7 1.7 0 0 0 1.87.34H9.1a1.7 1.7 0 0 0 1.03-1.56V3a2 2 0 1 1 4 0v.09a1.7 1.7 0 0 0 1.03 1.56 1.7 1.7 0 0 0 1.87-.34l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.7 1.7 0 0 0-.34 1.87V9.1a1.7 1.7 0 0 0 1.56 1.03H21a2 2 0 1 1 0 4h-.09a1.7 1.7 0 0 0-1.51 1.03z"/></svg>'
  };
  function tab(href, ic, label, on) {
    return '<a class="it' + (on ? ' on' : '') + '" href="' + href + '">' + IC[ic] + '<span>' + label + '</span></a>';
  }
  var nav = '<nav class="bnav" aria-label="التنقل">' +
    tab('index.html', 'home', 'الرئيسية', P === 'home') +
    tab('courses.html', 'book', 'الكورسات', P === 'courses') +
    '<a class="fabc" href="tools.html" aria-label="الأدوات"><span class="ring">' + IC.ruler + '</span><span>الأدوات</span></a>' +
    tab('sources.html', 'layers', 'المصادر', P === 'sources') +
    tab('maps.html', 'map', 'الخرايط', P === 'maps') +
    '</nav>';
  document.body.insertAdjacentHTML('beforeend', nav);

  var sheet = null;
  function build() {
    if (sheet) return sheet;
    var rows = [
      ['maps.html', 'map', 'الخرايط'],
      ['bot.html', 'bot', 'البوت'],
      ['about.html', 'user', 'عنّي'],
      ['settings.html', 'gear', 'الإعدادات']
    ];
    var html = '<div class="msheet" id="msheet" hidden><div class="mbg"></div><div class="mpanel">' +
      '<div class="mhd"><b>المزيد</b><span>باقي أقسام المنصة</span></div>' +
      rows.map(function (r) {
        return '<a class="mrow" href="' + r[0] + '"><span class="mi">' + IC[r[1]] + '</span><span class="mt">' + r[2] + '</span><span class="mc">‹</span></a>';
      }).join('') + '</div></div>';
    document.body.insertAdjacentHTML('beforeend', html);
    sheet = document.getElementById('msheet');
    sheet.querySelector('.mbg').addEventListener('click', function () { show(false); });
    return sheet;
  }
  function show(on) {
    var s = build();
    s.hidden = !on;
    document.documentElement.style.overflow = on ? 'hidden' : '';
  }
  var hc = document.querySelector('.hctl');
  if (hc) {
    var b = document.createElement('button');
    b.className = 'hbtn hmenu';
    b.type = 'button';
    b.id = 'hmenuBtn';
    b.setAttribute('data-notr', '1');
    b.setAttribute('aria-label', 'المزيد');
    b.innerHTML = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M5 7h14M5 12h14M5 17h14"/></svg>';
    hc.insertBefore(b, hc.firstChild);
    b.addEventListener('click', function () { show(true); });
  }
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && sheet && !sheet.hidden) show(false);
  });
})();
