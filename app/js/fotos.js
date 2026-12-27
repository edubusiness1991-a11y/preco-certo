/* Foto própria de cada receita. Fica só no aparelho, num banco IndexedDB separado (não usa localStorage nem mexe nos dados do app). */
(function () {
  'use strict';
  var LANG = (window.RL_DATA && window.RL_DATA.lang) || 'pt', PRE = LANG + ':';
  var MAX = 800, ALVO = 150 * 1024, cache = {}, dbP = null;
  var TX = {
    pt: { btn: 'Trocar foto', t: 'Foto da receita', cam: 'Tirar foto', gal: 'Escolher da galeria', def: 'Voltar à foto padrão', ok: 'Foto trocada!', voltou: 'Foto padrão de volta', err: 'Não consegui abrir essa imagem. Tente outra foto.', full: 'Não deu para guardar a foto neste aparelho.',
      back: 'As fotos das suas receitas vão no arquivo de backup. O texto copiado não leva as fotos: elas ficam só neste aparelho.', copied: 'Dados copiados, sem as fotos' },
    es: { btn: 'Cambiar foto', t: 'Foto de la receta', cam: 'Tomar foto', gal: 'Elegir de la galería', def: 'Volver a la foto original', ok: '¡Foto cambiada!', voltou: 'Volvió la foto original', err: 'No pude abrir esa imagen. Prueba con otra foto.', full: 'No se pudo guardar la foto en este dispositivo.',
      back: 'Las fotos de tus recetas van en el archivo del respaldo. El texto copiado no lleva las fotos: se quedan solo en este dispositivo.', copied: 'Datos copiados, sin las fotos' },
    en: { btn: 'Change photo', t: 'Recipe photo', cam: 'Take a photo', gal: 'Choose from gallery', def: 'Back to the default photo', ok: 'Photo changed!', voltou: 'Default photo is back', err: 'I could not open that image. Try another photo.', full: 'The photo could not be saved on this device.',
      back: 'Your recipe photos are included in the backup file. The copied text does not carry the photos: they stay on this device only.', copied: 'Data copied, without the photos' }
  };
  function db() {
    if (dbP) return dbP;
    dbP = new Promise(function (ok, no) {
      try { var rq = indexedDB.open('receita-do-lucro-fotos', 1); rq.onupgradeneeded = function () { rq.result.createObjectStore('fotos'); }; rq.onsuccess = function () { ok(rq.result); }; rq.onerror = function () { no(rq.error); }; } catch (e) { no(e); }
    });
    return dbP;
  }
  function tx(fn) {
    return db().then(function (d) { return new Promise(function (ok) { try { var t = d.transaction('fotos', 'readwrite'); fn(t.objectStore('fotos')); t.oncomplete = function () { ok(true); }; t.onerror = t.onabort = function () { ok(false); }; } catch (e) { ok(false); } }); }).catch(function () { return false; });
  }
  function good(v) { return typeof v === 'string' && /^data:image\/(jpeg|webp|png);base64,[A-Za-z0-9+\/]+=*$/.test(v); }

  // lê todas as fotos deste idioma para a memória (as telas desenham sem esperar)
  function load() {
    return db().then(function (d) { return new Promise(function (ok) {
      try {
        var rq = d.transaction('fotos', 'readonly').objectStore('fotos').openCursor();
        rq.onsuccess = function () { var c = rq.result; if (!c) { ok(); return; } var k = String(c.key); if (k.indexOf(PRE) === 0 && good(c.value)) cache[k.slice(PRE.length)] = c.value; c.continue(); };
        rq.onerror = function () { ok(); };
      } catch (e) { ok(); }
    }); }).catch(function () {});
  }
  function get(id) { return Object.prototype.hasOwnProperty.call(cache, id) ? cache[id] : ''; }
  function set(id, url) { return tx(function (s) { s.put(url, PRE + id); }).then(function (ok) { if (ok) cache[id] = url; return ok; }); }
  function del(id) { delete cache[id]; return tx(function (s) { s.delete(PRE + id); }); }
  function all() { var o = {}; for (var k in cache) o[k] = cache[k]; return o; }
  // troca o conjunto inteiro (restaurar backup, zerar)
  function replace(o) {
    var novo = {}; for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k) && k !== '__proto__' && good(o[k])) novo[k] = o[k];
    var velhos = Object.keys(cache); cache = novo;
    return tx(function (s) { velhos.forEach(function (k) { s.delete(PRE + k); }); for (var n in novo) s.put(novo[n], PRE + n); });
  }

  /* ---------- preparar a imagem no aparelho: recorte central (quadrado, ou 4:3 se deitada), ~800 px, alvo de 150 KB ---------- */
  function abrir(file) {
    return new Promise(function (ok, no) {
      var u = URL.createObjectURL(file), im = new Image();
      im.onload = function () { URL.revokeObjectURL(u); ok(im); };
      im.onerror = function () { URL.revokeObjectURL(u); no(new Error('img')); };
      im.src = u;
    });
  }
  function encode(cv, q) { var u = cv.toDataURL('image/webp', q); return u.indexOf('data:image/webp') === 0 ? u : cv.toDataURL('image/jpeg', q); } // Safari não grava webp
  function preparar(file) {
    return abrir(file).then(function (im) {
      var w = im.naturalWidth, h = im.naturalHeight; if (!w || !h) throw new Error('img');
      var r = w > h ? 4 / 3 : 1, sw = w, sh = h; if (w / h > r) sw = h * r; else sh = w / r;
      var cv = document.createElement('canvas'), lados = [MAX, 640, 520, 400], qs = [0.8, 0.7, 0.6], url = '';
      for (var i = 0; i < lados.length; i++) {
        var dw = Math.max(1, Math.round(Math.min(lados[i], sw))), dh = Math.max(1, Math.round(dw / r));
        cv.width = dw; cv.height = dh;
        var c = cv.getContext('2d'); c.fillStyle = '#fff'; c.fillRect(0, 0, dw, dh); c.imageSmoothingQuality = 'high';
        c.drawImage(im, (w - sw) / 2, (h - sh) / 2, sw, sh, 0, 0, dw, dh);
        for (var j = 0; j < qs.length; j++) { url = encode(cv, qs[j]); if ((url.length - url.indexOf(',') - 1) * 0.75 <= ALVO) return url; }
      }
      return url;
    }).then(function (u) { if (!good(u)) throw new Error('img'); return u; });
  }

  // abre a câmera (camera = true) ou a galeria do aparelho
  var input = null;
  function escolher(camera, cb) {
    if (input) input.remove();
    input = document.createElement('input'); input.type = 'file'; input.accept = 'image/*'; input.id = 'fotoin';
    if (camera) input.setAttribute('capture', 'environment');
    input.style.cssText = 'position:fixed;left:-999px;top:0;width:1px;height:1px;opacity:0';
    input.setAttribute('aria-hidden', 'true'); input.tabIndex = -1;
    input.addEventListener('change', function () { var f = input.files && input.files[0]; if (f) cb(f); });
    document.body.appendChild(input); input.click();
  }

  window.RLfotos = { t: TX[LANG] || TX.pt, load: load, get: get, set: set, del: del, all: all, replace: replace, preparar: preparar, escolher: escolher };
})();
