'use strict';
{
 const nav=document.querySelector('.store-nav');
 const header=nav.closest('header');
 const entries=[...nav.querySelectorAll('.nav-entry')];
 const drawer=document.querySelector('.mobile-drawer');
 const slot=drawer.querySelector('.drawer-nav-slot');
 const opener=header.querySelector('.mobile-menu-button');
 const closeButton=drawer.querySelector('.drawer-close');
 const mobile=matchMedia('(max-width:780px)');
 const marker=document.createComment('Main navigation');
 nav.before(marker);
 let active=null,timer;
 const art={
  gem:'M2 9 6.5 4h11L22 9 12 21 2 9Zm0 0h20M6.5 4 9 9l3 12 3-12 2.5-5',
  ring:'M8 7 10 3h4l2 4-4 4-4-4Zm.9 2.2a6.3 6.3 0 1 0 6.2 0',
  earrings:'M7 3v7m10-7v7M7 3a2 2 0 0 0-2 2m12-2a2 2 0 0 0-2 2M7 10l3 5-3 5-3-5 3-5Zm10 0 3 5-3 5-3-5 3-5Z',
  pendant:'M2 5c3 5 6 8 10 9 4-1 7-4 10-9m-10 8v2m0 0 3 3.5-3 3.5-3-3.5 3-3.5Z',
  bracelet:'M8 5a8 8 0 1 0 8 0l-2 3m-6-3 2 3m0-5h4v4h-4z',
  spark:'M12 2c0 6 4 10 10 10-6 0-10 4-10 10 0-6-4-10-10-10 6 0 10-4 10-10Z',
  lab:'M10 3h4m-3 0v7l-5 8a2 2 0 0 0 2 3h8a2 2 0 0 0 2-3l-5-8V3M8 15h8',
  book:'M12 6v14M12 6C9 4 6 4 3 5v14c3-1 6-1 9 1 3-2 6-2 9-1V5c-3-1-6-1-9 1Z',
  heart:'M12 20 4 12C-1 5 8 2 12 8c4-6 13-3 8 4l-8 8Z',
  grid:'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z',
  info:'M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20Zm0-11v6m0-10h.01',
  Round:'M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20Zm0 0 7 10-7 10-7-10 7-10ZM2 12h20M12 2v20',
  Oval:'M12 2a7 10 0 1 0 0 20 7 10 0 0 0 0-20Zm0 0 5 10-5 10-5-10 5-10ZM5 12h14',
  Emerald:'M8 2h8l3 3v14l-3 3H8l-3-3V5l3-3Zm1 4h6l1 1v10l-1 1H9l-1-1V7l1-1Z M8 2l1 4m7-4-1 4m4 13-3-2m-11 2 3-2',
  Pear:'M12 2c1 4 8 9 8 13a8 7 0 0 1-16 0c0-4 7-9 8-13Zm0 0 4 13-4 7-4-7 4-13ZM4 15h16',
  Princess:'M3 3h18v18H3zM12 3l9 9-9 9-9-9 9-9Z M3 3l18 18M21 3 3 21',
  Heart:'M12 21 4 13C-1 6 8 1 12 7c4-6 13-1 8 6l-8 8ZM4 13l8-6 8 6H4Zm8-6v14',
  Cushion:'M7 3h10q4 0 4 4v10q0 4-4 4H7q-4 0-4-4V7q0-4 4-4Zm5 0 9 9-9 9-9-9 9-9ZM4 4l16 16m0-16L4 20',
  Radiant:'M8 2h8l3 3v14l-3 3H8l-3-3V5l3-3Zm4 0 7 10-7 10-7-10 7-10ZM5 5l14 14m0-14L5 19',
  Asscher:'M7 3h10l4 4v10l-4 4H7l-4-4V7l4-4Zm2 4h6l2 2v6l-2 2H9l-2-2V9l2-2Z M3 7l4 2m10 6 4 2m-14 4 2-4m6-10 2-4',
  Marquise:'M12 2c10 7 10 13 0 20C2 15 2 9 12 2Zm0 0 4 10-4 10-4-10 4-10ZM4 12h16',
  Baguette:'M7 2h10v20H7zM9.5 5h5v14h-5zM7 2l2.5 3m5 0L17 2M7 22l2.5-3m5 0 2.5 3',
  Trillion:'M12 3c2 2 9 13 9 15 0 3-18 3-18 0 0-2 7-13 9-15Zm0 0 4 13-4 4-4-4 4-13ZM3 18l5-2h8l5 2'
 };
 function icon(name,badge=false){
  const svg='<svg class="nav-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.35" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true" focusable="false"><path d="'+art[name]+'"/></svg>';
  return badge?'<span class="nav-icon-badge" aria-hidden="true">'+svg+'</span>':svg;
 }
 const linkIcons={
  'diamonds':'grid','diamonds/Lab-grown':'lab','diamonds/Natural':'gem','guide':'book','atelier/diamond':'gem',
  'jewellery/Ring':'ring','jewellery/Earrings':'earrings','jewellery/Necklace':'pendant','jewellery/Bracelet':'bracelet',
  'jewellery':'grid','saved':'heart','atelier/setting':'ring','atelier/J16':'pendant','atelier/overview':'spark','scope':'info'
 };
 for(const a of nav.querySelectorAll('.drop-links a')){
  const route=a.getAttribute('href').slice(1);
  if(a.closest('.drop-shapes')){
   const name=a.textContent.trim();
   if(art[name]){a.querySelector('img')?.remove();a.insertAdjacentHTML('afterbegin',icon(name));}
  }else if(linkIcons[route]){
   const copy=document.createElement('span');
   copy.className='drop-link-copy';
   copy.append(...a.childNodes);
   a.append(copy);
   a.insertAdjacentHTML('afterbegin',icon(linkIcons[route],true));
  }
 }
 entries.forEach((entry,i)=>entry.querySelector('.nav-trigger').insertAdjacentHTML('afterbegin',icon(['gem','ring','spark'][i])));
 function stop(){clearTimeout(timer);}
 function show(next){
  stop();
  for(const entry of entries){
   const open=entry===next;
   entry.querySelector('.nav-trigger').setAttribute('aria-expanded',String(open));
   entry.querySelector('.nav-drop').hidden=!open;
  }
  active=next;
 }
 function closeDrawer(){
  if(drawer.open)drawer.close();
 }
 function resize(){
  closeDrawer();
  show(null);
  if(mobile.matches)slot.append(nav);
  else marker.after(nav);
 }
 function closeAfterHover(){
  stop();
  timer=setTimeout(()=>{
   if(active?.querySelector('.nav-drop').contains(document.activeElement))return;
   show(null);
  },160);
 }
 for(const entry of entries){
  const button=entry.querySelector('.nav-trigger');
  entry.addEventListener('pointerenter',e=>{
   if(!mobile.matches&&e.pointerType==='mouse'&&matchMedia('(hover:hover)').matches)show(entry);
  });
  entry.addEventListener('pointerleave',e=>{
   if(!mobile.matches&&e.pointerType==='mouse'&&active===entry)closeAfterHover();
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
 nav.addEventListener('click',e=>{if(e.target.closest('.nav-drop a')){show(null);closeDrawer();}});
 nav.addEventListener('focusout',e=>{if(!mobile.matches&&e.relatedTarget&&!active?.contains(e.relatedTarget))show(null);});
 document.addEventListener('pointerdown',e=>{if(!mobile.matches&&!nav.contains(e.target))show(null);});
 document.addEventListener('keydown',e=>{
  if(e.key!=='Escape'||!active||drawer.open)return;
  if(nav.contains(document.activeElement))active.querySelector('.nav-trigger').focus();
  show(null);
 });
 opener.addEventListener('click',()=>{
  if(!mobile.matches||drawer.open)return;
  opener.setAttribute('aria-expanded','true');
  drawer.showModal();
 });
 closeButton.addEventListener('click',closeDrawer);
 drawer.addEventListener('click',e=>{
  if(e.target!==drawer)return;
  const r=drawer.getBoundingClientRect();
  if(e.clientX<r.left||e.clientX>=r.right||e.clientY<r.top||e.clientY>=r.bottom)closeDrawer();
 });
 drawer.addEventListener('close',()=>{
  opener.setAttribute('aria-expanded','false');
  show(null);
 });
 window.addEventListener('hashchange',()=>{show(null);closeDrawer();});
 header.classList.add('mobile-ready');
 mobile.addEventListener('change',resize);
 resize();
}
