/* IA da Confeiteira: mini-app sem servidor e sem chave de API. Tudo fica no aparelho (localStorage). */
(function () {
  'use strict';
  var D = window.IA_DATA, KEY = 'ia_state_v1', OKKEY = 'ia_ok_pt', ANNA = '../app/img/anna-320.webp';
  var S = { v: {}, used: {} }, view, toastT;
  function $(s, r) { return (r || document).querySelector(s); }
  function $$(s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function svg(p) { return '<svg viewBox="0 0 24 24" aria-hidden="true">' + p + '</svg>'; }
  var ICON = {
    1: svg('<rect x="3" y="6" width="18" height="14" rx="3"/><circle cx="12" cy="13" r="3.5"/><path d="M8 6l1.5-2h5L16 6"/>'),
    2: svg('<path d="M6 3h12v18H6z"/><path d="M9 8h6M9 12h6M9 16h4"/>'),
    3: svg('<path d="M4 5h16v11H9l-5 4z"/><path d="M8 10h8"/>'),
    4: svg('<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/>'),
    5: svg('<path d="M4 6h16M4 12h16M4 18h10"/><path d="M17 16l2 2 3-4"/>'),
    back: svg('<path d="M15 5l-7 7 7 7"/>')
  };
  var SHORT = ['Fotos', 'Cardápio', 'Orçamento', 'Datas', 'Semana'];

  function load() { try { var s = JSON.parse(localStorage.getItem(KEY) || 'null'); if (s && s.v) S = s; } catch (e) {} if (!S.used) S.used = {}; }
  function save() { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} }
  function toast(m) { var t = $('#toast'); t.textContent = m; t.className = 'show'; clearTimeout(toastT); toastT = setTimeout(function () { t.className = ''; }, 3200); }
  function byId(id) { for (var i = 0; i < D.cmds.length; i++) if (D.cmds[i].i === id) return D.cmds[i]; return null; }
  function vals(c) { var a = S.v[c.i]; return Array.isArray(a) ? a : []; }
  function missing(c) { var v = vals(c), n = 0; c.f.forEach(function (f, k) { if (!String(v[k] || '').trim()) n++; }); return n; }
  function build(c, html) {
    var v = vals(c), out = '';
    c.p.forEach(function (part, k) {
      out += html ? esc(part) : part;
      if (k < c.f.length) {
        var x = String(v[k] || '').trim();
        if (x) out += html ? esc(x) : x; else out += html ? '<i>[' + esc(c.f[k].h) + ']</i>' : '[' + c.f[k].h + ']';
      }
    });
    return out;
  }

  /* ---------- acesso: só desestimula compartilhar; o link tem um código que não aparece no código do app ---------- */
  function norm(s) { return String(s || '').toUpperCase().replace(/[\s\-_]/g, ''); }
  function sha(s) {
    return crypto.subtle.digest('SHA-256', new TextEncoder().encode(s)).then(function (b) { return Array.prototype.map.call(new Uint8Array(b), function (x) { return ('0' + x.toString(16)).slice(-2); }).join(''); });
  }
  function check(code) { return sha(norm(code)).then(function (h) { return h === window.IA_HASH; }).catch(function () { return false; }); }
  function markOk() { try { localStorage.setItem(OKKEY, '1'); } catch (e) {} }
  function gate(done) {
    var q = new URLSearchParams(location.search).get('c'), ok = false;
    try { ok = localStorage.getItem(OKKEY) === '1'; } catch (e) {}
    if (ok) { if (q) history.replaceState(null, '', location.pathname + location.hash); done(); return; }
    var p = q ? check(q) : Promise.resolve(false);
    p.then(function (good) { if (good) { markOk(); history.replaceState(null, '', location.pathname + location.hash); done(); } else gateShow(done); });
  }
  function gateShow(done) {
    var g = $('#gate'); g.className = 'open'; document.body.classList.add('noscroll');
    g.innerHTML = '<div class="gin"><img class="av big" src="' + ANNA + '" alt="Anna" width="96" height="96"><h1>IA da Confeiteira</h1><p>Este espaço é de quem comprou. Abra pelo link que você recebeu na compra, ou cole o código dele aqui.</p>' +
      '<label class="fld"><span class="lb">Código do seu link</span><span class="iw"><input id="gc" type="text" autocomplete="off" autocapitalize="characters" placeholder="Código"></span></label><div class="pill r" id="ge" style="display:none">Esse código não confere. Confira o link que você recebeu.</div>' +
      '<button class="btn pri big" id="gb"><span>Entrar</span></button></div>';
    function go() { check($('#gc').value).then(function (good) { if (good) { markOk(); g.className = ''; g.innerHTML = ''; document.body.classList.remove('noscroll'); done(); } else $('#ge').style.display = 'block'; }); }
    $('#gb').addEventListener('click', go); $('#gc').addEventListener('keydown', function (e) { if (e.key === 'Enter') go(); });
  }

  /* ---------- telas ---------- */
  function top(title, back) {
    $('#top').innerHTML = back ? '<a class="back" href="' + back + '" aria-label="Voltar">' + ICON.back + '<span>Voltar</span></a><div class="ttl">' + esc(title) + '</div>'
      : '<img src="' + ANNA + '" alt="Anna" class="av" width="40" height="40"><div class="ttl brand">IA da Confeiteira</div><a class="back" href="#/como" aria-label="Como usar"><b style="font-size:1.4rem">?</b></a>';
  }
  function navOn(a) { $$('#nav a').forEach(function (n) { var on = n.dataset.a === String(a); n.classList.toggle('on', on); if (on) n.setAttribute('aria-current', 'page'); else n.removeAttribute('aria-current'); }); }
  function viewArea(a) {
    top('', null); navOn(a);
    var h = '<h1>' + esc(D.areas[a - 1]) + '</h1><p class="help">Toque no comando, preencha os campos e copie. Quem escreve a resposta é o ChatGPT ou o Gemini.</p>';
    D.cmds.filter(function (c) { return c.a === a; }).forEach(function (c) {
      var done = S.used[c.i] ? '<span class="ck">Copiado ✓</span>' : '';
      h += '<a class="cmd" href="#/c/' + c.i + '"><span class="nn">' + c.i + '</span><span class="tt">' + esc(c.t) + '</span>' + done + '</a>';
    });
    view.innerHTML = h; window.scrollTo(0, 0);
  }
  function viewComo() {
    top('Como usar', '#/a/1'); navOn(0);
    view.innerHTML = '<h1>Como usar</h1><p class="help">A Anna te dá os comandos. Quem escreve a resposta é o ChatGPT ou o Gemini, na versão grátis mesmo.</p>' +
      '<ol class="bul n"><li>Escolha o comando e preencha os campos com o que é seu: o nome do doce, o seu preço, o seu bairro.</li><li>Toque em <b>Copiar</b> (ou em <b>Abrir ChatGPT</b> / <b>Abrir Gemini</b>, que já copiam para você).</li><li>Cole no ChatGPT (chatgpt.com) ou no Gemini (gemini.google.com) e mande.</li><li>Se a resposta veio comprida, escreva só: <b>mais curto</b>. Se ficou formal, escreva: <b>mais simples, do jeito que eu falo no WhatsApp</b>.</li><li><b>Confira antes de mandar para a cliente:</b> preço, data, sabor e tamanho. A IA erra, e quem responde pela encomenda é você.</li></ol>' +
      '<div class="note">Dica: use o preço que você calculou no kit. O comando fica bom quando o número é o seu de verdade.</div>' +
      '<div class="note">Regra das fotos: os comandos de foto servem para fotografar e descrever o doce que você fez. Nunca peça para a IA criar foto de um bolo que não existe nem mudar o doce na foto. A cliente tem que receber o que viu.</div>' +
      '<p class="small">Suas respostas ficam guardadas só neste aparelho. Nada é enviado para a Anna.</p><a class="btn pri" href="#/a/1"><span>Ver os comandos</span></a>';
    window.scrollTo(0, 0);
  }
  function viewCmd(id) {
    var c = byId(id); if (!c) { location.hash = '#/a/1'; return; }
    top('Comando ' + c.i, '#/a/' + c.a); navOn(c.a);
    var v = vals(c), h = '<h1>' + esc(c.t) + '</h1>';
    if (c.f.length) h += '<p class="help">Troque pelo que é seu. O que ficar vazio aparece entre colchetes no texto.</p>';
    c.f.forEach(function (f, k) {
      h += '<label class="fld"><span class="lb">' + esc(f.l) + '</span><span class="iw">' + (f.m ? '<textarea rows="3" data-k="' + k + '" placeholder="' + esc(f.h) + '">' : '<input type="text" data-k="' + k + '" placeholder="' + esc(f.h) + '" value="' + esc(v[k] || '') + '">') + (f.m ? esc(v[k] || '') + '</textarea>' : '') + '</span></label>';
    });
    h += '<h2 class="cap">Texto pronto</h2><div class="pv" id="pv">' + build(c, true) + '</div><div id="warn"></div>' +
      '<button class="btn pri big" data-a="copy"><span>Copiar</span></button>' +
      '<div class="sub"><button class="btn mint" data-a="chatgpt"><span>Abrir ChatGPT</span></button><button class="btn mint" data-a="gemini"><span>Abrir Gemini</span></button></div>' +
      (c.f.length ? '<button class="btn ghost" data-a="clear"><span>Limpar campos</span></button>' : '') +
      '<details class="card"><summary>Resposta de EXEMPLO</summary><p class="ex">' + esc(c.e) + '</p>' + (c.n ? '<p class="small">' + esc(c.n) + '</p>' : '') + '<p class="small">Nomes, bairros e preços do exemplo são só exemplo. Troque pelos seus.</p></details>';
    view.innerHTML = h; cur = c; warn(c); window.scrollTo(0, 0);
  }
  var cur = null;
  function warn(c) { var n = missing(c), w = $('#warn'); if (w) w.innerHTML = n ? '<div class="pill">Faltam ' + n + ' campo(s). O que estiver vazio vai entre colchetes no texto.</div>' : ''; }
  function route() {
    var h = location.hash || '#/a/1', m;
    if ((m = h.match(/^#\/c\/(\d+)/))) viewCmd(+m[1]);
    else if (h === '#/como') viewComo();
    else if ((m = h.match(/^#\/a\/(\d)/)) && +m[1] >= 1 && +m[1] <= 5) viewArea(+m[1]);
    else viewArea(1);
  }

  /* ---------- ações ---------- */
  function copyText(t) {
    function fb() { var ta = document.createElement('textarea'); ta.value = t; ta.setAttribute('readonly', ''); ta.style.cssText = 'position:fixed;top:0;left:0;opacity:0'; document.body.appendChild(ta); ta.select(); var ok = false; try { ok = document.execCommand('copy'); } catch (e) {} document.body.removeChild(ta); return ok; }
    if (navigator.clipboard && navigator.clipboard.writeText) return navigator.clipboard.writeText(t).then(function () { return true; }, function () { return fb(); });
    return Promise.resolve(fb());
  }
  function doCopy(open) {
    if (!cur) return; var t = build(cur, false), c = cur;
    if (open) window.open(open === 'chatgpt' ? 'https://chatgpt.com/?q=' + encodeURIComponent(t) : 'https://gemini.google.com/app', '_blank', 'noopener');
    copyText(t).then(function (ok) {
      if (ok) { S.used[c.i] = 1; save(); }
      var n = missing(c);
      toast(ok ? (open ? 'Copiado. Se não aparecer escrito lá, é só colar.' : 'Copiado! Agora é só colar.') + (n ? ' Faltam ' + n + ' campo(s).' : '') : 'Não consegui copiar. Segure o texto e escolha Copiar.');
    });
  }
  document.addEventListener('click', function (e) {
    var b = e.target.closest('[data-a]'); if (!b || !cur) return;
    var a = b.dataset.a;
    if (a === 'copy') doCopy(null); else if (a === 'chatgpt') doCopy('chatgpt'); else if (a === 'gemini') doCopy('gemini');
    else if (a === 'clear') { delete S.v[cur.i]; save(); viewCmd(cur.i); toast('Campos limpos.'); }
  });
  document.addEventListener('input', function (e) {
    var el = e.target; if (!cur || !el.dataset || el.dataset.k == null) return;
    var v = vals(cur).slice(); while (v.length < cur.f.length) v.push(''); v[+el.dataset.k] = el.value; S.v[cur.i] = v; save();
    $('#pv').innerHTML = build(cur, true); warn(cur);
  });

  function boot() {
    load(); view = $('#view');
    $('#nav').innerHTML = D.areas.map(function (n, k) { return '<a href="#/a/' + (k + 1) + '" data-a="' + (k + 1) + '" data-nav="1">' + ICON[k + 1] + '<span>' + SHORT[k] + '</span></a>'; }).join('');
    window.addEventListener('hashchange', route);
    if (!location.hash) history.replaceState(null, '', location.pathname + '#/a/1');
    route();
    try { if (navigator.storage && navigator.storage.persist) navigator.storage.persist(); } catch (e) {}
  }
  if ('serviceWorker' in navigator) window.addEventListener('load', function () { navigator.serviceWorker.register('sw.js').catch(function () {}); });
  gate(boot);
})();
