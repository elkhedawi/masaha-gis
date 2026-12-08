/* حسابات المساحة — دوال خالصة، تُختبر من tests/calc.test.js */
(function (root) {
  var FEDDAN = 4200.8333;          // الفدان المصري بالمتر المربع
  var QIRAT = FEDDAN / 24;         // القيراط
  var SAHM = QIRAT / 24;           // السهم

  var LEN = { mm: 0.001, cm: 0.01, m: 1, km: 1000, ft: 0.3048, yd: 0.9144, mile: 1609.344, qasaba: 3.55 };
  var LEN_LABEL = { mm: 'مليمتر', cm: 'سنتيمتر', m: 'متر', km: 'كيلومتر', ft: 'قدم', yd: 'ياردة', mile: 'ميل', qasaba: 'قصبة' };

  var AREA = { m2: 1, km2: 1e6, feddan: FEDDAN, qirat: QIRAT, sahm: SAHM, hectare: 1e4, acre: 4046.8564224 };
  var AREA_LABEL = { m2: 'متر مربع', km2: 'كيلومتر مربع', feddan: 'فدان', qirat: 'قيراط', sahm: 'سهم', hectare: 'هكتار', acre: 'إيكر' };

  /* 1) مقياس الرسم */
  function scaleToGround(mapCm, n) {
    mapCm = Number(mapCm); n = Number(n);
    if (!isFinite(mapCm) || !isFinite(n) || n <= 0) throw new Error('اكتب مسافة صحيحة ومقياس أكبر من صفر');
    var cm = mapCm * n;
    return { cm: cm, m: cm / 100, km: cm / 100000 };
  }
  function mapDistanceFromGround(groundM, n) {
    groundM = Number(groundM); n = Number(n);
    if (!isFinite(groundM) || !isFinite(n) || n <= 0) throw new Error('اكتب مسافة صحيحة ومقياس أكبر من صفر');
    var cm = groundM * 100 / n;
    return { cm: cm, mm: cm * 10 };
  }
  function scaleFromDistances(mapCm, groundM) {
    mapCm = Number(mapCm); groundM = Number(groundM);
    if (!(mapCm > 0) || !(groundM > 0)) throw new Error('المسافتين لازم يكونوا أكبر من صفر');
    return { n: groundM * 100 / mapCm };
  }

  /* 2) مساحة مضلع من إحداثيات */
  function parsePoints(text) {
    var pts = [];
    String(text).split(/\r?\n/).forEach(function (line) {
      var l = line.split('#')[0].trim();
      if (!l) return;
      var parts = l.split(/[\s,;\t]+/).filter(function (s) { return s !== ''; });
      if (parts.length < 2) return;
      var x = Number(parts[0].replace(/[٠-٩]/g, function (d) { return String(d.charCodeAt(0) - 1632); }));
      var y = Number(parts[1].replace(/[٠-٩]/g, function (d) { return String(d.charCodeAt(0) - 1632); }));
      if (!isFinite(x) || !isFinite(y)) return;
      pts.push({ x: x, y: y });
    });
    // لو أول نقطة = آخر نقطة (مضلع مقفول)، نشيل التكرار
    if (pts.length > 3) {
      var a = pts[0], b = pts[pts.length - 1];
      if (Math.abs(a.x - b.x) < 1e-9 && Math.abs(a.y - b.y) < 1e-9) pts.pop();
    }
    return pts;
  }
  function polygon(pts) {
    if (!pts || pts.length < 3) throw new Error('محتاج 3 نقاط على الأقل');
    var n = pts.length, s = 0, per = 0, cx = 0, cy = 0;
    for (var i = 0; i < n; i++) {
      var p = pts[i], q = pts[(i + 1) % n];
      s += p.x * q.y - q.x * p.y;
      per += Math.hypot(q.x - p.x, q.y - p.y);
    }
    var area = Math.abs(s) / 2;
    if (area > 1e-9) {
      cx = 0; cy = 0;
      for (var j = 0; j < n; j++) {
        var p1 = pts[j], p2 = pts[(j + 1) % n];
        var cr = p1.x * p2.y - p2.x * p1.y;
        cx += (p1.x + p2.x) * cr;
        cy += (p1.y + p2.y) * cr;
      }
      cx = cx / (6 * (s / 2));
      cy = cy / (6 * (s / 2));
    } else {
      pts.forEach(function (p) { cx += p.x; cy += p.y; });
      cx /= n; cy /= n;
    }
    return { area: area, perimeter: per, centroid: { x: cx, y: cy }, count: n, signed: s / 2 };
  }

  /* 3) تصحيح الميل */
  function slope(horizontal, vertical) {
    var h = Number(horizontal), v = Number(vertical);
    if (!isFinite(h) || !isFinite(v)) throw new Error('اكتب أرقام صحيحة');
    if (h <= 0) throw new Error('المسافة الأفقية لازم تكون أكبر من صفر');
    var sd = Math.hypot(h, v);
    var angle = Math.atan2(v, h) * 180 / Math.PI;
    return { slopeDistance: sd, angle: angle, percent: (v / h) * 100, correction: sd - h, rise: v };
  }
  function fromSlopeDistance(slopeDist, angleDeg) {
    var d = Number(slopeDist), a = Number(angleDeg);
    if (!(d > 0)) throw new Error('المسافة المائلة لازم تكون أكبر من صفر');
    if (!isFinite(a)) throw new Error('اكتب زاوية صحيحة');
    var rad = a * Math.PI / 180;
    return { horizontal: d * Math.cos(rad), vertical: d * Math.sin(rad) };
  }

  /* 4) تحويل وحدات */
  function convert(value, from, table) {
    var v = Number(value), k = table[from];
    if (!isFinite(v) || !k) throw new Error('قيمة أو وحدة غير صحيحة');
    var base = v * k, out = {};
    Object.keys(table).forEach(function (u) { out[u] = base / table[u]; });
    return out;
  }
  function feddanBreakdown(m2) {
    var f = Math.floor(m2 / FEDDAN);
    var rem = m2 - f * FEDDAN;
    var q = Math.floor(rem / QIRAT);
    var s = (rem - q * QIRAT) / SAHM;
    return { feddan: f, qirat: q, sahm: s };
  }

  /* تنسيق */
  function fmt(n, d) {
    if (!isFinite(n)) return '—';
    if (d === undefined) d = 2;
    var abs = Math.abs(n);
    if (abs !== 0 && abs < 0.01) d = 6;
    else if (abs < 1) d = Math.max(d, 4);
    var s = n.toLocaleString('en-US', { minimumFractionDigits: d, maximumFractionDigits: d });
    return s;
  }

  var Calc = {
    FEDDAN: FEDDAN, QIRAT: QIRAT, SAHM: SAHM,
    LEN: LEN, LEN_LABEL: LEN_LABEL, AREA: AREA, AREA_LABEL: AREA_LABEL,
    scaleToGround: scaleToGround, mapDistanceFromGround: mapDistanceFromGround,
    scaleFromDistances: scaleFromDistances, parsePoints: parsePoints, polygon: polygon,
    slope: slope, fromSlopeDistance: fromSlopeDistance, convert: convert,
    feddanBreakdown: feddanBreakdown, fmt: fmt
  };
  if (typeof module !== 'undefined' && module.exports) module.exports = Calc;
  if (root) root.Calc = Calc;
})(typeof window !== 'undefined' ? window : this);
