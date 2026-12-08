/* مساحة | GIS — شات البوت */
(function () {
  var body = document.body;
  var log = document.getElementById('chatLog');
  if (!log) return;

  var form = document.getElementById('chatForm');
  var input = document.getElementById('chatInput');
  var sendBtn = document.getElementById('chatSend');
  var note = document.getElementById('chatNote');
  var newBtn = document.getElementById('chatNew');
  var chips = document.getElementById('chatChips');

  var qs = new URLSearchParams(location.search);
  var API = (qs.get('api') || body.getAttribute('data-bot-api') || '').replace(/\/+$/, '');
  var interactionId = null;
  var busy = false;

  function setNote(text, kind) {
    if (!note) return;
    note.textContent = text || '';
    note.className = 'chat-note' + (kind ? ' ' + kind : '');
  }

  function esc(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;');
  }

  // الردود بتيجي من الموديل فيها **عريض** وأحيانًا رموز LaTeX. بنحوّلها لنص نضيف.
  function pretty(text) {
    var s = esc(text);
    s = s.replace(/\\\[([\s\S]*?)\\\]/g, '$1').replace(/\\\(([\s\S]*?)\\\)/g, '$1');
    s = s.replace(/\$([^$\n]+)\$/g, '$1');
    s = s.replace(/\\frac\{([^{}]*)\}\{([^{}]*)\}/g, '($1) ÷ ($2)');
    s = s.replace(/\\times/g, '×').replace(/\\div/g, '÷').replace(/\\approx/g, '≈');
    s = s.replace(/\\text\{([^{}]*)\}/g, '$1');
    s = s.replace(/\\[a-zA-Z]+/g, '');
    s = s.replace(/\*\*([^*\n]+)\*\*/g, '<strong>$1</strong>');
    return s;
  }

  function bubble(text, who) {
    var el = document.createElement('div');
    el.className = 'msg ' + who;
    if (String(who).indexOf('bot') === 0) el.innerHTML = pretty(text);
    else el.textContent = text;
    log.appendChild(el);
    log.scrollTop = log.scrollHeight;
    return el;
  }

  function typing() {
    var el = document.createElement('div');
    el.className = 'msg bot typing';
    el.innerHTML = '<span></span><span></span><span></span>';
    log.appendChild(el);
    log.scrollTop = log.scrollHeight;
    return el;
  }

  if (!API) {
    setNote('البوت لسه مش متوصل بالسيرفر — بنجهّزه. جرّب قسم الأدوات في الوقت ده.', 'warn');
    if (sendBtn) sendBtn.disabled = true;
    if (input) input.disabled = true;
  }

  function ask(message) {
    if (busy || !API) return;
    var text = String(message || '').trim();
    if (!text) return;

    busy = true;
    bubble(text, 'me');
    input.value = '';
    input.disabled = true;
    sendBtn.disabled = true;
    setNote('بيفكر…');
    var t = typing();

    var payload = { message: text };
    if (interactionId) payload.previous_interaction_id = interactionId;

    fetch(API + '/api/chat', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify(payload)
    })
      .then(function (res) {
        return res.json().catch(function () { return {}; }).then(function (data) {
          return { ok: res.ok, status: res.status, data: data };
        });
      })
      .then(function (r) {
        t.remove();
        if (r.ok && r.data && r.data.reply) {
          bubble(r.data.reply, 'bot');
          if (r.data.interaction_id) interactionId = r.data.interaction_id;
          setNote('');
        } else if (r.status === 429) {
          bubble('الخدمة مزحومة دلوقتي. استنى دقيقة وجرّب تاني.', 'bot err');
          setNote('');
        } else {
          bubble('حصلت مشكلة وأنا بجاوب. جرّب تاني بعد شوية.', 'bot err');
          setNote('');
        }
      })
      .catch(function () {
        t.remove();
        bubble('مش قادر أوصل للسيرفر. اتأكد من النت وجرّب تاني.', 'bot err');
        setNote('');
      })
      .then(function () {
        busy = false;
        input.disabled = false;
        sendBtn.disabled = false;
        input.focus();
      });
  }

  if (form) {
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      ask(input.value);
    });
  }

  if (chips) {
    chips.addEventListener('click', function (e) {
      var b = e.target.closest ? e.target.closest('.chip') : null;
      if (!b) return;
      ask(b.textContent);
    });
  }

  if (newBtn) {
    newBtn.addEventListener('click', function () {
      interactionId = null;
      log.innerHTML = '';
      bubble('محادثة جديدة. اسأل براحتك.', 'bot');
      setNote('');
      if (input && !input.disabled) input.focus();
    });
  }
})();
