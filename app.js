/* مساحة | GIS — سلوك الصفحات */
(function () {
  function v(id) { var el = document.getElementById(id); return el ? Number(el.value) : NaN; }
  function set(id, html) { var el = document.getElementById(id); if (el) el.innerHTML = html; }
  function on(ids, fn) {
    ids.forEach(function (id) {
      var el = document.getElementById(id);
      if (el) { el.addEventListener('input', fn); el.addEventListener('change', fn); }
    });
  }

  /* فلتر الكورسات والمصادر */
  var fb = document.getElementById('filters');
  if (fb) {
    var cards = [].slice.call(document.querySelectorAll('.course'));
    var btns = [].slice.call(fb.querySelectorAll('.fbtn'));
    function match(c, f) {
      if (f === 'all') return true;
      if (f === 'cert') return c.getAttribute('data-cert') === '1' || !!c.querySelector('.tag.cert');
      if (f === 'youtube') return c.getAttribute('data-yt') === '1';
      if (c.getAttribute('data-type') === f) return true;
      return c.getAttribute('data-price') === f || c.getAttribute('data-lang') === f;
    }
    btns.forEach(function (b) {
      var f = b.getAttribute('data-f');
      var n = cards.filter(function (c) { return match(c, f); }).length;
      var cnt = b.querySelector('.cnt');
      if (cnt) cnt.textContent = n;
    });
    fb.addEventListener('click', function (e) {
      var b = e.target.closest ? e.target.closest('.fbtn') : null;
      if (!b) return;
      btns.forEach(function (x) { x.classList.remove('on'); });
      b.classList.add('on');
      var f = b.getAttribute('data-f');
      cards.forEach(function (c) { c.style.display = match(c, f) ? '' : 'none'; });
      [].forEach.call(document.querySelectorAll('.cgroup'), function (g) {
        var any = [].some.call(g.querySelectorAll('.course'), function (c) { return c.style.display !== 'none'; });
        g.style.display = any ? '' : 'none';
      });
    });
  }

  var C = window.Calc;
  if (!C) return;

  /* 1) مقياس الرسم */
  function scaleCalc() {
    if (!document.getElementById('scMap')) return;
    try {
      var r = C.scaleToGround(v('scMap'), v('scN'));
      set('scM', C.fmt(r.m, 2) + ' <small>م</small>');
      set('scKm', C.fmt(r.km, 4) + ' <small>كم</small>');
    } catch (e) { set('scM', '—'); set('scKm', '—'); }
    try {
      var b = C.mapDistanceFromGround(v('scGround'), v('scN2'));
      set('scCm', C.fmt(b.cm, 2) + ' <small>سم</small>');
    } catch (e) { set('scCm', '—'); }
    try {
      var s = C.scaleFromDistances(v('scMap2'), v('scGround2'));
      set('scNOut', '1 : ' + C.fmt(s.n, 0));
    } catch (e) { set('scNOut', '—'); }
  }

  /* 2) مساحة مضلع */
  var arBtn = document.getElementById('arCalc');
  function areaCalc() {
    if (!arBtn) return;
    var err = document.getElementById('arErr');
    err.style.display = 'none';
    try {
      var pts = C.parsePoints(document.getElementById('arPts').value);
      var r = C.polygon(pts);
      var a = C.convert(r.area, 'm2', C.AREA);
      set('arM2', C.fmt(r.area, 2) + ' <small>م²</small>');
      set('arFed', C.fmt(a.feddan, 3) + ' <small>فدان</small>');
      set('arHa', C.fmt(a.hectare, 3) + ' <small>هكتار</small>');
      set('arAcre', C.fmt(a.acre, 3) + ' <small>إيكر</small>');
      set('arPer', C.fmt(r.perimeter, 2) + ' <small>م</small>');
      set('arN', String(r.count));
      var bd = C.feddanBreakdown(r.area);
      set('arBreak', bd.feddan + ' فدان و ' + bd.qirat + ' قيراط و ' + C.fmt(bd.sahm, 2) + ' سهم');
      set('arCen', 'X ' + C.fmt(r.centroid.x, 2) + ' · Y ' + C.fmt(r.centroid.y, 2));
    } catch (e) {
      err.textContent = e.message;
      err.style.display = 'block';
    }
  }
  if (arBtn) {
    arBtn.addEventListener('click', areaCalc);
    document.getElementById('arPts').addEventListener('input', areaCalc);
    document.getElementById('arExample').addEventListener('click', function () {
      document.getElementById('arPts').value = '500000,3340000\n500090,3340000\n500120,3340045\n500040,3340065\n499985,3340020';
      areaCalc();
    });
    areaCalc();
  }

  /* 3) تصحيح الميل */
  function slopeCalc() {
    if (!document.getElementById('slH')) return;
    try {
      var s = C.slope(v('slH'), v('slV'));
      set('slD', C.fmt(s.slopeDistance, 2) + ' <small>م</small>');
      set('slA', C.fmt(s.angle, 2) + ' <small>°</small>');
      set('slP', C.fmt(s.percent, 2) + ' <small>%</small>');
      set('slC', C.fmt(s.correction, 3) + ' <small>م</small>');
    } catch (e) { ['slD', 'slA', 'slP', 'slC'].forEach(function (i) { set(i, '—'); }); }
    try {
      var f = C.fromSlopeDistance(v('slD2'), v('slA2'));
      set('slH2', C.fmt(f.horizontal, 2) + ' <small>م</small>');
      set('slV2', C.fmt(f.vertical, 2) + ' <small>م</small>');
    } catch (e) { set('slH2', '—'); set('slV2', '—'); }
  }

  /* 4) تحويل وحدات */
  var gEl = document.getElementById('unGroup');
  function unitsTable() {
    return (gEl && gEl.value === 'len') ? { t: C.LEN, l: C.LEN_LABEL } : { t: C.AREA, l: C.AREA_LABEL };
  }
  function fillFrom() {
    if (!gEl) return;
    var u = unitsTable(), sel = document.getElementById('unFrom'), cur = sel.value;
    sel.innerHTML = '';
    Object.keys(u.t).forEach(function (k) {
      var o = document.createElement('option');
      o.value = k; o.textContent = u.l[k];
      sel.appendChild(o);
    });
    if (cur && u.t[cur]) sel.value = cur;
    else sel.value = (gEl.value === 'len') ? 'm' : 'feddan';
  }
  function unitsCalc() {
    if (!gEl) return;
    var u = unitsTable(), from = document.getElementById('unFrom').value;
    var out = C.convert(v('unVal'), from, u.t);
    var box = document.getElementById('unOut');
    box.innerHTML = '';
    Object.keys(u.t).forEach(function (k) {
      if (k === from) return;
      var val = out[k];
      var d = document.createElement('div');
      d.className = 'u';
      d.innerHTML = '<span>' + u.l[k] + '</span><b>' + C.fmt(val, (val !== 0 && Math.abs(val) < 1) ? 6 : 2) + '</b>';
      box.appendChild(d);
    });
  }
  if (gEl) {
    fillFrom(); unitsCalc();
    gEl.addEventListener('change', function () { fillFrom(); unitsCalc(); });
    document.getElementById('unFrom').addEventListener('change', unitsCalc);
    document.getElementById('unVal').addEventListener('input', unitsCalc);
  }

  on(['scMap', 'scN', 'scGround', 'scN2', 'scMap2', 'scGround2'], scaleCalc);
  on(['slH', 'slV', 'slD2', 'slA2'], slopeCalc);
  scaleCalc();
  slopeCalc();
})();
