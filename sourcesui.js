(function () {
  var D = window.MASAHA_SRC || [], root = document.getElementById('srcApp');
  if (!root || !D.length) return;
  function lang() { var l = ''; try { l = localStorage.getItem('masaha.lang') || ''; } catch (e) {} return l === 'en' ? 'en' : 'ar'; }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  var q = '';
  var T = { ar: { ph: 'ابحث في المصادر…', n: 'مصدر', none: 'مفيش نتائج للبحث ده.', total: 'إجمالي المصادر:', part: 'مجاني جزئياً' },
            en: { ph: 'Search sources…', n: 'sources', none: 'No results for that search.', total: 'Total sources:', part: 'Freemium' } };
  var total = 0; D.forEach(function (c) { total += c.items.length; });
  function render() {
    var L = lang(), t = T[L], nq = q.trim().toLowerCase(), html = '', shown = 0;
    D.forEach(function (c, ci) {
      var rows = c.items.filter(function (it) {
        return !nq || (it[0] + ' ' + it[2] + ' ' + it[3]).toLowerCase().indexOf(nq) > -1;
      });
      if (!rows.length) return;
      shown += rows.length;
      html += '<details class="srcd"' + (nq ? ' open' : '') + '><summary><span>' + esc(L === 'en' ? c.en : c.ar) + '</span><em>' + rows.length + '</em></summary>' +
        rows.map(function (it) {
          return '<a class="src" href="' + esc(it[1]) + '" target="_blank" rel="noopener"><b dir="ltr">' + esc(it[0]) + '</b>' + (it[4] ? '<i class="srcpart">' + t.part + '</i>' : '') + '<span>' + esc(L === 'en' ? it[3] : it[2]) + '</span></a>';
        }).join('') + '</details>';
    });
    if (!shown) html = '<p class="srcnone">' + t.none + '</p>';
    document.getElementById('srcList').innerHTML = html;
    var ph = document.getElementById('srcQ'); if (ph) ph.placeholder = t.ph;
    var tt = document.getElementById('srcTotal'); if (tt) tt.textContent = t.total + ' ' + total;
  }
  root.innerHTML = '<input id="srcQ" class="srcq" type="search" autocomplete="off"><p class="srcnote" id="srcTotal"></p><div id="srcList"></div>';
  document.getElementById('srcQ').addEventListener('input', function (e) { q = e.target.value; render(); });
  window.addEventListener('masaha-lang', render);
  render();
})();
