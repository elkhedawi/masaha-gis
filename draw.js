(function () {
  'use strict';
  var FEDDAN = 4200.83, QIRAT = FEDDAN / 24, SAHM = QIRAT / 24;
  function $(id) { return document.getElementById(id); }
  function n(v, d) { return v.toLocaleString('en-US', { minimumFractionDigits: d, maximumFractionDigits: d }); }
  function init() {
    var wm = window.__wm; if (!wm || !window.L) return;
    var map = wm.map, M = window.MGMaps, bar = $('drawBar'), out = $('drawOut');
    if (!bar || !out) return;
    var mode = 'pick', pts = [], layer = L.featureGroup().addTo(map), cur = null, rub = null, curLine = null;

    function dist(a, b) { return map.distance(a, b); }
    function length(p) { var s = 0; for (var i = 1; i < p.length; i++) s += dist(p[i - 1], p[i]); return s; }
    function area(p) {
      if (p.length < 3) return 0;
      var z = M.latLonToUTM(p[0].lat, p[0].lng).zone, same = true, q = p.map(function (c) {
        var u = M.latLonToUTM(c.lat, c.lng); if (u.zone !== z) same = false; return u;
      });
      var s = 0, i, j;
      if (same) {
        for (i = 0; i < q.length; i++) { j = (i + 1) % q.length; s += q[i].east * q[j].north - q[j].east * q[i].north; }
        return Math.abs(s) / 2;
      }
      var R = 6371007.2, r = Math.PI / 180;
      for (i = 0; i < p.length; i++) { j = (i + 1) % p.length; s += (p[j].lng - p[i].lng) * r * (2 + Math.sin(p[i].lat * r) + Math.sin(p[j].lat * r)); }
      return Math.abs(s * R * R / 2);
    }
    function lenTxt(m) { return n(m, 2) + ' م  |  ' + n(m / 1000, 3) + ' كم'; }
    function areaTxt(a) {
      var f = Math.floor(a / FEDDAN), r = a - f * FEDDAN, q = Math.floor(r / QIRAT), s = (r - q * QIRAT) / SAHM;
      return [['مساحة الشكل', n(a, 2) + ' م²'], ['بالفدان', n(a / FEDDAN, 4) + ' فدان'],
        ['فدان / قيراط / سهم', f + ' فدان ' + q + ' قيراط ' + n(s, 2) + ' سهم']];
    }
    function rows(a) { out.innerHTML = a.map(function (r) { return '<div class="res"><span>' + r[0] + '</span><b>' + r[1] + '</b></div>'; }).join(''); }
    function ptRows(c) {
      var u = M.latLonToUTM(c.lat, c.lng);
      return [['خط العرض (WGS84)', c.lat.toFixed(6) + '°'], ['خط الطول (WGS84)', c.lng.toFixed(6) + '°'],
        ['UTM', u.zone + u.hemisphere + '  E ' + n(u.east, 2) + '  N ' + n(u.north, 2)]];
    }
    var isArea = function () { return mode === 'polygon' || mode === 'marea'; };
    var meas = function () { return mode === 'mdist' || mode === 'marea'; };
    function style() { return meas() ? { color: '#3ddad7', weight: 3, dashArray: '8 6', fillOpacity: 0.15 } : { color: '#c8f751', weight: 3, fillOpacity: 0.2 }; }
    function render() {
      if (cur) { layer.removeLayer(cur); cur = null; }
      if (pts.length > 1) { cur = (isArea() && pts.length > 2 ? L.polygon(pts, style()) : L.polyline(pts, style())); layer.addLayer(cur); }
      var a = [];
      if (pts.length) a.push(['آخر نقطة', pts[pts.length - 1].lat.toFixed(6) + ', ' + pts[pts.length - 1].lng.toFixed(6)]);
      if (mode === 'line' || mode === 'mdist') a.push([mode === 'line' ? 'طول الخط' : 'المسافة الكلية', lenTxt(length(pts))]);
      if (isArea()) {
        if (pts.length >= 3) { a = a.concat(areaTxt(area(pts))); a.push(['المحيط', lenTxt(length(pts.concat([pts[0]])))]); }
        else a.push(['مساحة الشكل', 'حدّد 3 نقط على الأقل']);
      }
      if (a.length) rows(a);
    }
    var hints = { pick: 'اختار أداة، أو دوس على الخريطة تجيب إحداثيات أي نقطة.',
      point: 'دوس على الخريطة تحط نقطة وتشوف إحداثياتها WGS84 و UTM.',
      line: 'دوس لكل رأس في الخط. «تراجع» تشيل آخر نقطة، «إنهاء» تقفل الخط.',
      polygon: 'دوس لكل ركن في المضلع (3 أركان أو أكتر). المساحة بتتحدّث مع كل نقطة.',
      mdist: 'دوس على نقط المسار، والمسافة بتتحسب على طول.',
      marea: 'دوس على أركان القطعة، والمساحة بالمتر والفدان بتتحسب على طول.' };
    function setMode(m) {
      finish(); mode = m; wm.mode = m; pts = [];
      [].forEach.call(bar.querySelectorAll('[data-mode]'), function (b) { b.classList.toggle('on', b.getAttribute('data-mode') === m); });
      var h = $('mapHint'); if (h) h.textContent = hints[m];
      bar.querySelector('[data-act=undo]').disabled = bar.querySelector('[data-act=done]').disabled = (m === 'pick' || m === 'point');
      map.getContainer().style.cursor = m === 'pick' ? '' : 'crosshair';
    }
    function finish() {
      if (rub) { layer.removeLayer(rub); rub = null; }
      if (cur && pts.length > 1) {
        if (meas()) { /* keep only the latest measurement */ }
        cur = null;
      }
      pts = [];
    }
    map.on('click', function (e) {
      if (mode === 'pick') return;
      if (mode === 'point') {
        var mk = L.circleMarker(e.latlng, { radius: 9, color: '#c8f751', weight: 3, fillColor: '#c8f751', fillOpacity: 0.5 }).addTo(layer);
        mk.bindTooltip(String(layer.getLayers().filter(function (x) { return x instanceof L.CircleMarker; }).length), { permanent: true, direction: 'top' });
        rows(ptRows(e.latlng)); return;
      }
      if (meas() && !pts.length) { /* new measurement replaces the previous one */
        layer.eachLayer(function (l) { if (l.options && l.options.dashArray) layer.removeLayer(l); });
      }
      pts.push(e.latlng);
      L.circleMarker(e.latlng, { radius: 6, color: meas() ? '#3ddad7' : '#c8f751', weight: 2, fillOpacity: 1, fillColor: '#0b1017' }).addTo(layer)
        .options.dashArray = meas() ? '1' : null;
      render();
    });
    bar.addEventListener('click', function (ev) {
      var b = ev.target.closest('button'); if (!b) return;
      if (b.getAttribute('data-mode')) { setMode(b.getAttribute('data-mode')); return; }
      var act = b.getAttribute('data-act');
      if (act === 'clear') { layer.clearLayers(); cur = null; pts = []; out.innerHTML = ''; var h = $('mapHint'); if (h) h.textContent = 'اتمسح كل اللي اترسم.'; }
      if (act === 'undo') {
        if (pts.length) {
          pts.pop(); var ms = layer.getLayers().filter(function (x) { return x instanceof L.CircleMarker; });
          if (ms.length) layer.removeLayer(ms[ms.length - 1]);
          if (!pts.length && cur) { layer.removeLayer(cur); cur = null; out.innerHTML = ''; } else render();
        }
      }
      if (act === 'done') { pts = []; cur = null; var h2 = $('mapHint'); if (h2) h2.textContent = 'اتقفل. دوس تاني تبدأ رسم جديد، أو «مسح الكل».'; }
    });
    setMode('pick');
  }
  window.addEventListener('load', function () { setTimeout(init, 400); });
})();
