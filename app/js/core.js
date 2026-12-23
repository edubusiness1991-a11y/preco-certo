/* Receita do Lucro: contas do app. Mesmas formulas da planilha (Excel) do kit. Sem DOM. */
(function (root) {
  'use strict';
  function N(v) { v = Number(v); return isFinite(v) ? v : 0; }
  // aceita "1,5" "1.5" "1.234,56" "1,234.56"
  function parse(s) {
    if (typeof s === 'number') return isFinite(s) ? s : 0;
    s = String(s == null ? '' : s).replace(/\s|\u00a0/g, '').replace(/[^\d.,-]/g, '');
    if (!s) return 0;
    var lc = s.lastIndexOf(','), ld = s.lastIndexOf('.');
    if (lc >= 0 && ld >= 0) { var dec = lc > ld ? ',' : '.'; var th = dec === ',' ? '.' : ','; s = s.split(th).join('').replace(dec, '.'); }
    else if (lc >= 0) { s = (s.split(',').length > 2) ? s.split(',').join('') : s.replace(',', '.'); }
    else if (ld >= 0) { if (s.split('.').length > 2) s = s.split('.').join(''); }
    var n = parseFloat(s); return isFinite(n) ? n : 0;
  }
  function unitCost(ing) { return N(ing.qtd) > 0 ? N(ing.preco) / N(ing.qtd) : 0; }
  function derived(c) {
    var horas = N(c.horas), fixTotal = 0;
    (c.fixos || []).forEach(function (f) { fixTotal += N(f.v); });
    return { valorHora: horas > 0 ? N(c.salario) / horas : 0, fixTotal: fixTotal, fixHora: horas > 0 ? fixTotal / horas : 0 };
  }
  function recipe(rec, st) {
    var c = st.cfg, d = derived(c), byKey = {};
    st.ings.forEach(function (i) { byKey[i.id] = i; });
    var ing = 0, linhas = [];
    (rec.itens || []).forEach(function (it) {
      var i = byKey[it.ing]; var uc = i ? unitCost(i) : 0; var cost = N(it.qtd) * uc;
      ing += cost; linhas.push({ uc: uc, cost: cost, ing: i || null });
    });
    var perdas = ing * N(c.perdas);
    var mao = N(rec.tempo) / 60 * d.valorHora;
    var fixos = N(rec.tempo) / 60 * d.fixHora;
    var custo = ing + perdas + mao + fixos;
    var dn = 1 - N(c.margem) - N(c.cartao);
    var preco = custo === 0 || dn <= 0 ? 0 : custo / dn;
    var rende = N(rec.rende);
    var porUn = rende > 0 ? preco / rende : 0;
    var lucro = preco * N(c.margem);
    var da = 1 - N(c.margem) - N(c.app);
    var app = (rende === 0 || custo === 0 || da <= 0) ? 0 : custo / da / rende;
    var cobra = N(rec.cobra);
    var dif = cobra > 0 ? porUn - cobra : 0;
    var vende = N(rec.vende);
    var extra = vende === 0 ? 0 : Math.max(0, dif) * vende;
    return { ing: ing, perdas: perdas, mao: mao, fixos: fixos, custo: custo, preco: preco, porUn: porUn, lucro: lucro, app: app, cobra: cobra, dif: dif, extra: extra, linhas: linhas, rende: rende, ok: dn > 0 };
  }
  function festa(st) {
    var f = st.festa, R = st.rules, byId = {};
    st.recs.forEach(function (r) { byId[r.id] = r; });
    var conv = N(f.conv), out = { itens: [] };
    function price(id) { var r = byId[id]; return r ? recipe(r, st) : null; }
    // 0 bolo (por peso), 1 docinhos, 2 e 3 extras
    var kg = 0, doces = 0;
    var rb = f.bolo ? price(f.bolo) : null;
    if (f.bolo) { kg = Math.ceil(conv * N(f.pesoConv) / R.div / R.passoPeso - 1e-9) * R.passoPeso; }
    var pBolo = rb && N(f.pesoBolo) > 0 ? rb.preco / N(f.pesoBolo) : (f.bolo ? NaN : 0);
    out.itens.push({ rec: f.bolo, qtd: f.bolo ? kg : 0, unit: R.unidPeso, preco: pBolo, total: f.bolo ? kg * (isNaN(pBolo) ? 0 : pBolo) : 0, fmt: 1, miss: f.bolo && isNaN(pBolo) });
    var rd = f.doces ? price(f.doces) : null;
    if (f.doces) doces = Math.ceil(conv * N(f.docesConv) / R.passoDoces - 1e-9) * R.passoDoces;
    out.itens.push({ rec: f.doces, qtd: f.doces ? doces : 0, unit: R.unidUn, preco: rd ? rd.porUn : 0, total: f.doces && rd ? doces * rd.porUn : 0, fmt: 0, miss: f.doces && !rd });
    (f.extras || []).forEach(function (e) {
      var re = e.rec ? price(e.rec) : null;
      out.itens.push({ rec: e.rec, qtd: N(e.qtd), unit: R.unidUn, preco: re ? re.porUn : 0, total: e.rec && re ? N(e.qtd) * re.porUn : 0, fmt: 0, miss: e.rec && !re });
    });
    out.total = out.itens.reduce(function (a, i) { return a + i.total; }, 0);
    out.sinal = out.total * N(f.sinal);
    out.resta = out.total - out.sinal;
    out.nBolos = (N(f.pesoBolo) === 0 || kg === 0) ? 0 : Math.ceil(kg / N(f.pesoBolo) - 1e-9);
    out.centos = doces / R.centoDiv;
    return out;
  }
  var api = { N: N, parse: parse, unitCost: unitCost, derived: derived, recipe: recipe, festa: festa };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.RLcore = api;
})(typeof window !== 'undefined' ? window : globalThis);
