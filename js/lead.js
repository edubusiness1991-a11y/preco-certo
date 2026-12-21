/* Captura de email (Bolo e Boleto). Grava num Formulário Google; libera o presente na hora. */
(function(){
  var URL='https://docs.google.com/forms/d/e/1FAIpQLSeIPh6SxxW4rqyBo9hZOyt6Vd6cy1W1ySL5iQ-6CX39luog2Q/formResponse';
  var F={nome:'entry.1859330268',email:'entry.387079403',origem:'entry.99204252'};
  var css='.ld{background:#fff;border:2px solid #D9465F;border-radius:18px;padding:20px;margin-top:26px;box-shadow:0 10px 30px rgba(217,70,95,.12)}'+
  '.ld h3{font-family:Fraunces,serif;font-size:22px;line-height:1.2;margin-bottom:6px;color:#3B2418}.ld p{font-size:15px;margin-bottom:12px}'+
  '.ld input{width:100%;font:inherit;font-size:17px;padding:12px 14px;border:1.5px solid #E8D6C4;border-radius:12px;background:#FFFCF8;color:#3B2418;margin-bottom:10px}'+
  '.ld button{width:100%;font:inherit;font-weight:800;font-size:17px;background:#D9465F;color:#fff;border:0;border-radius:30px;padding:15px;cursor:pointer;box-shadow:0 8px 22px rgba(217,70,95,.3)}'+
  '.ld small{display:block;color:#8a7466;font-size:12px;margin-top:8px;text-align:center}.ld .er{color:#B3304A;font-size:14px;font-weight:700;margin-bottom:8px;display:none}'+
  '.ld .ok a{display:block;text-align:center;background:#2E8B6E;color:#fff;font-weight:800;font-size:17px;padding:15px;border-radius:30px;text-decoration:none;margin-top:6px}';
  var st=document.createElement('style');st.textContent=css;document.head.appendChild(st);
  var src=(new URLSearchParams(location.search).get('src')||'direto');
  document.querySelectorAll('[data-lead]').forEach(function(box){
    var pdf=box.getAttribute('data-pdf'),orig=box.getAttribute('data-lead');
    box.className='ld';
    box.innerHTML='<h3>'+box.getAttribute('data-titulo')+'</h3><p>'+box.getAttribute('data-texto')+'</p>'+
      '<form novalidate><div class="er"></div><input name="n" type="text" autocomplete="given-name" placeholder="Seu primeiro nome">'+
      '<input name="e" type="email" autocomplete="email" inputmode="email" placeholder="Seu melhor email">'+
      '<button type="submit">'+box.getAttribute('data-botao')+'</button>'+
      '<small>Sem spam. Só dicas úteis da Anna, e você sai com 1 clique quando quiser.</small></form>';
    var fm=box.querySelector('form'),er=box.querySelector('.er');
    fm.addEventListener('submit',function(ev){
      ev.preventDefault();
      var n=fm.n.value.trim(),e=fm.e.value.trim();
      if(!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(e)){er.textContent='Confere o email? Parece que falta alguma coisa.';er.style.display='block';fm.e.focus();return;}
      er.style.display='none';fm.querySelector('button').textContent='Enviando…';
      var b=new URLSearchParams();b.append(F.nome,n);b.append(F.email,e);b.append(F.origem,orig+' | '+src);
      fetch(URL,{method:'POST',mode:'no-cors',body:b}).catch(function(){}).then(function(){
        try{fbq('track','Lead',{content_name:orig,src:src});}catch(x){}
        box.innerHTML='<div class="ok"><h3>Prontinho'+(n?', '+n.split(' ')[0].replace(/[<>&"]/g,''):'')+'! 💖</h3><p>Seu presente está liberado. Fica de olho no seu email: a Anna vai te mandar as contas que quase ninguém faz.</p>'+
          (pdf?'<a href="'+pdf+'" download>Baixar a Tabela de Fatias (PDF)</a>':'')+'</div>';
      });
    });
  });
})();
