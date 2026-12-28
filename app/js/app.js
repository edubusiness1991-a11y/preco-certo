/* Receita do Lucro: app no navegador (sem servidor, sem conta). Tudo fica no aparelho, gravado em dobro (localStorage + IndexedDB). */
(function () {
  'use strict';
  var D = window.RL_DATA, C = window.RLcore, T = D.ui, B = D.base || '';
  var KEY = 'rl_state_v1_' + D.lang, OKKEY = 'rl_ok_' + D.lang;
  var S, view, deferredPrompt = null, lastMsg = "";
  var ANNA = B + 'img/anna-320.webp';
  var DOCE = window.RLdoce, FOTOS = window.RLfotos, FT = FOTOS.t, lastScreen = '';

  /* ---------- utilidades ---------- */
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function $(s, r) { return (r || document).querySelector(s); }
  function $$(s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); }
  var nf2 = new Intl.NumberFormat(D.locale, { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  function money(x) { return D.cur + (D.lang === 'en' ? '' : '\u00a0') + nf2.format(C.N(x)); }
  function numf(x, max) { return new Intl.NumberFormat(D.locale, { maximumFractionDigits: max == null ? 2 : max }).format(C.N(x)); }
  function fixed(x, d) { return new Intl.NumberFormat(D.locale, { minimumFractionDigits: d, maximumFractionDigits: d }).format(C.N(x)); }
  function inp(x, nz) { x = C.N(x); if (nz && x === 0) return ''; var s = String(Math.round(x * 1e6) / 1e6); return D.dec === ',' ? s.replace('.', ',') : s; }
  function pct(x) { return inp(Math.round(C.N(x) * 10000) / 100, true); }
  function uid(p) { return p + Date.now().toString(36) + Math.floor(Math.random() * 1e4).toString(36); }
  function uname(u) { return D.units[u] || u; }
  // inglês: "per each" / "per unit" vira só "each" (PT/ES não têm "per {u}" e não mudam)
  function porTpl(t, u) { return /^\s*(each|unit)\s*$/i.test(u) ? t.replace('per {u}', 'each') : t; }
  function tpl(s, o) { return String(s).replace(/\{(\w+)\}/g, function (_, k) { return o[k] == null ? '' : o[k]; }); }
  function byId(list, id) { for (var i = 0; i < list.length; i++) if (list[i].id === id) return list[i]; return null; }
  function svg(p) { return '<svg viewBox="0 0 24 24" aria-hidden="true">' + p + '</svg>'; }
  var ICON = {
    home: svg('<path d="M3 11.5 12 4l9 7.5"/><path d="M5.5 10v10h13V10"/><path d="M10 20v-6h4v6"/>'),
    cake: svg('<path d="M4 12h16v8H4z"/><path d="M4 16c2 1.5 4 1.5 6 0s4-1.5 6 0 3 1 4 0"/><path d="M12 12V8"/><path d="M12 5.5c1-1.2 1-2 0-3-1 1-1 1.8 0 3z"/>'),
    basket: svg('<path d="M3 9h18l-2 11H5z"/><path d="M8 9l3-5"/><path d="M16 9l-3-5"/><path d="M9 13v3M15 13v3"/>'),
    party: svg('<path d="M4 20 9 7l8 8z"/><path d="M13 5v1.5M19 9h-1.5M17 3l-1 1.5M20 14l-1.5-.5"/>'),
    more: svg('<circle cx="5" cy="12" r="1.6"/><circle cx="12" cy="12" r="1.6"/><circle cx="19" cy="12" r="1.6"/>'),
    back: svg('<path d="M15 5l-7 7 7 7"/>'),
    plus: svg('<path d="M12 5v14M5 12h14"/>'),
    x: svg('<path d="M6 6l12 12M18 6 6 18"/>'),
    copy: svg('<rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V5a1 1 0 0 0-1-1H5a1 1 0 0 0-1 1v10a1 1 0 0 0 1 1h3"/>'),
    chev: svg('<path d="M9 5l7 7-7 7"/>'),
    check: svg('<path d="M5 12.5 10 17.5 19 7"/>'),
    cam: svg('<path d="M4 8h3.500L9 5.500h6L16.500 8H20v11H4z"/><circle cx="12" cy="13" r="3.500"/>'),
    share: svg('<circle cx="6" cy="12" r="2.5"/><circle cx="17" cy="6" r="2.5"/><circle cx="17" cy="18" r="2.5"/><path d="m8.2 10.8 6.6-3.6M8.2 13.2l6.6 3.6"/>')
  };

  /* ---------- estado ---------- */
  function seed() {
    var d = D.defaults;
    return {
      v: 2, savedAt: 0, lastBackup: 0, remindAt: 0, onboarded: false, done: {}, dismiss: {}, pedidos: [],
      cfg: { salario: d.salario, horas: d.horas, margem: d.margem, cartao: d.cartao, app: d.app, perdas: d.perdas, fixos: d.fixos.map(function (f) { return { n: f[0], v: f[1] }; }) },
      ings: D.ing.map(function (i) { return { id: i[0], nome: i[2], un: i[1], qtd: i[3], preco: i[4], ex: 1 }; }),
      recs: D.recs.map(function (r) { return { id: r.id, nome: r.nome, rende: r.rende, tempo: r.tempo, cobra: r.cobra, vende: r.vende, unid: D.unidDef, itens: r.itens.map(function (x) { return { ing: x[0], qtd: x[1] }; }), ex: 1 }; }),
      rules: { div: D.festa.div, passoPeso: D.festa.passoPeso, passoDoces: D.festa.passoDoces, centoDiv: D.festa.centoDiv, unidPeso: D.festa.unidPeso, unidUn: D.festa.unidUn },
      festa: { cliente: '', data: '', conv: 50, pesoConv: D.festa.porConv, docesConv: D.festa.docesConv, pesoBolo: D.festa.pesoBolo, sinal: 0.5, bolo: 'ex1', doces: 'ex2', extras: [{ rec: 'ex3', qtd: 0 }, { rec: '', qtd: 0 }] },
      menu: { nome: '', fone: '', nota: D.menu.notaEx }
    };
  }
  /* ---------- gravação segura: localStorage + IndexedDB (cópia dupla), esquema versionado ---------- */
  var SCHEMA = 2, persistState = 'unknown', askedPersist = false;
  function valid(s) { return !!(s && s.cfg && s.ings && s.recs); }
  // migração: só ACRESCENTA campos que faltam; nunca apaga dados antigos
  function migrate(s) {
    if (!s.v || s.v < SCHEMA) { try { localStorage.setItem(KEY + '_antes_v' + (s.v || 1), JSON.stringify(s)); } catch (e) {} s.v = SCHEMA; } // guarda a versão anterior antes de migrar
    var base = seed(); for (var k in base) if (s[k] == null) s[k] = base[k];
    if (!s.savedAt) s.savedAt = 0;
    return s;
  }
  function parseState(raw) { try { var s = typeof raw === 'string' ? JSON.parse(raw) : raw; return valid(s) ? s : null; } catch (e) { return null; } }
  function lsGet() { try { return parseState(localStorage.getItem(KEY)); } catch (e) { return null; } }
  var idbP = null;
  function idb() {
    if (idbP) return idbP;
    idbP = new Promise(function (ok, no) {
      try { var rq = indexedDB.open('receita-do-lucro', 1); rq.onupgradeneeded = function () { rq.result.createObjectStore('kv'); }; rq.onsuccess = function () { ok(rq.result); }; rq.onerror = function () { no(rq.error); }; } catch (e) { no(e); }
    });
    return idbP;
  }
  function idbGet(k) { return Promise.race([new Promise(function (ok) { setTimeout(function () { ok(null); }, 2000); }), idbGet0(k)]); }
  function idbGet0(k) { return idb().then(function (db) { return new Promise(function (ok) { try { var r = db.transaction('kv', 'readonly').objectStore('kv').get(k); r.onsuccess = function () { ok(r.result == null ? null : r.result); }; r.onerror = function () { ok(null); }; } catch (e) { ok(null); } }); }).catch(function () { return null; }); }
  function idbSet(k, v) { return idb().then(function (db) { return new Promise(function (ok) { try { var tx = db.transaction('kv', 'readwrite'); tx.objectStore('kv').put(v, k); tx.oncomplete = function () { ok(true); }; tx.onerror = function () { ok(false); }; } catch (e) { ok(false); } }); }).catch(function () { return false; }); }
  function askPersist() {
    if (askedPersist) return; askedPersist = true;
    try { if (navigator.storage && navigator.storage.persist) navigator.storage.persist().then(function (g) { persistState = g ? 'yes' : 'no'; }, function () { persistState = 'no'; }); else persistState = 'na'; } catch (e) { persistState = 'na'; }
  }
  function checkPersist() { try { if (navigator.storage && navigator.storage.persisted) navigator.storage.persisted().then(function (g) { if (g) persistState = 'yes'; else if (persistState === 'unknown') persistState = 'no'; }); else persistState = 'na'; } catch (e) {} }
  // na abertura: lê as duas cópias, fica com a mais recente e conserta a que sumiu
  function load(cb) {
    var a = lsGet(), done = false;
    function fin(b) {
      if (done) return; done = true;
      var s = a && b ? ((b.savedAt || 0) > (a.savedAt || 0) ? b : a) : (a || b);
      if (!s) { cb(seed()); return; }
      s = migrate(s); var j = JSON.stringify(s);
      if (!a || s !== a) { try { localStorage.setItem(KEY, j); } catch (e) {} }
      if (!b || s !== b) idbSet(KEY, j);
      cb(s);
    }
    setTimeout(function () { fin(null); }, 2500); // se o IndexedDB não responder, segue com o localStorage
    idbGet(KEY).then(function (raw) { fin(raw ? parseState(raw) : null); });
  }
  var saveT = null;
  function write() { S.v = SCHEMA; S.savedAt = Date.now(); var j = JSON.stringify(S); try { localStorage.setItem(KEY, j); } catch (e) {} idbSet(KEY, j); askPersist(); }
  function save() { clearTimeout(saveT); saveT = setTimeout(write, 150); }
  function saveNow() { clearTimeout(saveT); write(); }
  window.addEventListener('pagehide', function () { if (saveT) saveNow(); });
  document.addEventListener('visibilitychange', function () { if (document.visibilityState === 'hidden' && saveT) saveNow(); });
  function R(rec) { return C.recipe(rec, S); }

  /* ---------- feedback ---------- */
  var toastT;
  function toast(msg) { var t = $('#toast'); t.textContent = msg; t.className = 'show'; clearTimeout(toastT); toastT = setTimeout(function () { t.className = ''; }, 2400); }
  function copyText(txt, msg) {
    function fb() {
      var ta = document.createElement('textarea'); ta.value = txt; ta.style.cssText = 'position:fixed;top:0;left:0;opacity:0';
      document.body.appendChild(ta); ta.focus(); ta.select(); try { document.execCommand('copy'); } catch (e) {} document.body.removeChild(ta); toast(msg || T.copiado);
    }
    if (navigator.clipboard && window.isSecureContext) navigator.clipboard.writeText(txt).then(function () { toast(msg || T.copiado); }, fb); else fb();
  }
  function shareText(txt, title) {
    if (navigator.share) { navigator.share({ text: txt, title: title || '' }).catch(function () {}); return; }
    window.open('https://wa.me/?text=' + encodeURIComponent(txt), '_blank');
  }

  /* ---------- telas sobrepostas ---------- */
  function openSheet(html, mount) {
    var s = $('#sheet');
    s.innerHTML = '<div class="sheet-in"><div class="sheet-top"><button class="back" data-a="closeSheet" aria-label="' + esc(T.voltar) + '">' + ICON.back + '<span>' + esc(T.voltar) + '</span></button></div><div class="sheet-body">' + html + '</div></div>';
    s.className = 'open'; document.body.classList.add('noscroll'); if (mount) mount(s); s.scrollTop = 0;
  }
  function closeSheet() { var s = $('#sheet'); s.className = ''; s.innerHTML = ''; if (!$('#wiz.open')) document.body.classList.remove('noscroll'); live(); }
  function confirmBox(msg, yesLabel, onYes) {
    var s = $('#confirm');
    s.innerHTML = '<div class="cbox"><p>' + esc(msg) + '</p><button class="btn danger" data-a="cYes">' + esc(yesLabel) + '</button><button class="btn ghost" data-a="cNo">' + esc(T.cancelar) + '</button></div>';
    s.className = 'open'; s._yes = onYes;
  }

  /* ---------- rotas ---------- */
  var ROUTES = {
    inicio: { tab: 'inicio', fn: vInicio }, receitas: { tab: 'receitas', fn: vReceitas }, receita: { tab: 'receitas', back: '#/receitas', fn: vReceita },
    compras: { tab: 'compras', fn: vCompras }, festa: { tab: 'festa', fn: vFesta }, agenda: { tab: 'agenda', fn: vAgenda }, mais: { tab: 'mais', fn: vMais },
    guia: { tab: 'mais', back: '#/mais', fn: vGuia }, respostas: { tab: 'mais', back: '#/mais', fn: vRespostas },
    legendas: { tab: 'mais', back: '#/mais', fn: vLegendas }, reajuste: { tab: 'mais', back: '#/mais', fn: vReajuste },
    cardapio: { tab: 'mais', back: '#/mais', fn: vCardapio }, numeros: { tab: 'mais', back: '#/mais', fn: vNumeros },
    backup: { tab: 'mais', back: '#/mais', fn: vBackup }, ia: { tab: 'mais', back: '#/mais', fn: vIA }, instalar: { tab: 'mais', back: '#/mais', fn: vInstalar }, extras: { tab: 'mais', back: '#/mais', fn: vExtras }
  };
  var LIVE = { inicio: updHome, receita: updRec, festa: updFesta, numeros: updNums };
  var cur = { name: 'inicio', parts: [] };
  function route() {
    var h = (location.hash || '#/inicio').replace(/^#\/?/, ''), parts = h.split('/'), name = parts[0] || 'inicio';
    if (!ROUTES[name]) name = 'inicio';
    var r = ROUTES[name]; cur = { name: name, parts: parts.slice(1) };
    var back = r.back;
    if (cur.parts.length && cur.parts[0] && (name === 'guia' || name === 'legendas' || name === 'reajuste')) back = '#/' + name;
    var res = r.fn(cur.parts) || { html: '' };
    var top = $('#top');
    if (back) { top.className = 'top sub'; top.innerHTML = '<a class="back" href="' + back + '" aria-label="' + esc(T.voltar) + '">' + ICON.back + '<span>' + esc(T.voltar) + '</span></a><div class="ttl">' + esc(res.title || '') + '</div>'; }
    else { top.className = 'top'; top.innerHTML = '<img src="' + ANNA + '" alt="Anna" class="av" width="40" height="40"><div class="ttl brand">' + esc(res.title || T.titulo) + '</div>'; }
    var screen = name + '/' + cur.parts.join('/'), fresh = screen !== lastScreen; lastScreen = screen; if (fresh) DOCE.leave();
    view.innerHTML = res.html; view.className = 'view v-' + name + (fresh ? ' enter' : '');
    $$('#nav a').forEach(function (a) { var on = a.dataset.t === r.tab; a.classList.toggle('on', on); if (on) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current'); });
    window.scrollTo(0, 0); if (res.mount) res.mount();
    live();
  }
  function live() { var f = LIVE[cur.name]; if (f) f(); }

  /* ---------- peças ---------- */
  function field(label, id, val, o) {
    o = o || {}; var pre = D.lang === 'en' && o.suf === D.cur;
    return '<label class="fld"><span class="lb">' + esc(label) + '</span><span class="iw">' + (pre ? '<b class="suf">' + esc(o.suf) + '</b>' : '') + '<input id="' + id + '" ' + (o.attrs || '') + ' type="text" ' + (o.text ? '' : 'inputmode="decimal" ') + 'autocomplete="off" value="' + esc(val) + '" placeholder="' + esc(o.ph || '') + '">' + (o.suf && !pre ? '<b class="suf">' + esc(o.suf) + '</b>' : '') + '</span>' + (o.help ? '<span class="help">' + esc(o.help) + '</span>' : '') + '</label>';
  }
  function copyBlock(title, text, extra) {
    return '<article class="card copy"><h3>' + esc(title) + '</h3>' + (extra ? '<p class="tip">' + esc(extra) + '</p>' : '') + '<p class="msg">' + esc(text) + '</p><button class="btn pri" data-a="copy" data-t="' + esc(text) + '">' + ICON.copy + '<span>' + esc(T.copiar) + '</span></button></article>';
  }
  function row(href, title, sub) { var ic = DOCE.menu[href.slice(2)]; return '<a class="lrow" href="' + href + '">' + (ic ? '<span class="mi">' + ic + '</span>' : '') + '<span class="tx"><b>' + title + '</b>' + (sub ? '<small>' + sub + '</small>' : '') + '</span>' + ICON.chev + '</a>'; }

  /* ---------- Início (painel) ---------- */
  function vInicio() {
    var hasEx = S.recs.some(function (r) { return r.ex; });
    var h = installBanner() + '<section class="hero">' + DOCE.hero() + '<div class="hicard">' + DOCE.bow + '<p class="hi">' + esc(T.oi) + '</p><p class="hi2">' + esc(T.conta) + '</p></div></section>';
    h += backupReminder() + agHomeCard();
    h += '<h2>' + esc(T.mesaT) + '</h2><p class="help">' + esc(T.mesaP) + '</p><div class="tot" id="tot"></div>';
    h += '<div id="hrows">' + S.recs.map(homeRow).join('') + '</div>';
    h += '<a class="btn ghost" href="#/receita/nova">' + ICON.plus + '<span>' + esc(T.novaRec) + '</span></a>';
    if (hasEx) h += '<p class="note">' + esc(T.exNote) + '</p>';
    h += '<a class="btn mint" href="#/compras">' + ICON.basket + '<span>' + esc(T.trocarPrecos) + '</span></a>';
    return { title: T.titulo, html: h };
  }
  function agHomeCard() {
    agInit(); var td = todayStr(), l = pedList().filter(function (o) { return o.data >= td && o.status !== 'entregue'; }).sort(function (a, b) { return (a.data + (a.hora || '')).localeCompare(b.data + (b.hora || '')); }), n = pedList().filter(function (o) { return o.data && o.data.slice(0, 7) === td.slice(0, 7); }).length;
    return '<a class="aghome" href="#/agenda">' + ICON.cal + '<span class="tx"><b>' + esc(AG.titulo) + '</b><small>' + esc(l.length ? tpl(AG.inicioProx, { c: l[0].cliente || l[0].desc || '', d: fmtShort(l[0].data) + (l[0].hora ? ' ' + l[0].hora : '') }) + ' · ' + tpl(AG.inicioN, { n: n }) : AG.inicioNada) + '</small></span>' + ICON.chev + '</a>';
  }
  function homeRow(r) {
    return '<article class="card hrow"><a class="nm" href="#/receita/' + r.id + '">' + DOCE.pic(r.nome, '', r.id) + '<span>' + esc(r.nome || T.semNome) + '</span>' + ICON.chev + '</a>' +
      '<div class="two">' + field(T.cobraHoje, 'hc-' + r.id, inp(r.cobra, 1), { attrs: 'data-i="rec" data-k="cobra" data-id="' + r.id + '"', suf: D.cur }) +
      field(T.vendeMes, 'hv-' + r.id, inp(r.vende, 1), { attrs: 'data-i="rec" data-k="vende" data-id="' + r.id + '"' }) + '</div><div class="res" id="hr-' + r.id + '"></div></article>';
  }
  function difMsg(x) {
    if (x.custo === 0) return { c: 'n', t: T.msgVazio };
    if (!x.ok) return { c: 'n', t: T.avisoMargem };
    if (!x.cobra) return { c: 'n', t: tpl(T.msgSemCobra, { p: money(x.porUn) }) };
    if (x.dif > 0.005) return { c: 'r', t: tpl(T.msgMenos, { v: money(x.dif), p: money(x.porUn) }) };
    return { c: 'g', t: T.msgOk };
  }
  function updHome() {
    var tot = 0;
    S.recs.forEach(function (r) {
      var x = R(r), m = difMsg(x); tot += x.extra; var el = $('#hr-' + r.id); if (!el) return;
      el.innerHTML = '<div class="pill ' + m.c + '">' + esc(m.t) + '</div>' + (x.extra > 0 ? '<div class="extra">' + esc(tpl(T.extraMes, { v: money(x.extra) })) + '</div>' : '');
    });
    var t = $('#tot');
    if (t) t.innerHTML = '<span>' + esc(T.totLabel) + (S.recs.some(function (r) { return r.ex && R(r).extra > 0; }) ? ' <em class="tag">' + esc(T.exemplo) + '</em>' : '') + '</span><b class="' + (tot > 0.005 ? 'neg' : '') + '">' + money(tot) + '</b><small>' + esc(tot > 0.005 ? T.totRed : T.totHelp) + '</small>';
  }

  /* ---------- Receitas ---------- */
  function vReceitas() {
    var h = '<a class="btn pri big" href="#/receita/nova">' + ICON.plus + '<span>' + esc(T.novaRec) + '</span></a><div class="rgrid">' + S.recs.map(function (r) {
      var x = R(r);
      return '<a class="lrow rcard" href="#/receita/' + r.id + '">' + DOCE.pic(r.nome, '', r.id) + '<span class="tx"><b>' + esc(r.nome || T.semNome) + '</b><small>' + (x.custo ? esc(tpl(T.precoJustoUn, { p: money(x.porUn) })) : esc(T.msgVazio)) + (r.ex ? ' · ' + esc(T.exemplo) : '') + '</small></span></a>';
    }).join('') + '</div>';
    if (!S.recs.length) h += DOCE.empty('recs', D.lang, esc(T.semRec));
    return { title: T.receitasT, html: h };
  }
  function vReceita(p) {
    var id = p[0];
    if (id === 'nova') {
      var nr = { id: uid('r'), nome: '', rende: 10, tempo: 60, cobra: 0, vende: 0, unid: D.unidDef, itens: [] };
      S.recs.unshift(nr); saveNow(); setTimeout(function () { location.replace('#/receita/' + nr.id); }, 0); return { title: T.receitaT, html: '' };
    }
    var rec = byId(S.recs, id);
    if (!rec) return { title: T.receitaT, html: '<p class="note">' + esc(T.naoAchou) + '</p><a class="btn pri" href="#/receitas">' + esc(T.voltar) + '</a>' };
    var h = '<div id="live"></div>';
    h += field(T.nomeRec, 'rn', rec.nome, { text: 1, attrs: 'data-i="rec" data-k="nome" data-id="' + id + '"', ph: T.nomeEx });
    h += '<div class="two">' + field(T.rende, 'rr', inp(rec.rende, 1), { attrs: 'data-i="rec" data-k="rende" data-id="' + id + '"', help: T.rendeHelp }) +
      field(T.tempo, 'rt', inp(rec.tempo, 1), { attrs: 'data-i="rec" data-k="tempo" data-id="' + id + '"', suf: 'min', help: T.tempoHelp }) + '</div>';
    h += '<h2>' + esc(T.ingsRec) + '</h2><div id="items"></div>';
    h += '<button class="btn pri big" data-a="addItem" data-id="' + id + '">' + ICON.plus + '<span>' + esc(T.addIng) + '</span></button>';
    h += '<h2>' + esc(T.seuPreco) + '</h2><div class="two">' + field(T.cobraHoje, 'rc', inp(rec.cobra, 1), { attrs: 'data-i="rec" data-k="cobra" data-id="' + id + '"', suf: D.cur }) +
      field(T.vendeMes, 'rv', inp(rec.vende, 1), { attrs: 'data-i="rec" data-k="vende" data-id="' + id + '"' }) + '</div>';
    h += field(T.unidCard, 'ru', rec.unid || '', { text: 1, attrs: 'data-i="rec" data-k="unid" data-id="' + id + '"', help: T.unidHelp });
    h += '<div class="acts"><button class="btn mint" data-a="shareRec" data-id="' + id + '">' + ICON.share + '<span>' + esc(T.compartilhar) + '</span></button>' +
      '<button class="btn ghost" data-a="dupRec" data-id="' + id + '">' + ICON.copy + '<span>' + esc(T.duplicar) + '</span></button>' +
      '<button class="btn danger-o" data-a="delRec" data-id="' + id + '">' + ICON.x + '<span>' + esc(T.excluir) + '</span></button></div>';
    return { title: rec.nome || T.receitaT, html: h, mount: function () { renderItems(id); } };
  }
  function renderItems(id) {
    var rec = byId(S.recs, id), el = $('#items'); if (!rec || !el) return;
    if (!rec.itens.length) { el.innerHTML = DOCE.empty('ings', D.lang, esc(T.semIngs)); return; }
    el.innerHTML = rec.itens.map(function (it, i) {
      var ing = byId(S.ings, it.ing);
      return '<div class="item"><div class="nm"><b>' + esc(ing ? ing.nome : T.removido) + '</b><small id="ic-' + i + '"></small></div>' +
        '<span class="iw q"><input type="text" inputmode="decimal" autocomplete="off" aria-label="' + esc(T.qtd) + '" value="' + esc(inp(it.qtd, 1)) + '" data-i="item" data-id="' + id + '" data-k="' + i + '"><b class="suf">' + esc(ing ? uname(ing.un) : '') + '</b></span>' +
        '<button class="ic" data-a="delItem" data-id="' + id + '" data-n="' + i + '" aria-label="' + esc(T.remover) + '">' + ICON.x + '</button></div>';
    }).join('');
  }
  function updRec() {
    var id = cur.parts[0], rec = byId(S.recs, id), L = $('#live'); if (!rec || !L) return;
    var x = R(rec), m = difMsg(x);
    $$('[id^=ic-]').forEach(function (e) { var i = +e.id.slice(3); if (x.linhas[i]) e.textContent = money(x.linhas[i].cost); });
    var t = $('#top .ttl'); if (t) t.textContent = rec.nome || T.receitaT;
    var un = rec.unid || D.unidDef;
    L.innerHTML = '<section class="result preco"><div class="fotobox">' + DOCE.pic(rec.nome, 'rph', id) + '<button type="button" class="trocafoto" data-a="fotoMenu" data-id="' + esc(id) + '">' + ICON.cam + '<span>' + esc(FT.btn) + '</span></button></div><p class="rnm">' + esc(rec.nome || T.semNome) + (rec.ex ? ' <em class="tag">' + esc(T.exemplo) + '</em>' : '') + '</p><span class="k">' + esc(T.precoJusto) + '</span><b class="big">' + money(x.porUn) + '</b><span class="per">' + esc(tpl(porTpl(T.por, un), { u: un })) + '</span>' +
      '<div class="pill ' + m.c + '">' + esc(m.t) + '</div>' +
      '<dl><div><dt>' + esc(T.custoTotal) + '</dt><dd>' + money(x.custo) + '</dd></div><div><dt>' + esc(T.precoReceita) + '</dt><dd>' + money(x.preco) + '</dd></div>' +
      '<div><dt>' + esc(T.lucroLimpo) + '</dt><dd class="mint">' + money(x.lucro) + '</dd></div><div><dt>' + esc(T.precoApp) + '</dt><dd>' + money(x.app) + '</dd></div></dl>' +
      '<details><summary>' + esc(T.vejaConta) + '</summary><dl class="sm"><div><dt>' + esc(T.rIng) + '</dt><dd>' + money(x.ing) + '</dd></div><div><dt>' + esc(T.rPerdas) + '</dt><dd>' + money(x.perdas) + '</dd></div><div><dt>' + esc(T.rMao) + '</dt><dd>' + money(x.mao) + '</dd></div><div><dt>' + esc(T.rFixos) + '</dt><dd>' + money(x.fixos) + '</dd></div></dl></details></section>';
    DOCE.bake($('.big', L), x.porUn, money, 'rec/' + id, rec.itens.length > 0);
  }

  function pickIng(recId) {
    var h = '<h2>' + esc(T.escolhaIng) + '</h2><label class="fld"><span class="lb">' + esc(T.buscar) + '</span><span class="iw"><input id="q" type="search" autocomplete="off" placeholder="' + esc(T.buscarPh) + '"></span></label><div id="pl" class="list"></div>' +
      '<button class="btn ghost" data-a="newIngFromRec" data-id="' + recId + '">' + ICON.plus + '<span>' + esc(T.novoIng) + '</span></button>';
    openSheet(h, function () {
      function draw() {
        var q = $('#q').value.trim().toLowerCase(), l = S.ings.filter(function (i) { return !q || i.nome.toLowerCase().indexOf(q) >= 0; });
        $('#pl').innerHTML = l.map(function (i) { return '<button class="lrow" data-a="pickQty" data-id="' + recId + '" data-ing="' + esc(i.id) + '"><span class="tx"><b>' + esc(i.nome) + '</b><small>' + money(i.preco) + ' / ' + numf(i.qtd, 1) + ' ' + esc(uname(i.un)) + '</small></span>' + ICON.chev + '</button>'; }).join('') || '<p class="note">' + esc(T.nadaAchado) + '</p>';
      }
      $('#q').addEventListener('input', draw); draw();
    });
  }
  function pickQty(recId, ingId) {
    var ing = byId(S.ings, ingId);
    var h = '<h2>' + esc(ing.nome) + '</h2>' + field(tpl(T.quantoUsou, { u: uname(ing.un) }), 'pq', '', { suf: uname(ing.un), help: tpl(T.dicaQtd, { p: money(ing.preco), q: numf(ing.qtd, 1), u: uname(ing.un) }) }) +
      '<button class="btn pri big" data-a="confirmQty" data-id="' + recId + '" data-ing="' + esc(ingId) + '">' + ICON.check + '<span>' + esc(T.adicionar) + '</span></button>';
    openSheet(h, function () { setTimeout(function () { var e = $('#pq'); if (e) e.focus(); }, 80); });
  }

  /* ---------- Compras (ingredientes) ---------- */
  function vCompras() {
    var h = '<p class="help">' + esc(T.comprasP) + '</p><button class="btn pri big" data-a="newIng">' + ICON.plus + '<span>' + esc(T.novoIng) + '</span></button>' +
      '<label class="fld"><span class="lb">' + esc(T.buscar) + '</span><span class="iw"><input id="cq" type="search" autocomplete="off" placeholder="' + esc(T.buscarPh) + '"></span></label><div id="cl" class="list"></div>';
    return { title: T.comprasT, html: h, mount: function () { $('#cq').addEventListener('input', drawCompras); drawCompras(); } };
  }
  function drawCompras() {
    var qe = $('#cq'); if (!qe) return;
    var q = (qe.value || '').trim().toLowerCase(), l = S.ings.filter(function (i) { return !q || i.nome.toLowerCase().indexOf(q) >= 0; });
    $('#cl').innerHTML = l.map(function (i) {
      return '<button class="lrow" data-a="editIng" data-ing="' + esc(i.id) + '"><span class="tx"><b>' + esc(i.nome) + (i.ex ? ' <em class="tag">' + esc(T.exemplo) + '</em>' : '') + '</b><small>' + money(i.preco) + ' / ' + numf(i.qtd, 1) + ' ' + esc(uname(i.un)) + '</small></span>' + ICON.chev + '</button>';
    }).join('') || '<p class="note">' + esc(T.nadaAchado) + '</p>';
  }
  function editIng(id, after) {
    var ing = id ? byId(S.ings, id) : { id: '', nome: '', un: 'g', qtd: 0, preco: 0 };
    var h = '<h2>' + esc(id ? T.editarIng : T.novoIng) + '</h2>' + field(T.nomeIng, 'in', ing.nome, { text: 1, ph: T.nomeIngEx }) +
      '<div class="lb2">' + esc(T.unidade) + '</div><div class="seg" id="iu">' + ['g', 'ml', 'un'].map(function (u) { return '<button type="button" class="' + (ing.un === u ? 'on' : '') + '" data-a="setUn" data-u="' + u + '">' + esc(uname(u)) + '</button>'; }).join('') + '</div>' +
      '<div class="two">' + field(T.qtdPacote, 'iq', inp(ing.qtd, 1), { help: T.qtdPacoteH }) + field(T.precoPago, 'ip', inp(ing.preco, 1), { suf: D.cur, help: T.precoPagoH }) + '</div><div class="pill n" id="icost"></div>' +
      '<button class="btn pri big" data-a="saveIng" data-ing="' + esc(id || '') + '">' + ICON.check + '<span>' + esc(T.salvar) + '</span></button>' +
      (id ? '<button class="btn danger-o" data-a="delIng" data-ing="' + esc(id) + '">' + ICON.x + '<span>' + esc(T.excluir) + '</span></button>' : '');
    openSheet(h, function () {
      var sh = $('#sheet'); sh._un = ing.un; sh._after = after;
      function upd() { var u = { qtd: C.parse($('#iq').value), preco: C.parse($('#ip').value) }; $('#icost').textContent = tpl(T.custoPorFull, { u: uname(sh._un), v: numf(C.unitCost(u), 4) }); }
      $('#iq').addEventListener('input', upd); $('#ip').addEventListener('input', upd); sh._upd = upd; upd();
    });
  }

  /* ---------- Festa ---------- */
  function recOpts(sel) {
    return '<option value="">' + esc(T.nenhuma) + '</option>' + S.recs.map(function (r) { return '<option value="' + r.id + '"' + (r.id === sel ? ' selected' : '') + '>' + esc(r.nome || T.semNome) + '</option>'; }).join('');
  }
  function vFesta() {
    var f = S.festa, F = D.festa;
    var h = '<div id="fban">' + festaBanner() + '</div><p class="help">' + esc(F.sub) + '</p><h2>' + esc(F.s1) + '</h2>' +
      field(F.cliente, 'fcl', f.cliente, { text: 1, attrs: 'data-i="festa" data-k="cliente"', ph: F.clienteEx }) +
      '<label class="fld"><span class="lb">' + esc(F.data) + '</span><span class="iw"><input id="fdt" type="date" data-i="festa" data-k="data" value="' + esc(f.data) + '"></span></label>' +
      field(F.conv, 'fcv', inp(f.conv, 1), { attrs: 'data-i="festa" data-k="conv"', help: T.convHelp });
    h += '<h2>' + esc(F.s3) + '</h2>' +
      '<label class="fld"><span class="lb">' + esc(F.itens[0]) + '</span><span class="iw sel"><select id="fb" data-i="festa" data-k="bolo">' + recOpts(f.bolo) + '</select></span></label>' +
      '<label class="fld"><span class="lb">' + esc(F.itens[1]) + '</span><span class="iw sel"><select id="fd" data-i="festa" data-k="doces">' + recOpts(f.doces) + '</select></span></label>' +
      f.extras.map(function (e, i) { return '<div class="two xtra"><label class="fld"><span class="lb">' + esc(F.itens[2 + i]) + '</span><span class="iw sel"><select data-i="fx" data-n="' + i + '" data-k="rec">' + recOpts(e.rec) + '</select></span></label>' + field(F.H[2], 'fxq' + i, inp(e.qtd, 1), { attrs: 'data-i="fx" data-n="' + i + '" data-k="qtd"' }) + '</div>'; }).join('') +
      '<p class="tip">' + esc(F.dicaItens) + '</p><div id="fres"></div>';
    h += '<details class="card"><summary>' + esc(T.ajustarRegras) + '</summary><div class="inner">' +
      field(F.peso, 'fp', inp(f.pesoConv, 1), { attrs: 'data-i="festa" data-k="pesoConv"', help: F.pesoDica }) + field(F.doces, 'fdc', inp(f.docesConv, 1), { attrs: 'data-i="festa" data-k="docesConv"', help: F.docesDica }) +
      field(F.bolo, 'fpb', inp(f.pesoBolo, 1), { attrs: 'data-i="festa" data-k="pesoBolo"', help: F.boloDica }) + field(F.sinal + ' (%)', 'fs', pct(f.sinal), { attrs: 'data-i="festa" data-k="sinal" data-pct="1"', suf: '%', help: F.sinalDica }) + '</div></details>';
    return { title: T.festaT, html: h };
  }
  function festaMsg(o) {
    var f = S.festa, m = D.festa.m, cu = D.cur, L = [];
    L.push(f.cliente ? m.ola + ', ' + f.cliente + '!' : m.oi);
    var dt = '';
    if (f.data) { var p = f.data.split('-'); if (p.length === 3) dt = D.festa.dateOrder === 'md' ? p[1] + '/' + p[2] : p[2] + '/' + p[1]; }
    L.push(m.intro1 + numf(f.conv, 2) + m.intro2 + (dt ? ' (' + m.dia + dt + ')' : '') + ':');
    o.itens.forEach(function (i, k) { if (i.total > 0) { var r = byId(S.recs, i.rec); L.push('• ' + (r ? r.nome : '') + ': ' + (k === 0 ? fixed(i.qtd, 1) : numf(i.qtd, 2)) + ' ' + i.unit + ' = ' + cu + ' ' + fixed(i.total, 2)); } });
    return L.join('\n') + '\n\n' + m.total + cu + ' ' + fixed(o.total, 2) + '\n' + m.sinal1 + Math.round(C.N(f.sinal) * 100) + '%' + m.sinal2 + cu + ' ' + fixed(o.sinal, 2) + '. ' + m.resta + cu + ' ' + fixed(o.resta, 2) + m.resta2 + '\n\n' + m.fim;
  }
  // foto própria da receita escolhida na festa (bolo primeiro); sem foto própria, a faixa de sempre
  function festaBanner() {
    var f = S.festa, ids = [f.bolo, f.doces].concat(f.extras.map(function (e) { return C.N(e.qtd) > 0 ? e.rec : ''; }));
    for (var i = 0; i < ids.length; i++) if (ids[i] && byId(S.recs, ids[i]) && FOTOS.get(ids[i])) return DOCE.pic('', 'faixa', ids[i]);
    return DOCE.banner('branco', 'faixa');
  }
  function updFesta() {
    var el = $('#fres'); if (!el) return;
    var o = C.festa(S), F = D.festa, msg = festaMsg(o);
    var det = o.itens.filter(function (i) { return i.total > 0; }).map(function (i) { var r = byId(S.recs, i.rec); return '<li><span' + (r && FOTOS.get(r.id) ? ' class="comfoto">' + DOCE.pic('', 'mini', r.id) : '>') + esc(r ? r.nome : '') + '<small>' + numf(i.qtd, 2) + ' ' + esc(i.unit) + ' × ' + money(i.preco) + '</small></span><b>' + money(i.total) + '</b></li>'; }).join('');
    lastMsg = msg;
    var fb = $('#fban'), fh = festaBanner(); if (fb && fb._h !== fh) { fb._h = fh; fb.innerHTML = fh; }
    el.innerHTML = '<section class="result"><span class="k">' + esc(F.total) + (o.itens.some(function (i) { var r = i.total > 0 && byId(S.recs, i.rec); return r && r.ex; }) ? ' <em class="tag">' + esc(T.exemplo) + '</em>' : '') + '</span><b class="big">' + money(o.total) + '</b>' +
      '<dl><div><dt>' + esc(F.sinalV) + '</dt><dd>' + money(o.sinal) + '</dd></div><div><dt>' + esc(F.resta) + '</dt><dd>' + money(o.resta) + '</dd></div>' +
      '<div><dt>' + esc(F.nBolos) + '</dt><dd>' + numf(o.nBolos, 0) + '</dd></div><div><dt>' + esc(F.centos) + '</dt><dd>' + numf(o.centos, 2) + '</dd></div></dl>' +
      (det ? '<ul class="det">' + det + '</ul>' : '') + '</section>' +
      '<button class="btn mint" data-a="festaToAg">' + ICON.cal + '<span>' + esc(AG.daFesta) + '</span></button><h2>' + esc(T.msgWhats) + '</h2><div class="card"><p class="msg pre">' + esc(msg) + '</p><button class="btn pri big" data-a="copyFesta">' + ICON.copy + '<span>' + esc(T.copiarWhats) + '</span></button></div>';
    DOCE.bake($('.big', el), o.total, money, 'festa', false);
  }

  /* ---------- Agenda de encomendas (calendário) ---------- */
  var AG = (window.RL_AG || {})[D.lang] || window.RL_AG.pt;
  var agY = 0, agM = 0, agSel = '';
  Object.assign(ICON, DOCE.icons);
  function p2(n) { return (n < 10 ? '0' : '') + n; }
  function ymd(y, m, d) { return y + '-' + p2(m + 1) + '-' + p2(d); }
  function todayStr() { var n = new Date(); return ymd(n.getFullYear(), n.getMonth(), n.getDate()); }
  function agInit() { if (!agSel) { var t = todayStr(); agSel = t; agY = +t.slice(0, 4); agM = +t.slice(5, 7) - 1; } }
  function fmtDay(s) { var p = s.split('-'); return new Date(+p[0], +p[1] - 1, +p[2]).toLocaleDateString(D.locale, { weekday: 'long', day: 'numeric', month: 'long' }); }
  function fmtShort(s) { var p = s.split('-'); return new Date(+p[0], +p[1] - 1, +p[2]).toLocaleDateString(D.locale, { day: 'numeric', month: 'short' }); }
  function pedList() { if (!S.pedidos) S.pedidos = []; return S.pedidos; }
  function recebido(o) { var v = C.N(o.valor); if (o.status === 'entregue') return v; return o.sinalPago ? Math.min(C.N(o.sinalValor), v || C.N(o.sinalValor)) : 0; }
  function dayOrders(d) { return pedList().filter(function (o) { return o.data === d; }).sort(function (a, b) { return String(a.hora || '99').localeCompare(String(b.hora || '99')); }); }
  function orderCard(o) {
    var rc = recebido(o), resta = Math.max(0, C.N(o.valor) - rc);
    return '<button class="agcard st-' + esc(o.status) + '" data-a="agEdit" data-id="' + o.id + '"><span class="agh"><b>' + esc(o.hora || '--:--') + '</b><em class="agst">' + esc(AG.st[o.status] || '') + '</em></span>' +
      '<span class="agn">' + esc(o.cliente || o.desc || '') + '</span>' + (o.cliente && o.desc ? '<span class="agd">' + esc(o.desc) + '</span>' : '') +
      '<span class="agv">' + money(o.valor) + ' · ' + esc(o.sinalPago ? AG.sinalPago + ' ' + money(o.sinalValor) : AG.semSinal) + (resta > 0.004 ? ' · ' + esc(AG.resta) + ' ' + money(resta) : '') + '</span>' + (o.obs ? '<span class="ago">' + esc(o.obs) + '</span>' : '') + '</button>';
  }
  function vAgenda() {
    agInit(); var td = todayStr(), list = pedList();
    var first = new Date(agY, agM, 1), start = first.getDay(), dim = new Date(agY, agM + 1, 0).getDate(), pre = agY + '-' + p2(agM + 1) + '-';
    var wd = ''; for (var w = 0; w < 7; w++) wd += '<span>' + esc(new Date(2023, 0, 1 + w).toLocaleDateString(D.locale, { weekday: 'narrow' })) + '</span>';
    var cells = ''; for (var i = 0; i < start; i++) cells += '<i></i>';
    for (var d = 1; d <= dim; d++) {
      var ds = ymd(agY, agM, d), has = list.some(function (o) { return o.data === ds; });
      cells += '<button class="agday' + (ds === td ? ' today' : '') + (ds === agSel ? ' sel' : '') + (has ? ' has' : '') + '" data-a="agDay" data-d="' + ds + '" aria-label="' + esc(fmtDay(ds)) + '"' + (ds === agSel ? ' aria-pressed="true"' : '') + '>' + d + (has ? '<u></u>' : '') + '</button>';
    }
    var mon = list.filter(function (o) { return o.data && o.data.indexOf(pre) === 0; }), prev = 0, rec = 0;
    mon.forEach(function (o) { prev += C.N(o.valor); rec += recebido(o); });
    var title = first.toLocaleDateString(D.locale, { month: 'long', year: 'numeric' }), day = dayOrders(agSel);
    var h = '<p class="help">' + esc(AG.sub) + '</p><button class="btn pri big" data-a="agNew">' + ICON.plus + '<span>' + esc(AG.novo) + '</span></button>' +
      '<section class="cal"><div class="calh"><button class="ic" data-a="agPrev" aria-label="' + esc(AG.ant) + '">' + ICON.back + '</button><h2>' + esc(title) + '</h2><button class="ic" data-a="agNext" aria-label="' + esc(AG.prox) + '">' + ICON.chev + '</button></div>' +
      '<div class="calw">' + wd + '</div><div class="calg">' + cells + '</div><button class="btn ghost agtoday" data-a="agToday">' + esc(AG.hoje) + '</button></section>' +
      '<h2 class="agsec">' + esc(AG.diaT) + ': ' + esc(fmtDay(agSel)) + '</h2>' + (day.length ? day.map(orderCard).join('') : DOCE.empty('day', D.lang, esc(AG.diaVazio))) +
      '<h2 class="agsec">' + esc(AG.resumo) + '</h2><section class="agsum"><div><span>' + esc(AG.nEnc) + '</span><b>' + mon.length + '</b></div><div><span>' + esc(AG.prev) + '</span><b>' + money(prev) + '</b></div><div><span>' + esc(AG.rec) + '</span><b class="g">' + money(rec) + '</b></div><div><span>' + esc(AG.falta) + '</span><b class="r">' + money(Math.max(0, prev - rec)) + '</b></div></section><p class="help small">' + esc(AG.resNota) + '</p>';
    return { title: AG.titulo, html: h };
  }
  function agSelect(id, opts, val) { return '<span class="iw sel"><select id="' + id + '">' + opts.map(function (o) { return '<option value="' + esc(o[0]) + '"' + (String(o[0]) === String(val) ? ' selected' : '') + '>' + esc(o[1]) + '</option>'; }).join('') + '</select></span>'; }
  function agForm(o) {
    var isNew = !o.id, h = '<h2>' + esc(isNew ? AG.novo : AG.editar) + '</h2>' +
      field(AG.cliente, 'ag-c', o.cliente || '', { text: 1, ph: AG.clienteEx }) +
      '<div class="two"><label class="fld"><span class="lb">' + esc(AG.data) + '</span><span class="iw"><input id="ag-d" type="date" value="' + esc(o.data || '') + '"></span></label>' +
      '<label class="fld"><span class="lb">' + esc(AG.hora) + '</span><span class="iw"><input id="ag-h" type="time" value="' + esc(o.hora || '') + '"></span></label></div>' +
      '<label class="fld"><span class="lb">' + esc(AG.oque) + '</span><span class="iw"><textarea id="ag-o" rows="2" placeholder="' + esc(AG.oqueEx) + '">' + esc(o.desc || '') + '</textarea></span></label>';
    if (S.recs.length) h += '<label class="fld"><span class="lb">' + esc(AG.puxar) + '</span>' + agSelect('ag-r', [['', AG.nenhuma]].concat(S.recs.map(function (r) { return [r.id, r.nome || T.semNome]; })), '') + '<span class="help">' + esc(AG.puxarH) + '</span></label>';
    h += field(AG.valor, 'ag-v', inp(o.valor, 1), { suf: D.cur }) +
      '<div class="two"><label class="fld"><span class="lb">' + esc(AG.sinalQ) + '</span>' + agSelect('ag-sp', [['0', AG.nao], ['1', AG.sim]], o.sinalPago ? '1' : '0') + '</label>' + field(AG.sinalV, 'ag-sv', inp(o.sinalValor, 1), { suf: D.cur }) + '</div>' +
      '<label class="fld"><span class="lb">' + esc(AG.status) + '</span>' + agSelect('ag-s', [['orcado', AG.st.orcado], ['confirmado', AG.st.confirmado], ['entregue', AG.st.entregue]], o.status || 'orcado') + '</label>' +
      '<label class="fld"><span class="lb">' + esc(AG.obs) + '</span><span class="iw"><textarea id="ag-ob" rows="2" placeholder="' + esc(AG.obsEx) + '">' + esc(o.obs || '') + '</textarea></span></label>' +
      '<button class="btn pri big" data-a="agSave" data-id="' + esc(o.id || '') + '">' + ICON.check + '<span>' + esc(AG.salvar) + '</span></button>' + (isNew ? '' : '<button class="btn danger-o" data-a="agDel" data-id="' + o.id + '">' + ICON.x + '<span>' + esc(AG.excluir) + '</span></button>');
    openSheet(h, function () {
      var r = $('#ag-r'); if (r) r.addEventListener('change', function () {
        var rec = byId(S.recs, r.value); if (!rec) return; var x = R(rec);
        if (!$('#ag-o').value.trim()) $('#ag-o').value = rec.nome || ''; if (x.preco > 0) $('#ag-v').value = inp(Math.round(x.preco * 100) / 100, 1);
      });
    });
  }
  function agPick() { var t = todayStr(), pre = agY + '-' + p2(agM + 1); agSel = t.slice(0, 7) === pre ? t : pre + '-01'; }
  function agRefresh() { if (cur.name === 'agenda') route(); }

  /* ---------- Mais ---------- */
  function vMais() {
    var h = '<div class="list">' + row('#/guia', esc(T.mGuia), esc(T.mGuiaS)) + row('#/respostas', esc(T.mResp), esc(T.mRespS)) + row('#/legendas', esc(T.mLeg), esc(T.mLegS)) +
      row('#/reajuste', esc(T.mRej), esc(T.mRejS)) + row('#/cardapio', esc(T.mCard), esc(T.mCardS)) + row('#/numeros', esc(T.mNum), esc(T.mNumS)) +
      row('#/backup', esc(T.mBack), esc(T.mBackS)) + row('#/instalar', esc(T.mInst), esc(T.mInstS)) + row('#/ia', IAT().n, iaHas() ? IAT().has : IAT().not) + row('#/extras', esc(T.mExtra), esc(T.mExtraS)) + '</div><p class="note small">' + esc(T.versao) + '</p><p class="note ainote">' + esc(T.ia) + '</p>';
    return { title: T.maisT, html: h };
  }
  /* IA da Confeiteira: o link do mini-app é privado e NÃO está neste app. O atalho só aparece depois que a pessoa abriu o mini-app pelo link dela neste aparelho (mesma origem, flag ia_ok_pt). */
  var IATX = { pt: { n: 'IA da Confeiteira', has: 'Seus 50 comandos prontos', not: 'Complemento do kit', href: '../ia/' }, es: { n: 'IA de la Repostera', has: 'Tus 50 comandos listos', not: 'Complemento del kit', href: '../../ia-es/' }, en: { n: "The Baker's AI Kit", has: 'Your 50 ready-made prompts', not: 'Add-on for the kit', href: '../../ia-en/' } };
  function IAT() { return IATX[D.lang] || IATX.pt; }
  function iaHas() { try { return localStorage.getItem('ia_ok_' + (IATX[D.lang] ? D.lang : 'pt')) === '1'; } catch (e) { return false; } }
  var IA_BUY = ''; // link de compra (pay.hotmart.com/...?checkoutMode=10&src=app_ia): preencher quando o produto for aprovado
  var IAX = {
    pt: { open: 'Abrir a IA da Confeiteira', h1: 'Seus 50 comandos prontos para ChatGPT e Gemini, com o seu preço. Seus campos ficam salvos neste aparelho.', h2: '50 comandos prontos para ChatGPT ou Gemini grátis: o preço que você calculou aqui vira cardápio, legenda e resposta para o "tá caro".', note: 'Quem comprou o kit até 31/12/2026 ganhou a IA de presente: o PDF com o seu link privado está nos arquivos da sua compra (ZIP "Presente-IA-da-Confeiteira", na área de compras da Hotmart). Depois de abrir o link uma vez neste aparelho, o atalho aparece aqui.', buy: 'Quero os 50 comandos' },
    es: { open: 'Abrir la IA de la Repostera', h1: 'Tus 50 comandos listos para ChatGPT y Gemini, con tu precio. Tus campos se guardan en este dispositivo.', h2: '50 comandos listos para ChatGPT o Gemini gratis: el precio que calculaste aquí se vuelve menú, texto para publicar y respuesta para el "está caro".', note: 'Quien ya compró abre con el enlace privado que recibió en la compra. Después de abrirlo una vez en este dispositivo, el atajo aparece aquí.', buy: 'Quiero los 50 comandos' },
    en: { open: "Open The Baker's AI Kit", h1: 'Your 50 ready-made prompts for ChatGPT and Gemini, with your own price. Your fields are saved on this device.', h2: '50 ready-made prompts for free ChatGPT or Gemini: the price you worked out here becomes a menu, a caption and a reply to "that is too expensive".', note: 'If you already bought it, open the private link you got with your purchase. Once you open it on this device, the shortcut shows up here.', buy: 'I want the 50 prompts' }
  };
  function vIA() {
    var X = IAX[D.lang] || IAX.pt, N = IAT().n;
    if (iaHas()) return { title: N, html: '<p class="help">' + esc(X.h1) + '</p><a class="btn pri big" href="' + IAT().href + '"><span>' + esc(X.open) + '</span></a>' };
    var h = '<p class="help">' + esc(X.h2) + '</p><div class="note">' + esc(X.note) + '</div>';
    if (IA_BUY) h += '<a class="btn pri big" href="' + IA_BUY + '" target="_blank" rel="noopener"><span>' + esc(X.buy) + '</span></a>';
    return { title: N, html: h };
  }
  function vGuia(p) {
    var caps = D.guia;
    if (!p.length) return { title: T.mGuia, html: '<p class="help">' + esc(T.guiaP) + '</p><div class="list">' + caps.map(function (c, i) { return row('#/guia/' + i, (i + 1) + '. ' + esc(c.h)); }).join('') + '</div>' };
    var i = +p[0], c = caps[i]; if (!c) return { title: T.mGuia, html: '' };
    var h = '<h2 class="cap">' + esc(c.h) + '</h2>';
    (c.p || []).forEach(function (x) { h += '<p>' + x + '</p>'; });
    if (c.formula) h += '<div class="formula">' + esc(c.formula) + '</div>';
    (c.p2 || []).forEach(function (x) { h += '<p>' + x + '</p>'; });
    if (c.list) h += '<ul class="bul">' + c.list.map(function (x) { return '<li>' + x + '</li>'; }).join('') + '</ul>';
    if (c.scripts) h += '<a class="btn pri big" href="#/respostas"><span>' + esc(T.verRespostas) + '</span></a>';
    if (c.box) h += '<div class="box">' + esc(c.box) + '</div>';
    h += '<div class="pn">' + (i > 0 ? '<a class="btn ghost" href="#/guia/' + (i - 1) + '">' + ICON.back + '<span>' + esc(T.anterior) + '</span></a>' : '') + (i < caps.length - 1 ? '<a class="btn pri" href="#/guia/' + (i + 1) + '"><span>' + esc(T.proximo) + '</span>' + ICON.chev + '</a>' : '<a class="btn pri" href="#/mais"><span>' + esc(T.fim) + '</span></a>') + '</div>';
    return { title: T.mGuia + ' ' + (i + 1) + '/' + caps.length, html: h };
  }
  function vRespostas() { return { title: T.mResp, html: '<p class="help">' + esc(T.respP) + '</p>' + D.respostas.map(function (r) { return copyBlock(r[0], r[1]); }).join('') }; }
  function vLegendas(p) {
    var L = D.legendas;
    if (!p.length) return { title: T.mLeg, html: '<p class="help">' + esc(T.legP) + '</p><div class="list">' + L.grupos.map(function (g, i) { return row('#/legendas/' + i, esc(g.h), esc(tpl(T.nLeg, { n: g.items.length }))); }).join('') + '</div><details class="card"><summary>' + esc(L.intro.h) + '</summary><div class="inner"><ul class="bul">' + L.intro.list.map(function (x) { return '<li>' + x + '</li>'; }).join('') + '</ul><div class="box">' + esc(L.intro.box) + '</div></div></details><p class="note">' + esc(L.fim) + '</p>' };
    var g = L.grupos[+p[0]]; if (!g) return { title: T.mLeg, html: '' };
    return { title: g.h, html: g.items.map(function (it, k) { return copyBlock('#' + (k + 1), it[0], L.tipL + ': ' + it[1]); }).join('') };
  }
  function vReajuste(p) {
    var Bj = D.reajuste, h;
    if (!p.length) {
      var n = Bj.dias.filter(function (d, i) { return S.done['rj' + i]; }).length;
      h = '<p class="help">' + esc(Bj.sub) + '</p><div class="prog"><i style="width:' + (n / 7 * 100) + '%"></i></div><p class="note small">' + esc(tpl(T.diasFeitos, { n: n })) + '</p>';
      h += '<div class="list">' + Bj.dias.map(function (d, i) { return row('#/reajuste/' + i, (S.done['rj' + i] ? '<span class="ok">✓</span> ' : '') + esc(d.d) + ': ' + esc(d.h)); }).join('') + '</div>';
      h += '<details class="card"><summary>' + esc(Bj.intro.h) + '</summary><div class="inner">' + Bj.intro.p.map(function (x) { return '<p>' + x + '</p>'; }).join('') + '<ul class="bul">' + Bj.intro.list.map(function (x) { return '<li>' + x + '</li>'; }).join('') + '</ul><div class="box">' + esc(Bj.intro.box) + '</div></div></details>';
      h += '<p class="note">' + esc(Bj.fim) + '</p>';
      return { title: T.mRej, html: h };
    }
    var i = +p[0], d = Bj.dias[i]; if (!d) return { title: T.mRej, html: '' };
    h = '<h2 class="cap">' + esc(d.d) + ': ' + esc(d.h) + '</h2>';
    (d.p || []).forEach(function (x) { h += '<p>' + x + '</p>'; });
    if (d.list) h += '<ul class="bul">' + d.list.map(function (x) { return '<li>' + x + '</li>'; }).join('') + '</ul>';
    if (d.scripts) h += d.scripts.map(function (s) { return copyBlock(s[0], s[1]); }).join('');
    if (d.box) h += '<div class="box">' + esc(d.box) + '</div>';
    h += '<button class="btn ' + (S.done['rj' + i] ? 'ghost' : 'mint') + ' big" data-a="dayDone" data-n="' + i + '">' + ICON.check + '<span>' + esc(S.done['rj' + i] ? T.desmarcar : T.marcarFeito) + '</span></button>';
    h += '<div class="pn">' + (i > 0 ? '<a class="btn ghost" href="#/reajuste/' + (i - 1) + '">' + ICON.back + '<span>' + esc(T.anterior) + '</span></a>' : '') + (i < 6 ? '<a class="btn pri" href="#/reajuste/' + (i + 1) + '"><span>' + esc(T.proximo) + '</span>' + ICON.chev + '</a>' : '') + '</div>';
    return { title: d.d + '/7', html: h };
  }
  function vCardapio() {
    var m = S.menu, items = S.recs.map(function (r) { return { r: r, x: R(r) }; }).filter(function (o) { return o.r.nome && o.x.porUn > 0; });
    var h = '<p class="help">' + esc(D.menu.lado) + '</p>' + field(D.menu.nome, 'mn', m.nome, { text: 1, attrs: 'data-i="menu" data-k="nome"', ph: D.menu.nomeEx }) +
      field(D.menu.fone, 'mf', m.fone, { text: 1, attrs: 'data-i="menu" data-k="fone"', ph: D.menu.foneEx }) + field(D.menu.nota, 'mo', m.nota, { text: 1, attrs: 'data-i="menu" data-k="nota"' });
    h += '<div class="card cardapio"><h3>' + esc(m.nome || D.menu.sub) + '</h3>' + (items.length ? '<ul class="det">' + items.map(function (o) { return '<li><span>' + esc(o.r.nome) + '<small>' + esc(o.r.unid || D.unidDef) + '</small></span><b>' + money(o.x.porUn) + '</b></li>'; }).join('') + '</ul>' : '<p class="note">' + esc(D.menu.vazio) + '</p>') + '<p class="note small">' + esc(m.nota || '') + '</p></div>';
    h += '<button class="btn pri big" data-a="copyMenu">' + ICON.copy + '<span>' + esc(T.copiarCardapio) + '</span></button>';
    return { title: T.mCard, html: h };
  }
  function menuText() {
    var m = S.menu, L = [(m.nome || D.menu.sub).toUpperCase()];
    if (m.fone) L.push(D.menu.fone + ': ' + m.fone);
    L.push('');
    S.recs.forEach(function (r) { var x = R(r); if (r.nome && x.porUn > 0) L.push('• ' + r.nome + ' (' + (r.unid || D.unidDef) + '): ' + D.cur + ' ' + fixed(x.porUn, 2)); });
    if (m.nota) { L.push(''); L.push(m.nota); }
    return L.join('\n');
  }

  /* ---------- Meus números ---------- */
  function lucroFields() {
    var c = S.cfg;
    return '<div class="two">' + field(T.margem, 'cm', pct(c.margem), { attrs: 'data-i="cfg" data-k="margem" data-pct="1"', suf: '%', help: T.margemH }) + field(T.cartao, 'cc', pct(c.cartao), { attrs: 'data-i="cfg" data-k="cartao" data-pct="1"', suf: '%', help: T.cartaoH }) + '</div><div class="pill r avm" style="display:none">' + esc(T.avisoMargem) + '</div>';
  }
  function salFields() {
    var c = S.cfg;
    return '<div class="two">' + field(T.salario, 'cs', inp(c.salario, 1), { attrs: 'data-i="cfg" data-k="salario"', suf: D.cur }) + field(T.horas, 'ch', inp(c.horas, 1), { attrs: 'data-i="cfg" data-k="horas"', help: T.horasH }) + '</div><div class="pill g vh"></div>';
  }
  function fixFields() { return S.cfg.fixos.map(function (f, i) { return field(f.n, 'cf' + i, inp(f.v, 1), { attrs: 'data-i="fixo" data-k="' + i + '"', suf: D.cur }); }).join('') + '<div class="pill n ft"></div>'; }
  function vNumeros() {
    var c = S.cfg;
    var h = '<h2>' + esc(T.n1) + '</h2>' + salFields() + '<h2>' + esc(T.n2) + '</h2>' + lucroFields() + '<h2>' + esc(T.n3) + '</h2><p class="help">' + esc(T.fixosP) + '</p>' + fixFields() +
      '<h2>' + esc(T.n4) + '</h2><div class="two">' + field(T.taxaApp, 'ca', pct(c.app), { attrs: 'data-i="cfg" data-k="app" data-pct="1"', suf: '%', help: T.taxaAppH }) + field(T.perdas, 'cp', pct(c.perdas), { attrs: 'data-i="cfg" data-k="perdas" data-pct="1"', suf: '%', help: T.perdasH }) + '</div>' +
      '<button class="btn ghost" data-a="redoWiz"><span>' + esc(T.refazerAss) + '</span></button>';
    return { title: T.mNum, html: h };
  }
  function updNums() {
    var root = $('#wiz.open') || document, d = C.derived(S.cfg);
    var v = $('.vh', root), f = $('.ft', root), a = $('.avm', root);
    if (v) v.textContent = tpl(T.valorHora, { v: money(d.valorHora) });
    if (f) f.textContent = tpl(T.totFixos, { v: money(d.fixTotal), h: money(d.fixHora) });
    if (a) a.style.display = (C.N(S.cfg.margem) + C.N(S.cfg.cartao) >= 0.9) ? 'block' : 'none';
  }

  /* ---------- Backup ---------- */
  function vBackup() {
    var h = '<div class="pill ' + (persistState === 'yes' ? 'g' : 'n') + '">' + esc(persistState === 'yes' ? T.persistYes : T.persistNo) + '</div>' + (isIOS() && !standalone() ? '<div class="box">' + esc(T.instIosData) + '<br><br><b>' + esc(T.instIosBack) + '</b></div>' : '') +
      '<p class="help">' + esc(T.backP) + '</p>' + (temFotos() ? '<div class="note">' + esc(FT.back) + '</div>' : '') + '<p class="help"><b>' + esc(S.lastBackup ? tpl(T.ultimoBackup, { d: new Date(S.lastBackup).toLocaleDateString(D.locale) }) : T.nuncaBackup) + '</b></p><button class="btn pri big" data-a="expFile">' + ICON.share + '<span>' + esc(T.expArq) + '</span></button><button class="btn ghost" data-a="expCopy">' + ICON.copy + '<span>' + esc(T.expTexto) + '</span></button>' +
      '<h2>' + esc(T.impT) + '</h2><label class="btn ghost filebtn"><span>' + esc(T.impArq) + '</span><input type="file" id="bf" accept=".json,application/json,text/plain" hidden></label>' +
      '<label class="fld"><span class="lb">' + esc(T.impTexto) + '</span><span class="iw"><textarea id="bt" rows="4" placeholder="' + esc(T.impPh) + '"></textarea></span></label><button class="btn mint" data-a="impText"><span>' + esc(T.restaurar) + '</span></button>' +
      '<h2>' + esc(T.zerarT) + '</h2><p class="help">' + esc(T.zerarP) + '</p><button class="btn danger-o" data-a="resetAll"><span>' + esc(T.zerar) + '</span></button>';
    return { title: T.mBack, html: h, mount: function () { $('#bf').addEventListener('change', function (e) { var f = e.target.files[0]; if (!f) return; var rd = new FileReader(); rd.onload = function () { doImport(String(rd.result)); }; rd.readAsText(f); }); } };
  }
  // só as fotos de receitas que ainda existem
  function fotosVivas() { var o = FOTOS.all(), r = {}; S.recs.forEach(function (x) { if (o[x.id]) r[x.id] = o[x.id]; }); return r; }
  function temFotos() { return Object.keys(fotosVivas()).length > 0; }
  // o arquivo leva as fotos; o texto para copiar e colar não (ficaria grande demais)
  function backupJSON(comFotos) { var o = { app: 'receita-do-lucro', lang: D.lang, saved: new Date().toISOString(), state: S }; if (comFotos && temFotos()) o.fotos = fotosVivas(); return JSON.stringify(o); }
  function doImport(txt) {
    try {
      var o = JSON.parse(txt.trim()), st = o.state || o; if (!st.cfg || !st.ings || !st.recs) throw 0;
      if (!st.pedidos) st.pedidos = pedList().slice(); S = migrate(st);
      saveNow(); toast(T.restaurado);
      // backup sem fotos (texto ou versão antiga) mantém as fotos que já estão no aparelho
      (o.fotos && typeof o.fotos === 'object' ? FOTOS.replace(o.fotos) : Promise.resolve(true)).then(function (ok) { if (!ok) toast(FT.full); location.hash = '#/inicio'; route(); });
    } catch (e) { toast(T.impErro); }
  }

  var DAY = 864e5;
  function userItems() { return S.recs.filter(function (r) { return !r.ex; }).length + S.ings.filter(function (i) { return !i.ex; }).length; }
  function needReminder() { return userItems() >= 3 && Date.now() - Math.max(S.lastBackup || 0, S.remindAt || 0) > 7 * DAY; }
  function backupReminder() {
    if (!needReminder()) return '';
    return '<section class="install rem"><b>' + esc(T.lemT) + '</b><p>' + esc(T.lemP) + '</p><button class="btn pri" data-a="expFile">' + ICON.share + '<span>' + esc(T.lemBtn) + '</span></button><button class="btn ghost" data-a="remLater">' + esc(T.agoraNao) + '</button></section>';
  }
  function isIOS() { return /iPad|iPhone|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1); }
  function backedUp() { S.lastBackup = Date.now(); saveNow(); if (cur.name === 'inicio' || cur.name === 'backup') route(); }

  /* ---------- Instalar ---------- */
  var installedNow = false;
  var IT = {
    pt: { nome: 'Meu Lucro', btn: 'Instalar o app na tela do celular', sub: 'Ícone na tela, abre com um toque', fechar: 'Fechar', iosT: '3 toques e o ícone fica na sua tela',
      s: [['Toque em <b>Compartilhar</b>', 'O quadrado com a seta para cima, na barra do Safari. Não apareceu? Toque antes nos <b>três pontinhos</b>.'], ['Toque em <b>Adicionar à Tela de Início</b>', 'Role a lista para baixo até achar.'], ['Toque em <b>Adicionar</b>', 'Pronto: daqui para frente, abra sempre pelo ícone.']],
      aviso: 'Instalar evita perder seus dados: o Safari pode apagar o que fica semanas sem uso.',
      dados: 'Já preencheu alguma coisa aqui? O app do ícone começa em branco. Copie seus dados agora e, depois de instalar, abra pelo ícone, vá em <b>Mais</b>, <b>Backup</b>, cole e toque em restaurar.', copiarDados: 'Copiar meus dados',
      safT: 'Abra este app no Safari', safP: 'No iPhone, o caminho é pelo Safari. Copie o link, abra o Safari, cole na barra de endereço e toque no botão de instalar.',
      chrT: 'Abra este app no Chrome', chrP: 'Você está dentro de outro aplicativo. Copie o link, abra o Chrome, cole na barra de endereço e toque no botão de instalar.', link: 'Copiar link', linkOk: 'Link copiado', manT: 'Instale pelo menu do navegador', ok: 'Pronto! Procure o ícone na tela do celular.' },
    es: { nome: 'Mi Ganancia', btn: 'Instalar la app en la pantalla del celular', sub: 'Ícono en la pantalla, abre con un toque', fechar: 'Cerrar', iosT: '3 toques y el ícono queda en tu pantalla',
      s: [['Toca <b>Compartir</b>', 'El cuadrado con una flecha hacia arriba, en la barra de Safari. ¿No aparece? Toca antes los <b>tres puntitos</b>.'], ['Toca <b>Añadir a pantalla de inicio</b>', 'Desliza la lista hacia abajo hasta encontrarlo.'], ['Toca <b>Añadir</b>', 'Listo: de ahora en adelante, abre siempre desde el ícono.']],
      aviso: 'Instalar evita que pierdas tus datos: Safari puede borrar lo que pasa semanas sin usarse.',
      dados: '¿Ya llenaste algo aquí? La app del ícono empieza en blanco. Copia tus datos ahora y, después de instalar, abre desde el ícono, entra en <b>Más</b>, <b>Copia de seguridad</b>, pega y toca restaurar.', copiarDados: 'Copiar mis datos',
      safT: 'Abre esta app en Safari', safP: 'En iPhone, se instala desde Safari. Copia el enlace, abre Safari, pégalo en la barra de direcciones y toca el botón de instalar.',
      chrT: 'Abre esta app en Chrome', chrP: 'Estás dentro de otra aplicación. Copia el enlace, abre Chrome, pégalo en la barra de direcciones y toca el botón de instalar.', link: 'Copiar enlace', linkOk: 'Enlace copiado', manT: 'Instala desde el menú del navegador', ok: '¡Listo! Busca el ícono en la pantalla del celular.' },
    en: { nome: 'My Profit', btn: 'Install the app on your home screen', sub: 'Your own icon, opens in one tap', fechar: 'Close', iosT: '3 taps and the icon is on your screen',
      s: [['Tap <b>Share</b>', 'The square with an arrow pointing up, in the Safari bar. Not there? Tap the <b>three dots</b> first.'], ['Tap <b>Add to Home Screen</b>', 'Scroll down the list until you find it.'], ['Tap <b>Add</b>', 'Done: from now on, always open it from the icon.']],
      aviso: 'Installing keeps your data from getting lost: Safari may erase sites that go unused for weeks.',
      dados: 'Already filled something in here? The icon app starts out blank. Copy your data now and, after installing, open it from the icon, go to <b>More</b>, <b>Backup</b>, paste and tap restore.', copiarDados: 'Copy my data',
      safT: 'Open this app in Safari', safP: 'On iPhone, you install it from Safari. Copy the link, open Safari, paste it in the address bar and tap the install button.',
      chrT: 'Open this app in Chrome', chrP: 'You are inside another app. Copy the link, open Chrome, paste it in the address bar and tap the install button.', link: 'Copy link', linkOk: 'Link copied', manT: 'Install from the browser menu', ok: 'Done! Look for the icon on your phone screen.' }
  }[D.lang];
  function standalone() { return window.matchMedia('(display-mode: standalone)').matches || window.matchMedia('(display-mode: fullscreen)').matches || navigator.standalone === true; }
  function inApp() { return /Instagram|FBAN|FBAV|FB_IAB|Line\/|TikTok|musical_ly|BytedanceWebview|; wv\)/i.test(navigator.userAgent); }
  function iosSafari() { var ua = navigator.userAgent; return /Safari/.test(ua) && !/CriOS|FxiOS|EdgiOS|OPiOS|OPT\/|GSA\//.test(ua) && !inApp(); }
  // link que abre o app já liberado (o mesmo link da compra)
  function appLink() { var ok = false; try { ok = localStorage.getItem(OKKEY) === '1'; } catch (e) {} return location.origin + location.pathname + (ok ? '?c=' + D.code : ''); }
  // iPhone: sem manifest, a Tela de Início guarda o endereço atual (com o código); o app do ícone tem armazenamento separado do Safari
  function installSetup() {
    if (isIOS()) { if (!standalone()) history.replaceState(null, '', location.pathname + '?c=' + D.code + location.hash); }
    else if (!$('link[rel=manifest]')) { var l = document.createElement('link'); l.rel = 'manifest'; l.href = 'manifest.webmanifest'; document.head.appendChild(l); }
    var m = $('meta[name="apple-mobile-web-app-title"]'); if (m) m.content = IT.nome;
  }
  function installBanner() {
    if (standalone() || installedNow) return '';
    return '<button type="button" class="instbar" data-a="install"><img src="' + B + 'icons/icon-192.png" alt="" width="44" height="44"><span><b>' + esc(IT.btn) + '</b><small>' + esc(IT.sub) + '</small></span>' + ICON.chev + '</button>';
  }
  var IGICON = [
    '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 15V3M8 6.5 12 2.8l4 3.7"/><path d="M8 10H5.5v11h13V10H16"/></svg>',
    '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="4" y="4" width="16" height="16" rx="4"/><path d="M12 8.5v7M8.5 12h7"/></svg>',
    '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.5 10 17.5 19 7"/></svg>'
  ];
  function openGuide() {
    var g = $('#iguide'); if (!g) { g = document.createElement('div'); g.id = 'iguide'; g.setAttribute('role', 'dialog'); g.setAttribute('aria-modal', 'true'); document.body.appendChild(g); }
    var h, copy = '<button class="btn pri big" data-a="copyLink">' + ICON.copy + '<span>' + esc(IT.link) + '</span></button>';
    if (isIOS() && iosSafari()) {
      h = '<h2>' + esc(IT.iosT) + '</h2><ol class="igs">' + IT.s.map(function (x, i) { return '<li><i>' + IGICON[i] + '</i><span><em>' + (i + 1) + '.</em> ' + x[0] + '<small>' + x[1] + '</small></span></li>'; }).join('') + '</ol><div class="box">' + esc(IT.aviso) + '</div>';
      if (S && S.savedAt && userItems() + pedList().length > 0) h += '<p class="help">' + IT.dados + '</p><button class="btn ghost" data-a="expCopy">' + ICON.copy + '<span>' + esc(IT.copiarDados) + '</span></button>';
    } else if (isIOS()) h = '<h2>' + esc(IT.safT) + '</h2><p>' + esc(IT.safP) + '</p>' + copy + '<div class="box">' + esc(IT.aviso) + '</div>';
    else if (inApp()) h = '<h2>' + esc(IT.chrT) + '</h2><p>' + esc(IT.chrP) + '</p>' + copy;
    else h = '<h2>' + esc(IT.manT) + '</h2><ol class="bul n">' + T.instAndS.map(function (x) { return '<li>' + x + '</li>'; }).join('') + '</ol>' + copy;
    g.innerHTML = '<div class="igbox">' + h + '<button class="btn ghost" data-a="closeGuide"><span>' + esc(IT.fechar) + '</span></button></div>'; g.className = 'open';
  }
  function closeGuide() { var g = $('#iguide'); if (g) { g.className = ''; g.innerHTML = ''; } }
  function nativeInstall() {
    var p = deferredPrompt; deferredPrompt = null; if (!p) { openGuide(); return; }
    p.prompt(); if (p.userChoice) p.userChoice.then(function () { if (cur.name === 'instalar') route(); });
  }
  window.addEventListener('appinstalled', function () { installedNow = true; deferredPrompt = null; $$('.instbar').forEach(function (b) { b.remove(); }); closeGuide(); toast(IT.ok); });
  function vInstalar() {
    var h = installBanner() + '<p class="help">' + esc(T.instIntro) + '</p>';
    h += '<article class="card"><h3>' + esc(T.instAnd) + '</h3><ol class="bul n">' + T.instAndS.map(function (x) { return '<li>' + x + '</li>'; }).join('') + '</ol></article>' +
      '<article class="card"><h3>' + esc(T.instIos) + '</h3><ol class="bul n">' + T.instIosS.map(function (x) { return '<li>' + x + '</li>'; }).join('') + '</ol><div class="box">' + esc(T.instIosData) + '</div></article><p class="note">' + esc(T.instOff) + '</p>';
    return { title: T.mInst, html: h };
  }
  function vExtras() { return { title: T.mExtra, html: '<p>' + esc(T.extraP1) + '</p><div class="box">' + esc(T.extraP2) + '</div><p>' + esc(T.extraP3) + '</p>' }; }

  /* ---------- Assistente de início ---------- */
  var wizStep = 0;
  function wiz(step) {
    wizStep = step; var h = '', w = $('#wiz');
    var head = '<div class="wtop"><span>' + esc(tpl(T.passo, { n: step + 1 })) + '</span><div class="prog"><i style="width:' + ((step + 1) / 3 * 100) + '%"></i></div></div>';
    if (step === 0) h = installBanner() + '<div class="wid"><img class="av big" src="' + ANNA + '" alt="Anna" width="96" height="96"></div><p class="wsay"><b>' + esc(T.oi) + '</b> ' + esc(T.conta) + '</p><h1>' + esc(T.wOi) + '</h1><p>' + esc(T.wP0) + '</p>' + lucroFields();
    if (step === 1) h = DOCE.banner('bolo', 'faixa') + '<h1>' + esc(T.w1) + '</h1><p class="help">' + esc(T.w1p) + '</p>' + salFields();
    if (step === 2) h = DOCE.banner('brigadeiro', 'faixa') + '<h1>' + esc(T.w2) + '</h1><p class="help">' + esc(T.fixosP) + '</p>' + fixFields();
    var nav = '<div class="wnav">' + (step > 0 ? '<button class="btn ghost" data-a="wizBack">' + ICON.back + '<span>' + esc(T.voltar) + '</span></button>' : '<button class="btn ghost" data-a="wizSkip"><span>' + esc(T.pular) + '</span></button>') +
      '<button class="btn pri" data-a="wizNext"><span>' + esc(step === 2 ? T.concluir : T.continuar) + '</span>' + ICON.chev + '</button></div>';
    w.innerHTML = '<div class="win">' + head + '<div class="wbody">' + h + '</div>' + nav + '</div>'; w.className = 'open'; w.scrollTop = 0; document.body.classList.add('noscroll'); updNums();
  }
  function wizEnd() {
    S.onboarded = true; saveNow(); var w = $('#wiz'); w.className = ''; w.innerHTML = ''; document.body.classList.remove('noscroll'); toast(T.wPronto);
    if (location.hash !== '#/inicio' && cur.name !== 'numeros') location.hash = '#/inicio'; else route();
  }

  /* ---------- ações ---------- */
  var A = {
    closeSheet: closeSheet,
    agPrev: function () { agM--; if (agM < 0) { agM = 11; agY--; } agPick(); route(); },
    agNext: function () { agM++; if (agM > 11) { agM = 0; agY++; } agPick(); route(); },
    agToday: function () { var t = todayStr(); agSel = t; agY = +t.slice(0, 4); agM = +t.slice(5, 7) - 1; route(); },
    agDay: function (b) { agSel = b.dataset.d; var sc = window.scrollY; route(); window.scrollTo(0, sc); },
    agNew: function () { agInit(); agForm({ data: agSel, status: 'orcado' }); },
    agEdit: function (b) { var o = byId(pedList(), b.dataset.id); if (o) agForm(o); },
    agSave: function (b) {
      var cl = $('#ag-c').value.trim(), ds = $('#ag-d').value, desc = $('#ag-o').value.trim();
      if (!ds || (!cl && !desc)) { toast(AG.falt); return; }
      var v = C.parse($('#ag-v').value), sp = $('#ag-sp').value === '1', sv = C.parse($('#ag-sv').value);
      if (sp && !(sv > 0)) sv = 0;
      var data = { cliente: cl, data: ds, hora: $('#ag-h').value, desc: desc, valor: v, sinalPago: sp, sinalValor: sv, status: $('#ag-s').value, obs: $('#ag-ob').value.trim() };
      var o = b.dataset.id ? byId(pedList(), b.dataset.id) : null;
      if (o) { for (var k in data) o[k] = data[k]; o.editado = Date.now(); } else { data.id = uid('p'); data.criado = Date.now(); pedList().push(data); }
      agSel = ds; agY = +ds.slice(0, 4); agM = +ds.slice(5, 7) - 1; saveNow(); closeSheet(); toast(AG.salvo); if (!o) DOCE.confetti();
      if (cur.name === 'agenda') route(); else location.hash = '#/agenda';
    },
    agDel: function (b) { var id = b.dataset.id; confirmBox(AG.conf, AG.excluir, function () { S.pedidos = pedList().filter(function (o) { return o.id !== id; }); saveNow(); closeSheet(); toast(AG.apagada); agRefresh(); }); },
    festaToAg: function () {
      var f = S.festa, o = C.festa(S); agInit();
      agForm({ cliente: f.cliente || '', data: f.data || agSel, desc: tpl(AG.festaDesc, { n: numf(f.conv, 2) }), valor: Math.round(o.total * 100) / 100, sinalValor: Math.round(o.sinal * 100) / 100, status: 'orcado' });
    },
    copy: function (b) { copyText(b.dataset.t); },
    cYes: function () { var c = $('#confirm'), f = c._yes; c.className = ''; c.innerHTML = ''; if (f) f(); },
    cNo: function () { var c = $('#confirm'); c.className = ''; c.innerHTML = ''; },
    addItem: function (b) { pickIng(b.dataset.id); },
    pickQty: function (b) { pickQty(b.dataset.id, b.dataset.ing); },
    confirmQty: function (b) {
      var q = C.parse($('#pq').value); if (!(q > 0)) { toast(T.digiteQtd); return; }
      var rec = byId(S.recs, b.dataset.id); rec.itens.push({ ing: b.dataset.ing, qtd: q }); delete rec.ex; saveNow(); DOCE.celebrate(); closeSheet(); renderItems(rec.id); live();
    },
    delItem: function (b) { var rec = byId(S.recs, b.dataset.id); rec.itens.splice(+b.dataset.n, 1); delete rec.ex; save(); renderItems(rec.id); live(); },
    newIngFromRec: function (b) { var rid = b.dataset.id; editIng('', function (newId) { if (newId) pickQty(rid, newId); }); },
    newIng: function () { editIng(''); },
    editIng: function (b) { editIng(b.dataset.ing); },
    setUn: function (b) { var sh = $('#sheet'); sh._un = b.dataset.u; $$('#iu button').forEach(function (x) { x.classList.toggle('on', x === b); }); if (sh._upd) sh._upd(); },
    saveIng: function (b) {
      var sh = $('#sheet'), name = $('#in').value.trim(); if (!name) { toast(T.digiteNome); return; }
      var q = C.parse($('#iq').value), p = C.parse($('#ip').value); if (!(q > 0)) { toast(T.digiteQtdPac); return; }
      var id = b.dataset.ing, ing = id ? byId(S.ings, id) : null;
      if (!ing) { ing = { id: uid('i'), nome: name, un: sh._un, qtd: q, preco: p }; S.ings.push(ing); id = ing.id; }
      else { ing.nome = name; ing.un = sh._un; ing.qtd = q; ing.preco = p; delete ing.ex; }
      var after = sh._after; saveNow(); closeSheet(); if (cur.name === 'compras') drawCompras(); if (after) after(id);
    },
    delIng: function (b) {
      var id = b.dataset.ing, used = S.recs.filter(function (r) { return r.itens.some(function (i) { return i.ing === id; }); });
      if (used.length) { toast(tpl(T.emUso, { n: used.length })); return; }
      confirmBox(T.confExcIng, T.excluir, function () { S.ings = S.ings.filter(function (i) { return i.id !== id; }); saveNow(); closeSheet(); if (cur.name === 'compras') drawCompras(); });
    },
    delRec: function (b) {
      var id = b.dataset.id;
      confirmBox(T.confExcRec, T.excluir, function () {
        S.recs = S.recs.filter(function (r) { return r.id !== id; }); if (S.festa.bolo === id) S.festa.bolo = ''; if (S.festa.doces === id) S.festa.doces = '';
        S.festa.extras.forEach(function (e) { if (e.rec === id) e.rec = ''; }); saveNow(); FOTOS.del(id); location.hash = '#/receitas';
      });
    },
    dupRec: function (b) { var r = byId(S.recs, b.dataset.id), c = JSON.parse(JSON.stringify(r)); c.id = uid('r'); c.nome = (r.nome || '') + ' ' + T.copiaSuf; delete c.ex; S.recs.unshift(c); saveNow();
      var ir = function () { location.hash = '#/receita/' + c.id; toast(T.duplicada); };
      if (FOTOS.get(r.id)) FOTOS.set(c.id, FOTOS.get(r.id)).then(ir); else ir();
    },
    fotoMenu: function (b) {
      var id = b.dataset.id, s = $('#confirm');
      s.innerHTML = '<div class="cbox"><p>' + esc(FT.t) + '</p><button class="btn pri" data-a="fotoNova" data-id="' + esc(id) + '" data-cam="1">' + ICON.cam + '<span>' + esc(FT.cam) + '</span></button><button class="btn mint" data-a="fotoNova" data-id="' + esc(id) + '"><span>' + esc(FT.gal) + '</span></button>' +
        (FOTOS.get(id) ? '<button class="btn ghost" data-a="fotoPadrao" data-id="' + esc(id) + '"><span>' + esc(FT.def) + '</span></button>' : '') + '<button class="btn ghost" data-a="cNo">' + esc(T.cancelar) + '</button></div>';
      s.className = 'open'; s._yes = null;
    },
    fotoNova: function (b) {
      var id = b.dataset.id;
      FOTOS.escolher(!!b.dataset.cam, function (file) {
        FOTOS.preparar(file).then(function (url) {
          if (!byId(S.recs, id)) return;
          return FOTOS.set(id, url).then(function (ok) { toast(ok ? FT.ok : FT.full); if (ok) { askPersist(); live(); } });
        }, function () { toast(FT.err); });
      });
      A.cNo();
    },
    fotoPadrao: function (b) { A.cNo(); FOTOS.del(b.dataset.id).then(function () { toast(FT.voltou); live(); }); },
    shareRec: function (b) {
      var r = byId(S.recs, b.dataset.id), x = R(r), L = [r.nome || T.semNome, ''];
      r.itens.forEach(function (it) { var i = byId(S.ings, it.ing); if (i) L.push('• ' + i.nome + ': ' + numf(it.qtd, 2) + ' ' + uname(i.un)); });
      L.push('', tpl(T.shCusto, { v: money(x.custo) }), tpl(porTpl(T.shPreco, r.unid || D.unidDef), { v: money(x.porUn), n: numf(x.rende, 2), u: r.unid || D.unidDef }), '', T.shAssina);
      shareText(L.join('\n'), r.nome);
    },
    copyFesta: function () { copyText(lastMsg || '', T.copiadoWhats); },
    copyMenu: function () { copyText(menuText(), T.copiado); },
    dayDone: function (b) { var k = 'rj' + b.dataset.n; if (S.done[k]) delete S.done[k]; else S.done[k] = 1; saveNow(); route(); },
    install: function () { nativeInstall(); },
    closeGuide: function () { closeGuide(); },
    copyLink: function () { copyText(appLink(), IT.linkOk); },
    expFile: function () {
      var json = backupJSON(true), name = 'backup-' + D.lang + '-' + new Date().toISOString().slice(0, 10) + '.json', blob = new Blob([json], { type: 'application/json' });
      try { var file = new File([blob], name, { type: 'application/json' }); if (navigator.canShare && navigator.canShare({ files: [file] })) { navigator.share({ files: [file], title: T.lemT, text: T.shBackup }).then(backedUp, function () {}); return; } } catch (e) {}
      var a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name; document.body.appendChild(a); a.click();
      setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 500); toast(T.salvoDown); backedUp();
    },
    expCopy: function () { copyText(backupJSON(false), temFotos() ? FT.copied : T.copiadoBackup); backedUp(); },
    remLater: function () { S.remindAt = Date.now(); saveNow(); route(); },
    impText: function () { var t = $('#bt').value; if (!t.trim()) { toast(T.impErro); return; } doImport(t); },
    resetAll: function () { confirmBox(T.confZerar + ' ' + AG.keep, T.zerar, function () { try { localStorage.removeItem(KEY); } catch (e) {} var keep = pedList(); S = seed(); S.pedidos = keep; saveNow(); FOTOS.replace({}); location.hash = '#/inicio'; route(); wiz(0); }); },
    redoWiz: function () { wiz(0); },
    wizNext: function () { if (wizStep < 2) wiz(wizStep + 1); else wizEnd(); },
    wizBack: function () { wiz(wizStep - 1); },
    wizSkip: function () { wizEnd(); }
  };
  document.addEventListener('click', function (e) {
    var b = e.target.closest('[data-a]'); if (!b) return;
    var f = A[b.dataset.a]; if (f) { e.preventDefault(); f(b, e); }
  });

  /* ---------- digitação ---------- */
  function onInput(e) {
    var el = e.target, i = el.dataset && el.dataset.i; if (!i) return;
    var k = el.dataset.k, isText = (el.type === 'text' && !el.hasAttribute('inputmode')) || el.tagName === 'SELECT' || el.type === 'date';
    var val = isText ? el.value : C.parse(el.value); if (el.dataset.pct) val = val / 100;
    if (i === 'cfg') S.cfg[k] = val;
    else if (i === 'fixo') S.cfg.fixos[+k].v = val;
    else if (i === 'rec') { var r = byId(S.recs, el.dataset.id); r[k] = val; delete r.ex; }
    else if (i === 'item') { var rr = byId(S.recs, el.dataset.id); rr.itens[+k].qtd = val; delete rr.ex; }
    else if (i === 'festa') S.festa[k] = val;
    else if (i === 'fx') S.festa.extras[+el.dataset.n][k] = val;
    else if (i === 'menu') S.menu[k] = val;
    save(); updNums(); live();
  }
  document.addEventListener('input', onInput); document.addEventListener('change', onInput);
  document.addEventListener('focusin', function (e) { var t = e.target; if (t.matches && t.matches('input[inputmode=decimal]')) setTimeout(function () { try { t.select(); } catch (x) {} }, 30); });

  /* ---------- acesso (só desestimula compartilhar; não é segurança) ---------- */
  // o desbloqueio fica em localStorage + IndexedDB + cookie (js/acesso.js): quem abriu uma vez pelo link não vê mais esta tela
  var AC = window.AnnaAcesso;
  function gate(done) {
    var q = new URLSearchParams(location.search).get('c');
    function good(c) { return AC.norm(c) === AC.norm(D.code); }
    function enter() { AC.save(OKKEY, D.code); if (q) history.replaceState(null, '', location.pathname + location.hash); done(); }
    if (q && good(AC.extract(q))) { enter(); return; }
    AC.has(OKKEY).then(function (ok) { return ok || idbGet(OKKEY).then(function (v) { return v === '1'; }); }).then(function (ok) {
      if (ok) enter();
      else AC.screen({ el: $('#gate'), lang: D.lang, name: T.titulo, product: T.titulo, img: ANNA, check: function (c) { return Promise.resolve(good(c)); }, ok: enter });
    });
  }

  /* ---------- início ---------- */
  function boot() {
    var fotos = FOTOS.load(), cedo = false, tarde = false;
    fotos.then(function () { cedo = true; if (tarde) route(); });
    load(function (st) {
      S = st;
      // espera as fotos (no máximo 1,5 s) antes de desenhar
      Promise.race([fotos, new Promise(function (ok) { setTimeout(ok, 1500); })]).then(function () { tarde = !cedo; start(); });
    });
  }
  function start() {
    view = $('#view'); checkPersist();
    $('#nav').innerHTML = [['inicio', 'home', T.nInicio], ['agenda', 'cal', AG.nav], ['receitas', 'cake', T.nReceitas], ['compras', 'basket', T.nCompras], ['festa', 'party', T.nFesta], ['mais', 'more', T.nMais]].map(function (n) { return '<a href="#/' + n[0] + '" data-t="' + n[0] + '">' + ICON[n[1]] + '<span>' + esc(n[2]) + '</span></a>'; }).join('');
    window.addEventListener('hashchange', route);
    if (!location.hash) history.replaceState(null, '', location.pathname + '#/inicio');
    installSetup();
    route();
    if (!S.onboarded) wiz(0);
    if (S.savedAt) askPersist();
  }
  window.addEventListener('beforeinstallprompt', function (e) { e.preventDefault(); deferredPrompt = e; });
  if ('serviceWorker' in navigator) window.addEventListener('load', function () { navigator.serviceWorker.register(B + 'sw.js').catch(function () {}); });
  document.title = T.titulo;
  gate(boot);
  window.RLapp = { state: function () { return S; }, route: route };
})();
