/* مساحة | GIS — shell: تبديل محتوى التابات بدون إعادة تحميل المستند */
(function () {
  var PAGES = { 'index.html': 1, 'tools.html': 1, 'maps.html': 1 };
  var HOOK = { 'tools.html': ['MasahaInit_tools'], 'maps.html': ['maps', 'MasahaInit_worldmap'] };
  var loaded = {}, visited = {};
  function norm(href) { try { var u = new URL(href, location.href); return (u.pathname.split('/').pop() || 'index.html'); } catch (e) { return ''; } }
  function loadScript(src) {
    return new Promise(function (res) {
      if (loaded[src]) { res(); return; }
      loaded[src] = 1;
      var el = document.createElement('script');
      el.src = src; el.onload = res; el.onerror = res;
      document.body.appendChild(el);
    });
  }
  function ensureScripts(doc) {
    var have = [].map.call(document.querySelectorAll('script[src]'), function (s) { return s.getAttribute('src'); });
    var need = [].map.call(doc.querySelectorAll('script[src]'), function (s) { return s.getAttribute('src'); })
      .filter(function (s) { return have.indexOf(s) < 0; });
    return need.reduce(function (p, src) { return p.then(function () { return loadScript(src); }); }, Promise.resolve());
  }
  function callHook(file) {
    window.__hookCalls = (window.__hookCalls||0)+1;
    if (file === 'maps.html') { try { delete window.__wm; } catch (e) { window.__wm = null; } }
    var keys = HOOK[file] || [];
    keys.forEach(function (key) {
      var fn = (window.MasahaInit && window.MasahaInit[key]) || window[key];
      if (typeof fn === 'function') { try { fn(); } catch (e) { window.__hookErr = String(e).slice(0,120); } }
    });
  }
  function markActive(file) {
    [].forEach.call(document.querySelectorAll('.bnav a'), function (a) {
      if (norm(a.getAttribute('href')) === file) a.classList.add('on'); else a.classList.remove('on');
    });
  }
  function go(href, push) {
    var url = new URL(href, location.href);
    var file = norm(url.href);
    return fetch(url.href, { credentials: 'same-origin' }).then(function (r) { return r.text(); }).then(function (html) {
      var doc = new DOMParser().parseFromString(html, 'text/html');
      var nm = doc.querySelector('main'), om = document.querySelector('main');
      if (!nm || !om) { location.href = url.href; return; }
      om.replaceWith(document.importNode(nm, true));
      document.body.setAttribute('data-page', doc.body.getAttribute('data-page') || '');
      document.documentElement.className = doc.documentElement.className;
      document.title = doc.title;
      markActive(file);
      var firstVisit = !visited[file];
      visited[file] = 1;
      return ensureScripts(doc).then(function () {
        if (!firstVisit) callHook(file);
        markActive(file);
        if (push) history.pushState({ shell: 1 }, '', url.href);
        window.scrollTo(0, 0);
        try { if (window.MasahaLang && window.MasahaLang.get() === 'en') window.MasahaLang.set('en'); } catch (e) {}
        document.dispatchEvent(new CustomEvent('masaha:page', { detail: { page: file } }));
      });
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
  window.MasahaShell = { go: go, markActive: markActive };
})();
