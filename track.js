/* مساحة | GIS — ربط التقدّم: أزرار «خلصته» في الكورسات وأزرار «احفظ» في الأدوات */
(function () {
  function ready(fn) {
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', fn);
    else fn();
  }

  ready(function () {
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
        bar.innerHTML = '<div class="progline"><span class="progtxt">تقدّمك: <b>' + n + '</b> من <b>' + total + '</b> كورس</span>' +
          '<span class="progbar"><span class="progfill" style="width:' + pct + '%"></span></span>' +
          '<a class="proglink" href="profile.html">شوف ملفك ←</a></div>';
      }
    }

    if (cards.length) {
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
        c.appendChild(btn);
      });
      paint();
    }

    function txt(id) {
      var el = document.getElementById(id);
      return el ? el.textContent.trim() : '';
    }
    var builders = {
      scale: function () {
        return { title: 'مقياس الرسم', value: '1:' + txt('scN') + ' · ' + txt('scMap') + ' سم على الخريطة = ' + txt('scM') + ' على الأرض' };
      },
      area: function () {
        return { title: 'مساحة مضلع', value: txt('arM2') + ' م² · ' + txt('arBreak') };
      },
      slope: function () {
        return { title: 'تصحيح الميل', value: 'مائل ' + txt('slD') + ' · زاوية ' + txt('slA') + ' · ميل ' + txt('slP') };
      },
      units: function () {
        var from = document.getElementById('unFrom');
        var label = from && from.selectedIndex >= 0 ? from.options[from.selectedIndex].text : '';
        var first = document.querySelector('#unOut .u');
        return { title: 'تحويل وحدات', value: txt('unVal') + ' ' + label + (first ? ' → ' + first.textContent.replace(/\s+/g, ' ').trim() : '') };
      }
    };

    // زرار «احفظ النتيجة» جوه كل أداة بتحسب
    Object.keys(builders).forEach(function (key) {
      var sec = document.getElementById(key);
      if (!sec || sec.querySelector('.savebtn')) return;
      var results = sec.querySelectorAll('.results');
      if (!results.length) return;
      var last = results[results.length - 1];
      var btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'btn-ghost savebtn';
      btn.setAttribute('data-save', key);
      btn.textContent = 'احفظ النتيجة';
      last.parentNode.insertBefore(btn, last.nextSibling);
    });

    [].forEach.call(document.querySelectorAll('.savebtn'), function (btn) {
      btn.addEventListener('click', function () {
        var b = builders[btn.getAttribute('data-save')];
        if (!b) return;
        var item = b();
        if (!item || !item.value || item.value.indexOf('—') === 0) {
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
