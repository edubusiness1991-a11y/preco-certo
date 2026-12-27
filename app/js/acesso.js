/* Código de acesso (app e mini-apps da IA, PT/ES/EN): guarda o desbloqueio em localStorage + IndexedDB + cookie e desenha a tela do código. Não toca nos dados das receitas. */
(function () {
  'use strict';
  var TX = {
    pt: { p: 'O seu código de acesso está no PDF da sua compra (Hotmart → Minhas compras → {prod}).', buy: 'Abrir minhas compras', lb: 'Código de acesso', ph: 'Digite ou cole o código', paste: 'Colar', pasteFail: 'Toque e segure no campo e escolha Colar.', err: 'Esse código não confere. Copie o código do PDF da sua compra.', go: 'Entrar' },
    es: { p: 'Tu código de acceso está en el PDF de tu compra (Hotmart → Mis compras → {prod}).', buy: 'Abrir mis compras', lb: 'Código de acceso', ph: 'Escribe o pega el código', paste: 'Pegar', pasteFail: 'Mantén presionado el campo y elige Pegar.', err: 'Ese código no coincide. Copia el código del PDF de tu compra.', go: 'Entrar' },
    en: { p: 'Your access code is in the PDF of your purchase (Hotmart → My purchases → {prod}).', buy: 'Open my purchases', lb: 'Access code', ph: 'Type or paste the code', paste: 'Paste', pasteFail: 'Press and hold the field, then choose Paste.', err: 'That code does not match. Copy the code from your purchase PDF.', go: 'Enter' }
  };
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  // aceita maiúsculas/minúsculas, com ou sem hífen e espaços
  function norm(s) { return String(s || '').toUpperCase().replace(/[^A-Z0-9]/g, ''); }
  // se colarem o link inteiro, pega só o código
  function extract(s) { var m = /[?&]c=([^&#\s]+)/i.exec(String(s || '')); return m ? m[1] : String(s || ''); }

  var PATH = location.pathname.indexOf('/preco-certo/') === 0 ? '/preco-certo/' : '/';
  function ckGet(k) { var m = new RegExp('(?:^|; )' + k + '=([^;]*)').exec(document.cookie); return m ? decodeURIComponent(m[1]) : null; }
  function ckSet(k, v) { try { document.cookie = k + '=' + encodeURIComponent(v) + '; Max-Age=34560000; Path=' + PATH + '; SameSite=Lax' + (location.protocol === 'https:' ? '; Secure' : ''); } catch (e) {} }
  function lsGet(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
  function lsSet(k, v) { try { localStorage.setItem(k, v); } catch (e) {} }

  var dbP = null;
  function db() {
    if (!dbP) dbP = new Promise(function (ok, no) { var r = indexedDB.open('anna-acesso', 1); r.onupgradeneeded = function () { r.result.createObjectStore('kv'); }; r.onsuccess = function () { ok(r.result); }; r.onerror = function () { no(r.error); }; });
    return dbP;
  }
  function idbOp(mode, fn) {
    var p = db().then(function (d) { return new Promise(function (ok) { var tx = d.transaction('kv', mode), r = fn(tx.objectStore('kv')); tx.oncomplete = function () { ok(r.result == null ? null : r.result); }; tx.onerror = function () { ok(null); }; }); }).catch(function () { return null; });
    return Promise.race([p, new Promise(function (ok) { setTimeout(function () { ok(null); }, 1500); })]);
  }

  // código guardado neste aparelho (para recompor o ?c= do ícone no iPhone)
  function code(key) { var c = lsGet(key + '_c') || ckGet(key); return c && c !== '1' ? c : ''; }
  function save(key, c) {
    c = norm(c) ? String(c).trim() : code(key);
    lsSet(key, '1'); if (c) lsSet(key + '_c', c);
    ckSet(key, c || '1'); idbOp('readwrite', function (s) { return s.put(c || '1', key); });
  }
  // resolve true se o aparelho já foi liberado; repõe as cópias que sumiram
  function has(key) {
    if (lsGet(key) === '1' || ckGet(key)) { save(key); return Promise.resolve(true); }
    return idbOp('readonly', function (s) { return s.get(key); }).then(function (v) { if (!v) return false; save(key, v === '1' ? '' : v); return true; });
  }

  // o = { el, lang, name, product, img, check(codigo) -> Promise<bool>, ok(codigo) }
  function screen(o) {
    var t = TX[o.lang] || TX.pt, g = o.el; g.className = 'open'; document.body.classList.add('noscroll');
    g.innerHTML = '<div class="gin"><img class="av big" src="' + o.img + '" alt="Anna" width="96" height="96"><h1>' + esc(o.name) + '</h1><p>' + esc(t.p.replace('{prod}', o.product)) + '</p>' +
      '<a class="btn mint" href="https://consumer.hotmart.com/" target="_blank" rel="noopener"><span>' + esc(t.buy) + '</span></a>' +
      '<label class="fld"><span class="lb">' + esc(t.lb) + '</span><span class="iw"><input id="gc" type="text" autocomplete="off" autocorrect="off" autocapitalize="characters" spellcheck="false" placeholder="' + esc(t.ph) + '"></span></label>' +
      '<button type="button" class="btn ghost" id="gp"><span>' + esc(t.paste) + '</span></button><div class="pill r" id="ge" role="alert" style="display:none"></div>' +
      '<button type="button" class="btn pri big" id="gb"><span>' + esc(t.go) + '</span></button></div>';
    var inp = g.querySelector('#gc'), msg = g.querySelector('#ge');
    function show(m) { msg.textContent = m; msg.style.display = 'block'; }
    function go() {
      var c = extract(inp.value).trim();
      o.check(c).then(function (good) { if (!good) { show(t.err); return; } g.className = ''; g.innerHTML = ''; document.body.classList.remove('noscroll'); o.ok(c); });
    }
    g.querySelector('#gb').addEventListener('click', go);
    inp.addEventListener('keydown', function (e) { if (e.key === 'Enter') go(); });
    g.querySelector('#gp').addEventListener('click', function () {
      function no() { inp.focus(); show(t.pasteFail); }
      try { navigator.clipboard.readText().then(function (s) { if (!s) { no(); return; } inp.value = extract(s).trim(); msg.style.display = 'none'; go(); }, no); } catch (e) { no(); }
    });
  }
  window.AnnaAcesso = { norm: norm, extract: extract, has: has, save: save, code: code, screen: screen };
})();
