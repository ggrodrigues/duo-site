'use strict';
const $ = selector => document.querySelector(selector);
const all = selector => Array.from(document.querySelectorAll(selector));
const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
const reader=$('#reader'),review=$('#review'),panels=all('.panel'),pic=$('.picture');
let page=0, lastFocus;
function openDialog(dialog){
  lastFocus=document.activeElement;
  dialog.classList.remove('leaving');
  if(!dialog.open)dialog.showModal();
}
function closeDialog(dialog){
  if(!dialog.open||dialog.classList.contains('leaving'))return;
  const done=()=>{
    if(dialog.open)dialog.close();
    dialog.classList.remove('leaving');
    if(lastFocus?.isConnected)lastFocus.focus({preventScroll:true});
  };
  if(motion.matches){done();return}
  dialog.classList.add('leaving');
  window.setTimeout(done,165);
}
all('dialog').forEach(dialog=>{
  dialog.querySelectorAll('.close').forEach(btn=>btn.addEventListener('click',()=>closeDialog(dialog)));
  dialog.addEventListener('cancel',e=>{e.preventDefault();closeDialog(dialog)});
  dialog.addEventListener('click',e=>{
    if(e.target!==dialog)return;
    const r=dialog.getBoundingClientRect();
    if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)closeDialog(dialog);
  });
});
all('.purchase').forEach(btn=>btn.addEventListener('click',()=>openDialog(review)));
function turn(i){
  const previous=page;
  page=Math.max(0,Math.min(panels.length-1,i));
  pic.className='picture scene'+(page+1);
  pic.setAttribute('aria-label',panels[page].getAttribute('aria-label').replace(/^Ampliar quadro \d+\. /,''));
  pic.style.setProperty('--dir',previous>page?'-20px':'20px');
  void pic.offsetWidth;
  pic.classList.add('enter');
  $('#prev').disabled=page===0;
  $('#next').textContent=page===3?'Fechar':'Próximo';
  $('#caption').textContent='Quadro '+(page+1)+' de 4';
}
function readPage(index){openDialog(reader);turn(index)}
panels.forEach((btn,i)=>btn.addEventListener('click',()=>readPage(i)));
$('.read-story').addEventListener('click',()=>readPage(0));
$('#prev').addEventListener('click',()=>turn(page-1));
$('#next').addEventListener('click',()=>page===3?closeDialog(reader):turn(page+1));
reader.addEventListener('keydown',e=>{
  if(e.key==='ArrowRight'||e.key==='ArrowLeft'){
    e.preventDefault();turn(page+(e.key==='ArrowRight'?1:-1));
  }
});
let touch;
$('.viewport').addEventListener('touchstart',e=>{touch=e.touches.length===1?e.touches[0]:null},{passive:true});
$('.viewport').addEventListener('touchend',e=>{
  if(!touch||e.touches.length)return;
  const dx=e.changedTouches[0].clientX-touch.clientX,dy=e.changedTouches[0].clientY-touch.clientY;
  if(Math.abs(dx)>38 && Math.abs(dx)>1.5*Math.abs(dy)) turn(page+(dx<0?1:-1));
  touch=null;
},{passive:true});

const navItems=all('.links a').map(el=>({el,section:$(el.hash)}));
let scheduled=false;
function navigation(){
  scheduled=false;
  const total=document.documentElement.scrollHeight-innerHeight;
  const ratio=Math.max(0,Math.min(1,scrollY/Math.max(1,total)));
  $('.progress').style.transform='scaleX('+ratio+')';
  const active=ratio>.99?navItems.at(-1):navItems.filter(({section})=>section.getBoundingClientRect().top<=innerHeight*.38).at(-1);
  navItems.forEach(item=>{
    if(item===active)item.el.setAttribute('aria-current','location');
    else item.el.removeAttribute('aria-current');
  });
}
function schedule(){if(!scheduled){scheduled=true;requestAnimationFrame(navigation)}}
window.addEventListener('scroll',schedule,{passive:true});
window.addEventListener('resize',schedule);
window.addEventListener('load',schedule);
if('IntersectionObserver' in window){
  const observer=new IntersectionObserver(entries=>{
    entries.forEach(({target,isIntersecting})=>{
      if(!isIntersecting)return;
      target.classList.add('arrive');
      observer.unobserve(target);
    });
  },{threshold:.05});
  all('.reveal').forEach(el=>observer.observe(el));
}
/* A rolagem nativa controla uma única linha do tempo, inclusive no retorno. */
const scene=$('.journey'), stage=$('.stage'), chapter=all('[data-step]'), frames=all('.frame'),
  sketchShot=$('.sketch-shot'), rig=$('.computer-shot'), computer=$('.machine-frame'),
  spec=$('.spec'), specRows=all('.spec-row'), result=$('.result'), bars=all('.mini-row i'),
  scrollHint=$('.hint'), phone=matchMedia('(max-width:800px)'), header=$('header');
let active=-1, frameRequested=false, compact=false, lastProgress=-1, head=0, travel=0, step=0;
const clamp=n=>Math.max(0,Math.min(1,n));
const between=(value,a,b)=>clamp((value-a)/(b-a));
function smooth(t){return t*t*(3-2*t)}
const tween=(value,a,b)=>smooth(between(value,a,b));
function focusStage(index){
  if(active===index)return;
  active=step=index;
  scene.dataset.view=index;
  frames.forEach((el,i)=>{
    const hasFocus=el.contains(document.activeElement);
    el.inert=i!==index;
    if(i===index)chapter[i].setAttribute('aria-current','step');
    else chapter[i].removeAttribute('aria-current');
    if(hasFocus&&el.inert)chapter[index].focus({preventScroll:true});
  });
  if(index===2&&document.activeElement===scrollHint)chapter[2].focus({preventScroll:true});
  scrollHint.hidden=index===2;
  if(index<2)scrollHint.lastElementChild.textContent=index===0?'Ver regras':'Ver ferramenta';
}
function renderJourney(p){
  if(Math.abs(lastProgress-p)<.00008)return;
  lastProgress=p;
  const reveal=tween(p,.018,.36), build=tween(p,.525,.84);
  const from=p<.5?0:1, next=from+1, u=from===0?reveal:build;
  const selected=u<.5?from:next;
  focusStage(selected);
  frames.forEach((el,i)=>{
    const relative=i===from?-u:i===next?1-u:1;
    const visible=Math.abs(relative)<.5 || i===selected;
    el.style.visibility=visible?'visible':'hidden';
    el.style.opacity=visible?1-.65*smooth(Math.abs(relative)*2):0;
    el.style.transform='translate3d(0,'+relative*(phone.matches?68:155)+'px,0)';
  });
  sketchShot.style.transform='translateY('+(-18*reveal)+'%) scale('+(1+.22*reveal)+') rotate('+(-7*reveal)+'deg)';
  rig.style.clipPath='inset('+(100*(1-reveal))+'% 0 0 0)';
  computer.style.transform='translate(-50%,'+(-50+26*(1-reveal)+(phone.matches?2:4)*build)+'%) scale('+
    (1-.22*(1-reveal)+(phone.matches ? .1 : .12)*build)+')';
  specRows.forEach((row,i)=>{
    const t=tween(p,.15+.08*i,.27+.08*i);
    row.style.opacity=t;
    row.style.transform='translateY('+(1-t)*.6+'em)';
  });
  spec.style.transform='translateY('+(-build*100)+'%)';
  result.style.transform='translateY('+((1-build)*100)+'%)';
  bars.forEach((bar,i)=>bar.style.setProperty('--grow',tween(p,.64+.05*i,.855+.05*i)));
  const fills=[1,between(p,.02,.45),between(p,.52,.945)];
  chapter.forEach((btn,i)=>btn.style.setProperty('--chapter',fills[i]));
}
function syncScroll(){
  frameRequested=false;
  if(compact)return;
  const pos=scene.getBoundingClientRect().top;
  renderJourney(clamp((head-pos)/travel));
}
function requestJourney(){
  if(!frameRequested){frameRequested=true;requestAnimationFrame(syncScroll)}
}
function measure(){
  active=-1;lastProgress=-1;
  head=header.offsetHeight;
  scene.classList.remove('compact');
  scene.classList.add('active');
  const actual=stage.offsetHeight;
  const over=Math.max(0,actual+head-innerHeight);
  scene.style.setProperty('--actual',actual+'px');
  scene.style.setProperty('--over',over+'px');
  head-=over;
  const nominal=scene.offsetHeight-actual;
  compact=motion.matches||over>Math.max(64,innerHeight*.19)||nominal<=0;
  scene.classList.toggle('active',!compact);
  scene.classList.toggle('compact',compact);
  travel=Math.max(nominal,1);
  if(compact)renderJourney([0,.472,1][step]);else syncScroll();
}
function chapterTo(index){
  if(compact){renderJourney([0,.472,1][index]);return}
  const top=scrollY+scene.getBoundingClientRect().top-(index===0?header.offsetHeight:head);
  window.scrollTo({top:top+travel*[0,.472,.985][index],behavior:'smooth'});
}
chapter.forEach((el,i)=>el.addEventListener('click',()=>chapterTo(i)));
scrollHint.addEventListener('click',()=>{
  if(active<2)chapterTo(active+1);
});
// O início da oficina é o rascunho, mesmo quando se volta de uma etapa posterior.
all('a[href="#como-funciona"]').forEach(link=>link.addEventListener('click',()=>{
  if(compact)chapterTo(0);
  scene.focus({preventScroll:true});
}));
all('.brand').forEach(link=>link.addEventListener('click',()=>{if(compact)chapterTo(0)}));
window.addEventListener('scroll',requestJourney,{passive:true});
window.addEventListener('resize',measure);
motion.addEventListener?.('change',measure);
window.addEventListener('pageshow',measure);
document.fonts.ready.then(measure);
measure();

/* Os assuntos são texto da página. Só o realce muda com o tempo. */
;(()=>{
  const list = $('#temas'), rows = all('#temas li'), control = $('#motion-control');
  let selected=0, paused=false, inView=false, timer=0;
  const hold=4700;
  function align(){
    const row=rows[selected];
    list.style.setProperty('--size',row.offsetHeight+'px');
    list.style.setProperty('--y',row.offsetTop+'px');
  }
  function show(i){
    selected=i;
    align();
    rows.forEach((row,index)=>row.classList.toggle('active',!motion.matches && index===i));
  }
  function update(){
    clearTimeout(timer);
    const stop = paused || !inView || document.hidden || motion.matches || !!$('dialog[open]');
    control.hidden=motion.matches;
    control.classList.toggle('stopped',paused);
    control.lastElementChild.textContent=paused?'Retomar':'Pausar';
    control.setAttribute('aria-label',(paused?'Retomar':'Pausar')+' animação do conteúdo programático');
    list.classList.toggle('frozen',stop);
    if(!stop)timer=setTimeout(()=>{show((selected+1)%rows.length);update()},hold);
  }
  control.addEventListener('click',()=>{paused=!paused;update()});
  if('ResizeObserver' in window)new ResizeObserver(align).observe(list);
  window.addEventListener('resize',align);
  document.fonts.ready.then(align);
  motion.addEventListener?.('change',()=>{show(0);update()});
  document.addEventListener('visibilitychange',update);
  all('dialog').forEach(d=>new MutationObserver(update).observe(d,{attributes:true,attributeFilter:['open']}));
  if('IntersectionObserver' in window){
    new IntersectionObserver(([entry])=>{
      if(inView===entry.isIntersecting)return;
      inView=entry.isIntersecting;
      if(inView&&!paused)show(0);
      update();
    },{threshold:0}).observe(list);
  }else inView=true;
  show(0);update();
})();

// Levar ao formulário somente a origem reconhecida pelo site da DUO.
const origemDUO = new URLSearchParams(location.search).get('origem');
if (['site', 'aula_ia_2026_12_22'].includes(origemDUO)) {
  all('[data-treinamento]').forEach(link => {
    const destino = new URL(link.href);
    destino.searchParams.set('origem', origemDUO);
    link.href = destino.href;
  });
}
