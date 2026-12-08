/* مساحة | GIS — قسم الخرايط: تحويل WGS84 ↔ UTM، وتحويل KML ↔ GeoJSON، وورقة طباعة */
(function () {
  var A = 6378137.0, F = 1 / 298.257223563, K0 = 0.9996;
  var E2 = F * (2 - F);
  var EP2 = E2 / (1 - E2);
  var D2R = Math.PI / 180, R2D = 180 / Math.PI;

  function zoneOf(lon) { return Math.floor((lon + 180) / 6) + 1; }
  function centralMeridian(zone) { return zone * 6 - 183; }

  function latLonToUTM(lat, lon) {
    var zone = zoneOf(lon);
    var lon0 = centralMeridian(zone);
    var phi = lat * D2R, lam = lon * D2R, lam0 = lon0 * D2R;
    var sin = Math.sin(phi), cos = Math.cos(phi), tan = Math.tan(phi);
    var N = A / Math.sqrt(1 - E2 * sin * sin);
    var T = tan * tan;
    var C = EP2 * cos * cos;
    var Aa = (lam - lam0) * cos;
    var e4 = E2 * E2, e6 = e4 * E2;
    var M = A * ((1 - E2 / 4 - 3 * e4 / 64 - 5 * e6 / 256) * phi
      - (3 * E2 / 8 + 3 * e4 / 32 + 45 * e6 / 1024) * Math.sin(2 * phi)
      + (15 * e4 / 256 + 45 * e6 / 1024) * Math.sin(4 * phi)
      - (35 * e6 / 3072) * Math.sin(6 * phi));
    var east = K0 * N * (Aa + (1 - T + C) * Math.pow(Aa, 3) / 6
      + (5 - 18 * T + T * T + 72 * C - 58 * EP2) * Math.pow(Aa, 5) / 120) + 500000;
    var north = K0 * (M + N * tan * (Aa * Aa / 2
      + (5 - T + 9 * C + 4 * C * C) * Math.pow(Aa, 4) / 24
      + (61 - 58 * T + T * T + 600 * C - 330 * EP2) * Math.pow(Aa, 6) / 720));
    if (lat < 0) north += 10000000;
    return { zone: zone, hemisphere: lat >= 0 ? 'N' : 'S', east: east, north: north };
  }

  function utmToLatLon(zone, hemisphere, east, north) {
    var x = east - 500000;
    var y = (hemisphere === 'S') ? north - 10000000 : north;
    var lon0 = centralMeridian(zone) * D2R;
    var M = y / K0;
    var e4 = E2 * E2, e6 = e4 * E2;
    var mu = M / (A * (1 - E2 / 4 - 3 * e4 / 64 - 5 * e6 / 256));
    var e1 = (1 - Math.sqrt(1 - E2)) / (1 + Math.sqrt(1 - E2));
    var phi1 = mu + (3 * e1 / 2 - 27 * Math.pow(e1, 3) / 32) * Math.sin(2 * mu)
      + (21 * e1 * e1 / 16 - 55 * Math.pow(e1, 4) / 32) * Math.sin(4 * mu)
      + (151 * Math.pow(e1, 3) / 96) * Math.sin(6 * mu)
      + (1097 * Math.pow(e1, 4) / 512) * Math.sin(8 * mu);
    var sin1 = Math.sin(phi1), cos1 = Math.cos(phi1), tan1 = Math.tan(phi1);
    var N1 = A / Math.sqrt(1 - E2 * sin1 * sin1);
    var T1 = tan1 * tan1;
    var C1 = EP2 * cos1 * cos1;
    var R1 = A * (1 - E2) / Math.pow(1 - E2 * sin1 * sin1, 1.5);
    var D = x / (N1 * K0);
    var lat = phi1 - (N1 * tan1 / R1) * (D * D / 2
      - (5 + 3 * T1 + 10 * C1 - 4 * C1 * C1 - 9 * EP2) * Math.pow(D, 4) / 24
      + (61 + 90 * T1 + 298 * C1 + 45 * T1 * T1 - 252 * EP2 - 3 * C1 * C1) * Math.pow(D, 6) / 720);
    var lon = lon0 + (D - (1 + 2 * T1 + C1) * Math.pow(D, 3) / 6
      + (5 - 2 * C1 + 28 * T1 - 3 * C1 * C1 + 8 * EP2 + 24 * T1 * T1) * Math.pow(D, 5) / 120) / cos1;
    return { lat: lat * R2D, lon: lon * R2D };
  }

  /* ---------- KML ↔ GeoJSON ---------- */
  function textOf(node, tag) {
    var el = node.getElementsByTagName(tag);
    if (!el.length) return '';
    return (el[0].textContent || '').trim();
  }

  function parseCoords(str) {
    var parts = String(str || '').trim().split(/\s+/).filter(Boolean);
    var out = [];
    for (var i = 0; i < parts.length; i++) {
      var n = parts[i].split(',').map(Number);
      if (n.length < 2 || isNaN(n[0]) || isNaN(n[1])) continue;
      out.push(n.length > 2 && !isNaN(n[2]) ? [n[0], n[1], n[2]] : [n[0], n[1]]);
    }
    return out;
  }

  function ringOf(node, tag) {
    var els = node.getElementsByTagName(tag);
    if (!els.length) return null;
    var c = parseCoords(textOf(els[0], 'coordinates'));
    return c.length ? c : null;
  }

  function geometryOf(node) {
    var i;
    var pts = node.getElementsByTagName('Point');
    if (pts.length) {
      var c = parseCoords(textOf(pts[0], 'coordinates'));
      if (c.length) return { type: 'Point', coordinates: c[0] };
    }
    var lines = node.getElementsByTagName('LineString');
    if (lines.length) {
      var lc = parseCoords(textOf(lines[0], 'coordinates'));
      if (lc.length > 1) return { type: 'LineString', coordinates: lc };
    }
    var polys = node.getElementsByTagName('Polygon');
    if (polys.length) {
      var outer = ringOf(polys[0], 'outerBoundaryIs') || ringOf(polys[0], 'LinearRing');
      if (outer) {
        var rings = [outer];
        var inners = polys[0].getElementsByTagName('innerBoundaryIs');
        for (i = 0; i < inners.length; i++) {
          var r = ringOf(inners[i], 'LinearRing');
          if (r) rings.push(r);
        }
        return { type: 'Polygon', coordinates: rings };
      }
    }
    var multi = node.getElementsByTagName('MultiGeometry');
    if (multi.length) {
      var geoms = [];
      var kids = multi[0].children;
      for (i = 0; i < kids.length; i++) {
        var g = geometryOf(kids[i]);
        if (g) geoms.push(g);
      }
      if (geoms.length === 1) return geoms[0];
      if (geoms.length > 1) return { type: 'GeometryCollection', geometries: geoms };
    }
    return null;
  }

  function kmlToGeoJSON(text) {
    if (!window.DOMParser) throw new Error('المتصفح مش بيدعم قراءة XML');
    var doc = new DOMParser().parseFromString(text, 'text/xml');
    if (doc.getElementsByTagName('parsererror').length) throw new Error('الملف مش XML صحيح');
    var places = doc.getElementsByTagName('Placemark');
    var features = [];
    for (var i = 0; i < places.length; i++) {
      var p = places[i];
      var geom = geometryOf(p);
      if (!geom) continue;
      var props = { name: textOf(p, 'name'), description: textOf(p, 'description') };
      features.push({ type: 'Feature', properties: props, geometry: geom });
    }
    if (!features.length) throw new Error('مفيش Placemark فيه إحداثيات في الملف');
    return { type: 'FeatureCollection', features: features };
  }

  function coordsToKml(geom) {
    function ring(r) {
      return r.map(function (c) { return c.join(','); }).join(' ');
    }
    if (!geom) return '';
    if (geom.type === 'Point') return '<Point><coordinates>' + geom.coordinates.join(',') + '</coordinates></Point>';
    if (geom.type === 'LineString') return '<LineString><coordinates>' + ring(geom.coordinates) + '</coordinates></LineString>';
    if (geom.type === 'Polygon') {
      var s = '<Polygon><outerBoundaryIs><LinearRing><coordinates>' + ring(geom.coordinates[0]) + '</coordinates></LinearRing></outerBoundaryIs>';
      for (var i = 1; i < geom.coordinates.length; i++) {
        s += '<innerBoundaryIs><LinearRing><coordinates>' + ring(geom.coordinates[i]) + '</coordinates></LinearRing></innerBoundaryIs>';
      }
      return s + '</Polygon>';
    }
    if (geom.type === 'MultiPolygon') {
      return '<MultiGeometry>' + geom.coordinates.map(function (poly) {
        return coordsToKml({ type: 'Polygon', coordinates: poly });
      }).join('') + '</MultiGeometry>';
    }
    if (geom.type === 'MultiLineString') {
      return '<MultiGeometry>' + geom.coordinates.map(function (l) {
        return coordsToKml({ type: 'LineString', coordinates: l });
      }).join('') + '</MultiGeometry>';
    }
    if (geom.type === 'MultiPoint') {
      return '<MultiGeometry>' + geom.coordinates.map(function (c) {
        return coordsToKml({ type: 'Point', coordinates: c });
      }).join('') + '</MultiGeometry>';
    }
    if (geom.type === 'GeometryCollection') {
      return '<MultiGeometry>' + (geom.geometries || []).map(coordsToKml).join('') + '</MultiGeometry>';
    }
    return '';
  }

  function esc(s) {
    return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  }

  function geoJSONToKML(gj) {
    var feats = gj.type === 'FeatureCollection' ? gj.features : (gj.type === 'Feature' ? [gj] : []);
    if (!feats.length) throw new Error('الملف مفيش فيه Features');
    var out = '<?xml version="1.0" encoding="UTF-8"?>\n<kml xmlns="http://www.opengis.net/kml/2.2">\n<Document>\n';
    for (var i = 0; i < feats.length; i++) {
      var f = feats[i];
      var g = f.geometry || (f.type && f.type !== 'Feature' ? f : null);
      var kmlGeom = coordsToKml(g);
      if (!kmlGeom) continue;
      var props = f.properties || {};
      out += '<Placemark><name>' + esc(props.name || props.NAME || ('نقطة ' + (i + 1))) + '</name>';
      if (props.description) out += '<description>' + esc(props.description) + '</description>';
      out += kmlGeom + '</Placemark>\n';
    }
    out += '</Document>\n</kml>';
    return out;
  }

  /* ---------- واجهة الصفحة ---------- */
  function num(id) { var el = document.getElementById(id); return el ? Number(el.value) : NaN; }
  function put(id, html) { var el = document.getElementById(id); if (el) el.innerHTML = html; }
  function fmt(n, d) {
    if (!isFinite(n)) return '—';
    return n.toLocaleString('en-US', { minimumFractionDigits: d, maximumFractionDigits: d });
  }

  function runForward() {
    var lat = num('utmLat'), lon = num('utmLon');
    if (isNaN(lat) || isNaN(lon)) { put('utmFwdOut', '<div class="err">اكتب خط العرض وخط الطول</div>'); return; }
    if (lat < -80 || lat > 84) { put('utmFwdOut', '<div class="err">خط العرض لازم يكون بين ‎-80 و84 (حدود UTM)</div>'); return; }
    var r = latLonToUTM(lat, lon);
    put('utmFwdOut',
      '<div class="res"><span>منطقة UTM</span><b>' + r.zone + r.hemisphere + '</b></div>' +
      '<div class="res"><span>خط الطول المركزي</span><b>' + centralMeridian(r.zone) + '°</b></div>' +
      '<div class="res"><span>Easting (E)</span><b>' + fmt(r.east, 2) + ' م</b></div>' +
      '<div class="res"><span>Northing (N)</span><b>' + fmt(r.north, 2) + ' م</b></div>');
    var e = document.getElementById('utmZone'), n = document.getElementById('utmHemi');
    if (e) e.value = r.zone;
    if (n) n.value = r.hemisphere;
    var ee = document.getElementById('utmE'), nn = document.getElementById('utmN');
    if (ee) ee.value = r.east.toFixed(2);
    if (nn) nn.value = r.north.toFixed(2);
    runBack(false);
  }

  function runBack(show) {
    var zone = num('utmZone'), hemi = (document.getElementById('utmHemi') || {}).value || 'N';
    var east = num('utmE'), north = num('utmN');
    if (isNaN(zone) || isNaN(east) || isNaN(north)) {
      if (show) put('utmBackOut', '<div class="err">اكتب رقم المنطقة و E و N</div>');
      return;
    }
    if (zone < 1 || zone > 60) { if (show) put('utmBackOut', '<div class="err">رقم المنطقة من 1 لـ 60</div>'); return; }
    var r = utmToLatLon(zone, hemi, east, north);
    put('utmBackOut',
      '<div class="res"><span>خط العرض (Lat)</span><b class="ltr">' + r.lat.toFixed(7) + '°</b></div>' +
      '<div class="res"><span>خط الطول (Lon)</span><b class="ltr">' + r.lon.toFixed(7) + '°</b></div>');
  }

  function download(name, text, mime) {
    var blob = new Blob([text], { type: mime || 'application/octet-stream' });
    var url = URL.createObjectURL(blob);
    var a = document.createElement('a');
    a.href = url;
    a.download = name;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    setTimeout(function () { URL.revokeObjectURL(url); }, 2000);
  }

  function detect(text) {
    var t = text.trim();
    if (t.charAt(0) === '{' || t.charAt(0) === '[') return 'geojson';
    if (/<kml|<Placemark/i.test(t)) return 'kml';
    return '';
  }

  function runConvert() {
    var ta = document.getElementById('convIn');
    var out = document.getElementById('convOut');
    var note = document.getElementById('convNote');
    if (!ta || !out) return;
    var text = ta.value.trim();
    if (!text) { if (note) note.textContent = 'الصق محتوى الملف أو اختار ملف الأول.'; return; }
    var kind = detect(text);
    try {
      if (kind === 'kml') {
        var gj = kmlToGeoJSON(text);
        out.value = JSON.stringify(gj, null, 2);
        out.setAttribute('data-kind', 'geojson');
        if (note) note.textContent = 'تم التحويل: ' + gj.features.length + ' عنصر من KML لـ GeoJSON.';
      } else if (kind === 'geojson') {
        var parsed = JSON.parse(text);
        var kml = geoJSONToKML(parsed);
        out.value = kml;
        out.setAttribute('data-kind', 'kml');
        var count = (parsed.type === 'FeatureCollection' ? parsed.features.length : 1);
        if (note) note.textContent = 'تم التحويل: ' + count + ' عنصر من GeoJSON لـ KML.';
      } else {
        if (note) note.textContent = 'مش عارف نوع الملف — لازم KML أو GeoJSON.';
      }
    } catch (e) {
      if (note) note.textContent = 'مشكلة في الملف: ' + e.message;
    }
  }

  function wire() {
    var f = document.getElementById('utmFwd');
    if (f) f.addEventListener('click', runForward);
    var b = document.getElementById('utmBack');
    if (b) b.addEventListener('click', function () { runBack(true); });
    ['utmLat', 'utmLon'].forEach(function (id) {
      var el = document.getElementById(id);
      if (el) el.addEventListener('input', runForward);
    });
    ['utmZone', 'utmHemi', 'utmE', 'utmN'].forEach(function (id) {
      var el = document.getElementById(id);
      if (el) { el.addEventListener('input', function () { runBack(true); }); el.addEventListener('change', function () { runBack(true); }); }
    });

    var conv = document.getElementById('convGo');
    if (conv) conv.addEventListener('click', runConvert);
    var file = document.getElementById('convFile');
    if (file) file.addEventListener('change', function () {
      var f0 = file.files && file.files[0];
      if (!f0) return;
      var r = new FileReader();
      r.onload = function () {
        var ta = document.getElementById('convIn');
        if (ta) ta.value = String(r.result || '');
        runConvert();
      };
      r.readAsText(f0);
    });
    var dl = document.getElementById('convDl');
    if (dl) dl.addEventListener('click', function () {
      var out = document.getElementById('convOut');
      if (!out || !out.value.trim()) return;
      var isKml = out.getAttribute('data-kind') === 'kml';
      download(isKml ? 'converted.kml' : 'converted.geojson', out.value,
        isKml ? 'application/vnd.google-earth.kml+xml' : 'application/geo+json');
    });
    var pr = document.getElementById('sheetPrint');
    if (pr) pr.addEventListener('click', function () { window.print(); });
    var today = document.getElementById('sheetDate');
    if (today && !today.value) {
      var d = new Date();
      today.value = d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
    }

    if (document.getElementById('utmFwdOut')) runForward();
  }

  window.MGMaps = {
    latLonToUTM: latLonToUTM,
    utmToLatLon: utmToLatLon,
    zoneOf: zoneOf,
    centralMeridian: centralMeridian,
    kmlToGeoJSON: kmlToGeoJSON,
    geoJSONToKML: geoJSONToKML
  };

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', wire);
  else wire();
})();
