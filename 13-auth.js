/* مساحة | GIS — حساب محلي على الجهاز: بدون سيرفر، بدون شبكة، بيفضل داخل */
(function () {
  'use strict';
  var ACC = 'masaha:account', SES = 'masaha:session';
  var root = document.documentElement;

  function get(k) { try { return JSON.parse(localStorage.getItem(k) || 'null'); } catch (e) { return null; } }
  function set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  function rm(k) { try { localStorage.removeItem(k); } catch (e) {} }

  function b64(bytes) {
    var b = bytes instanceof Uint8Array ? bytes : new Uint8Array(bytes), s = '';
    for (var i = 0; i < b.length; i++) s += String.fromCharCode(b[i]);
    return btoa(s);
  }
  function unb64(s) {
    var bin = atob(s), a = new Uint8Array(bin.length);
    for (var i = 0; i < bin.length; i++) a[i] = bin.charCodeAt(i);
    return a;
  }
  function weak(pass, salt) {
    var s = salt + '|' + pass, h1 = 0x811c9dc5, h2 = 0xc2b2ae35;
    for (var r = 0; r < 1500; r++) {
      for (var i = 0; i < s.length; i++) { var c = s.charCodeAt(i); h1 = ((h1 ^ c) * 16777619) >>> 0; h2 = ((h2 + c) * 2246822519) >>> 0; }
      s = h1.toString(16) + h2.toString(16);
    }
    return 'w:' + h1.toString(16) + h2.toString(16);
  }
  function kdf(pass, saltB64) {
    var salt = saltB64 ? unb64(saltB64) : crypto.getRandomValues(new Uint8Array(16));
    var sb = b64(salt);
    try {
      if (window.crypto && crypto.subtle && crypto.subtle.importKey && window.TextEncoder) {
        return crypto.subtle.importKey('raw', new TextEncoder().encode(pass), 'PBKDF2', false, ['deriveBits'])
          .then(function (key) { return crypto.subtle.deriveBits({ name: 'PBKDF2', salt: salt, iterations: 120000, hash: 'SHA-256' }, key, 256); })
          .then(function (bits) { return { salt: sb, hash: 'p:' + b64(bits) }; })
          ['catch'](function () { return { salt: sb, hash: weak(pass, sb) }; });
      }
    } catch (e) {}
    return Promise.resolve({ salt: sb, hash: weak(pass, sb) });
  }

  function signedIn() { return !!(get(ACC) && get(SES)); }
  if (!signedIn()) root.classList.add('auth-lock');

  var ICON = {
    mark: '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"><circle cx="12" cy="12" r="9"/><path d="M12 3v3M12 18v3M3 12h3M18 12h3"/><path d="m15 9-2.2 5.2L9 15l2.2-5.2z"/></svg>',
    markBig: '<svg width="38" height="38" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"><circle cx="12" cy="12" r="9"/><path d="M12 3v3M12 18v3M3 12h3M18 12h3"/><path d="m15 9-2.2 5.2L9 15l2.2-5.2z"/></svg>',
    eye: '<svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12S18 18.5 12 18.5 2.5 12 2.5 12Z"/><circle cx="12" cy="12" r="3.1"/></svg>',
    eyeOff: '<svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M3 3l18 18"/><path d="M10.6 6.1A9.9 9.9 0 0 1 12 6c6 0 9.5 6 9.5 6a17 17 0 0 1-3.4 4.1M6.4 8.2A16.7 16.7 0 0 0 2.5 12S6 18 12 18c1 0 1.9-.1 2.8-.4"/></svg>',
    lock: '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"><rect x="4" y="10" width="16" height="10" rx="2.5"/><path d="M8 10V7.5a4 4 0 0 1 8 0V10"/></svg>',
    alert: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="12" r="9"/><path d="M12 7.5v5.5M12 16.4v.2"/></svg>'
  };

  function pw(label, id, ph) {
    return '<div class="as-field as-pw"><span>' + label + '</span><div class="as-inp">' +
      '<input id="' + id + '" type="password" placeholder="' + ph + '" autocomplete="new-password">' +
      '<button class="as-eye" type="button" data-eye="' + id + '" aria-label="إظهار كلمة المرور">' + ICON.eye + '</button>' +
      '</div></div>';
  }
  function field(label, id, type, ph, val, ltr) {
    return '<div class="as-field"><span>' + label + '</span><div class="as-inp">' +
      '<input id="' + id + '" type="' + type + '" placeholder="' + (ph || '') + '" value="' + (val || '') + '"' + (ltr ? ' dir="ltr"' : '') + '>' +
      '</div></div>';
  }
  var brand = '<div class="as-brand"><span class="as-mark">' + ICON.mark + '</span>' +
    '<span><span class="as-bname">مساحة | GIS</span><small class="as-bsub">منصة مهندسي المساحة والطلاب</small></span></div>';

  var scr = {};

  scr.empty = function () {
    return brand.replace(brand, '') + '<div class="as-body center">' +
      '<span class="as-mark big">' + ICON.markBig + '</span>' +
      '<h1>لسه مفيش حساب على الجهاز</h1>' +
      '<p class="as-lead" style="max-width:290px">أول مرة تفتح مساحة على الموبايل ده. اعمل حساب صغير بيتخزن هنا، وهتفضل داخل عليه بعد كده من غير ما تكتبه كل مرة.</p>' +
      '<button class="as-btn as-primary as-btn-narrow" data-go="signup">إنشاء حساب جديد</button>' +
      '<button class="as-btn as-ghost as-btn-narrow" data-go="nologin">عندي حساب بالفعل</button>' +
      '<div class="as-msg" id="asMsg"></div>' +
      '<div class="as-note as-center-note" style="margin-top:20px">' + ICON.lock +
      '<span>مفيش سيرفر ومفيش مزامنة. لو مسحت التطبيق، الحساب بيتمسح معاه.</span></div></div>';
  };

  scr.login = function (err) {
    var acc = get(ACC) || {};
    return brand + '<div class="as-body">' +
      '<h1>أهلاً بيك تاني</h1><p class="as-lead">سجّل دخولك عشان تكمّل شغلك على الجهاز ده.</p>' +
      field('البريد الإلكتروني', 'asEmail', 'email', '', acc.email || '', true) +
      '<div class="as-field as-pw' + (err ? ' as-err' : '') + '"><span>كلمة المرور</span><div class="as-inp">' +
      '<input id="asPass" type="password" placeholder="" autocomplete="current-password">' +
      '<button class="as-eye" type="button" data-eye="asPass" aria-label="إظهار كلمة المرور">' + ICON.eye + '</button></div>' +
      (err ? '<div class="as-emsg">' + ICON.alert + '<span>كلمة المرور غلط. جرّب تاني أو اعمل إعادة تعيين.</span></div>' : '') +
      '</div><div class="as-row"><button class="as-link" type="button" data-go="reset">نسيت كلمة المرور؟</button></div>' +
      '<button class="as-btn as-primary" data-do="login">دخول</button>' +
      (acc.email ? '' : '<button class="as-btn as-ghost" data-go="signup">إنشاء حساب جديد</button>') +
      '<div class="as-msg" id="asMsg"></div>' +
      '<div class="as-note">' + ICON.lock + '<span>الحساب على الجهاز ده بس. بياناتك مش بتطلع من الموبايل ومفيش سيرفر بيستقبلها.</span></div></div>';
  };

  scr.signup = function () {
    return brand + '<div class="as-body">' +
      '<h1>إنشاء حساب</h1><p class="as-lead">حساب صغير على الجهاز ده، بيفتحلك بياناتك وإعداداتك.</p>' +
      field('الاسم', 'asName', 'text', 'اكتب اسمك') +
      field('البريد الإلكتروني', 'asEmail', 'email', 'name@example.com', '', true) +
      pw('كلمة المرور', 'asPass', '8 حروف على الأقل') +
      pw('تأكيد كلمة المرور', 'asPass2', 'اكتبها تاني') +
      '<button class="as-btn as-primary" style="margin-top:6px" data-do="signup">إنشاء الحساب</button>' +
      '<button class="as-btn as-ghost" data-go="login">عندي حساب بالفعل</button>' +
      '<div class="as-msg" id="asMsg"></div>' +
      '<div class="as-note">' + ICON.lock + '<span>مش محتاج تأكيد إيميل ولا كود. الحساب بيتخزن على الموبايل، وهتفضل داخل بعد كده.</span></div></div>';
  };

  scr.reset = function (mode) {
    var acc = get(ACC) || {};
    return brand + '<div class="as-body">' +
      '<h1>إعادة تعيين كلمة المرور</h1>' +
      '<p class="as-lead">بنعيد تعيين كلمة المرور للحساب المحلي على الجهاز ده. الاسم والإيميل بيفضلوا زي ما هما.</p>' +
      field('البريد الإلكتروني', 'asEmail', 'email', '', acc.email || '', true) +
      pw('كلمة المرور الجديدة', 'asPass', '8 حروف على الأقل') +
      pw('تأكيد كلمة المرور الجديدة', 'asPass2', 'اكتبها تاني') +
      '<button class="as-btn as-primary" style="margin-top:6px" data-do="reset">حفظ كلمة المرور</button>' +
      (mode === 'settings' ? '<button class="as-btn as-ghost" data-go="cancel">إلغاء</button>' : '<button class="as-btn as-ghost" data-go="login">رجوع للدخول</button>') +
      '<div class="as-msg" id="asMsg"></div></div>';
  };

  var overlay, current = '';

  function mount(name, arg) {
    current = name;
    overlay.innerHTML = '<div class="as-glow"></div><div class="as-wrap">' + scr[name](arg) + '</div>';
    var m = overlay.querySelector('#asMsg');
    if (m) m.textContent = '';
    var f = (name === 'login' && arg) ? overlay.querySelector('#asPass') : overlay.querySelector('input');
    if (f && name !== 'empty') { try { f.focus(); } catch (e) {} }
  }

  function msg(text) {
    var m = overlay.querySelector('#asMsg');
    if (!m) return;
    m.textContent = text || '';
    m.className = 'as-msg' + (text ? ' on' : '');
  }

  function val(id) { var e = overlay.querySelector('#' + id); return e ? e.value.trim() : ''; }

  function unlock() {
    root.classList.remove('auth-lock');
    if (overlay && overlay.parentNode) overlay.parentNode.removeChild(overlay);
    overlay = null;
    fill();
    try { document.dispatchEvent(new CustomEvent('masaha-auth')); } catch (e) {}
  }

  function fill() {
    var acc = get(ACC);
    if (!acc) return;
    var at = Number(acc.at) || 0;
    var map = { name: acc.name, email: acc.email, since: at > 1577836800000 ? new Date(at).toLocaleDateString('ar-EG', { year: 'numeric', month: 'long', day: 'numeric' }) : '' };
    [].forEach.call(document.querySelectorAll('[data-auth]'), function (el) {
      var k = el.getAttribute('data-auth');
      if (k === 'signout') return;
      var v = map[k];
      var row = el.closest ? el.closest('.set-row') : null;
      if (v == null || v === '') { if (row) row.hidden = true; return; }
      el.textContent = v;
      if (row) row.hidden = false;
    });
  }

  function doLogin() {
    var acc = get(ACC);
    if (!acc) { mount('empty'); return; }
    var email = val('asEmail').toLowerCase(), pass = val('asPass');
    if (!email || !pass) { msg('اكتب الإيميل وكلمة المرور.'); return; }
    if (email !== String(acc.email || '').toLowerCase()) { msg('الإيميل ده مش متسجل على الجهاز.'); return; }
    kdf(pass, acc.pass.salt).then(function (r) {
      if (r.hash !== acc.pass.hash) { mount('login', true); return; }
      set(SES, { email: acc.email, at: Date.now() });
      unlock();
    });
  }

  function doSignup() {
    if (get(ACC)) { mount('login'); return; }
    var name = val('asName'), email = val('asEmail').toLowerCase(), p1 = val('asPass'), p2 = val('asPass2');
    if (name.length < 2) { msg('اكتب اسمك (حرفين على الأقل).'); return; }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) { msg('اكتب بريد إلكتروني صحيح.'); return; }
    if (p1.length < 8) { msg('كلمة المرور لازم 8 حروف على الأقل.'); return; }
    if (p1 !== p2) { msg('كلمتا المرور مش متطابقتين.'); return; }
    kdf(p1).then(function (r) {
      set(ACC, { name: name, email: email, pass: r, at: Date.now() });
      set(SES, { email: email, at: Date.now() });
      unlock();
    });
  }

  function doReset() {
    var acc = get(ACC);
    if (!acc) { mount('empty'); return; }
    var email = val('asEmail').toLowerCase(), p1 = val('asPass'), p2 = val('asPass2');
    if (email !== String(acc.email || '').toLowerCase()) { msg('الإيميل ده مش متسجل على الجهاز.'); return; }
    if (p1.length < 8) { msg('كلمة المرور الجديدة لازم 8 حروف على الأقل.'); return; }
    if (p1 !== p2) { msg('كلمتا المرور مش متطابقتين.'); return; }
    kdf(p1).then(function (r) {
      acc.pass = r;
      set(ACC, acc);
      set(SES, { email: acc.email, at: Date.now() });
      unlock();
    });
  }

  document.addEventListener('click', function (e) {
    var t = e.target && e.target.closest ? e.target : null;
    if (!t) return;
    var out0 = t.closest('[data-auth="signout"]');
    if (out0) { window.MasahaAuth.signOut(); return; }
    var accBtn = t.closest('[data-acc="reset"]');
    if (accBtn) { window.MasahaAuth.openReset(); return; }
    if (!overlay) return;
    var eye = t.closest('[data-eye]');
    if (eye) {
      var inp = overlay.querySelector('#' + eye.getAttribute('data-eye'));
      if (inp) {
        var show = inp.type === 'password';
        inp.type = show ? 'text' : 'password';
        eye.innerHTML = show ? ICON.eyeOff : ICON.eye;
      }
      return;
    }
    var go = t.closest('[data-go]');
    if (go) {
      var g = go.getAttribute('data-go');
      if (g === 'nologin') { mount('login'); return; }
      if (g === 'cancel') { unlock(); return; }
      mount(g);
      return;
    }
    var act = t.closest('[data-do]');
    if (act) {
      var d = act.getAttribute('data-do');
      if (d === 'login') doLogin();
      else if (d === 'signup') doSignup();
      else if (d === 'reset') doReset();
      return;
    }
    var out = t.closest('[data-auth="signout"]');
    if (out) window.MasahaAuth.signOut();
  });

  document.addEventListener('keydown', function (e) {
    if (!overlay || e.key !== 'Enter') return;
    if (current === 'login') doLogin();
    else if (current === 'signup') doSignup();
    else if (current === 'reset') doReset();
  });

  window.MasahaAuth = {
    account: function () { return get(ACC); },
    signedIn: signedIn,
    openReset: function () {
      if (!signedIn()) return false;
      if (!overlay) {
        overlay = document.createElement('div');
        overlay.id = 'authScreen';
        document.body.appendChild(overlay);
      }
      root.classList.add('auth-lock');
      mount('reset', 'settings');
      return true;
    },
    signOut: function () {
      rm(SES);
      try { location.href = 'index.html'; } catch (e) { location.reload(); }
    }
  };

  function boot() {
    if (signedIn()) { fill(); return; }
    overlay = document.createElement('div');
    overlay.id = 'authScreen';
    document.body.appendChild(overlay);
    mount(get(ACC) ? 'login' : 'empty');
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
