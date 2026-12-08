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
})();
