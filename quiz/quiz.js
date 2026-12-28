/* Quiz-funil Bolo e Boleto. Motor único; os textos ficam em data-pt/es/en.js (window.QZ). */
(function(){
var Q=window.QZ,T=Q.t,main=document.getElementById('main'),pgb=document.getElementById('pgb'),pn=document.getElementById('pn'),bk=document.getElementById('bk');
var MAP={N:{N:[2,5,10,15]},metodo:{pm:[3,3,3,1,0]},tacaro:{pt:[3,2,1,0]},prej:{pp:[2,2,0]},T:{T:[1,2,3,4,5]}};
var A={bits:{}},hist=[],cur=0,timers=[],fired={},H=160;
var DL=Date.parse('2026-12-31T23:59:59-03:00');
var sp=new URLSearchParams(location.search),origSrc=sp.get('src')||'';
var steps=Q.steps.concat([{k:'calc',type:'calc',nohist:1},{k:'email',type:'email',nohist:1},{k:'result',type:'result'}]);
if(!Q.email)steps=steps.filter(function(s){return s.k!=='email'});
var nq=Q.steps.filter(function(s){return s.n}).length;
function fb(){try{fbq.apply(null,arguments)}catch(e){}}
function $(s,r){return(r||document).querySelector(s)}
function esc(s){return String(s).replace(/[<>&"]/g,'')}
function nf(x,d){return new Intl.NumberFormat(Q.loc,{minimumFractionDigits:d==null?2:d,maximumFractionDigits:d==null?2:d}).format(x)}
function money(x){return Q.cur+nf(x)}
function r2(x){return Math.round(x*100)/100}
function fmt(s,o){return s.replace(/\{(\w+)\}/g,function(m,k){return o[k]!=null?o[k]:''})}
function parseNum(v){v=String(v||'').replace(/[^\d.,]/g,'');if(!v)return NaN;
  var d=v.indexOf('.')>=0,c=v.indexOf(',')>=0;
  if(d&&c){var dec=v.lastIndexOf('.')>v.lastIndexOf(',')?'.':',';v=v.split(dec==='.'?',':'.').join('').replace(dec,'.');}
  else if(d||c){var sep=d?'.':',',parts=v.split(sep);
    if(parts.length>2||(parts.length===2&&parts[1].length===3&&parts[0].length<=3&&parts[0]!=='0'))v=parts.join('');else v=parts.join('.');}
  return parseFloat(v)}
function clear(){timers.forEach(clearTimeout);timers=[]}
function later(f,ms){timers.push(setTimeout(f,ms))}
function qstr(extra){var o=[];sp.forEach(function(v,k){if(k!=='src'&&k!=='sck')o.push(encodeURIComponent(k)+'='+encodeURIComponent(v))});return o.concat(extra).join('&')}

/* ---------- telas ---------- */
function show(i,back){
  clear();
  if(!back&&cur!==i&&!steps[cur].nohist&&hist[hist.length-1]!==cur)hist.push(cur);
  cur=i;var s=steps[i];
  main.innerHTML='';var d=document.createElement('div');d.className='scr';main.appendChild(d);
  var prog=0,label='';
  if(s.n){prog=(s.n-1)/nq;label=s.n+' '+T.of+' '+nq}
  else if(s.type==='open'){prog=0}
  else if(s.type==='val'||s.type==='val3'){prog=A.lastN/nq;label=A.lastN+' '+T.of+' '+nq}
  else prog=1;
  if(s.n)A.lastN=s.n;
  pgb.style.width=Math.round(prog*100)+'%';pn.textContent=label;
  bk.hidden=(s.type==='open'||s.type==='calc');
  R[s.type](d,s);
  window.scrollTo(0,0);
}
function next(){show(cur+1)}
function back(){clear();if(!hist.length)return;show(hist.pop(),true)}
bk.addEventListener('click',back);

var R={};
R.open=function(d,s){
  var o=T.open;
  d.innerHTML='<div class="hero"><div class="anna"><div class="av"><img src="'+Q.avatar+'" width="76" height="76" alt="Anna"><span class="ia">'+T.ia+'</span></div><div><b>Anna | Bolo e Boleto</b><span class="s">'+o.sub+'</span></div></div>'+
  '<div class="kick">'+o.kick+'</div><h1>'+o.title+'</h1><p>'+o.text+'</p><button class="btn" id="go">'+o.btn+'</button><div class="micro">'+o.micro+'</div></div>';
  $('#go',d).onclick=function(){fb('trackCustom','QuizInicio',{src:origSrc||'direto'});next()};
};
function head(s){return '<h2 class="q">'+s.q+'</h2>'+(s.hint?'<div class="hint">'+s.hint+'</div>':'')}
R.chips=function(d,s){
  d.innerHTML=head(s)+'<div class="opts"></div><div id="rx"></div>';
  var box=$('.opts',d);
  s.opts.forEach(function(t,ix){
    var b=document.createElement('button');b.className='chip'+(A[s.k]===ix?' on':'');b.type='button';b.textContent=t;
    b.onclick=function(){
      if(box.dataset.adv)return;
      [].forEach.call(box.children,function(c){c.classList.remove('on')});b.classList.add('on');
      A[s.k]=ix;if(MAP[s.k])for(var mk in MAP[s.k])A[mk]=MAP[s.k][mk][ix];
      if(!box.dataset.ev){box.dataset.ev=1;fb('trackCustom','QuizPergunta',{n:s.n,src:origSrc||'direto'})}
      var rt=s.react&&(s.react[ix]||s.react.def);
      if(!rt)box.dataset.adv=1;
      if(rt){var gl=(s.go&&(s.go[ix]||s.go.def))||T.cont;$('#rx',d).innerHTML='<div class="react"><img src="'+Q.avatar+'" alt=""><span>'+rt+'<small style="display:block;font-size:10px;color:var(--muted);font-weight:700">'+T.ia+'</small></span></div><button class="btn go" id="ct" type="button">'+gl+'</button>';$('#ct',d).onclick=next;try{$('#ct',d).scrollIntoView({behavior:'smooth',block:'nearest'})}catch(e){}}
      else later(next,260);
    };box.appendChild(b);
  });
};
R.multi=function(d,s){
  d.innerHTML=head(s)+'<div class="opts"></div><button class="btn go" id="ct">'+(s.go||T.cont)+'</button>';
  var box=$('.opts',d),NONE=s.opts.length-1;
  A.bits=A.bits||{};
  s.opts.forEach(function(t,ix){
    var b=document.createElement('button');b.type='button';b.className='chip'+(A.mk&&A.mk[ix]?' on':'');b.innerHTML='<span class="bx">'+(A.mk&&A.mk[ix]?'✓':'')+'</span><span>'+t+'</span>';
    b.onclick=function(){
      A.mk=A.mk||{};A.mk[ix]=!A.mk[ix];
      if(ix===NONE&&A.mk[ix]){for(var j=0;j<NONE;j++)A.mk[j]=false}
      else if(A.mk[ix])A.mk[NONE]=false;
      [].forEach.call(box.children,function(c,j){c.classList.toggle('on',!!A.mk[j]);c.firstChild.textContent=A.mk[j]?'✓':''});
    };box.appendChild(b);
  });
  $('#ct',d).onclick=function(){fb('trackCustom','QuizPergunta',{n:s.n,src:origSrc||'direto'});next()};
};
function numField(id,label,ph,val){return '<div class="fld"><label for="'+id+'">'+label+'</label><div class="nin" id="w'+id+'"><span>'+Q.cur.trim()+'</span><input id="'+id+'" type="text" inputmode="decimal" autocomplete="off" placeholder="'+ph+'" value="'+(val||'')+'"></div><div class="err" id="e'+id+'"></div></div>'}
R.nums=function(d,s){
  d.innerHTML=head(s)+numField('p',s.f1,s.p1,A.Pin)+numField('i',s.f2,s.p2,A.unk?'':A.Iin)+'<button class="lnk" id="unk" type="button">'+s.unk+'</button><div class="micro" style="margin-top:0">'+s.micro+'</div><button class="btn go" id="ct">'+(s.go||T.cont)+'</button>';
  var p=$('#p',d),i=$('#i',d);
  function bad(id,msg){$('#w'+id,d).classList.add('er');var e=$('#e'+id,d);e.textContent=msg;e.classList.add('show')}
  function ok(){['p','i'].forEach(function(x){$('#w'+x,d).classList.remove('er');$('#e'+x,d).classList.remove('show')})}
  function go(unk){
    ok();var P=parseNum(p.value);
    if(!(P>0)){bad('p',s.errP);p.focus();return}
    var I=parseNum(i.value);
    if(!unk&&!(I>0)){bad('i',s.errI);i.focus();return}
    A.P=P;A.Pin=p.value;A.Iin=i.value;A.unk=!!unk;A.I=unk?0:I;
    fb('trackCustom','QuizPergunta',{n:s.n,src:origSrc||'direto'});next();
  }
  $('#ct',d).onclick=function(){go(false)};$('#unk',d).onclick=function(){go(true)};
};
R.meta=function(d,s){
  var hasChips=Q.Schips&&Q.Schips.length;
  d.innerHTML=head(s)+'<div class="opts"></div><div id="oth" '+(hasChips&&!A.Sother?'hidden':'')+'>'+numField('s',s.fo,s.ph,A.Sin)+'<button class="btn" id="ct">'+T.cont+'</button></div>';
  var box=$('.opts',d);
  function done(){fb('trackCustom','QuizPergunta',{n:s.n,src:origSrc||'direto'});later(next,260)}
  if(hasChips){
    Q.Schips.forEach(function(v,ix){
      var b=document.createElement('button');b.type='button';b.className='chip'+(A.S===v&&!A.Sother?' on':'');b.textContent=(ix===Q.Schips.length-1&&Q.Splus?s.fmtPlus(v):s.fmt(v));
      b.onclick=function(){[].forEach.call(box.children,function(c){c.classList.remove('on')});b.classList.add('on');A.S=v;A.Sother=false;done()};box.appendChild(b);
    });
    var o=document.createElement('button');o.type='button';o.className='chip'+(A.Sother?' on':'');o.textContent=s.other;
    o.onclick=function(){[].forEach.call(box.children,function(c){c.classList.remove('on')});o.classList.add('on');A.Sother=true;$('#oth',d).hidden=false;$('#s',d).focus()};box.appendChild(o);
  }
  $('#ct',d).onclick=function(){
    var v=parseNum($('#s',d).value);
    if(!(v>0)){if(hasChips){var e=$('#es',d);e.textContent=s.errS;e.classList.add('show');$('#ws',d).classList.add('er');return}v=Q.Sdef}
    A.S=v;A.Sin=$('#s',d).value;A.Sother=true;fb('trackCustom','QuizPergunta',{n:s.n,src:origSrc||'direto'});next();
  };
};
R.val=function(d,s){
  var h=s.dyn?s.dyn(vars()):s;
  d.innerHTML='<div class="val"><div class="kick">'+h.kick+'</div><h2>'+h.title+'</h2>'+h.body+(h.fecho?'<div class="close">'+h.fecho+'</div>':'')+(h.src?'<div class="src">'+h.src+'</div>':'')+'<button class="btn go" id="ct">'+(h.go||s.go||T.cont)+'</button></div>';
  $('#ct',d).onclick=next;
};
R.val3=R.val;
R.calc=function(d){
  d.innerHTML='<div class="calc"><div class="spin"></div><h2 style="margin-top:20px">'+T.calc.title+'</h2><ul>'+T.calc.lines.map(function(l){return '<li><i>✓</i>'+l+'</li>'}).join('')+'</ul></div>';
  var li=d.querySelectorAll('li');
  li.forEach(function(x,n){later(function(){x.classList.add('on')},700*n+500)});
  later(next,3000);
};
R.email=function(d){
  var r=compute();A.prof=r.prof;
  var e=T.email;
  d.innerHTML='<div id="lead-wrap"><div data-lead="quiz|'+r.prof+'|'+r.pts+'" data-pdf="'+Q.pdf+'" data-titulo="'+e.title+'" data-texto="'+e.text+'" data-botao="'+e.btn+'"></div></div><button class="lnk" id="skip">'+e.skip+'</button>';
  var box=$('[data-lead]',d);
  d.addEventListener('input',function(ev){if(ev.target.name==='n')A.name=ev.target.value.trim().split(' ')[0]||''});
  $('#skip',d).onclick=function(){next()};
  new MutationObserver(function(m,ob){if($('.ok',box)){ob.disconnect();A.emailed=true;$('#skip',d).hidden=true;later(next,2200)}}).observe(box,{childList:true,subtree:true});
  var sc=document.createElement('script');sc.src=Q.lead;document.body.appendChild(sc);
};

/* ---------- cálculo ---------- */
function vars(){
  var S=A.S||Q.Sdef,h=S/H;
  return {S:money(S),h:money(h),T:A.T,Th:(A.T>1?A.T+' '+T.hours:A.T+' '+T.hour),tot:money(A.T*h)};
}
function compute(){
  var S=A.S||Q.Sdef,N=A.N,Tm=A.T,P=A.P,Fm=Q.FP?S*Q.FP:Q.F;
  var cT=Tm*(S/H),cF=Tm*(Fm/H),mk=A.mk||{};
  var pts=A.pm+A.pt+A.pp;
  var bits=0;[1,2,3,4,5].forEach(function(ix){if(!mk[ix])bits++});if(mk[6])bits=5;
  // índices P4: 0 ingredientes,1 embalagem,2 gás,3 tempo,4 maquininha,5 perdas,6 nenhum
  bits=0;[1,2,3,4,5].forEach(function(ix){if(mk[6]||!mk[ix])bits++});
  pts+=bits;
  var r={pts:pts,N:N,T:Tm,P:P,S:S,cT:cT,cF:cF,Fm:Fm};
  if(!A.unk&&A.I>0){
    var ingr=A.I*(1+Q.PER),custo=ingr+cT+cF,justo=custo/(1-Q.M-Q.CARD),gap=justo-P;
    r.mode='full';r.justo=justo;r.gap=gap;r.gapPct=gap/justo;r.porMes=r2(gap)*N*4;
    var g=r2(gap);r.prof=g<=0?'C':(r.gapPct>=.25?'A':'B');
  }else{
    var items=[];
    if(!mk[3])items.push({k:'time',v:r2(cT)});
    if(!mk[2])items.push({k:'gas',v:r2(cF)});
    if(!mk[4])items.push({k:'maq',v:r2(P*Q.CARD)});
    var inv=items.reduce(function(a,x){return a+x.v},0);
    r.mode='res';r.items=items;r.inv=r2(inv);r.invPct=inv/P*100;r.invMes=r2(r2(inv)*N*4);
    r.prof=pts>=8?'A':(pts>=4?'B':'C');
  }
  return r;
}
window.__quizCompute=compute;window.__quizA=A;

/* ---------- resultado ---------- */
function isExp(){return Date.now()>=DL}
function buyHref(prof){return Q.checkout+(Q.checkout.indexOf('?')<0?'?':'&')+qstr(['src=quiz','sck=quiz'+prof])}
function calcHref(prof){return Q.freeCalc+'?'+qstr(['src=quiz','perfil='+prof].concat(origSrc?['from='+encodeURIComponent(origSrc)]:[]))}
function salesHref(){return Q.sales+'?'+qstr(['src='+(origSrc||'quiz')])}
R.result=function(d){
  var r=compute(),t=T.res,prof=r.prof,nm=A.name?', '+esc(A.name):'';
  var o={n:nm,gap:r.gap!=null?money(Math.abs(r2(r.gap))):'',porMes:r.porMes!=null?money(r.porMes):'',inv:r.inv!=null?money(r2(r.inv)):'',invPct:r.invPct!=null?Math.round(r.invPct):'',invMes:r.invMes!=null?money(r.invMes):'',N:r.N,P:money(r.P),justo:r.justo!=null?money(r.justo):''};
  var h='<span class="badge b'+prof+'">'+t.badge[prof]+'</span>';
  var title,diag;
  if(r.mode==='full'){title=t.full[prof].title;diag=t.full[prof].diag}else{title=t.res_[prof];diag=''}
  h+='<h2>'+fmt(title,o)+'</h2>';if(diag)h+='<p>'+fmt(diag,o)+'</p>';
  /* cartão */
  if(r.mode==='full'){
    var v=vars();
    if(prof==='C'){
      h+='<div class="card"><div class="ln"><span>'+t.cobra+'</span><strong>'+o.P+'</strong></div><div class="ln good"><span>'+t.justo+'</span><strong>'+o.justo+'</strong></div><div class="ln good"><span>'+t.status+'</span><strong>'+t.saud+'</strong></div>';
    }else{
      h+='<div class="card"><div class="ln"><span>'+t.cobra+'</span><strong>'+o.P+'</strong></div><div class="ln good"><span>'+t.justo+'</span><strong>'+o.justo+'</strong></div><div class="ln bad"><span>'+t.mesa+'</span><strong>'+o.gap+'</strong></div><div class="big">≈ '+o.porMes+' '+t.pm+'</div><div class="bigs">'+fmt(t.pmsub,o)+'</div>';
    }
    h+='<details class="how" open><summary>'+t.how+'</summary><p>'+fmt(t.howtxt,{T:A.T,h:v.h,S:v.S,F:Q.F?money(Q.F):''})+'</p></details></div>';
  }else{
    h+='<div class="card">';
    if(r.inv>0){
      o.list=r.items.map(function(x){return t.itm[x.k]+' '+money(r2(x.v))}).join(' · ');
      h+='<p class="rs">'+fmt(t.resCard,o)+'</p>';
    }else{
      h+='<p class="rs">'+t.inv0+' <a href="'+Q.calc+'" style="color:var(--choc);font-weight:800">'+t.inv0l+'</a></p>';
    }
    h+='<p class="rs" style="border-top:1px dashed var(--line)">'+t.resLine+'</p></div>';
  }
  /* linhas dinâmicas */
  var dyn=[];
  if(A.tacaro===0||A.tacaro===1)dyn.push(t.dyn.taca);
  if(A.prej===0||A.prej===1)dyn.push(t.dyn.prej);
  if(A.anos===0)dyn.push(t.dyn.new);
  if(A.anos===3)dyn.push(t.dyn.old);
  dyn.slice(0,2).forEach(function(x){h+='<div class="dyn">'+x+'</div>'});
  h+='<p class="bridge">'+fmt(t.bridge,{d:'<b>'+t.des[A.desejo].d+'</b>',p:'<b>'+t.des[A.desejo].p+'</b>'})+'</p>';
  var FC=!!Q.freeCalc;
  if(FC)h+='<a class="btn" id="free0" href="'+calcHref(prof)+'">'+T.offer.free+'</a><div class="micro">'+T.offer.freeMicro+'</div>';
  /* oferta */
  var of=T.offer,kp=Q.prices[isExp()?'ao':'lo'];
  h+='<div class="offer"><div class="kick">'+of.kick+'</div><h2>'+of.title+'</h2><img class="kit" src="'+Q.kit+'" width="1200" height="900" loading="lazy" alt="'+of.alt+'"><ul class="kl">'+of.kit.map(function(x){return '<li>'+x+'</li>'}).join('')+'</ul><div class="bon"><b>'+of.bonL+'</b>'+of.bonus+'</div>'+(of.gift||'');
  h+='<div class="pr"><div class="now">'+of.price+'</div><small>'+of.once+'</small></div><div class="strip lo">'+of.strip+'</div>';
  var anc=of.anchor&&of.anchor(r,o,kp);if(anc)h+='<p style="margin-top:14px;text-align:center;color:var(--choc);font-weight:600">'+anc+'</p>';
  h+='<div class="gar"><b>'+of.garQ+'</b>'+of.garA+'</div><p class="lim">'+of.lim+'</p>';
  var ft=of.fit;h+='<div class="fit"><div class="fy"><b>'+ft.yesT+'</b><ul>'+ft.yes.map(function(x){return '<li>'+x+'</li>'}).join('')+'</ul></div><div class="fn"><b>'+ft.noT+'</b><ul>'+ft.no.map(function(x){return '<li>'+x+'</li>'}).join('')+'</ul></div></div><h3 class="fqt">'+ft.faqT+'</h3>'+ft.faq.map(function(x){return '<details class="fq"><summary>'+x[0]+'</summary><p>'+x[1]+'</p></details>'}).join('');
  if(A.emailed&&Q.pdf)h+='<a class="pdfb" href="'+Q.pdf+'" download>'+T.pdfBtn+'</a>';
  if(!anc&&of.obj){var ob=of.obj(r,o,Q.prices.ao,r.P);if(ob)h+='<p style="margin-top:14px;text-align:center;color:var(--choc);font-weight:600">'+ob+'</p>';}
  if(FC)h+='<a class="btn" id="free1" href="'+calcHref(prof)+'">'+of.free+'</a><div class="micro">'+of.freeMicro+'</div><a class="btn sec" id="buy" href="'+buyHref(prof)+'">'+of.buy2+'</a><div class="micro">'+of.micro+'</div>';else h+='<a class="btn" id="buy" href="'+buyHref(prof)+'">'+of.btn+'</a><div class="micro">'+of.micro+'</div><a class="lnk" id="all" href="'+salesHref()+'#story">'+of.all+'</a><div class="sign">'+of.sign+'</div></div>';
  d.innerHTML=h;
  $('#buy',d).addEventListener('click',function(){fb('trackCustom','CliqueCheckout',{content_name:Q.name,src:'quiz',perfil:prof})});
  ['free0','free1'].forEach(function(id){var e=$('#'+id,d);if(e)e.addEventListener('click',function(){fb('trackCustom','QuizParaCalculadora',{perfil:prof,src:origSrc||'direto'})})});
  if(!fired.res){fired.res=1;fb('trackCustom','QuizComplete',{perfil:prof,pontos:r.pts,src:origSrc||'direto'})}
  tick();
};
function tick(){
  var cds=document.querySelectorAll('.cd');
  function up(){var ms=DL-Date.now();if(ms<0){clearInterval(iv);document.documentElement.classList.add('exp');return}
    var h=Math.floor(ms/36e5),m=Math.floor(ms%36e5/6e4),s=Math.floor(ms%6e4/1e3);
    var txt=(h>=24?Math.floor(h/24)+'d ':'')+('0'+(h%24)).slice(-2)+':'+('0'+m).slice(-2)+':'+('0'+s).slice(-2);
    document.querySelectorAll('.cd').forEach(function(e){e.textContent=txt})}
  var iv=setInterval(up,1000);up();
}
fb('track','ViewContent',{content_name:'quiz',src:origSrc||'direto'});
show(0,true);
})();
