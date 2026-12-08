/* Masaha | GIS: تذكير ذكر صغير يظهر مرة واحدة مع كل فتحة للتطبيق.
   كارت وسط الشاشة على خلفية معتّمة، بيلف بين عبارات قصيرة، بيتقفل بـ«تم»
   أو بالضغط بره الكارت، أو لوحده بعد مدة طويلة. */
(function () {
  var K_SEEN = 'msh_dhk_seen';   // جلسة واحدة = فتحة واحدة
  var K_IDX = 'msh_dhk_i';       // بيلف بين العبارات مع كل فتحة
  var STAY = 30000;              // 30 ثانية: وقت مريح للقراءة
  var PHRASES = ['صلّ على محمد ﷺ', 'اذكر الله', 'سبحان الله وبحمده', 'لا إله إلا الله', 'استغفر الله'];

  function ss(k) { try { return sessionStorage.getItem(k); } catch (e) { return null; } }
  function ssSet(k, v) { try { sessionStorage.setItem(k, v); } catch (e) { } }
  function ls(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
  function lsSet(k, v) { try { localStorage.setItem(k, v); } catch (e) { } }
  function t(s) { return window.__t ? window.__t(s) : s; }

  function pick() {
    var i = parseInt(ls(K_IDX) || '0', 10);
    if (!isFinite(i) || i < 0) i = 0;
    lsSet(K_IDX, String((i + 1) % PHRASES.length));
    return PHRASES[i % PHRASES.length];
  }

  var wrap = null, timer = null;

  function close() {
    if (timer) { clearTimeout(timer); timer = null; }
    if (!wrap) return;
    var node = wrap;
    wrap = null;
    node.classList.remove('on');
    setTimeout(function () { if (node.parentNode) node.parentNode.removeChild(node); }, 320);
  }

  function show() {
    if (document.querySelector('.dhkwrap')) return;
    wrap = document.createElement('div');
    wrap.className = 'dhkwrap';
    wrap.setAttribute('dir', 'rtl');
    wrap.innerHTML =
      '<div class="dhk" role="dialog" aria-live="polite">' +
        '<span class="dhk-orn"></span>' +
        '<span class="dhk-txt">' + pick() + '</span>' +
        '<button type="button" class="dhk-ok">' + t('تم') + '</button>' +
      '</div>';
    document.body.appendChild(wrap);
    wrap.addEventListener('click', function (e) {
      if (e.target === wrap) close();          // ضغط بره الكارت
    });
    wrap.querySelector('.dhk-ok').addEventListener('click', close);
    document.addEventListener('keydown', function (e) {
      if (wrap && (e.key === 'Escape' || e.key === 'Esc')) close();
    });
    requestAnimationFrame(function () { requestAnimationFrame(function () { if (wrap) wrap.classList.add('on'); }); });
    timer = setTimeout(close, STAY);
  }

  function boot() {
    if (ss(K_SEEN)) return;
    ssSet(K_SEEN, '1');
    show();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
