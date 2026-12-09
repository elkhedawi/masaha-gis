/* مساحة | GIS — تسجيل نقاط ميدانية: تسجيل نقطة بالـGPS أو من الخريطة، بياناتها وصورتها، حفظ محلي وتصدير. */
(function () {
  var KEY = 'masaha:points';
  var el = function (id) { return document.getElementById(id); };
  var pts = [];
  var sel = null;          // {lat, lon, acc}
  var photo = null;        // dataURL
  var map = null, marker = null;

  function read() {
    try { var a = JSON.parse(localStorage.getItem(KEY) || '[]'); return Array.isArray(a) ? a : []; }
    catch (e) { return []; }
  }
  function write(a) {
    try { localStorage.setItem(KEY, JSON.stringify(a)); return true; }
    catch (e) { return false; }
  }
  function fmt(n, d) { return (n === null || n === undefined || n === '' || !isFinite(n)) ? '—' : Number(n).toFixed(d === undefined ? 6 : d); }
  function nextNo() {
    var m = 0;
    for (var i = 0; i < pts.length; i++) { var v = parseInt(pts[i].no, 10); if (isFinite(v) && v > m) m = v; }
    return String(m + 1);
  }
  function utmZone(lon, lat) {
    if (!isFinite(lon) || !isFinite(lat)) return '—';
    var z = Math.floor((lon + 180) / 6) + 1;
    return z + (lat >= 0 ? ' N' : ' S');
  }

  /* ---------- الخريطة ---------- */
  function initMap() {
    var box = el('fieldmap');
    if (!box || !window.L) return;
    map = L.map(box, { zoomControl: true, worldCopyJump: true, attributionControl: false }).setView([26.8, 30.0], 6);
    L.control.attribution({ position: 'topright', prefix: false }).addTo(map);
    L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
      maxZoom: 19,
      attribution: '&copy; <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">OpenStreetMap</a>'
    }).addTo(map);
    map.on('click', function (e) { setPoint(e.latlng.lat, e.latlng.lng, { src: 'الخريطة' }); });
    setTimeout(function () { map.invalidateSize(); }, 250);
  }

  function setPoint(lat, lon, o) {
    o = o || {};
    sel = { lat: lat, lon: lon, acc: (typeof o.acc === 'number' ? o.acc : null) };
    el('fLat').value = fmt(lat);
    el('fLon').value = fmt(lon);
    if (!map) return;
    if (!marker) {
      marker = L.marker([lat, lon], { draggable: true }).addTo(map);
      marker.on('dragend', function () {
        var p = marker.getLatLng();
        setPoint(p.lat, p.lng, { src: 'سحب العلامة' });
      });
    } else {
      marker.setLatLng([lat, lon]);
    }
    map.setView([lat, lon], Math.max(map.getZoom(), 14));
    var acc = (sel.acc !== null) ? ' · دقة <span dir="ltr">±' + Math.round(sel.acc) + ' م</span>' : '';
    el('gpsStatus').innerHTML = 'النقطة: <span dir="ltr">' + fmt(lat) + ' , ' + fmt(lon) + '</span>' + acc + ' · المصدر: ' + (o.src || 'يدوي');
    el('utmZone').textContent = utmZone(lon, lat);
  }

  function clearPoint() {
    sel = null;
    el('fLat').value = ''; el('fLon').value = '';
    if (marker) { map.removeLayer(marker); marker = null; }
    el('gpsStatus').textContent = 'الموقع لسه ما اتحددش — دوس على الخريطة أو استخدم GPS.';
  }

  function gps() {
    var st = el('gpsStatus');
    if (!navigator.geolocation) { st.textContent = 'الجهاز مش بيدعم تحديد الموقع.'; return; }
    st.textContent = 'بيجيب موقعك… (لازم تسمح بالوصول للموقع)';
    var btn = el('gpsBtn'); btn.disabled = true;
    navigator.geolocation.getCurrentPosition(function (pos) {
      btn.disabled = false;
      setPoint(pos.coords.latitude, pos.coords.longitude, { acc: pos.coords.accuracy, src: 'GPS' });
    }, function (err) {
      btn.disabled = false;
      var m = 'مش قادر يجيب الموقع.';
      if (err && err.code === 1) m = 'الوصول للموقع مرفوض — اسمح للمتصفح/التطبيق بالموقع من إعدادات الجهاز.';
      else if (err && err.code === 3) m = 'الموقع خد وقت طويل — جرّب تاني وانت في مكان مفتوح.';
      st.textContent = m;
    }, { enableHighAccuracy: true, timeout: 20000, maximumAge: 0 });
  }

  /* ---------- الصورة ---------- */
  function pickPhoto() { var f = el('fPhoto'); if (f) f.click(); }

  function handlePhoto(file) {
    if (!file) return;
    var fr = new FileReader();
    fr.onload = function () {
      var img = new Image();
      img.onload = function () {
        var max = 900, w = img.width, h = img.height;
        if (w > max || h > max) { var k = Math.min(max / w, max / h); w = Math.round(w * k); h = Math.round(h * k); }
        var c = document.createElement('canvas'); c.width = w; c.height = h;
        var cx = c.getContext('2d'); cx.drawImage(img, 0, 0, w, h);
        photo = c.toDataURL('image/jpeg', 0.62);
        el('photoImg').src = photo;
        el('photoPrev').hidden = false;
      };
      img.src = fr.result;
    };
    fr.readAsDataURL(file);
  }

  function dropPhoto() {
    photo = null;
    el('photoImg').removeAttribute('src');
    el('photoPrev').hidden = true;
    var f = el('fPhoto'); if (f) f.value = '';
  }

  /* ---------- الحفظ ---------- */
  function showErr(msg) {
    var e = el('fErr');
    if (!msg) { e.hidden = true; e.textContent = ''; return; }
    e.hidden = false; e.textContent = msg;
  }

  function savePoint() {
    showErr('');
    var lat = parseFloat(el('fLat').value), lon = parseFloat(el('fLon').value);
    if (!isFinite(lat) || !isFinite(lon)) { showErr('حدّد النقطة من الخريطة أو بالـGPS الأول (أو اكتب الإحداثيات).'); return; }
    if (lat < -90 || lat > 90) { showErr('خط العرض لازم يكون بين -90 و 90.'); return; }
    if (lon < -180 || lon > 180) { showErr('خط الطول لازم يكون بين -180 و 180.'); return; }
    var zRaw = el('fZ').value.trim();
    var p = {
      no: el('fNo').value.trim() || nextNo(),
      code: el('fCode').value.trim(),
      lat: lat, lon: lon,
      z: zRaw === '' ? null : parseFloat(zRaw),
      desc: el('fDesc').value.trim(),
      acc: (sel && typeof sel.acc === 'number') ? Math.round(sel.acc) : null,
      photo: photo,
      ts: Date.now()
    };
    pts.push(p);
    if (!write(pts)) {
      pts.pop();
      showErr('مساحة التخزين على الجهاز امتلت — امسح نقطة قديمة أو صورة، أو صدّر النقاط الأول.');
      return;
    }
    render();
    resetForm();
    el('gpsStatus').textContent = 'اتحفظت النقطة رقم ' + p.no + ' — جاهزة للتصدير.';
  }

  function resetForm() {
    el('fNo').value = nextNo();
    el('fCode').value = '';
    el('fZ').value = '';
    el('fDesc').value = '';
    dropPhoto();
    showErr('');
    clearPoint();
  }

  /* ---------- العرض ---------- */
  function render() {
    var box = el('ptsList');
    el('ptsCount').textContent = String(pts.length);
    if (!pts.length) {
      box.innerHTML = '<div class="fld-empty">مفيش نقاط محفوظة لسه. سجّل أول نقطة من فوق.</div>';
      return;
    }
    var html = '';
    for (var i = pts.length - 1; i >= 0; i--) {
      var p = pts[i];
      var d = new Date(p.ts || Date.now());
      var time = d.toLocaleDateString('ar-EG-u-nu-latn') + ' ' + d.toLocaleTimeString('ar-EG-u-nu-latn', { hour: '2-digit', minute: '2-digit' });
      html += '<div class="fld-item" data-i="' + i + '">' +
        (p.photo ? '<img class="fld-thumb" src="' + p.photo + '" alt="">' : '<span class="fld-thumb ph">#</span>') +
        '<div class="fld-info">' +
        '<b>#' + p.no + (p.code ? ' — ' + esc(p.code) : '') + '</b>' +
        '<span class="fld-coord" dir="ltr">' + fmt(p.lat) + ', ' + fmt(p.lon) + (p.z !== null && p.z !== undefined && isFinite(p.z) ? ' · Z ' + p.z : '') + '</span>' +
        (p.desc ? '<span class="fld-desc">' + esc(p.desc) + '</span>' : '') +
        '<span class="fld-time">' + time + (p.acc ? ' · ±' + p.acc + ' م' : '') + '</span>' +
        '</div>' +
        '<div class="fld-item-btns">' +
        '<button type="button" class="fld-mini" data-act="go" data-i="' + i + '">عرض</button>' +
        '<button type="button" class="fld-mini danger" data-act="del" data-i="' + i + '">مسح</button>' +
        '</div></div>';
    }
    box.innerHTML = html;
  }

  function esc(s) {
    return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; });
  }

  /* ---------- التصدير ---------- */
  function geoJson() {
    return JSON.stringify({
      type: 'FeatureCollection',
      name: 'masaha-field-points',
      crs: { type: 'name', properties: { name: 'EPSG:4326' } },
      features: pts.map(function (p) {
        return {
          type: 'Feature',
          geometry: { type: 'Point', coordinates: [p.lon, p.lat] },
          properties: { no: p.no, code: p.code || '', z: (p.z === null || p.z === undefined) ? null : p.z, desc: p.desc || '', acc_m: p.acc, time: new Date(p.ts).toISOString() }
        };
      })
    }, null, 2);
  }

  function csv() {
    var rows = [['no', 'code', 'lat', 'lon', 'z', 'desc', 'acc_m', 'time']];
    for (var i = 0; i < pts.length; i++) {
      var p = pts[i];
      rows.push([p.no, p.code || '', p.lat, p.lon, (p.z === null || p.z === undefined) ? '' : p.z, (p.desc || '').replace(/"/g, '""'), p.acc || '', new Date(p.ts).toISOString()]);
    }
    return rows.map(function (r) { return r.map(function (c) { return /[",\n]/.test(String(c)) ? '"' + String(c) + '"' : String(c); }).join(','); }).join('\n');
  }

  function download(text, name, mime) {
    try {
      var b = new Blob([text], { type: mime || 'text/plain;charset=utf-8' });
      var u = URL.createObjectURL(b);
      var a = document.createElement('a');
      a.href = u; a.download = name;
      document.body.appendChild(a); a.click();
      setTimeout(function () { URL.revokeObjectURL(u); a.remove(); }, 1500);
      return true;
    } catch (e) { return false; }
  }

  function exportGeo() {
    if (!pts.length) { el('gpsStatus').textContent = 'مفيش نقاط للتصدير.'; return; }
    download(geoJson(), 'masaha-points.geojson', 'application/geo+json');
  }
  function exportCsv() {
    if (!pts.length) { el('gpsStatus').textContent = 'مفيش نقاط للتصدير.'; return; }
    download(csv(), 'masaha-points.csv', 'text/csv;charset=utf-8');
  }
  function share() {
    if (!pts.length) { el('gpsStatus').textContent = 'مفيش نقاط للمشاركة.'; return; }
    var text = geoJson();
    try {
      if (window.MasahaApp && window.MasahaApp.shareText) { window.MasahaApp.shareText(text, 'نقاط مساحة — تسجيل نقاط ميدانية'); return; }
    } catch (e) { }
    if (navigator.share) {
      navigator.share({ title: 'نقاط مساحة', text: text }).catch(function () { });
      return;
    }
    download(text, 'masaha-points.geojson', 'application/geo+json');
  }

  /* ---------- التشغيل ---------- */
  function boot() {
    pts = read();
    initMap();
    render();
    el('fNo').value = nextNo();
    el('utmZone').textContent = '—';

    el('gpsBtn').addEventListener('click', gps);
    el('clearPos').addEventListener('click', clearPoint);
    el('photoBtn').addEventListener('click', pickPhoto);
    el('fPhoto').addEventListener('change', function (e) { handlePhoto(e.target.files && e.target.files[0]); });
    el('photoDel').addEventListener('click', function (e) { e.preventDefault(); dropPhoto(); });
    el('saveBtn').addEventListener('click', savePoint);
    el('resetBtn').addEventListener('click', resetForm);
    el('expGeo').addEventListener('click', exportGeo);
    el('expCsv').addEventListener('click', exportCsv);
    el('shareBtn').addEventListener('click', share);

    ['fLat', 'fLon'].forEach(function (id) {
      el(id).addEventListener('change', function () {
        var la = parseFloat(el('fLat').value), lo = parseFloat(el('fLon').value);
        if (isFinite(la) && isFinite(lo)) { sel = { lat: la, lon: lo, acc: null }; if (map) { map.setView([la, lo], Math.max(map.getZoom(), 14)); if (!marker) marker = L.marker([la, lo], { draggable: true }).addTo(map); else marker.setLatLng([la, lo]); } }
      });
    });

    el('ptsList').addEventListener('click', function (e) {
      var b = e.target.closest ? e.target.closest('button[data-act]') : null;
      if (!b) return;
      var i = parseInt(b.getAttribute('data-i'), 10);
      if (b.getAttribute('data-act') === 'del') {
        pts.splice(i, 1);
        write(pts);
        render();
      } else if (b.getAttribute('data-act') === 'go') {
        var p = pts[i];
        if (!p || !map) return;
        setPoint(p.lat, p.lon, { src: 'نقطة محفوظة' });
        el('fNo').value = p.no; el('fCode').value = p.code || ''; el('fZ').value = (p.z === null || p.z === undefined) ? '' : p.z; el('fDesc').value = p.desc || '';
        el('fieldmap').scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
    });

    if (window.MasahaInit) window.MasahaInit.field = boot;
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
