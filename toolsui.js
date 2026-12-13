/* مساحة | GIS — واجهة الأدوات: شبكة أدوات سريعة + فتح أداة في شاشة لوحدها + مفضلة
   نسخة 2: العناصر بتتقرأ من جديد في كل مرة، والهوك بيتنده عند كل زيارة للصفحة،
   فالصفحة بتشتغل سواء اتفتحت مباشرة أو اتفتحت من الشريط السفلي (shell). */
(function () {
  var KEY = 'masaha.favtools';

  function byId(id) { return document.getElementById(id); }

  function up(el, sel) {
    while (el && el.nodeType === 1) {
      if (el.matches && el.matches(sel)) return el;
      el = el.parentElement;
    }
    return null;
  }
  function load() {
    try { var a = JSON.parse(localStorage.getItem(KEY) || '[]'); return Array.isArray(a) ? a : []; }
    catch (e) { return []; }
  }
  function save(a) { try { localStorage.setItem(KEY, JSON.stringify(a)); } catch (e) {} }

  var favs = load();

  function applyFavs() {
    var cards = document.querySelectorAll('.qtcard');
    for (var i = 0; i < cards.length; i++) {
      var id = cards[i].getAttribute('data-tool');
      var on = favs.indexOf(id) > -1;
      cards[i].classList.toggle('fav', on);
      var st = cards[i].querySelector('.qstar');
      if (st) {
        st.classList.toggle('on', on);
        st.setAttribute('aria-pressed', on ? 'true' : 'false');
        st.setAttribute('aria-label', on ? 'إزالة من المفضلة' : 'إضافة للمفضلة');
        if (window.__t) st.setAttribute('aria-label', window.__t(st.getAttribute('aria-label')));
      }
    }
  }
  function sortGrids() {
    var grids = document.querySelectorAll('.qtgrid');
    for (var g = 0; g < grids.length; g++) {
      var cards = [].slice.call(grids[g].children);
      cards.sort(function (a, b) {
        var fa = favs.indexOf(a.getAttribute('data-tool')) > -1 ? 1 : 0;
        var fb = favs.indexOf(b.getAttribute('data-tool')) > -1 ? 1 : 0;
        return fb - fa;
      });
      for (var c = 0; c < cards.length; c++) grids[g].appendChild(cards[c]);
    }
  }

  function openTool(id) {
    var HOME = byId('toolsHome'), VIEW = byId('toolView'),
        HOST = byId('toolHost'), POOL = byId('toolPool');
    if (!HOME || !VIEW || !HOST || !POOL) return;
    var sec = POOL.querySelector('#' + id);
    if (!sec) return;
    HOST.appendChild(sec);
    HOME.hidden = true;
    VIEW.hidden = false;
    window.scrollTo(0, 0);
  }
  function back() {
    var HOME = byId('toolsHome'), VIEW = byId('toolView'),
        HOST = byId('toolHost'), POOL = byId('toolPool');
    if (!HOME || !VIEW || !HOST || !POOL) return;
    var sec = HOST.firstElementChild;
    if (sec) POOL.appendChild(sec);
    VIEW.hidden = true;
    HOME.hidden = false;
    window.scrollTo(0, 0);
  }

  /* بيتنده أول تحميل + عند كل زيارة للصفحة من الـshell */
  function init() {
    var HOME = byId('toolsHome'), VIEW = byId('toolView'),
        HOST = byId('toolHost'), POOL = byId('toolPool');
    if (!HOME || !VIEW || !HOST || !POOL) return;
    var sec = HOST.firstElementChild;
    if (sec) POOL.appendChild(sec);
    VIEW.hidden = true;
    HOME.hidden = false;
    POOL.style.display = 'none';
    applyFavs();
    sortGrids();
  }
  window.MasahaInit_toolsUI = init;

  /* المستمعين على document مرة واحدة بس، والعناصر بتتقرأ جوه كل حدث */
  document.addEventListener('click', function (e) {
    if (!byId('toolsHome')) return;
    var st = up(e.target, '.qstar');
    if (st) {
      e.preventDefault();
      e.stopPropagation();
      var id = st.getAttribute('data-fav');
      var i = favs.indexOf(id);
      if (i > -1) favs.splice(i, 1); else favs.push(id);
      save(favs);
      applyFavs();
      sortGrids();
      return;
    }
    var card = up(e.target, '.qtcard');
    if (card) {
      if (card.tagName === 'A' && card.getAttribute('href')) return; /* كارت بيفتح صفحة، سيبه يتصرف */
      e.preventDefault();
      openTool(card.getAttribute('data-tool'));
    }
  });

  document.addEventListener('keydown', function (e) {
    var VIEW = byId('toolView');
    if (e.key === 'Escape' && VIEW && !VIEW.hidden) back();
  });

  document.addEventListener('click', function (e) {
    var b = up(e.target, '#backBtn');
    if (b) back();
  });

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
