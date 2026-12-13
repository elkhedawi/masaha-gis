/* مساحة | GIS — أدوات إضافية: المسافة والسمت، محول الإحداثيات، المساحات والمحيط، المقطعات، الرفع الميداني */
(function () {
  var C = window.Calc || {};
  function fmt(n, d) { var K = window.Calc || C; return K.fmt ? K.fmt(n, d) : String(n); }
  function t(s) { return window.__t ? window.__t(s) : s; }
  function el(id) { return document.getElementById(id); }
  function num(id) { var e = el(id); if (!e) return NaN; var v = String(e.value || '').replace(/[٠-٩]/g, function (d) { return String(d.charCodeAt(0) - 1632); }).trim(); return v === '' ? NaN : Number(v); }
  function err(id, msg) { var e = el(id); if (e) { e.textContent = msg || ''; e.hidden = !msg; } }
  function setText(id, v) { var e = el(id); if (e) e.textContent = v; }

  function dms(deg, secDigits) {
    var s = deg < 0 ? -1 : 1, a = Math.abs(deg);
    var d = Math.floor(a), m = Math.floor((a - d) * 60), sec = (a - d - m / 60) * 3600;
    var sd = secDigits === undefined ? 1 : secDigits;
    if (Number(sec.toFixed(sd)) >= 60) { sec = 0; m += 1; }
    if (m >= 60) { m = 0; d += 1; }
    return (s < 0 ? '-' : '') + d + '° ' + m + '′ ' + sec.toFixed(sd) + '″';
  }
  function quadrant(az) {
    var a = ((az % 360) + 360) % 360;
    if (a <= 90) return 'N ' + a.toFixed(2) + '° E';
    if (a <= 180) return 'S ' + (180 - a).toFixed(2) + '° E';
    if (a <= 270) return 'S ' + (a - 180).toFixed(2) + '° W';
    return 'N ' + (360 - a).toFixed(2) + '° W';
  }

  /* ---------- 1) المسافة والسمت ---------- */
  function runDist() {
    var x1 = num('dX1'), y1 = num('dY1'), x2 = num('dX2'), y2 = num('dY2');
    if ([x1, y1, x2, y2].some(function (v) { return !isFinite(v); })) { err('dErr', t('اكتب الإحداثيات الأربعة (E و N للنقطتين)')); return; }
    err('dErr', t(''));
    var dE = x2 - x1, dN = y2 - y1;
    var dist = Math.sqrt(dE * dE + dN * dN);
    if (!dist) { err('dErr', t('النقطتين فوق بعض — المسافة صفر')); return; }
    var az = (Math.atan2(dE, dN) * 180 / Math.PI + 360) % 360;
    var back = (az + 180) % 360;
    setText('dDist', fmt(dist, 3) + ' ' + t('م'));
    setText('dDE', fmt(dE, 3) + ' ' + t('م'));
    setText('dDN', fmt(dN, 3) + ' ' + t('م'));
    setText('dAz', fmt(az, 4) + '°');
    setText('dDms', dms(az));
    setText('dBack', fmt(back, 4) + '° (' + dms(back) + ')');
    setText('dQuad', quadrant(az));
  }

  /* ---------- 2) محول الإحداثيات ---------- */
  function parseDms(txt) {
    var t = String(txt || '').trim();
    if (!t) return NaN;
    var hemi = /[NSEWنقجغ]/i.exec(t);
    var nums = t.replace(/[°º:′'\"″]/g, ' ').match(/-?\d+(\.\d+)?/g);
    if (!nums || !nums.length) return NaN;
    var v = Math.abs(Number(nums[0])) + (nums[1] ? Number(nums[1]) / 60 : 0) + (nums[2] ? Number(nums[2]) / 3600 : 0);
    if (Number(nums[0]) < 0 || /^-/.test(t)) v = -v;
    if (hemi && /[SWسغ]/i.test(hemi[0])) v = -Math.abs(v);
    return v;
  }
  function runCoord() {
    var mode = (el('cvMode') || {}).value || 'dd2dms';
    var lat = el('cvLat') ? el('cvLat').value : '';
    var lon = el('cvLon') ? el('cvLon').value : '';
    var la = mode === 'dd2dms' ? Number(String(lat).trim()) : parseDms(lat);
    var lo = mode === 'dd2dms' ? Number(String(lon).trim()) : parseDms(lon);
    if (!isFinite(la) || !isFinite(lo)) { err('cvErr', mode === 'dd2dms' ? 'اكتب خط العرض وخط الطول بالأرقام العشرية' : 'اكتب خط العرض وخط الطول بصيغة درجات دقائق ثواني'); return; }
    if (la < -90 || la > 90) { err('cvErr', t('خط العرض لازم يكون بين -90 و 90')); return; }
    if (lo < -180 || lo > 180) { err('cvErr', t('خط الطول لازم يكون بين -180 و 180')); return; }
    err('cvErr', t(''));
    setText('cvDD', la.toFixed(6) + ' , ' + lo.toFixed(6));
    setText('cvDMS', dms(la) + ' , ' + dms(lo));
    setText('cvHem', Math.abs(la).toFixed(6) + '° ' + (la >= 0 ? 'N' : 'S') + ' , ' + Math.abs(lo).toFixed(6) + '° ' + (lo >= 0 ? 'E' : 'W'));
  }

  /* ---------- 3) المساحات والمحيط ---------- */
  var SHAPES = {
    rect: [{ id: 'shA', ar: 'الطول (م)', en: 'Length (m)', v: 20 }, { id: 'shB', ar: 'العرض (م)', en: 'Width (m)', v: 12 }],
    square: [{ id: 'shA', ar: 'طول الضلع (م)', en: 'Side (m)', v: 15 }],
    circle: [{ id: 'shA', ar: 'نصف القطر (م)', en: 'Radius (m)', v: 10 }],
    tri: [{ id: 'shA', ar: 'الضلع الأول (م)', en: 'Side A (m)', v: 3 }, { id: 'shB', ar: 'الضلع التاني (م)', en: 'Side B (m)', v: 4 }, { id: 'shC', ar: 'الضلع التالت (م)', en: 'Side C (m)', v: 5 }],
    trap: [{ id: 'shA', ar: 'القاعدة الكبيرة (م)', en: 'Long base (m)', v: 24 }, { id: 'shB', ar: 'القاعدة الصغيرة (م)', en: 'Short base (m)', v: 16 }, { id: 'shC', ar: 'الارتفاع (م)', en: 'Height (m)', v: 10 }]
  };
  function buildShapeFields() {
    var kind = (el('shKind') || {}).value || 'rect';
    var box = el('shFields');
    if (!box) return;
    box.innerHTML = SHAPES[kind].map(function (f) {
      return '<label class="f"><span>' + t(f.ar) + '</span><input id="' + f.id + '" type="number" step="any" inputmode="decimal" value="' + f.v + '"></label>';
    }).join('');
  }
  function runShapes() {
    var kind = (el('shKind') || {}).value || 'rect';
    var a = num('shA'), b = num('shB'), c = num('shC');
    var need = SHAPES[kind].length;
    var vals = [a, b, c].slice(0, need);
    if (vals.some(function (v) { return !isFinite(v) || v <= 0; })) { err('shErr', t('كل الأرقام لازم تكون أكبر من صفر')); return; }
    var area = 0, per = 0;
    if (kind === 'rect') { area = a * b; per = 2 * (a + b); }
    else if (kind === 'square') { area = a * a; per = 4 * a; }
    else if (kind === 'circle') { area = Math.PI * a * a; per = 2 * Math.PI * a; }
    else if (kind === 'tri') {
      if (a + b <= c || a + c <= b || b + c <= a) { err('shErr', t('الأضلاع دي مش بتكوّن مثلث (مجموع أي ضلعين لازم يكون أكبر من التالت)')); return; }
      var s = (a + b + c) / 2;
      area = Math.sqrt(s * (s - a) * (s - b) * (s - c)); per = a + b + c;
    } else if (kind === 'trap') { area = (a + b) / 2 * c; per = 0; }
    err('shErr', t(''));
    setText('shArea', fmt(area, 3) + ' ' + t('م²'));
    if (C.feddanBreakdown) { var bd = C.feddanBreakdown(area);
      setText('shFed', bd.feddan + ' ' + t('فدان') + ' · ' + bd.qirat + ' ' + t('قيراط') + ' · ' + fmt(bd.sahm, 2) + ' ' + t('سهم'));
    } else { setText('shFed', fmt(area / (C.FEDDAN || 4200.83), 3) + ' ' + t('فدان')); }
    setText('shPer', per ? fmt(per, 3) + ' ' + t('م') : '—');
  }

  /* ---------- 4) المقطعات ---------- */
  function parseSection(text) {
    var rows = [];
    String(text || '').split(/\r?\n/).forEach(function (line) {
      var t = line.trim();
      if (!t) return;
      var p = t.split(/[\s,;\t]+/).filter(function (x) { return x !== ''; });
      if (p.length < 2) throw new Error(t('كل سطر لازم يكون: المسافة الجانبية, المنسوب'));
      var o = Number(p[0].replace(/[٠-٩]/g, function (d) { return String(d.charCodeAt(0) - 1632); }));
      var h = Number(p[1].replace(/[٠-٩]/g, function (d) { return String(d.charCodeAt(0) - 1632); }));
      if (!isFinite(o) || !isFinite(h)) throw new Error(t('فيه قيمة مش رقم في سطر') + ': ' + t);
      rows.push({ o: o, h: h });
    });
    if (rows.length < 2) throw new Error(t('محتاج نقطتين على الأقل للمقطع'));
    rows.sort(function (a, b) { return a.o - b.o; });
    return rows;
  }
  function sectionArea(rows) {
    var minH = Math.min.apply(null, rows.map(function (r) { return r.h; }));
    var area = 0;
    for (var i = 1; i < rows.length; i++) {
      var w = rows[i].o - rows[i - 1].o;
      var h1 = rows[i - 1].h - minH, h2 = rows[i].h - minH;
      area += (h1 + h2) / 2 * w;
    }
    return { area: Math.abs(area), width: Math.abs(rows[rows.length - 1].o - rows[0].o), min: minH, max: Math.max.apply(null, rows.map(function (r) { return r.h; })) };
  }
  function runSection() {
    var a1 = null, a2 = null;
    try { a1 = sectionArea(parseSection((el('sxP1') || {}).value)); } catch (e) { err('sxErr', e.message); return; }
    var p2 = ((el('sxP2') || {}).value || '').trim();
    if (p2) { try { a2 = sectionArea(parseSection(p2)); } catch (e) { err('sxErr', 'المقطع التاني: ' + e.message); return; } }
    var L = num('sxL');
    if (p2 && (!isFinite(L) || L <= 0)) { err('sxErr', t('اكتب المسافة بين المقطعين بالمتر عشان يتحسب الحجم')); return; }
    err('sxErr', t(''));
    setText('sxA1', fmt(a1.area, 3) + ' ' + t('م²'));
    setText('sxW1', fmt(a1.width, 2) + ' ' + t('م'));
    setText('sxLv', fmt(a1.min, 3) + ' → ' + fmt(a1.max, 3) + ' ' + t('م'));
    setText('sxA2', a2 ? fmt(a2.area, 3) + ' ' + t('م²') : '—');
    setText('sxVol', a2 && isFinite(L) ? fmt((a1.area + a2.area) / 2 * L, 3) + ' ' + t('م³') : '—');
  }

  /* ---------- 5) الرفع الميداني ---------- */
  function runLevel() {
    var raw = ((el('lvRows') || {}).value || '').trim();
    if (!raw) { err('lvErr', t('اكتب قراءات الرفع: كل سطر (BS, IS, FS) ولو مفيش قراءة سيب الخانة فاضية')); return; }
    var lines = raw.split(/\r?\n/).filter(function (l) { return l.trim() !== ''; });
    var rows = [], rl = null, hi = null, sumBS = 0, sumFS = 0, first = null;
    for (var i = 0; i < lines.length; i++) {
      var p = lines[i].indexOf(',') >= 0
        ? lines[i].split(',').map(function (x) { return x.trim(); })
        : lines[i].trim().split(/\s+/);
      var bs = p[0] && p[0].trim() !== '' ? Number(p[0]) : NaN;
      var is_ = p[1] && p[1].trim() !== '' ? Number(p[1]) : NaN;
      var fs = p[2] && p[2].trim() !== '' ? Number(p[2]) : NaN;
      if ((p[0] && p[0].trim() !== '' && !isFinite(bs)) || (p[1] && p[1].trim() !== '' && !isFinite(is_)) || (p[2] && p[2].trim() !== '' && !isFinite(fs))) {
        err('lvErr', 'فيه قراءة مش رقم في السطر رقم ' + (i + 1)); return;
      }
      if (i === 0) {
        if (!isFinite(bs)) { err('lvErr', t('السطر الأول لازم يكون قراءة Backsight (BS)')); return; }
        rl = 0; first = 0;
      }
      // FS الأول (منسوب النقطة) وبعده BS (منسوب الجهاز الجديد) لو الاتنين في نفس السطر
      if (isFinite(fs)) { if (hi === null) { err('lvErr', t('مفيش Backsight قبل السطر رقم ') + (i + 1)); return; } rl = hi - fs; sumFS += fs; }
      else if (isFinite(is_)) { if (hi === null) { err('lvErr', t('مفيش Backsight قبل السطر رقم ') + (i + 1)); return; } rl = hi - is_; }
      if (isFinite(bs)) { hi = rl + bs; sumBS += bs; }
      rows.push({ n: i + 1, bs: isFinite(bs) ? bs : null, is: isFinite(is_) ? is_ : null, fs: isFinite(fs) ? fs : null, hi: hi, rl: rl });
    }
    var last = rows[rows.length - 1].rl;
    var diff = sumBS - sumFS;
    var check = Math.abs(diff - (last - first)) < 0.005;
    var host = el('lvOut');
    if (host) {
      host.innerHTML = '<table class="lvt"><thead><tr><th>#</th><th>BS</th><th>IS</th><th>FS</th><th>HI</th><th>RL</th></tr></thead><tbody>' +
        rows.map(function (r) {
          return '<tr><td>' + r.n + '</td><td>' + (r.bs === null ? '' : fmt(r.bs, 3)) + '</td><td>' + (r.is === null ? '' : fmt(r.is, 3)) + '</td><td>' +
            (r.fs === null ? '' : fmt(r.fs, 3)) + '</td><td>' + fmt(r.hi, 3) + '</td><td>' + fmt(r.rl, 3) + '</td></tr>';
        }).join('') + '</tbody></table>';
    }
    err('lvErr', t(''));
    setText('lvSum', 'ΣBS = ' + fmt(sumBS, 3) + ' · ΣFS = ' + fmt(sumFS, 3) + ' · ' + t('الفرق') + ' = ' + fmt(diff, 3));
    setText('lvChk', check ? t('الضبط الحسابي مطابق ✓') : t('فيه فرق في الضبط — راجع القراءات'));
  }

  function ready(fn) { if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', fn); else fn(); }
  ready(window.MasahaInit_tools = function () {
    C = window.Calc || C; /* لو السكربتات اتحمّلت بترتيب مختلف */
    var pairs = [['dGo', runDist], ['cvGo', runCoord], ['shGo', runShapes], ['sxGo', runSection], ['lvGo', runLevel]];
    pairs.forEach(function (p) { var b = el(p[0]); if (b) b.addEventListener('click', p[1]); });
    var kind = el('shKind');
    if (kind) { buildShapeFields(); kind.addEventListener('change', function () { buildShapeFields(); runShapes(); }); }
  });
})();
