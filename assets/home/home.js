(function(){
 const button=document.querySelector('.menu-toggle');
 const nav=document.querySelector('#nav-principal');
 if(button&&nav){
   const set=(open)=>{nav.classList.toggle('open',open);button.setAttribute('aria-expanded',String(open));};
   button.addEventListener('click',()=>set(button.getAttribute('aria-expanded')!=='true'));
   nav.addEventListener('click',e=>{if(e.target.closest('a'))set(false)});
   document.addEventListener('keydown',e=>{if(e.key==='Escape'&&button.getAttribute('aria-expanded')==='true'){set(false);button.focus();}});
   document.addEventListener('click',e=>{if(button.getAttribute('aria-expanded')==='true'&&!nav.contains(e.target)&&!button.contains(e.target))set(false)});
   matchMedia('(min-width:851px)').addEventListener('change',e=>{if(e.matches)set(false)});
 }
})();
