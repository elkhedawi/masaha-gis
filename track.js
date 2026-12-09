/* مساحة | GIS — ربط التقدّم: أزرار «خلصته» في الكورسات وأزرار «احفظ» في الأدوات */
(function () {
  function ready(fn) {
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', fn);
    else fn();
  }

  ready(window.MasahaInit_courses = function () {
    if (!window.MG) return;

    var cards = [].slice.call(document.querySelectorAll('.course'));
    var bar = document.getElementById('courseProg');

    function courseId(card) {
      var a = card.querySelector('a.go');
      return (a && a.getAttribute('href')) || (card.querySelector('h3') || {}).textContent || '';
    }
    function courseTitle(card) {
      var h = card.querySelector('h3');
      return h ? h.textContent.trim() : '';
    }
    function paint() {
      cards.forEach(function (c) {
        var btn = c.querySelector('.donebtn');
        if (!btn) return;
        var done = window.MG.isDone(btn.getAttribute('data-cid'));
        btn.classList.toggle('on', done);
        btn.textContent = done ? '✓ خلصته' : 'علّمه كخلصته';
      });
      if (bar) {
        var n = window.MG.doneCount();
        var total = cards.length || 1;
        var pct = Math.round(n / total * 100);
        var isEn = !!(window.MasahaLang && window.MasahaLang.get && window.MasahaLang.get() === 'en');
        bar.innerHTML = '<div class="progline"><span class="progtxt">تقدّمك: <b>' + n + '</b> من <b>' + total + '</b><span data-notr>' + (isEn ? ' courses' : ' كورس') + '</span></span>' +
          '<span class="progbar"><span class="progfill" style="width:' + pct + '%"></span></span>' +
          '</div>';
      }
    }

    if (cards.length) {
      if (window.MG.setCourseTotal) window.MG.setCourseTotal(cards.length);
      if (window.MG_COURSES && window.MG_COURSES.length !== cards.length) {
        console.warn('Masaha: ' + cards.length + ' course cards but courses-data.js lists ' + window.MG_COURSES.length);
      }
      cards.forEach(function (c) {
        if (c.querySelector('.donebtn')) return;
        var btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'donebtn';
        btn.setAttribute('data-cid', courseId(c));
        btn.setAttribute('data-title', courseTitle(c));
        btn.addEventListener('click', function () {
          var id = btn.getAttribute('data-cid');
          window.MG.setDone(id, !window.MG.isDone(id), btn.getAttribute('data-title'));
          paint();
        });
        var row = c.querySelector('.crow');
        if (!row) {
          row = document.createElement('div');
          row.className = 'crow';
          var go = c.querySelector('a.go');
          if (go && go.parentNode) { go.parentNode.insertBefore(row, go); row.appendChild(go); }
          else { c.appendChild(row); }
        }
        row.appendChild(btn);
      });
      if (!window.__trackLangBound) { window.__trackLangBound = 1; window.addEventListener('masaha-lang', paint); }
      paint();
    }

    function txt(id) {
      var el = document.getElementById(id);
      if (!el) return '';
      if (el.tagName === 'INPUT' || el.tagName === 'SELECT' || el.tagName === 'TEXTAREA') {
        return String(el.value == null ? '' : el.value).trim();
      }
      return String(el.textContent == null ? '' : el.textContent).trim();
    }
    function num(id) {
      var t = txt(id);
      return (t === '' || t === '—' || t === '-') ? '' : t;
    }
    var builders = {
      scale: function () {
        if (!num('scN') || !num('scM')) return null;
        return { title: 'مقياس الرسم', value: '1:' + num('scN') + ' · ' + txt('scMap') + ' سم على الخريطة = ' + num('scM') + ' على الأرض' };
      },
      area: function () {
        var a2 = num('arM2');
        if (!a2) return null;
        return { title: 'مساحة مضلع', value: (a2.indexOf('م²') === -1 ? a2 + ' م²' : a2) + ' · ' + txt('arBreak') };
      },
      slope: function () {
        if (!num('slD') || !num('slA')) return null;
        return { title: 'تصحيح الميل', value: 'مائل ' + num('slD') + ' · زاوية ' + num('slA') + ' · ميل ' + txt('slP') };
      },
      units: function () {
        var from = document.getElementById('unFrom');
        var label = from && from.selectedIndex >= 0 ? from.options[from.selectedIndex].text : '';
        var first = document.querySelector('#unOut .u');
        if (!num('unVal') || !first) return null;
        return { title: 'تحويل وحدات', value: num('unVal') + ' ' + label + ' → ' + first.textContent.replace(/\s+/g, ' ').trim() };
      }
    };

    // زرار «احفظ النتيجة» جوه كل أداة بتحسب
    Object.keys(builders).forEach(function (key) {
      var sec = document.getElementById(key);
      if (!sec || sec.querySelector('.savebtn')) return;
      var host = null;
      var res = sec.querySelectorAll('.results');
      if (res.length) host = res[res.length - 1];
      if (!host) host = sec.querySelector('.units') || sec.querySelector('.fields');
      if (!host) return;
      var btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'btn-ghost savebtn';
      btn.setAttribute('data-save', key);
      btn.textContent = 'احفظ النتيجة';
      host.parentNode.insertBefore(btn, host.nextSibling);
    });

    // صف أزرار تحت كل كارت أداة: الأساسي في الأول (يمين) والثانوي في الآخر (شمال)
    [].forEach.call(document.querySelectorAll('section.tool'), function (sec) {
      var calcs = sec.querySelectorAll('.btn-calc');
      var save = sec.querySelector('.savebtn');
      if (!calcs.length && !save) return;
      var row = sec.querySelector('.crow');
      if (!row) {
        row = document.createElement('div');
        row.className = 'crow';
        var lastHint = null;
        [].forEach.call(sec.children, function (el) { if (el.classList && el.classList.contains('hint')) lastHint = el; });
        if (lastHint) sec.insertBefore(row, lastHint); else sec.appendChild(row);
      }
      var calc = calcs.length ? calcs[calcs.length - 1] : null;
      if (calc && calc.parentNode !== row) row.appendChild(calc);
      if (save && save.parentNode !== row) row.appendChild(save);
    });

    [].forEach.call(document.querySelectorAll('.savebtn'), function (btn) {
      btn.addEventListener('click', function () {
        var b = builders[btn.getAttribute('data-save')];
        if (!b) return;
        var item = b();
        if (!item || !item.value || !item.value.trim()) {
          btn.textContent = 'احسب الأول';
          setTimeout(function () { btn.textContent = 'احفظ النتيجة'; }, 1600);
          return;
        }
        window.MG.addSaved({ id: 's' + Date.now().toString(36), title: item.title, value: item.value, at: Date.now() });
        btn.textContent = '✓ اتحفظت';
        setTimeout(function () { btn.textContent = 'احفظ النتيجة'; }, 1600);
      });
    });
  });
})();
