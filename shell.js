/* مساحة | GIS — shell: تبديل محتوى التابات بدون إعادة تحميل المستند
   نسخة 2: الصفحات بتتجهّز وتتحلل وقت الخمول، والضغط بيبدّل <main> جاهز فورًا،
   ولو الصفحة لسه مش جاهزة بيظهر هيكل تحميل (skeleton) بدل شاشة فاضية. */
(function () {
  var PAGES = { 'index.html': 1, 'tools.html': 1, 'maps.html': 1, 'courses.html': 1 };
  var HOOK = { 'tools.html': [], 'maps.html': ['maps', 'MasahaInit_worldmap'], 'courses.html': ['MasahaInit_courses'] };
  /* هوكات بتتنده في كل زيارة (العناصر جديدة كل مرة، فمفيش تكرار في المستمعين) */
  var ALWAYS = { 'tools.html': ['MasahaInit_toolsCalc', 'MasahaInit_toolsUI', 'MasahaInit_tools'], 'courses.html': ['MasahaInit_courseFilters'] };
  var cache = {}, loaded = {}, visited = {};

  function norm(href) { try { var u = new URL(href, location.href); return (u.pathname.split('/').pop() || 'index.html'); } catch (e) { return ''; } }

  function loadScript(src) {
    return new Promise(function (res) {
      if (loaded[src]) { res(); return; }
      loaded[src] = 1;
      var el = document.createElement('script');
      el.async = false; /* ترتيب التنفيذ زي ترتيب الصفحة */
      el.src = src; el.onload = res; el.onerror = res;
      document.body.appendChild(el);
    });
  }

  function prep(file) {
    if (cache[file] && cache[file].main) return Promise.resolve(cache[file]);
    return fetch(file, { credentials: 'same-origin' }).then(function (r) { return r.text(); }).then(function (html) {
      var doc = new DOMParser().parseFromString(html, 'text/html');
      var nm = doc.querySelector('main');
      if (!nm) return null;
      var el = document.importNode(nm, true);
      var scripts = [].map.call(doc.querySelectorAll('script[src]'), function (s) { return s.getAttribute('src'); });
      cache[file] = { doc: doc, main: el, scripts: scripts };
      return cache[file];
    }).catch(function () { return null; });
  }

  function haveScripts() {
    return [].map.call(document.querySelectorAll('script[src]'), function (s) { return s.getAttribute('src'); });
  }

  function warm() {
    var c = navigator.connection || {};
    if (c.saveData) return;
    if (c.effectiveType && /(^|-)2g$/.test(c.effectiveType)) return;
    var here = norm(location.href);
    Object.keys(PAGES).forEach(function (f) {
      if (f === here) return;
      prep(f).then(function (entry) {
        if (!entry) return;
        var have = haveScripts();
        var need = entry.scripts.filter(function (s) { return have.indexOf(s) < 0; });
        need.forEach(function (s) { loadScript(s); });
      });
    });
  }

  function skeleton() {
    var m = document.createElement('main');
    m.setAttribute('data-skeleton', '1');
    m.innerHTML = '<div class="wrap"><div class="sk-h"></div><div class="sk-p"></div>' +
      '<div class="sk-c"></div><div class="sk-c"></div><div class="sk-c"></div></div>';
    return m;
  }

  function callHook(file) {
    window.__hookCalls = (window.__hookCalls || 0) + 1;
    if (file === 'maps.html') { try { delete window.__wm; } catch (e) { window.__wm = null; } }
    (HOOK[file] || []).forEach(function (key) {
      var fn = (window.MasahaInit && window.MasahaInit[key]) || window[key];
      if (typeof fn === 'function') { try { fn(); } catch (e) { window.__hookErr = String(e).slice(0, 120); } }
    });
  }

  function markActive(file) {
    [].forEach.call(document.querySelectorAll('.bnav a'), function (a) {
      if (norm(a.getAttribute('href')) === file) a.classList.add('on'); else a.classList.remove('on');
    });
  }

  function apply(entry, file, url, push) {
    var T = (window.__shellT = { t0: performance.now() });
    var om = document.querySelector('main');
    if (!om) { location.href = url.href; return; }
    var fresh = entry.main.cloneNode(true);
    T.t_clone = performance.now();
    om.replaceWith(fresh);
    T.t_swap = performance.now();
    var dbody = entry.doc.body;
    if (dbody) document.body.setAttribute('data-page', dbody.getAttribute('data-page') || '');
    document.title = entry.doc.title;
    markActive(file);
    var firstVisit = !visited[file];
    visited[file] = 1;
    var have = haveScripts();
    var need = entry.scripts.filter(function (s) { return have.indexOf(s) < 0; });
    return Promise.all(need.map(loadScript)).then(function () {
      T.t_scripts = performance.now();
      T.need = need.length;
      if (!firstVisit) callHook(file);
      (ALWAYS[file] || []).forEach(function (key) {
        var fn = (window.MasahaInit && window.MasahaInit[key]) || window[key];
        if (typeof fn === 'function') { try { fn(); } catch (e) { window.__hookErr2 = String(e).slice(0, 120); } }
      });
      T.t_hook = performance.now();
      requestAnimationFrame(function () { T.t_frame = performance.now(); });
      markActive(file);
      if (push) history.pushState({ shell: 1 }, '', url.href);
      window.scrollTo(0, 0);
      try { if (window.MasahaLang && window.MasahaLang.get() === 'en') window.MasahaLang.set('en'); } catch (e) {}
      document.dispatchEvent(new CustomEvent('masaha:page', { detail: { page: file } }));
    });
  }

  function go(href, push) {
    var url = new URL(href, location.href);
    var file = norm(url.href);
    window.__shellGo = { t: performance.now(), hit: !!(cache[file] && cache[file].main) };
    var entry = cache[file];
    if (entry && entry.main) return apply(entry, file, url, push);
    var om = document.querySelector('main');
    if (om) { var sk = skeleton(); om.replaceWith(sk); markActive(file); }
    return prep(file).then(function (e) {
      if (!e) { location.href = url.href; return; }
      return apply(e, file, url, push);
    });
  }

  document.addEventListener('click', function (e) {
    var a = e.target.closest ? e.target.closest('a[href]') : null;
    if (!a) return;
    var href = a.getAttribute('href');
    if (!href || href.charAt(0) === '#' || (a.target && a.target !== '_self')) return;
    if (!PAGES[norm(href)]) return;
    e.preventDefault();
    go(a.href, true);
  }, true);

  window.addEventListener('popstate', function () { go(location.href, false); });

  if (document.readyState === 'complete') setTimeout(warm, 400);
  else window.addEventListener('load', function () { setTimeout(warm, 400); });

  window.MasahaShell = { go: go, markActive: markActive, prep: prep };
})();
