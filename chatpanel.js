/* مساحة | GIS — شات البوت كقائمة عائمة (bottom sheet) فوق الصفحة */
(function () {
  if (window.__mshPanel) return;
  window.__mshPanel = 1;

  var API = (document.body.getAttribute('data-bot-api') || 'https://masaha-bot.saifeltohamy6.workers.dev').replace(/\/+$/, '');
  var interactionId = null, busy = false, built = false, el = {}, lastY = 0, dragging = false;

  function t(s) { return window.__t ? window.__t(s) : s; }
  function esc(s) {
    return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  }
  function pretty(text) {
    var s = esc(text);
    s = s.replace(/\\\[([\s\S]*?)\\\]/g, '$1').replace(/\\\(([\s\S]*?)\\\)/g, '$1');
    s = s.replace(/\$([^$\n]+)\$/g, '$1');
    s = s.replace(/\\frac\{([^{}]*)\}\{([^{}]*)\}/g, '($1) ÷ ($2)');
    s = s.replace(/\\times/g, '×').replace(/\\div/g, '÷').replace(/\\approx/g, '≈');
    s = s.replace(/\\text\{([^{}]*)\}/g, '$1').replace(/\\[a-zA-Z]+/g, '');
    s = s.replace(/\*\*([^*\n]+)\*\*/g, '<strong>$1</strong>');
    // سطور مرقّمة تبدأ بـ 1. أو - تتحول لقايمة منسّقة
    var lines = s.split('\n'), out = [], inList = false;
    for (var i = 0; i < lines.length; i++) {
      var ln = lines[i].trim();
      var m = ln.match(/^(\d{1,2})[.)\-]\s+(.*)$/);
      var b = ln.match(/^[•\-\*]\s+(.*)$/);
      if (m || b) {
        if (!inList) { out.push('<ol class="cl">'); inList = true; }
        out.push('<li>' + (m ? m[2] : b[1]) + '</li>');
      } else {
        if (inList) { out.push('</ol>'); inList = false; }
        if (ln) out.push('<p>' + ln + '</p>');
      }
    }
    if (inList) out.push('</ol>');
    return out.join('') || s;
  }

  function build() {
    if (built) return;
    built = true;
    var d = document.createElement('div');
    d.className = 'cpanel-wrap';
    d.id = 'cpanelWrap';
    d.innerHTML =
      '<div class="cpanel-bd" id="cpanelBd"></div>' +
      '<section class="cpanel" id="cpanel" role="dialog" aria-modal="true" aria-label="' + t('مساعد مساحة') + '">' +
      '  <div class="cpanel-grab" id="cpanelGrab"></div>' +
      '  <header class="cpanel-head">' +
      '    <span class="cavatar"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><rect x="4.6" y="7.6" width="14.8" height="12" rx="4.2"/><path d="M12 7.6V5.4"/><circle cx="12" cy="3.7" r="1.7" fill="currentColor" stroke="none"/><circle cx="9.5" cy="13.2" r="1.25" fill="currentColor" stroke="none"/><circle cx="14.5" cy="13.2" r="1.25" fill="currentColor" stroke="none"/><path d="M9.7 16.6c.6.65 1.4 1 2.3 1s1.7-.35 2.3-1"/></svg></span>' +
      '    <span class="chead-txt"><b>' + t('مساعد مساحة | GIS') + '</b><i id="cpanelState">' + t('متصل') + '</i></span>' +
      '    <span class="chead-btns">' +
      '      <button type="button" class="cmin" id="cpanelMin" aria-label="' + t('تصغير') + '">' +
      '        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M5 12h14"/></svg>' +
      '      </button>' +
      '      <button type="button" class="cclose" id="cpanelClose" aria-label="' + t('إغلاق') + '">' +
      '        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg>' +
      '      </button>' +
      '    </span>' +
      '  </header>' +
      '  <div class="cpanel-log" id="cpanelLog"></div>' +
      '  <div class="cchips" id="cpanelChips">' +
      '    <button class="chip" type="button">كام متر في الفدان؟</button>' +
      '    <button class="chip" type="button">إزاي أحسب مساحة مضلع بالإحداثيات؟</button>' +
      '    <button class="chip" type="button">إيه الفرق بين الميل بالنسبة المئوية والدرجات؟</button>' +
      '  </div>' +
      '  <form class="cpanel-form" id="cpanelForm" autocomplete="off">' +
      '    <input id="cpanelInput" type="text" maxlength="800" placeholder="' + t('اكتب سؤالك…') + '" aria-label="' + t('سؤالك') + '">' +
      '    <button class="csend" id="cpanelSend" type="submit" aria-label="' + t('إرسال') + '">' +
      '      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M4 12 20 4l-6.5 16-2.6-6.4L4 12z"/></svg>' +
      '    </button>' +
      '  </form>' +
      '</section>' +
      '<button type="button" class="cmini" id="cpanelMini" aria-label="' + t('فتح المحادثة') + '">' +
      '  <span class="cavatar sm"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><rect x="4.6" y="7.6" width="14.8" height="12" rx="4.2"/><path d="M12 7.6V5.4"/><circle cx="12" cy="3.7" r="1.7" fill="currentColor" stroke="none"/><circle cx="9.5" cy="13.2" r="1.25" fill="currentColor" stroke="none"/><circle cx="14.5" cy="13.2" r="1.25" fill="currentColor" stroke="none"/><path d="M9.7 16.6c.6.65 1.4 1 2.3 1s1.7-.35 2.3-1"/></svg></span>' +
      '  <span class="cmini-txt"><b>' + t('مساعد مساحة | GIS') + '</b><i id="cminiLast">' + t('اضغط لتكمل المحادثة') + '</i></span>' +
      '  <span class="cmini-up"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m6 15 6-6 6 6"/></svg></span>' +
      '</button>';
    document.body.appendChild(d);
    el.wrap = d;
    el.bd = d.querySelector('#cpanelBd');
    el.panel = d.querySelector('#cpanel');
    el.log = d.querySelector('#cpanelLog');
    el.input = d.querySelector('#cpanelInput');
    el.form = d.querySelector('#cpanelForm');
    el.send = d.querySelector('#cpanelSend');
    el.state = d.querySelector('#cpanelState');
    el.chips = d.querySelector('#cpanelChips');
    el.grab = d.querySelector('#cpanelGrab');
    el.mini = d.querySelector('#cpanelMini');
    el.miniLast = d.querySelector('#cminiLast');
    el.head = d.querySelector('.cpanel-head');

    el.bd.addEventListener('click', close);
    d.querySelector('#cpanelClose').addEventListener('click', close);
    d.querySelector('#cpanelMin').addEventListener('click', collapse);
    el.mini.addEventListener('click', function () { open(); });
    el.form.addEventListener('submit', function (e) { e.preventDefault(); ask(el.input.value); });
    el.chips.addEventListener('click', function (e) {
      var b = e.target.closest ? e.target.closest('.chip') : null;
      if (b) ask(b.textContent);
    });

    // سحب لتحت للإغلاق
    function down(y) { dragging = true; lastY = y; el.panel.style.transition = 'none'; }
    function move(y) {
      if (!dragging) return;
      var dy = Math.max(0, y - lastY);
      el.panel.style.transform = 'translateY(' + dy + 'px)';
    }
    function up(y) {
      if (!dragging) return;
      dragging = false;
      el.panel.style.transition = '';
      var dy = Math.max(0, y - lastY);
      el.panel.style.transform = '';
      if (dy > 90) collapse();
    }
    [el.grab, el.head].forEach(function (h) {
      h.addEventListener('touchstart', function (e) { down(e.touches[0].clientY); }, { passive: true });
      h.addEventListener('touchmove', function (e) { move(e.touches[0].clientY); }, { passive: true });
      h.addEventListener('touchend', function (e) { up(e.changedTouches[0].clientY); });
    });
  }

  function bubble(text, who) {
    var b = document.createElement('div');
    b.className = 'cmsg ' + who;
    if (who === 'bot') b.innerHTML = pretty(text); else b.textContent = text;
    el.log.appendChild(b);
    el.log.scrollTop = el.log.scrollHeight;
    return b;
  }

  function typing() {
    var b = document.createElement('div');
    b.className = 'cmsg bot typing';
    b.innerHTML = '<span></span><span></span><span></span>';
    el.log.appendChild(b);
    el.log.scrollTop = el.log.scrollHeight;
    return b;
  }

  function hello() {
    bubble(t('أهلاً 👋 أنا مساعد «مساحة | GIS». اسألني في الحسابات، الإحداثيات، المساحات، الميول، أو خطوات العمل على ArcGIS و QGIS.'), 'bot');
  }

  function ask(message) {
    if (busy) return;
    var text = String(message || '').trim();
    if (!text) return;
    busy = true;
    bubble(text, 'me');
    el.input.value = '';
    el.input.disabled = true; el.send.disabled = true;
    el.state.textContent = t('بيكتب…');
    var ty = typing();

    var payload = { message: text };
    if (interactionId) payload.previous_interaction_id = interactionId;

    fetch(API + '/api/chat', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify(payload)
    })
      .then(function (res) { return res.json().catch(function () { return {}; }).then(function (d) { return { ok: res.ok, status: res.status, data: d }; }); })
      .then(function (r) {
        ty.remove();
        if (r.ok && r.data && r.data.reply) {
          bubble(r.data.reply, 'bot');
          if (r.data.interaction_id) interactionId = r.data.interaction_id;
        } else if (r.status === 429) {
          bubble(t('الخدمة مزحومة دلوقتي. استنى دقيقة وجرّب تاني.'), 'bot err');
        } else if (r.status >= 500) {
          bubble(t('في مشكلة عندنا دلوقتي مش عندك. جرّب تاني بعد شوية.'), 'bot err');
        } else {
          bubble(t('مش فاهم السؤال كويس. ممكن تعيده بصيغة تانية؟'), 'bot err');
        }
      })
      .catch(function () {
        ty.remove();
        bubble(t('مش قادر أوصل للنت. اتأكد من الاتصال وجرّب تاني.'), 'bot err');
      })
      .then(function () {
        busy = false;
        el.input.disabled = false; el.send.disabled = false;
        el.state.textContent = t('متصل');
        try { el.input.focus(); } catch (e) { }
      });
  }

  function open() {
    build();
    if (!el.log.childElementCount) hello();
    el.wrap.classList.remove('min');
    el.wrap.classList.add('on');
    document.documentElement.classList.add('cpanel-open');
    setTimeout(function () { try { el.input.focus(); } catch (e) { } }, 220);
  }
  // سحب لتحت: تصغير لشريط صغير بدل ما يقفل المحادثة
  function collapse() {
    if (!el.wrap) return;
    var last = el.log.lastElementChild;
    if (el.miniLast) el.miniLast.textContent = last ? last.textContent.slice(0, 46) : t('اضغط لتكمل المحادثة');
    el.wrap.classList.remove('on');
    el.wrap.classList.add('min');
    document.documentElement.classList.remove('cpanel-open');
  }
  function close() {
    if (!el.wrap) return;
    el.wrap.classList.remove('on');
    el.wrap.classList.remove('min');
    document.documentElement.classList.remove('cpanel-open');
  }

  // زرار البوت العايم يفتح البانل بدل ما يروح لصفحة كاملة
  document.addEventListener('click', function (e) {
    var a = e.target.closest ? e.target.closest('.fab-bot, [data-open-chat]') : null;
    if (!a) return;
    e.preventDefault();
    open();
  });

  window.MasahaChat = { open: open, close: close, collapse: collapse };

  // صفحة البوت القديمة (bot.html): نخفي الشات القديم ونفتح البانل الجديد مكانه
  if (document.body.getAttribute('data-page') === 'bot') {
    var olds = document.querySelectorAll('.chat-head, .chat');
    for (var oi = 0; oi < olds.length; oi++) olds[oi].style.display = 'none';
    open();
  }
})();
