'use strict';
{
 const nav=document.querySelector('.store-nav');
 const entries=[...nav.querySelectorAll('.nav-entry')];
 let active=null,timer;
 function stop(){clearTimeout(timer);}
 function show(next){
  stop();
  for(const entry of entries){
   const open=entry===next;
   entry.querySelector('button').setAttribute('aria-expanded',String(open));
   entry.querySelector('.nav-drop').hidden=!open;
  }
  active=next;
 }
 function closeAfterHover(){
  stop();
  timer=setTimeout(()=>{
   if(active?.querySelector('.nav-drop').contains(document.activeElement))return;
   show(null);
  },160);
 }
 for(const entry of entries){
  const button=entry.querySelector('button');
  entry.addEventListener('pointerenter',e=>{
   if(e.pointerType==='mouse'&&matchMedia('(hover:hover)').matches)show(entry);
  });
  entry.addEventListener('pointerleave',e=>{
   if(e.pointerType==='mouse'&&active===entry)closeAfterHover();
  });
  button.addEventListener('click',()=>show(active===entry?null:entry));
  button.addEventListener('keydown',e=>{
   if(e.key==='ArrowDown'){
    e.preventDefault();
    show(entry);
    entry.querySelector('.nav-drop a').focus();
   }
  });
 }
 nav.addEventListener('click',e=>{if(e.target.closest('.nav-drop a'))show(null);});
 nav.addEventListener('focusout',e=>{if(e.relatedTarget&&!active?.contains(e.relatedTarget))show(null);});
 document.addEventListener('pointerdown',e=>{if(!nav.contains(e.target))show(null);});
 document.addEventListener('keydown',e=>{
  if(e.key!=='Escape'||!active)return;
  if(nav.contains(document.activeElement))active.querySelector('button').focus();
  show(null);
 });
 window.addEventListener('hashchange',()=>show(null));
}
