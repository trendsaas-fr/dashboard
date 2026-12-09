(function(){
var file=(location.pathname.split('/').pop()||'').replace('.html','');
var ID=file.split('-')[0]||'site';
var page=file.indexOf('-')>0?file.slice(file.indexOf('-')+1):'home';
function go(p){location.href=ID+(p?'-'+p:'')+'.html'}
var css=document.createElement('style');
css.textContent=
'.x-rv{opacity:0;transform:translateY(26px);transition:opacity .9s cubic-bezier(.16,1,.3,1),transform .9s cubic-bezier(.16,1,.3,1)}.x-rv.x-in{opacity:1;transform:none}'+
'.x-toast{position:fixed;left:50%;bottom:28px;transform:translate(-50%,20px);opacity:0;z-index:9999;background:#111;color:#fff;font:500 13px/1.3 system-ui,sans-serif;padding:14px 20px;border-radius:999px;box-shadow:0 10px 30px rgba(0,0,0,.25);transition:.4s cubic-bezier(.16,1,.3,1);pointer-events:none;white-space:nowrap}.x-toast.on{opacity:1;transform:translate(-50%,0)}'+
'.x-modal{position:fixed;inset:0;z-index:9998;background:rgba(10,10,10,.55);backdrop-filter:blur(6px);display:flex;align-items:center;justify-content:center;padding:20px;opacity:0;transition:.3s}.x-modal.on{opacity:1}'+
'.x-box{background:#fff;color:#111;max-width:420px;width:100%;padding:34px 30px;border-radius:14px;text-align:center;font:400 14px/1.6 system-ui,sans-serif;transform:translateY(14px);transition:.4s cubic-bezier(.16,1,.3,1)}.x-modal.on .x-box{transform:none}'+
'.x-box b{display:block;font-size:19px;margin:12px 0 8px}.x-box p{color:#555}.x-box button{margin-top:22px;background:#111;color:#fff;border:0;padding:14px 26px;border-radius:999px;font:600 13px system-ui,sans-serif;cursor:pointer}'+
'.x-ok{width:54px;height:54px;border-radius:50%;background:#111;color:#fff;display:inline-flex;align-items:center;justify-content:center;font-size:24px}'+
'html{scroll-behavior:smooth}body{animation:x-fade .6s ease both}@keyframes x-fade{from{opacity:0}}'+
'@media (prefers-reduced-motion:reduce){.x-rv{opacity:1;transform:none;transition:none}body{animation:none}}';
document.head.appendChild(css);

var toastEl;
function toast(t){if(!toastEl){toastEl=document.createElement('div');toastEl.className='x-toast';document.body.appendChild(toastEl)}toastEl.textContent=t;toastEl.classList.add('on');clearTimeout(toastEl._t);toastEl._t=setTimeout(function(){toastEl.classList.remove('on')},2400)}
function modal(){var m=document.createElement('div');m.className='x-modal';m.innerHTML='<div class="x-box"><span class="x-ok">✓</span><b>Merci pour ta commande !</b><p>Ceci est une boutique de démonstration : aucun paiement n\'est encaissé et rien ne sera expédié.</p><button type="button">Continuer la visite</button></div>';document.body.appendChild(m);requestAnimationFrame(function(){m.classList.add('on')});function close(){m.classList.remove('on');setTimeout(function(){m.remove()},300)}m.querySelector('button').onclick=close;m.onclick=function(e){if(e.target===m)close()}}

// compteur du panier
function getN(){try{return parseInt(localStorage.getItem(ID+'-n'))||0}catch(e){return 0}}
function setBag(n){document.querySelectorAll('.bag').forEach(function(b){if(/\(\s*\d+\s*\)/.test(b.textContent)){var nb=b.querySelector('#nb');if(nb)nb.textContent=n;else b.textContent=b.textContent.replace(/\(\s*\d+\s*\)/,'('+n+')')}})}
if(page!=='panier'&&getN()>0)setBag(getN());
function add(){var n=Math.max(getN(),1)+1;try{localStorage.setItem(ID+'-n',n)}catch(e){}setBag(n);toast('Ajouté au panier ✓')}

// liens morts (#) -> vraies pages
document.querySelectorAll('a[href="#"]').forEach(function(a){
 var t=(a.textContent||'').toLowerCase().trim();
 a.addEventListener('click',function(e){
  e.preventDefault();
  if(/ajouter au panier|ajout rapide/.test(t)){add();return}
  if(/commande|payer|paiement|checkout|valider|commencer|choisir/.test(t)&&page==='panier'){modal();return}
  if(/retirer/.test(t))return;
  if(/panier/.test(t))return go('panier');
  if(/aide|faq|livraison|retour|contact|cgv|mention|confidential|suivi|taille|guide|question|support/.test(t))return go('aide');
  if(/histoire|maison|propos|marque|atelier|journal|engagement|savoir|nous|équipe|equipe|presse|carri/.test(t))return go('a-propos');
  if(/accueil/.test(t))return go('');
  if(/commander|commencer|choisir|acheter|offrir/.test(t))return go('produit');
  go('boutique');
 });
});
document.querySelectorAll('u').forEach(function(u){if(/ajouter au panier/i.test(u.textContent)){var a=u.closest('a');if(a&&a.getAttribute('href')==='#')return;u.style.cursor='pointer';u.addEventListener('click',function(e){e.preventDefault();e.stopPropagation();add()})}});

// panier : quantités et retrait qui marchent
if(page==='panier'){var L=document.getElementById('lines');if(L){
 function num(s){return parseFloat((s||'').replace(/[^0-9,]/g,'').replace(',','.'))||0}
 function fmt(v){return v.toFixed(2).replace('.',',').replace(',00','')+' €'}
 function unit(line){if(!line._u){var bs=line.querySelectorAll(':scope > b');line._u=num(bs.length?bs[bs.length-1].textContent:'')}return line._u}
 function recalc(){var t=0,n=0;L.querySelectorAll('.line').forEach(function(l){var q=l.querySelector('.qty span:nth-child(2)');var qq=q?parseInt(q.textContent)||1:1;var u=unit(l);t+=u*qq;n+=qq;var bs=l.querySelectorAll(':scope > b');if(bs.length)bs[bs.length-1].textContent=fmt(u*qq)});
  ['st','tt'].forEach(function(id){var e=document.getElementById(id);if(e)e.textContent=fmt(t)});var nb=document.getElementById('nb');if(nb)nb.textContent=n;try{localStorage.setItem(ID+'-n',n)}catch(e){}
  if(!L.querySelector('.line'))L.innerHTML='<p style="padding:40px 0;text-align:center;opacity:.6">Ton panier est vide.</p>'}
 L.querySelectorAll('.line').forEach(unit);
 L.addEventListener('click',function(e){var s=e.target;var line=s.closest('.line');if(!line)return;
  if(s.classList.contains('rm')){e.preventDefault();line.style.transition='.35s';line.style.opacity=0;setTimeout(function(){line.remove();recalc()},350);return}
  var q=s.parentNode;if(q&&q.classList&&q.classList.contains('qty')){var v=q.children[1];var c=parseInt(v.textContent)||1;if(s===q.children[0])c=Math.max(1,c-1);else if(s===q.children[2])c=Math.min(9,c+1);else return;v.textContent=c;recalc()}});
 L.querySelectorAll('.qty span:first-child,.qty span:last-child').forEach(function(s){s.style.cursor='pointer';s.style.userSelect='none'});
}}

// apparition au défilement (sans IntersectionObserver : marche aussi quand c'est body qui défile)
(function(){
 var vh=innerHeight,list=[];
 function mark(el,d){if(el.parentNode&&el.parentNode.closest&&el.parentNode.closest('.x-rv'))return;var cs=getComputedStyle(el);if(cs.position==='fixed'||cs.position==='absolute'||cs.position==='sticky'||cs.display==='none')return;var r=el.getBoundingClientRect();if(!r.height||r.top<vh*0.9)return;el.classList.add('x-rv');if(d)el.style.transitionDelay=d+'ms';list.push(el)}
 var groups=new Map();document.querySelectorAll('.card, .reas > div, .split > a, .fg > div').forEach(function(el){var p=el.parentNode;var i=groups.get(p)||0;groups.set(p,i+1);mark(el,(i%4)*90)});
 document.querySelectorAll('body > section, body > div:not(.ann), main > section, main > div, h2').forEach(function(el){if(el.querySelector('.card, .reas > div, .split > a'))return;if(el.closest('header'))return;mark(el,0)});
 var tick=false;function check(){tick=false;var h=innerHeight;list=list.filter(function(el){var r=el.getBoundingClientRect();if(r.top<h*0.92&&r.bottom>0||r.bottom<0){el.classList.add('x-in');return false}return true});if(!list.length){removeEventListener('scroll',on,true);removeEventListener('resize',on)}}
 function on(){if(!tick){tick=true;requestAnimationFrame(check)}}
 addEventListener('scroll',on,{capture:true,passive:true});addEventListener('resize',on);
 setTimeout(check,50);
})();
})();
