/* Menggantikan google.script.run saat halaman dibuka di luar Apps Script (Netlify). */
(function () {
  if (typeof google !== 'undefined' && google.script && google.script.run) return;
  function call(fn, args) {
    var url = window.GAS_URL || '';
    if (!/^https:\/\/script\.google\.com\/macros\/s\/.+\/exec/.test(url)) return Promise.reject(new Error('Alamat Apps Script belum diisi di config.js.'));
    return fetch(url, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify({ fn: fn, args: args }) })
      .then(function (r) { return r.json(); })
      .then(function (j) { if (!j || !j.gw) throw new Error('Balasan server tidak dikenal.'); if (!j.ok) throw new Error(j.error || 'Gagal memproses.'); return j.result; });
  }
  function makeRun() {
    var ok = function () {}, fail = function () {};
    var proxy = new Proxy({}, { get: function (_, name) {
      if (name === 'withSuccessHandler') return function (f) { ok = f; return proxy; };
      if (name === 'withFailureHandler') return function (f) { fail = f; return proxy; };
      return function () { call(String(name), Array.prototype.slice.call(arguments)).then(ok, fail); };
    } });
    return proxy;
  }
  window.google = window.google || {};
  window.google.script = window.google.script || {};
  Object.defineProperty(window.google.script, 'run', { get: makeRun });
})();
