/* Camada de confeitaria do app: ícones e ilustrações próprios, preço "assando" e confeitos. Só visual, não toca em dados nem contas. */
(function () {
  'use strict';
  function svg(p) { return '<svg viewBox="0 0 24 24" aria-hidden="true">' + p + '</svg>'; }
  function art(vb, p, cls) { return '<svg class="art ' + (cls || '') + '" viewBox="' + vb + '" aria-hidden="true" focusable="false">' + p + '</svg>'; }

  /* ---------- ícones (traço de bico de confeiteiro; .f = recheio que acende na aba ativa) ---------- */
  var icons = {
    home: svg('<path class="f" d="M5 11v9h14v-9"/><path d="M5 13v7h14v-7"/><path d="M3 9l2.2-5h13.6L21 9"/><path d="M3 9a2.25 2.4 0 0 0 4.5 0 2.25 2.4 0 0 0 4.5 0 2.25 2.4 0 0 0 4.5 0 2.25 2.4 0 0 0 4.5 0"/><path d="M10 20v-4a2 2 0 0 1 4 0v4"/>'),
    cake: svg('<path class="f" d="M4 20v-8a3 3 0 0 1 3-3h10a3 3 0 0 1 3 3v8z"/><path d="M4 13c1.3 0 1.3 2 2.7 2s1.3-2 2.6-2 1.4 3.2 2.7 3.2 1.3-3.2 2.7-3.2 1.3 2 2.6 2 1.4-2 2.7-2"/><path d="M2.8 20h18.4"/><circle cx="12" cy="5" r="1.9"/><path d="M13.4 3.6 15.5 2"/>'),
    basket: svg('<path class="f" d="M3.5 10h17l-2 9.2a1 1 0 0 1-1 .8h-11a1 1 0 0 1-1-.8z"/><path d="M7.5 10c0-3.8 1.8-6 4.5-6s4.5 2.2 4.5 6"/><path d="M9 13.5v3M12 13.5v3M15 13.5v3"/>'),
    party: svg('<path class="f" d="m6 13.5 1.6 6.5h8.8l1.6-6.5z"/><path d="M6 13.5a2.8 2.8 0 0 1 .8-5C7.5 6.6 9.5 5.4 12 5.4s4.500 1.2 5.2 3.100a2.8 2.8 0 0 1 .8 5z"/><path d="M12 5.400V2.800M10 14v5.500M14 14v5.500"/>'),
    cal: svg('<path class="f" d="M3.5 10h17v8a2.500 2.500 0 0 1-2.500 2.500H6A2.500 2.500 0 0 1 3.500 18z"/><rect x="3.500" y="5" width="17" height="15.500" rx="3.500"/><path d="M3.500 10h17M8 3v4M16 3v4"/><path d="M12 17.500c-2-1.200-3-2.200-3-3.300a1.500 1.500 0 0 1 3-.3 1.500 1.500 0 0 1 3 .3c0 1.100-1 2.100-3 3.300z"/>'),
    more: svg('<g fill="currentColor" stroke="none"><rect x="2.800" y="9.800" width="4.600" height="4.600" rx="2.300"/><rect x="9.700" y="9.800" width="4.600" height="4.600" rx="2.300"/><rect x="16.600" y="9.800" width="4.600" height="4.600" rx="2.300"/></g>')
  };

  /* ícones do menu "Mais" */
  var menu = {
    guia: svg('<path d="M12 6.500C10 5 7 4.700 3.500 5.200V19c3.500-.5 6.500-.2 8.500 1.3 2-1.500 5-1.800 8.500-1.3V5.200C17 4.700 14 5 12 6.500zM12 6.500V20"/>'),
    respostas: svg('<path d="M4 5h16v11H10l-5 4v-4H4z"/><path d="M12 13c-2-1.200-3-2.100-3-3.200a1.400 1.400 0 0 1 3-.2 1.400 1.400 0 0 1 3 .2c0 1.100-1 2-3 3.200z"/>'),
    legendas: svg('<path d="m4 20 1-4.500L15.500 5a2.100 2.100 0 0 1 3 0l.5.5a2.100 2.100 0 0 1 0 3L8.500 19z"/><path d="m13.500 7 3.500 3.500M13 20h7"/>'),
    reajuste: svg('<path d="M4 20v-4h4v-4h4V8h4V4h4"/><path d="M4 20h16v-6"/>'),
    cardapio: svg('<rect x="5" y="3" width="14" height="18" rx="3"/><path d="M9 8h6M9 12h6M9 16h3"/>'),
    numeros: svg('<path d="M5 20h14M7 20c-2-6 0-12 5-12s7 6 5 12"/><path d="M12 8V5M9.500 4h5M12 13v4"/>'),
    backup: svg('<path d="M5 9h14v10a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2z"/><path d="M6.500 9V6h11v3M8 3.500h8M9 14l3 3 3-3M12 17v-5"/>'),
    instalar: svg('<rect x="6.500" y="3" width="11" height="18" rx="3"/><path d="M12 7.500V14m-2.500-2.500L12 14l2.500-2.500M10.500 17.500h3"/>'),
    ia: svg('<path d="M12 3c.8 4.500 2.500 6.200 7 7-4.500.8-6.200 2.500-7 7-.8-4.500-2.500-6.200-7-7 4.500-.8 6.200-2.500 7-7z"/><path d="M18.500 16.500v5M16 19h5"/>'),
    extras: svg('<path d="M4 7h6l2 2.500h8V19a1.500 1.500 0 0 1-1.500 1.500h-13A1.500 1.500 0 0 1 4 19z"/><path d="M9 15h6"/>')
  };

  /* ---------- ilustrações ---------- */
  var BERRY = '<path d="M0-9c6-3 12 0 11 6C10 4 4 10 0 12-4 10-10 4-11-3c-1-6 5-9 11-6z" fill="#D9465F"/><path d="M-7-10 0-8l7-2-3 5-4-2-4 2z" fill="#2E8B6E"/><g fill="#FFE3C2"><circle cx="-4" cy="-1" r="1"/><circle cx="4" cy="0" r="1"/><circle cx="0" cy="5" r="1"/></g>';
  var jar = art('0 0 64 64', '<ellipse cx="32" cy="57" rx="20" ry="4" fill="#E8D6C4"/><path d="M16 18h32v32a7 7 0 0 1-7 7H23a7 7 0 0 1-7-7z" fill="#FFFDFB" stroke="#CBB39C" stroke-width="2"/><path d="M18 45h28v5a5 5 0 0 1-5 5H23a5 5 0 0 1-5-5z" fill="#5A3B2A"/><path d="M18 37h28v8H18z" fill="#F2CF98"/><path d="M18 30c5 3 9-2 14 0s9 3 14 0v7H18z" fill="#4A2A1B"/><path d="M18 25c5-3 9 2 14 0s9-3 14 0v5c-5 3-9 2-14 0s-9 3-14 0z" fill="#FFF1D6"/><rect x="13" y="10" width="38" height="9" rx="4" fill="#C8893A"/><path d="M32 19c-3 4-9 5-10 2s5-4 10-2c5-2 11-1 10 2s-7 2-10-2z" fill="#D9465F"/>');
  var plain = art('0 0 64 64', '<ellipse cx="32" cy="56" rx="27" ry="5" fill="#E8D6C4"/><path d="M18 50h28l3 7H15z" fill="#C8893A"/><rect x="10" y="27" width="44" height="25" rx="6" fill="#FFFDFB" stroke="#CBB39C" stroke-width="2"/><path d="M10 40h44v7H10z" fill="#C8893A"/><path d="M10 33c0-6 3-9 9-9h26c6 0 9 3 9 9-3 4-6 4-9 0-3 4-6 4-9 0-3 4-6 4-9 0-3 4-6 4-9 0-2 3-5 3-8 0z" fill="#F6D9B0"/><g fill="#FFF1D6" stroke="#CBB39C" stroke-width="1.5"><circle cx="19" cy="23" r="4"/><circle cx="45" cy="23" r="4"/></g><rect x="29.5" y="11" width="5" height="14" rx="2" fill="#D9465F"/><path d="M32 2c4 4 3 8 0 8s-4-4 0-8z" fill="#F2A23C"/>');
  var bowl = art('0 0 120 90', '<ellipse cx="60" cy="82" rx="44" ry="6" fill="#E8D6C4"/><path d="M74 40 99 7" stroke="#C8893A" stroke-width="7" stroke-linecap="round"/><path d="M16 38h88c0 26-18 42-44 42S16 64 16 38z" fill="#E39AA6"/><path d="M24 56c10 6 22 8 36 8s26-2 36-8" stroke="#FFF1D6" stroke-width="4" stroke-linecap="round" fill="none"/><ellipse cx="60" cy="38" rx="44" ry="9" fill="#F6D9B0"/><path d="M38 38c6-7 18-7 22-1 3 4 12 4 16 0" stroke="#FFF6EA" stroke-width="5" stroke-linecap="round" fill="none"/><g transform="translate(34 24) scale(.9)">' + BERRY + '</g>', 'big');
  var coffee = art('0 0 120 90', '<ellipse cx="60" cy="80" rx="48" ry="7" fill="#E8D6C4"/><path d="M24 42h40v18a18 18 0 0 1-18 18h-4a18 18 0 0 1-18-18z" fill="#D9465F"/><path d="M64 48h4a9 9 0 0 1 0 18h-5" stroke="#D9465F" stroke-width="5" fill="none"/><ellipse cx="44" cy="42" rx="20" ry="5" fill="#5A3B2A"/><path d="M36 32c-5-7 5-9 0-17M52 32c-5-7 5-9 0-17" stroke="#CBB39C" stroke-width="3.500" stroke-linecap="round" fill="none"/><path d="M76 62l28-9 6 8v15l-34 2z" fill="#F2CF98"/><path d="m76 69 34-3v4l-34 3z" fill="#FFF6EA"/><path d="M76 62l28-9 6 8z" fill="#5A3B2A"/>', 'big');
  var bow = art('0 0 80 60', '<path d="M40 22 30 54l8-6 6 8 2-32zM40 22l22 28-10-2-2 10-16-32z" fill="#B3304A"/><path d="M40 22C28 4 8 4 8 17s20 14 32 5zm0 0C52 4 72 4 72 17s-20 14-32 5z" fill="#D9465F"/><path d="M36 20C27 11 16 11 15 17m29 3c9-9 20-9 21-3" stroke="#F08A9B" stroke-width="2.500" stroke-linecap="round" fill="none"/><rect x="33" y="15" width="14" height="14" rx="6" fill="#C23550"/>', 'bow');

  // foto pelo nome da receita (só enfeite). Regra: só quando o nome não deixa dúvida; no resto, o bolo desenhado sem sabor.
  var BASE = (window.RL_DATA && window.RL_DATA.base) || '', LANG = (window.RL_DATA && window.RL_DATA.lang) || 'pt';
  var SAVORY = /salgad|salad[oa]\b|savou?ry|coxinha|empad|empanad|quiche|frango|pollo|chicken|queijo|queso|chees|carne|beef|meat|presunto|jamon|\bham\b|calabresa|palmito|kibe|quibe|esfih?a|pizza|risol|salsicha|salchicha|sausage|atum|atun|tuna|bacalhau|camarao|camaron|shrimp/;
  var OTHER = /branco|blanco|white|ninho|leite em po|cenoura|zanahoria|carrot|coco|coconut|pistach|maracuja|maracuya|passion|limao|limon|lemon|cafe\b|coffee|pacoca|amendoim|\bmani\b|cacahuate|peanut|churros|red velvet/;
  function foto(nome, lang) {
    var n = String(nome || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, ''), l = lang || LANG;
    if (/\bpote\b|\bvaso\b|tarro|frasco|\bjar\b|\bcopo\b|\bcup\b/.test(n)) return 'pote';
    if (SAVORY.test(n) || (l === 'pt' && /\bpaste(l|is)\b/.test(n))) return '';
    var lemon = /limao|limon|lemon/.test(n);
    if (lemon && /\btorta|\btarta|\btarte?\b|\bpie\b/.test(n) && !/choc/.test(n)) return 'torta';
    if (OTHER.test(n)) return '';
    var choc = /choc|cacau|cacao|brigad|prestigio|nega maluca|brownie|fudge|trufa|truffle/.test(n);
    if (/panet+on/.test(n)) return choc ? '' : 'panetone';
    if (/brownie/.test(n)) return 'fatia';
    var cake = /\bbolo\b|\bcake\b|\btorta\b|\btarta\b|\bpastel\b|bizcocho|nega maluca/.test(n);
    if (cake) return choc ? 'bolo' : /morango|frutas vermelhas|frutos vermelhos|frutos rojos|frutas rojas|fresa|frutilla|strawber|berr(y|ies)/.test(n) ? 'branco' : '';
    if (/^(mini |gourmet |cento de |\d+ )*(brigadeiros?|trufas?|truffles?)\b|chocolate truffles?/.test(n)) return /morango|fresa|strawber/.test(n) ? '' : 'brigadeiro';
    return '';
  }
  function banner(key, cls) { return '<span class="pic ' + (cls || '') + '"><img src="' + BASE + 'img/doces/' + key + '.webp" alt="" decoding="sync"></span>'; }
  // a foto própria da receita (js/fotos.js) tem prioridade sobre a foto pelo nome
  function pic(nome, cls, id) {
    var u = id && window.RLfotos ? window.RLfotos.get(id) : '';
    if (u) return '<span class="pic minha ' + (cls || '') + '"><img src="' + u + '" alt="" decoding="sync"></span>';
    var k = foto(nome); return k && k !== 'pote' ? banner(k, cls) : '<span class="pic jar ' + (cls || '') + '">' + (k ? jar : plain) + '</span>'; }
  function hero() { return '<img class="foto" src="' + BASE + 'img/doces/anna.webp" alt="Anna" width="720" height="914">'; }

  var PHRASE = {
    pt: { ings: 'Tigela limpa! Comece pelo primeiro ingrediente.', recs: 'A vitrine está esperando o seu primeiro doce.', day: 'Dia livre por aqui. Que tal um café com bolo?' },
    es: { ings: '¡El bol está listo! Empieza por el primer ingrediente.', recs: 'La vitrina está esperando tu primer dulce.', day: 'Día libre por aquí. ¿Un café con torta?' },
    en: { ings: 'The bowl is ready! Start with the first ingredient.', recs: 'The display case is waiting for your first bake.', day: 'A free day here. Coffee and cake?' }
  };
  // estado vazio: desenho + carinho da Anna + o texto funcional que já existia
  function empty(kind, lang, text) {
    var p = (PHRASE[lang] || PHRASE.pt)[kind];
    return '<div class="empty">' + (kind === 'day' ? coffee : bowl) + '<p class="say">' + p + '</p><p>' + text + '</p></div>';
  }

  /* ---------- o preço "assando" ---------- */
  var reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)');
  var last = { key: null, shown: 0 }, raf = 0, end = 0, party = false;
  function still() { return reduced && reduced.matches; }
  var anim = null;
  function bake(el, value, fmt, key, confetes) {
    if (!el) return;
    var now = performance.now(), fresh = last.key !== key, born = !fresh && !(last.shown > 0) && value > 0, done = fmt(value);
    var yay = value > 0 && (party || born || (fresh && confetes));
    var same = !fresh && !party && anim && anim.to === value; // a tela redesenhou no meio da subida: continua de onde estava
    var from = fresh ? value * 0.55 : last.shown;
    party = false; last.key = key; cancelAnimationFrame(raf); clearTimeout(end);
    if (done.length > 10) el.classList.add('long');
    function finish() { anim = null; last.shown = value; el.textContent = done; el.classList.remove('assando'); }
    if (same) yay = false;
    else if (still() || Math.abs(from - value) < 0.005) anim = null;
    else anim = { from: from, to: value, t0: now, dur: fresh || yay ? 850 : 320 };
    if (!anim) finish();
    else {
      var a = anim, frame = function (t) {
        var k = Math.min(1, Math.max(0, (t - a.t0) / a.dur));
        if (k >= 1) { finish(); return; }
        last.shown = a.from + (a.to - a.from) * (1 - Math.pow(1 - k, 3)); el.textContent = fmt(last.shown); raf = requestAnimationFrame(frame);
      };
      if (a.dur > 500) el.classList.add('assando');
      frame(now);
      end = setTimeout(function () { cancelAnimationFrame(raf); finish(); }, Math.max(0, a.t0 + a.dur - now) + 200);
    }
    if (yay) confetti();
  }
  // próximo preço merece festa (acabou de entrar um ingrediente)
  function celebrate() { party = true; }
  function leave() { cancelAnimationFrame(raf); clearTimeout(end); anim = null; last.key = null; party = false; }

  // confeitos caindo, sempre abaixo do topo (nunca por cima da foto da Anna)
  function confetti() {
    if (still()) return;
    try { if (navigator.vibrate && navigator.userActivation && navigator.userActivation.hasBeenActive) navigator.vibrate(18); } catch (e) {}
    var old = document.querySelector('.confetes'); if (old) old.remove();
    var top = document.getElementById('top'), box = document.createElement('div'), cor = ['#E9556E', '#F2A23C', '#8FBF5C', '#B8244A', '#FFCF5C', '#5A3B2A'], h = '';
    box.className = 'confetes'; box.setAttribute('aria-hidden', 'true'); var selo = document.querySelector('.v-receita .result .rnm, .v-festa .result .k'), y = top ? top.getBoundingClientRect().bottom : 0;
    if (selo) y = Math.max(y, selo.getBoundingClientRect().bottom + 16); // não passa por cima do nome nem do selo "exemplo"
    box.style.top = Math.max(0, y) + 'px';
    for (var i = 0; i < 44; i++) h += '<i style="left:' + Math.round((i * 37 % 100) * 0.96 + 2) + '%;background:' + cor[i % cor.length] + ';animation-delay:' + (i % 7) * 60 + 'ms;animation-duration:' + (1100 + (i % 5) * 140) + 'ms;--x:' + ((i % 9) - 4) * 9 + 'px;--r:' + (90 + i * 47 % 270) + 'deg"></i>';
    box.innerHTML = h; document.body.appendChild(box); setTimeout(function () { box.remove(); }, 2300);
  }

  window.RLdoce = { icons: icons, menu: menu, foto: foto, pic: pic, banner: banner, hero: hero, empty: empty, bow: bow, bake: bake, celebrate: celebrate, confetti: confetti, leave: leave };
})();
