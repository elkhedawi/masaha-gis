/* مساحة | GIS — خريطة العالم التفاعلية (Leaflet + OpenStreetMap) مع ربط بمسقط UTM */
(function () {
  function ready(fn) {
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', fn);
    else fn();
  }
  function el(id) { return document.getElementById(id); }
  function fmt(n) {
    return (Math.round(n * 100) / 100).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  }

  ready(window.MasahaInit_worldmap = function () {
    var box = el('map');
    if (!box) return;
    if (!box.offsetHeight || box.offsetHeight < 80) box.style.height = '340px';
    var NET = 'الخريطة محتاجة اتصال بالإنترنت عشان تحمّل بلاطات OpenStreetMap. جرّب تحدّث الصفحة.';
    function fallback() {
      if (box.querySelector('.map-fallback')) return;
      var d = document.createElement('div');
      d.className = 'map-fallback';
      d.textContent = NET;
      box.appendChild(d);
    }
    if (!window.L || !window.MGMaps) {
      var hint = el('mapHint');
      if (hint) hint.textContent = NET;
      fallback();
      return;
    }

    var map = L.map(box, { zoomControl: true, worldCopyJump: true, attributionControl: false })
      .setView([27, 30], 3);
    /* سطر حقوق OpenStreetMap فوق يمين عشان مايتغطاش بالشريط السفلي العايم */
    L.control.attribution({ position: 'topright', prefix: false }).addTo(map);

    var tiles = L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
      maxZoom: 19,
      attribution: '&copy; <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">OpenStreetMap</a>'
    }).addTo(map);
    var tilesOk = false;
    tiles.on('tileload', function () { tilesOk = true; });
    setTimeout(function () { if (!tilesOk) fallback(); }, 7000);

    var pickMark = null, utmMark = null, pick = null;
    var info = el('mapInfo'), hint = el('mapHint');

    function show(lat, lon) {
      var u = window.MGMaps.latLonToUTM(lat, lon);
      if (info) {
        info.innerHTML =
          '<div class="res"><span>خط العرض</span><b>' + lat.toFixed(6) + '°</b></div>' +
          '<div class="res"><span>خط الطول</span><b>' + lon.toFixed(6) + '°</b></div>' +
          '<div class="res"><span>منطقة UTM</span><b>' + u.zone + u.hemisphere + '</b></div>' +
          '<div class="res"><span>Easting</span><b>' + fmt(u.east) + ' م</b></div>' +
          '<div class="res"><span>Northing</span><b>' + fmt(u.north) + ' م</b></div>';
      }
      if (hint) hint.textContent = 'النقطة المختارة اتحددت على الخريطة. تقدر تحوّلها في الحاسبة أو تعرض نقطة UTM تانية.';
    }

    function setPick(lat, lon, zoom) {
      pick = { lat: lat, lon: lon };
      if (pickMark) map.removeLayer(pickMark);
      pickMark = L.circleMarker([lat, lon], {
        radius: 8, color: '#c8f751', weight: 2, fillColor: '#c8f751', fillOpacity: 0.35
      }).addTo(map);
      show(lat, lon);
      if (zoom) map.setView([lat, lon], zoom);
    }

    window.__wm = { map: map, mode: 'pick' };
    map.on('click', function (e) { if (window.__wm.mode !== 'pick') return; setPick(e.latlng.lat, e.latlng.lng, 0); });

    var toUtm = el('mapToUtm');
    if (toUtm) toUtm.addEventListener('click', function () {
      if (!pick) { if (hint) hint.textContent = 'دوس على الخريطة الأول عشان تختار نقطة.'; return; }
      var la = el('utmLat'), lo = el('utmLon');
      if (la && lo) {
        la.value = pick.lat.toFixed(6);
        lo.value = pick.lon.toFixed(6);
        la.dispatchEvent(new Event('input', { bubbles: true }));
        lo.dispatchEvent(new Event('input', { bubbles: true }));
      }
      var card = el('utm');
      if (card) card.scrollIntoView({ behavior: 'smooth', block: 'start' });
      if (hint) hint.textContent = 'النقطة اتحوّلت في حاسبة UTM فوق.';
    });

    var fromUtm = el('mapFromUtm');
    if (fromUtm) fromUtm.addEventListener('click', function () {
      var z = el('utmZone'), h = el('utmHemi'), e = el('utmE'), n = el('utmN');
      var zone = z ? parseInt(z.value, 10) : NaN;
      var hemi = h ? h.value : 'N';
      var east = e ? parseFloat(e.value) : NaN;
      var north = n ? parseFloat(n.value) : NaN;
      if (!(zone >= 1 && zone <= 60) || isNaN(east) || isNaN(north)) {
        if (hint) hint.textContent = 'اكتب منطقة UTM صح (1–60) مع Easting و Northing الأول.';
        return;
      }
      var p = window.MGMaps.utmToLatLon(zone, hemi, east, north);
      if (!p || isNaN(p.lat)) { if (hint) hint.textContent = 'الأرقام دي مش بتطلع نقطة صحيحة — راجع المنطقة والنصف.'; return; }
      if (utmMark) map.removeLayer(utmMark);
      utmMark = L.circleMarker([p.lat, p.lon], {
        radius: 8, color: '#3ddad7', weight: 2, fillColor: '#3ddad7', fillOpacity: 0.4
      }).addTo(map).bindTooltip(zone + hemi + ' · ' + Math.round(east) + ' / ' + Math.round(north));
      map.setView([p.lat, p.lon], 12);
      setPick(p.lat, p.lon, 0);
      if (hint) hint.textContent = 'نقطة UTM اتحددت على الخريطة (الدايرة السماوية).';
    });

    var geo = el('mapGeo');
    if (geo) geo.addEventListener('click', function () {
      if (!navigator.geolocation) { if (hint) hint.textContent = 'المتصفح ده مش بيدعم تحديد الموقع.'; return; }
      if (hint) hint.textContent = 'بجيب موقعك...';
      navigator.geolocation.getCurrentPosition(function (pos) {
        setPick(pos.coords.latitude, pos.coords.longitude, 13);
        if (hint) hint.textContent = 'دي نقطتك الحالية (دقة حوالي ' + Math.round(pos.coords.accuracy) + ' م).';
      }, function () {
        if (hint) hint.textContent = 'المتصفح رفض تحديد الموقع. دوس على الخريطة واختار نقطتك بنفسك.';
      }, { enableHighAccuracy: true, timeout: 10000 });
    });

    setTimeout(function () { map.invalidateSize(); }, 250);
  });
})();
