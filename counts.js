/* مساحة | GIS — أرقام الرئيسية بتتاخد من البيانات نفسها، مش من رقم ثابت */
(function () {
  function set(id, v) { var el = document.getElementById(id); if (el && v) el.textContent = String(v); }
  if (window.MG_COURSES && window.MG_COURSES.length) set('statCourses', window.MG_COURSES.length);
  fetch('tools.html', { cache: 'no-store' })
    .then(function (r) { return r.text(); })
    .then(function (h) {
      var n = new DOMParser().parseFromString(h, 'text/html').querySelectorAll('section.tool').length;
      if (n) set('statTools', n);
    })
    .catch(function () {});
  fetch('sources.js', { cache: 'no-store' })
    .then(function (r) { return r.text(); })
    .then(function (t) {
      var m = t.match(/MASAHA_SRC\s*=\s*(\[[\s\S]*\])\s*;?\s*$/);
      if (!m) return;
      var arr = JSON.parse(m[1]), n = 0;
      arr.forEach(function (c) { n += (c.items || []).length; });
      set('statSources', n);
    })
    .catch(function () {});
})();
