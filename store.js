/* مساحة | GIS — تخزين محلي: تقدّم الكورسات ومحفوظات الأدوات (على الجهاز بس) */
(function () {
  var K_DONE = 'mg.courses.done';
  var K_SAVED = 'mg.tools.saved';
  var K_NAME = 'mg.profile.name';
  var K_CTOTAL = 'mg.courses.total';

  function read(key, fallback) {
    try {
      var raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch (e) { return fallback; }
  }
  function write(key, val) {
    try { localStorage.setItem(key, JSON.stringify(val)); return true; }
    catch (e) { return false; }
  }

  var store = {
    available: (function () {
      try { localStorage.setItem('mg.ping', '1'); localStorage.removeItem('mg.ping'); return true; }
      catch (e) { return false; }
    })(),
    done: function () { return read(K_DONE, {}); },
    isDone: function (id) { return !!store.done()[id]; },
    setDone: function (id, on, title) {
      var d = store.done();
      if (on) { d[id] = { at: Date.now(), title: title || '' }; }
      else { delete d[id]; }
      write(K_DONE, d);
      return d;
    },
    doneCount: function () { return Object.keys(store.done()).length; },
    doneList: function () {
      var d = store.done();
      return Object.keys(d).map(function (id) {
        return { id: id, title: (d[id] && d[id].title) || id, at: (d[id] && d[id].at) || 0 };
      }).sort(function (a, b) { return b.at - a.at; });
    },
    clearDone: function () { write(K_DONE, {}); },
    saved: function () { return read(K_SAVED, []); },
    addSaved: function (item) {
      var a = store.saved();
      a.unshift(item);
      if (a.length > 60) a = a.slice(0, 60);
      write(K_SAVED, a);
      return a;
    },
    removeSaved: function (id) {
      var a = store.saved().filter(function (x) { return x.id !== id; });
      write(K_SAVED, a);
      return a;
    },
    clearSaved: function () { write(K_SAVED, []); },
    courseTotal: function () { return read(K_CTOTAL, 0) || 0; },
    setCourseTotal: function (n) { return write(K_CTOTAL, n); },
    name: function () { return read(K_NAME, ''); },
    setName: function (n) { write(K_NAME, n); }
  };

  window.MG = store;
})();
