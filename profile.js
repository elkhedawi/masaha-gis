/* مساحة | GIS — الملف الشخصي: تقدّم الكورسات والمحفوظات والإنجازات (محلي على الجهاز) */
(function () {
  function ready(fn) {
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', fn);
    else fn();
  }
  function el(id) { return document.getElementById(id); }
  function esc(s) {
    return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  }
  function dateStr(ts) {
    if (!ts) return '';
    var d = new Date(ts);
    var p = function (n) { return String(n).padStart(2, '0'); };
    return p(d.getDate()) + '/' + p(d.getMonth() + 1) + '/' + d.getFullYear();
  }

  function courseTotal() {
    var stored = (window.MG && window.MG.courseTotal) ? window.MG.courseTotal() : 0;
    var listed = (window.MG_COURSES || []).length;
    return Math.max(stored || 0, listed || 0) || 1;
  }

  ready(function () {
    var MG = window.MG;
    var storeNote = el('profStore');
    if (!MG || !MG.available) {
      if (storeNote) {
        storeNote.className = 'soon-note';
        storeNote.textContent = 'المتصفح ده مانع التخزين المحلي، فالتقدّم والمحفوظات مش هيشتغلوا فيه. جرّب متصفح تاني أو اطلع من وضع التصفح المتخفي.';
      }
      return;
    }

    var nameInput = el('profName');
    if (nameInput) {
      nameInput.value = MG.name();
      var saveBtn = el('btnNameSave');
      function t(s) { return window.__t ? window.__t(s) : s; }
      function setMode(editing) {
        if (!saveBtn) return;
        nameInput.readOnly = !editing;
        saveBtn.textContent = editing ? t('حفظ') : t('تعديل');
        saveBtn.classList.remove('ok');
      }
      function saveName() {
        MG.setName(nameInput.value.trim());
        setMode(false);
        if (!saveBtn) return;
        saveBtn.textContent = t('اتحفظ');
        saveBtn.classList.add('ok');
        setTimeout(function () {
          saveBtn.classList.remove('ok');
          saveBtn.textContent = t('تعديل');
        }, 1800);
      }
      setMode(false);
      if (saveBtn) saveBtn.addEventListener('click', function () {
        if (nameInput.readOnly) {
          setMode(true);
          nameInput.focus();
        } else {
          saveName();
        }
      });
      nameInput.addEventListener('keydown', function (e) {
        if (e.key === 'Enter' && !nameInput.readOnly) { e.preventDefault(); saveName(); }
      });
    }

    function renderProgress() {
      var done = MG.doneList();
      var n = done.length;
      var total = courseTotal();
      var pct = Math.round(n / total * 100);
      var box = el('profProg');
      if (box) {
        box.innerHTML =
          '<div class="res wide"><span>خلصت</span><b>' + n + ' من ' + total + ' كورس</b></div>' +
          '<div class="progbar big"><span class="progfill" style="width:' + pct + '%"></span></div>' +
          '<p class="hint">النسبة: ' + pct + '٪</p>';
      }
      var list = el('profDone');
      if (list) {
        if (!n) {
          list.innerHTML = '<p class="empty">لسه مفيش كورسات متعلّمة. افتح <a class="inl" href="courses.html">الكورسات</a> ودوس «علّمه كخلصته» على اللي خلصته.</p>';
        } else {
          list.innerHTML = done.map(function (c) {
            return '<div class="saved-item"><div><b>' + esc(c.title) + '</b><span class="meta-line">اتعلّم ' + dateStr(c.at) + '</span></div>' +
              '<button class="saved-del" type="button" data-undone="' + esc(c.id) + '">شيل</button></div>';
          }).join('');
        }
      }
      renderBadges(n, MG.saved().length);
    }

    function renderSaved() {
      var items = MG.saved();
      var box = el('profSaved');
      if (!box) return;
      if (!items.length) {
        box.innerHTML = '<p class="empty">مفيش نتائج محفوظة. من <a class="inl" href="tools.html">الأدوات</a> دوس «احفظ النتيجة» بعد أي حساب.</p>';
        return;
      }
      box.innerHTML = items.map(function (it) {
        return '<div class="saved-item"><div><b>' + esc(it.title) + '</b><span class="saved-val">' + esc(it.value) + '</span>' +
          '<span class="meta-line">' + dateStr(it.at) + '</span></div>' +
          '<button class="saved-del" type="button" data-del="' + esc(it.id) + '">امسح</button></div>';
      }).join('');
    }

    function renderBadges(doneCount, savedCount) {
      var box = el('profBadges');
      if (!box) return;
      var defs = [
        { id: 'c1', label: 'أول كورس', need: doneCount >= 1, req: 'علّم كورس واحد كخلصته' },
        { id: 'c5', label: '5 كورسات', need: doneCount >= 5, req: '5 كورسات' },
        { id: 'c10', label: '10 كورسات', need: doneCount >= 10, req: '10 كورسات' },
        { id: 'call', label: 'الكورسات كلها', need: doneCount >= courseTotal(), req: courseTotal() + ' كورس' },
        { id: 's1', label: 'أول نتيجة محفوظة', need: savedCount >= 1, req: 'احفظ نتيجة من الأدوات' },
        { id: 's5', label: '5 نتائج محفوظة', need: savedCount >= 5, req: '5 نتائج محفوظة' }
      ];
      box.innerHTML = defs.map(function (d) {
        return '<span class="badge' + (d.need ? ' got' : '') + '"><i></i>' + d.label +
          (d.need ? '' : '<small class="req">' + d.req + '</small>') + '</span>';
      }).join('');
    }

    document.addEventListener('click', function (e) {
      var t = e.target;
      if (!t || !t.getAttribute) return;
      var del = t.getAttribute('data-del');
      if (del) { MG.removeSaved(del); renderSaved(); renderBadges(MG.doneCount(), MG.saved().length); return; }
      var und = t.getAttribute('data-undone');
      if (und) { MG.setDone(und, false); renderProgress(); return; }
    });

    var reset = el('profReset');
    if (reset) reset.addEventListener('click', function () {
      if (!window.confirm('هتمسح تقدّم كل الكورسات من الجهاز ده. متأكد؟')) return;
      MG.clearDone();
      renderProgress();
    });
    var clear = el('profClear');
    if (clear) clear.addEventListener('click', function () {
      if (!window.confirm('هتمسح كل النتائج المحفوظة من الجهاز ده. متأكد؟')) return;
      MG.clearSaved();
      renderSaved();
      renderBadges(MG.doneCount(), 0);
    });

    renderProgress();
    renderSaved();
  });
})();
