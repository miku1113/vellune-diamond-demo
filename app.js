'use strict';
const $=(s)=>document.querySelector(s);
const cash=n=>new Intl.NumberFormat('en-IN',{style:'currency',currency:'INR',maximumFractionDigits:0}).format(n);
const settings=[
 {id:'S01',name:'The Arc',metal:'Platinum',style:'Solitaire',price:28000,shapes:['Round','Oval','Emerald','Cushion'],shape:'Oval'},
 {id:'S02',name:'The Halo',metal:'18k Yellow Gold',style:'Halo',price:34000,shapes:['Round','Oval','Pear','Heart','Marquise','Trillion'],shape:'Pear'},
 {id:'S03',name:'The Line',metal:'18k White Gold',style:'Pavé',price:31000,shapes:['Round','Princess','Emerald','Radiant','Asscher','Baguette'],shape:'Princess'}
];
const read=(key)=>{try {const v=JSON.parse(localStorage.getItem('vellune-'+key));return Array.isArray(v)?v:[];}catch{return [];}};
const write=(key,value)=>{try{localStorage.setItem('vellune-'+key,JSON.stringify(value));}catch{}};
function loadBag(){
 return read('bag').flatMap(x=>{
  if(!x||typeof x.id!=='string'||!Number.isInteger(x.qty)||x.qty<1||x.qty>999)return [];
  const p=[...stones,...jewels].find(v=>v.id===x.id);
  if(p)return [{id:p.id,name:p.name,price:p.price,spec:label(p),qty:x.qty}];
  let composition;
  try{composition=storedComposition(x.id);}catch{return [];}
  if(composition)return [{...composition,qty:x.qty}];
  const [sid,did,extra]=x.id.split('-'),s=settings.find(v=>v.id===sid),d=stones.find(v=>v.id===did);
  if(!extra&&s&&d&&s.shapes.includes(d.shape))return [{id:s.id+'-'+d.id,name:s.name+' / '+d.name,price:s.price+d.price,spec:s.metal+' · '+d.origin+' · '+s.id+' + '+d.id,qty:x.qty}];
  return [];
 });
}
let bag=loadBag(),saved=read('saved').filter(id=>[...stones,...jewels].some(p=>p.id===id)),order=null,timer,serial=0;
let filter={},page='',shown=24,currentProduct=null,compareIds=[];
const allProducts=[...stones,...jewels];
const categoryNames={Ring:'Rings',Earrings:'Earrings',Necklace:'Necklaces',Bracelet:'Bracelets'};
const weightLabel=p=>p.weight.toFixed(2)+' ct tw';
const gemPaths={
 Round:'M50 5 72 11 89 28 95 50 89 72 72 89 50 95 28 89 11 72 5 50 11 28 28 11Z',
 Oval:'M50 3 68 8 82 24 88 50 82 76 68 92 50 97 32 92 18 76 12 50 18 24 32 8Z',
 Emerald:'M30 6 H70 L85 21 V79 L70 94 H30 L15 79 V21Z',
 Pear:'M50 3 C58 18 89 47 89 65 C89 85 74 96 50 96 C26 96 11 85 11 65 C11 47 42 18 50 3Z',
 Princess:'M11 11 H89 V89 H11Z',
 Cushion:'M28 8 Q50 2 72 8 Q92 12 94 33 L94 67 Q92 89 71 92 Q50 98 29 92 Q8 89 6 67 L6 33 Q8 12 28 8Z',
 Radiant:'M26 6 H74 L85 17 V83 L74 94 H26 L15 83 V17Z',
 Asscher:'M24 8 H76 L92 24 V76 L76 92 H24 L8 76 V24Z',
 Marquise:'M50 3 Q115 50 50 97 Q-15 50 50 3Z',
 Baguette:'M29 5 H71 V95 H29Z',
 Trillion:'M46 7 Q50 1 54 7 Q76 35 94 78 Q98 88 88 89 Q50 95 12 89 Q2 88 6 78 Q24 35 46 7Z',
 Heart:'M50 93 C41 83 7 57 7 36 C7 9 36 6 50 26 C64 6 93 9 93 36 C93 57 59 83 50 93Z'
};
function diamond(shape){const id='gem'+(++serial),p=gemPaths[shape]||gemPaths.Round;
return '<defs><linearGradient id="'+id+'g" x2="1" y2="1"><stop stop-color="#fff"/><stop offset=".45" stop-color="#a9b6c7"/><stop offset=".7" stop-color="#f5f3e9"/><stop offset="1" stop-color="#7c8a9c"/></linearGradient><clipPath id="'+id+'c"><path d="'+p+'"/></clipPath></defs><path d="'+p+'" fill="url(#'+id+'g)" stroke="#726e75" stroke-width="1.6"/><g clip-path="url(#'+id+'c)" stroke="#fff" stroke-opacity=".76" stroke-width="1.1"><path d="M50 5 69 28 95 50 69 71 50 95 29 72 5 50 30 29Z" fill="#838d9d" fill-opacity=".24"/><path d="M11 13 30 29 69 28 88 13 69 28 71 69 88 88 71 69 29 72 12 87 29 72 30 29Z" fill="none"/><path d="M50 5 50 95 M5 50 95 50 M30 29 71 69 M69 28 29 72" fill="none"/><path d="M5 50 30 29 49 50 29 72Z M50 50 69 28 95 50 71 69Z" fill="#fff" fill-opacity=".51"/><path d="M30 29 50 5 69 28 50 49Z" fill="#eeece0" fill-opacity=".65"/></g>'}
function icon(shape){return '<svg class="gem" viewBox="0 0 100 100" aria-hidden="true">'+diamond(shape)+'</svg>'}
function art(p={},shape=p.shape||'Round',hero=false){
 const id='art'+(++serial),gold=(p.metal||'').includes('Yellow'),metal=gold?['#7f5230','#f5d196','#be8c47']:['#6c6669','#fffcf6','#a8a4a9'];
 const base='<defs><linearGradient id="'+id+'b" x2="1" y2="1"><stop stop-color="'+(hero?'#4d1626':'#efe4d9')+'"/><stop offset="1" stop-color="'+(hero?'#210c15':'#cdb9a8')+'"/></linearGradient><linearGradient id="'+id+'m" x2="1" y2="1"><stop stop-color="'+metal[0]+'"/><stop offset=".37" stop-color="'+metal[1]+'"/><stop offset=".67" stop-color="'+metal[2]+'"/><stop offset="1" stop-color="'+metal[1]+'"/></linearGradient><filter id="'+id+'s"><feGaussianBlur stdDeviation="6"/></filter></defs><rect width="420" height="310" fill="url(#'+id+'b)"/>';
 const shadow='<ellipse cx="224" cy="238" rx="88" ry="14" fill="#513b39" opacity=".28" filter="url(#'+id+'s)"/>';
 const g=(x,y,s)=>'<g transform="translate('+x+' '+y+') scale('+s+')">'+diamond(shape)+'</g>';
 let drawing='';
 if(p.type==='Diamond'){drawing=shadow+g(146,71,1.28);}
 else if(p.type==='Earrings'){drawing=shadow+g(87,97,1)+g(226,114,1)+'<path d="M185 148l22 4m117 9 20 4" stroke="url(#'+id+'m)" stroke-width="7"/>';}
 else if(p.type==='Pendant'){drawing=shadow+'<path d="M73 0q52 99 136 136Q295 99 347 0" fill="none" stroke="url(#'+id+'m)" stroke-width="4" stroke-dasharray="2 2"/><circle cx="210" cy="137" r="8" fill="none" stroke="url(#'+id+'m)" stroke-width="4"/>'+g(160,142,1);}
 else {const band='<ellipse cx="211" cy="185" rx="74" ry="51" transform="rotate(-16 211 185)" fill="none" stroke="url(#'+id+'m)" stroke-width="12"/><ellipse cx="211" cy="184" rx="74" ry="51" transform="rotate(-16 211 184)" fill="none" stroke="#fff" stroke-width="1.2" opacity=".6"/>';
 const detail=p.style==='Halo'?'<ellipse cx="189" cy="131" rx="36" ry="32" fill="none" stroke="#fff3d9" stroke-width="6" stroke-dasharray="3 3"/>':p.style==='Pavé'?'<path d="M140 173q13-31 39-35m52-13q21 0 36 12" stroke="#faffff" stroke-width="5" stroke-dasharray="2 4" fill="none"/>':'';
 drawing=shadow+band+detail+(shape==='None'?'<g transform="translate(189 132)" fill="none" stroke="url(#'+id+'m)" stroke-width="6"><ellipse rx="28" ry="20"/><path d="M-22-11v-19m44 19v-19m-43 37v-14m42 14v-14"/></g>':g(158,100,.63));}
 return '<svg class="ring-art" viewBox="0 0 420 310" preserveAspectRatio="xMidYMid slice" aria-hidden="true">'+base+drawing+'</svg>';
}
function label(p){return p.type==='Diamond'?p.origin+' · '+p.colour+' colour · '+p.clarity+' clarity':p.metal+' · '+p.style+' · '+weightLabel(p);}
function fav(id){return '<button class="fav" type="button" data-fav="'+id+'" aria-pressed="'+saved.includes(id)+'" aria-label="'+(saved.includes(id)?'Remove from saved':'Save item')+'">'+(saved.includes(id)?'♥':'♡')+'</button>';}
function photo(p,loading='lazy'){
 return '<img class="cutout '+(p.type==='Diamond'?'cutout-stone':'cutout-jewel')+'" src="'+p.image+'" loading="'+loading+'" width="480" height="440" alt="'+(p.type==='Diamond'?p.shape+'-cut diamond reference':p.name+' design reference')+'">';
}
function compareControl(p){const on=compareIds.includes(p.id);return '<button class="linkbtn compare-button" data-compare="'+p.id+'" aria-pressed="'+on+'" type="button">'+(on?'✓ Added to compare':'Compare')+'</button>';}
function card(p){
 const d=p.type==='Diamond', caption=d?p.origin:categoryNames[p.type];
 return '<article class="card product-card"><div class="media-frame '+(d?'stone-art':'jewel-art')+'"><a href="#product/'+p.id+'" class="product-photo" aria-label="View '+p.name+'">'+photo(p)+'</a>'+fav(p.id)+'</div><div class="body"><p class="product-caption">'+caption+'</p><h3><a href="#product/'+p.id+'">'+p.name+'</a></h3>'+(d?'<dl class="stone-meta"><div><dt>Colour</dt><dd>'+p.colour+'</dd></div><div><dt>Clarity</dt><dd>'+p.clarity+'</dd></div><div><dt>Cut</dt><dd>'+p.cut+'</dd></div></dl>':'<p class="product-meta">'+p.metal+' · '+weightLabel(p)+'</p>')+'<div class="product-bottom"><span class="price">'+cash(p.price)+'</span>'+(d?compareControl(p):'<a class="linkbtn" href="#product/'+p.id+'">Details <span aria-hidden="true">→</span></a>')+'</div></div></article>';
}
function head(k,t,d){return '<section class="pagehead"><p class="eyebrow">'+k+'</p><h1>'+t+'</h1><p class="lead">'+d+'</p></section>';}
const conceptNames=['atelier','precision','gallery'];
function getConcept(){const v=new URLSearchParams(location.search).get('design');return conceptNames.includes(v)?v:'atelier';}
function applyConcept(){
 const v=getConcept();
 document.body.dataset.concept=v;
 document.querySelectorAll('[data-concept]').forEach(el=>{if(el.tagName==='BUTTON')el.setAttribute('aria-pressed',String(el.dataset.concept===v));});
}
const shapeRow=()=>'<div class="shape-row">'+shapes.map((s,i)=>'<a href="#diamonds/'+s+'">'+photo({shape:s,type:'Diamond',image:shapeAsset(s)})+'<span>'+s+'</span><small>0'+(i+1)+'</small></a>').join('')+'</div>';
function diamondsSection(){return '<section class="design-section"><div class="editorial-head"><div><p class="eyebrow">The stone index</p><h2>Explore by shape.</h2></div><a class="textlink" href="#diamonds">All loose diamonds</a></div>'+shapeRow()+'</section>';}
function jewelsSection(){return '<section class="design-section"><div class="editorial-head"><div><p class="eyebrow">Fine jewellery</p><h2>The jewellery edit.</h2></div><a class="textlink" href="#jewellery">View the collection</a></div><div class="grid showcase-grid">'+['J01','J02','J03'].map(id=>jewels.find(p=>p.id===id)).map(card).join('')+'</div></section>';}
function journey(){return '<section class="journey"><div><p class="eyebrow">Made to your brief</p><h2>From setting<br>to stone.</h2><a class="btn alt" href="#atelier">Start your design <span aria-hidden="true">→</span></a></div><ol><li><span>01</span><div><h3>Find a setting</h3><p>Choose a solitaire, pavé or halo in a metal you love.</p></div></li><li><span>02</span><div><h3>Choose a diamond</h3><p>Compare stones that fit, then preview the combination.</p></div></li><li><span>03</span><div><h3>Review your ring</h3><p>See the exact pairing and combined price before checkout.</p></div></li></ol></section>';}
const heartlineCuts=['Pear','Round','Heart'];
const heartlineImage=cut=>'assets/finished/heartline-yellow-'+cut.toLowerCase()+'.webp';
const heartlineAlt=cut=>'Heartline pendant with a '+cut.toLowerCase()+'-cut diamond in yellow gold';
function homeCollections(){
 const cats=[
  ['J04','Solitaire, halo and bands'],['J11','Studs, hoops and drops'],
  ['J15','Pendants and fine chains'],['J20','Bangles, cuffs and tennis styles']
 ];
 return '<section class="design-section home-collections" aria-labelledby="home-collection-title"><div class="editorial-head"><div><p class="eyebrow">THE COLLECTIONS</p><h2 id="home-collection-title">Find your kind of jewellery.</h2></div><a class="textlink" href="#jewellery">Browse all jewellery</a></div><div class="home-collection-grid">'+cats.map(([id,caption])=>{
  const p=jewels.find(x=>x.id===id);
  return '<a class="home-category" href="#jewellery/'+p.type+'"><div class="home-category-picture">'+photo(p).replace(' alt="'+p.name+' design reference"',' alt=""')+'</div><div class="home-category-caption"><div><h3>'+categoryNames[p.type]+'</h3><p>'+caption+'</p></div><span class="home-arrow" aria-hidden="true"></span></div></a>';
 }).join('')+'</div></section>';
}
function homeHeartline(){
 return '<section class="design-section" aria-labelledby="home-heartline-title"><div class="home-heartline"><div class="home-heartline-picture"><img id="home-heartline-image" src="'+heartlineImage('Pear')+'" width="724" height="724" loading="lazy" alt="'+heartlineAlt('Pear')+'"><span id="home-heartline-caption" aria-live="polite">Pear cut · 18k yellow gold</span></div><div class="home-heartline-copy"><p class="eyebrow">THE HEARTLINE PENDANT</p><h2 id="home-heartline-title">One pendant. Three cuts.</h2><p>Try a pear, round or heart-shaped diamond and see how each changes the finished pendant.</p><div class="home-cut-options" role="group" aria-label="Preview a diamond cut">'+heartlineCuts.map(c=>'<button type="button" data-home-cut="'+c+'" aria-pressed="'+(c==='Pear')+'">'+c+'</button>').join('')+'</div><a id="home-heartline-link" class="btn" href="#atelier/J16/Pear">Open in the builder</a><small>Illustrative render, not to scale.</small></div></div></section>';
}
function homeDiamondNotes(){
 const notes=[
  ['What is the difference between cut and shape?','Shape is the outline you see from above, such as round or pear. Cut describes how the stone’s facets, proportions and finish affect the way it handles light.'],
  ['Does carat tell me how big a diamond looks?','Carat measures weight. Two diamonds of the same weight can look different in size because their outlines and proportions differ.'],
  ['What do colour and clarity describe?','For the colourless-to-light-yellow range, colour grades describe how much tint is visible. Clarity grades describe internal inclusions and surface blemishes.']
 ];
 return '<section class="design-section home-diamond-notes" aria-labelledby="home-notes-title"><div><p class="eyebrow">BEFORE YOU CHOOSE</p><h2 id="home-notes-title">A closer look at diamonds.</h2><p>Three questions to help you read a diamond listing.</p><a class="textlink" href="#guide">Read the full 4Cs guide</a></div><div class="home-notes-list">'+notes.map(([q,a])=>'<details><summary>'+q+'</summary><p>'+a+'</p></details>').join('')+'</div></section>';
}
function home(){
 const concept=getConcept();
 const atelier='<section class="atelier-hero"><div class="atelier-copy"><p class="eyebrow"><span></span> THE BESPOKE COLLECTION</p><h1>A ring<br>of your <em>own.</em></h1><p>Choose the setting. Find the stone. See the two come together.</p><a class="btn" href="#atelier">Design your piece <span aria-hidden="true">→</span></a><a class="atelier-link" href="#jewellery">Explore fine jewellery</a></div><figure class="atelier-photo"><img src="assets/hero.webp" alt="Oval solitaire on a limestone plinth against burgundy velvet" width="1440" height="960" fetchpriority="high"><figcaption><span>01 / THE ATELIER</span><span>OVAL SOLITAIRE</span></figcaption></figure></section>';
 const precision='<section class="precision-hero"><div class="precision-copy"><p class="eyebrow"><span></span> THE DIAMOND INDEX</p><h1>Look<br><em>closer.</em></h1><p>Compare cut, colour, clarity and carat. Find the stone that fits your setting and your budget.</p><div class="actions"><a class="btn" href="#diamonds">Browse diamonds <span aria-hidden="true">→</span></a><a class="textlink" href="#atelier">Pair a ring</a></div><div class="precision-data"><span>01 <b>CARAT</b></span><span>02 <b>COLOUR</b></span><span>03 <b>CLARITY</b></span><span>04 <b>CUT</b></span></div></div><figure class="precision-photo"><img src="assets/precision.webp" alt="Pear-cut diamond shown in close detail against dark blue glass" width="1083" height="724" fetchpriority="high"><figcaption><span>SPECIMEN 01</span><span>PEAR CUT / ILLUSTRATIVE</span></figcaption></figure></section>';
 const gallery='<section class="gallery-hero"><div class="gallery-heading"><div><p class="eyebrow">THE FINE JEWELLERY GALLERY</p><h1>Pieces to <em>keep.</em></h1></div><p>Discover the ready-to-wear edit, or begin with a single diamond and make something of your own.</p></div><div class="gallery-stage"><figure><img src="assets/gallery.webp" alt="Gold chain with a pear-cut diamond pendant and earrings on pale limestone" width="1083" height="724" fetchpriority="high"><figcaption>FIG. 01 / THE JEWELLERY EDIT</figcaption></figure><div class="gallery-aside"><span class="gallery-num">01</span><p class="eyebrow">RINGS / EARRINGS / PENDANTS</p><h2>The collection.</h2><a class="textlink" href="#jewellery">Explore fine jewellery <span aria-hidden="true">→</span></a><a class="textlink" href="#atelier">Design your piece <span aria-hidden="true">→</span></a></div></div></section>';
 const body=(concept==='precision'?diamondsSection()+homeCollections()+journey()+homeHeartline()+jewelsSection():concept==='gallery'?homeCollections()+jewelsSection()+homeHeartline()+diamondsSection()+journey():homeCollections()+journey()+homeHeartline()+diamondsSection()+jewelsSection())+homeDiamondNotes();
 return '<div class="design-home">'+({atelier,precision,gallery})[concept]+'<div class="design-content">'+body+'</div></div>';
}
function select(key,name,opts,all='Any'){return '<label>'+name+'<select aria-label="'+name+'" data-filter="'+key+'"><option value="">'+all+'</option>'+opts.map(o=>'<option'+(filter[key]===o?' selected':'')+'>'+o+'</option>').join('')+'</select></label>';}
function categoryNav(d){
 const items=d?shapes:Object.keys(categoryNames),hive=d?'shape':'type';
 const chip=(key,label)=>'<button type="button" data-category="'+key+'" aria-pressed="'+((filter[hive]||'')===key)+'">'+label+'</button>';
 return '<div class="category-strip" role="group" aria-label="'+(d?'Browse diamond shapes':'Browse jewellery categories')+'">'+chip('',d?'All shapes':'All jewellery')+items.map(x=>chip(x,d?x:categoryNames[x])).join('')+'</div>';
}
function catalog(d){
 const sort=select('sort','Sort by',['Price ↑','Price ↓',...(d?['Carat ↓']:['Name A–Z'])],'Featured');
 const types=jewels.filter(p=>!filter.type||p.type===filter.type);
 const weights=[...new Set(types.map(p=>p.weight))].sort((a,b)=>a-b).map(n=>n.toFixed(2));
 const fields=(d?select('origin','Origin',['Natural','Lab-grown'])+select('carat','Minimum carat',['0.75','1.00','1.25','1.50','2.00'])+select('colour','Colour',[...new Set(stones.map(p=>p.colour))].sort())+select('clarity','Clarity',[...new Set(stones.map(p=>p.clarity))])+select('cut','Cut grade',[...new Set(stones.map(p=>p.cut))]):select('metal','Metal',[...new Set(types.map(p=>p.metal))])+select('style','Style',[...new Set(types.map(p=>p.style))])+select('weight','Total carat weight',weights))
  +select('max','Budget cap',['₹50,000','₹75,000','₹1,00,000','₹1,50,000','₹2,50,000']);
 return '<div class="wrap shop-page space-bottom">'+head(d?'The stone index':'The fine jewellery edit',d?'Loose diamonds':'Fine jewellery',d?'Compare '+stones.length+' sample natural and lab-grown diamonds across '+shapes.length+' shapes.':'Browse '+jewels.length+' sample listings in rings, earrings, necklaces and bracelets.')+categoryNav(d)
 +'<div class="shop-tools"><label class="shop-search"><span class="sr-only">Search</span><svg viewBox="0 0 20 20" aria-hidden="true"><circle cx="8.3" cy="8.3" r="5"/><path d="m12 12 4.4 4.4"/></svg><input id="search" type="search" autocomplete="off" placeholder="'+(d?'Search diamonds':'Search jewellery')+'"></label><div class="shop-sort">'+sort+'</div><button class="shop-filter-toggle" type="button" data-action="open-filters" aria-haspopup="dialog"><svg viewBox="0 0 20 20" aria-hidden="true"><path d="M3 5h14M3 10h14M3 15h14"/><path d="M7 3v4m6 1v4m-6 1v4"/></svg>Filters<span id="filter-badge" hidden></span></button></div>'
 +'<dialog id="catalog-filters" class="catalog-filter-dialog" aria-labelledby="catalog-filters-title"><div class="shop-filter-head"><h2 id="catalog-filters-title">Filters</h2><button class="shop-filter-close" type="button" data-action="close-filters" aria-label="Close filters" autofocus>×</button></div><div class="shop-filter-fields">'+fields+'</div><div class="shop-filter-actions"><button class="linkbtn" type="button" data-action="reset">Clear filters</button><button class="btn" id="show-filter-results" type="button" data-action="close-filters">Show results</button></div></dialog>'
 +'<div class="row results-head"><p id="count" class="count" aria-live="polite"></p>'+(d?'<a class="textlink" id="compare-link" href="#compare">Compare ('+compareIds.length+')</a>':'')+'</div><div id="results" class="grid catalogue-grid"></div><div id="result-more" class="result-more"></div></div>';
}
function revealShopSelection(){
 const strip=$('.category-strip'),active=strip?.querySelector('[aria-pressed="true"]');
 if(!active)return;
 const range=strip.getBoundingClientRect(),chip=active.getBoundingClientRect();
 if(chip.left<range.left)strip.scrollLeft-=range.left-chip.left+5;
 else if(chip.right>range.right)strip.scrollLeft+=chip.right-range.right+5;
}
function searchResults(){
 const d=page==='diamonds', q=(filter.q||'').toLowerCase().trim(),max=Number((filter.max||'').replace(/\D/g,''))||Infinity;
 const list=(d?stones:jewels).filter(p=>p.price<=max&&(!q||[p.name,p.id,label(p),p.type,p.shape].join(' ').toLowerCase().includes(q))&&(!filter.carat||p.carat>=Number(filter.carat))&&(!filter.weight||p.weight===Number(filter.weight))&&['shape','origin','colour','clarity','cut','type','metal','style'].every(k=>!filter[k]||p[k]===filter[k]));
 if(filter.sort)list.sort((a,b)=>filter.sort==='Carat ↓'?b.carat-a.carat:filter.sort==='Price ↑'?a.price-b.price:filter.sort==='Name A–Z'?a.name.localeCompare(b.name):b.price-a.price);
 return list;
}
function results(){
 const list=searchResults(), count=Math.min(shown,list.length);
 const badge=$('#filter-badge'),filters=document.querySelectorAll('.shop-filter-fields [data-filter]');
 const used=[...filters].filter(el=>!!filter[el.dataset.filter]).length;
 badge.hidden=!used;badge.textContent=String(used);
 $('#show-filter-results').textContent=list.length?'Show '+list.length+' '+(list.length===1?'result':'results'):'Show no matches';
 $('#count').textContent=list.length?(count+' of '+list.length+' '+(page==='diamonds'?'diamonds':'listings')):'0 matches';
 $('#results').innerHTML=list.length?list.slice(0,shown).map(card).join(''):'<p class="empty">No samples match these filters. Try widening the search.</p>';
 $('#result-more').innerHTML=count<list.length?'<button class="btn alt" type="button" data-action="more">Show '+Math.min(24,list.length-count)+' more</button>':'';
}
function productPage(p){
 if(!p)return '<div class="wrap space-bottom">'+head('Catalogue','Item not found','Return to the catalogue to see current sample items.')+'<div class="actions"><a class="btn" href="#jewellery">Browse jewellery</a></div></div>';
 const d=p.type==='Diamond',back=d?'diamonds':'jewellery', group=d?[]:jewels.filter(j=>j.base===p.base);
 const sameMetal=group.filter(j=>j.metal===p.metal);
 const specs=d?[['Origin',p.origin],['Shape',p.shape],['Carat',p.carat.toFixed(2)+' ct'],['Colour',p.colour],['Clarity',p.clarity],['Cut',p.cut]]:[['Category',categoryNames[p.type]],['Metal',p.metal],['Shape',p.shape],['Style',p.style],['Diamond weight',weightLabel(p)]];
 const pick=d?'':'<div class="variants"><label>Metal<select id="variant-metal">'+[...new Set(group.map(v=>v.metal))].map(m=>'<option value="'+m+'" '+(m===p.metal?'selected':'')+'>'+m+'</option>').join('')+'</select></label><label>Total diamond weight<select id="variant-weight">'+sameMetal.map(v=>'<option value="'+v.id+'" '+(v.id===p.id?'selected':'')+'>'+weightLabel(v)+'</option>').join('')+'</select></label></div>';
 const related=d?stones.filter(q=>q.shape===p.shape&&q.id!==p.id).slice(0,3):jewels.filter(q=>q.id===q.base&&q.type===p.type&&q.base!==p.base).slice(0,3);
 return '<div class="wrap product-page space-bottom"><p class="crumb"><a href="#home">Home</a> / <a href="#'+back+'">'+(d?'Loose diamonds':'Fine jewellery')+'</a> / '+p.name+'</p><div class="split product-split"><figure class="media-frame product-main-image">'+photo(p,'eager')+'<figcaption>'+(d?'Representative '+p.shape.toLowerCase()+'-cut image; not a photo of this sample stone.':'Design shown in '+p.refMetal+'. Other metals and weights use this same reference image.')+'</figcaption></figure><div class="product-summary"><p class="eyebrow">'+(d?p.origin+' diamond':categoryNames[p.type])+' / '+p.id+'</p><h1>'+p.name+'</h1><p class="product-price">'+cash(p.price)+'</p><p class="lead">'+(d?'Sample loose diamond. Review the listed grades and compare it with other stones.':p.description)+'</p>'+pick+'<dl class="spec-table">'+specs.map(([l,v])=>'<dt>'+l+'</dt><dd>'+v+'</dd>').join('')+'</dl><div class="actions"><button class="btn" data-add="'+p.id+'">Add to demo bag</button>'+fav(p.id)+'<button class="btn alt" data-c-open="'+p.id+'">'+(d?'Find compatible jewellery':'Explore 24 diamond options')+'</button>'+'</div><p class="muted fineprint">Sample listing. Not available to purchase. No grading report or inventory availability is implied.</p></div></div><section class="section"><div class="editorial-head"><h2>'+(d?'More '+p.shape.toLowerCase()+' diamonds':'More '+categoryNames[p.type].toLowerCase())+'</h2></div><div class="grid catalogue-grid related-grid">'+related.map(card).join('')+'</div></section></div>';
}
function comparePage(){
 const ps=compareIds.map(id=>stones.find(p=>p.id===id)).filter(Boolean);
 return '<div class="wrap space-bottom">'+head('The stone index','Compare diamonds','Compare up to three sample stones by shape, origin, carat and grade.')+(ps.length?'<div class="grid compare-grid">'+ps.map(p=>'<article class="panel"><div class="compare-media">'+photo(p)+'</div><h3><a href="#product/'+p.id+'">'+p.name+'</a></h3><dl class="spec-table">'+[['Origin',p.origin],['Colour',p.colour],['Clarity',p.clarity],['Cut',p.cut],['Price',cash(p.price)]].map(([k,v])=>'<dt>'+k+'</dt><dd>'+v+'</dd>').join('')+'</dl><button class="btn alt" data-compare="'+p.id+'">Remove from compare</button></article>').join('')+'</div>':'<p class="empty">No stones selected. Use Compare on any diamond card.</p>')+'<div class="actions"><a class="textlink" href="#diamonds">Back to loose diamonds</a></div></div>';
}
function add(item){const entry=bag.find(p=>p.id===item.id);if(entry)entry.qty++;else bag.push({...item,qty:1});write('bag',bag);counts();toast('Added to the demo bag.');}
function counts(){$('#bagCount').textContent=bag.reduce((n,p)=>n+p.qty,0);$('#savedCount').textContent=saved.length;}
function sum(items){return items.reduce((n,p)=>n+p.price*p.qty,0);}
function orderLines(items,rem=false){return items.map(p=>{const [config,diamond,metal,listing]=compositionParts(p.id)||[];
 return '<div class="row order-line"><div class="line-product">'+(config&&diamond&&metal?'<div class="line-cutout">'+pairVisual(config,diamond,metal)+'</div>':'')+'<p><strong>'+p.name+'</strong><br><small>'+p.spec+' · Qty '+p.qty+'</small></p></div><div><b>'+cash(p.price*p.qty)+'</b>'+(rem?' <button class="linkbtn" data-remove="'+p.id+'">Remove one</button>':'')+'</div></div>';}).join('');}
function bagPage(){return '<div class="wrap space-bottom">'+head('Selection','Your bag','The demo preserves the exact diamond and setting you choose.')+(bag.length?'<div class="panel">'+orderLines(bag,true)+'<dl><dt class="total">Sample subtotal</dt><dd class="total">'+cash(sum(bag))+'</dd></dl><a href="#checkout" class="btn">Preview checkout</a></div>':'<div class="empty">Your bag is empty. <a class="textlink" href="#atelier">Design a ring</a></div>')+'</div>';}
function checkout(){return '<div class="wrap space-bottom">'+head('Simulated checkout','Review the sample order','This preview does not request contact, address or card details.')+(bag.length?'<div class="panel">'+orderLines(bag)+'<dl><dt class="total">Sample total</dt><dd class="total">'+cash(sum(bag))+'</dd></dl><p class="muted">Shipping, tax and payment are not processed in this demo.</p><button class="btn" data-action="place">Generate sample order</button></div>':'<div class="empty">Add an item to your bag first. <a class="textlink" href="#atelier">Design a ring</a></div>')+'</div>';}
function invoice(){return '<div class="wrap space-bottom invoice">'+head('Order preview','Sample invoice','Illustration only. Not a tax invoice or proof of payment.')+(order?'<div class="panel"><p class="eyebrow">Reference '+order.id+'</p>'+orderLines(order.lines)+'<dl><dt class="total">Sample total</dt><dd class="total">'+cash(sum(order.lines))+'</dd></dl><div class="actions"><button class="btn" data-action="print">Print or save as PDF</button><button class="btn alt" data-action="whatsapp">Preview WhatsApp message</button></div><p class="muted">No WhatsApp message will be sent.</p><div id="whats"></div></div>':'<div class="empty">Complete a sample checkout in this tab first.</div>')+'</div>';}
function guide(){return '<div class="wrap space-bottom">'+head('The diamond edit','The 4Cs, in plain English','Four criteria help compare one diamond with another.')+'<div class="metrics">'+[['Cut','How the stone is proportioned and faceted. Cut is not the same as shape.'],['Colour','How much colour is visible. In the D–Z grading scale, D is colourless.'],['Clarity','A grade for visible internal and surface characteristics.'],['Carat','The weight of the stone, not its face-up dimensions.']].map(([a,b])=>'<div class="panel"><h3>'+a+'</h3><p>'+b+'</p></div>').join('')+'</div><div class="actions"><a href="#diamonds" class="btn">Compare sample diamonds</a></div></div>';}
function scope(){return '<div class="wrap space-bottom">'+head('Client presentation','From concept to storefront','This is an interactive preview of the shopping experience proposed by Aalekhan IT Solutions. It uses fictional inventory and illustrative media.')+'<div class="grid"><div class="panel"><h3>Try in this demo</h3><p>Search both catalogues, save favourites, pair a jewellery setting with a compatible stone in either order, and walk through a sample order and invoice.</p></div><div class="panel"><h3>Connect for production</h3><p>Supplier diamond inventory, price and availability checks, payment, shipping, accounts, admin tools, GST invoicing, and WhatsApp delivery.</p></div><div class="panel"><h3>Preview fidelity</h3><p>Where a cut and metal have a complete generated render, the builder shows that full piece. Other combinations show an unmodified jewellery reference until a matching render is available.</p></div></div></div>';}
function render(isNav=false){
 const [address,arg,cut]=location.hash.slice(1).split('/');
 const resumeHere=!page&&restoredBuilderHash===location.hash&&composer.stage!=='start';
 const next=(['diamonds','jewellery','atelier','bag','checkout','invoice','saved','guide','scope','product','compare'].includes(address))?address:'home';
 if(isNav||next!==page){filter={};shown=24;if(next==='diamonds'&&shapes.includes(arg))filter.shape=arg;if(next==='diamonds'&&['Natural','Lab-grown'].includes(arg))filter.origin=arg;if(next==='jewellery'&&Object.keys(categoryNames).includes(arg))filter.type=arg;}
 if(!resumeHere&&(isNav||page!==next)&&next==='atelier'&&arg==='overview')composer=blankComposer();
 if(!resumeHere&&(isNav||page!==next)&&next==='atelier'&&['setting','diamond'].includes(arg))openComposer(arg==='setting'?'jewellery':'diamond');
 if(!resumeHere&&(isNav||page!==next)&&next==='atelier'&&variantIndex.has(arg)){
  openComposer('jewellery',variantIndex.get(arg));
  const cuts=[...composerDesign().cuts,...composerDesign().customCuts];
  const wantedCut=cuts.includes(cut)?cut:(arg==='J16'||arg.startsWith('J24')?'Pear':cuts[0]);
  const choices=composerStones();
  const previewCut=choices.find(d=>d.id===cut)||choices.find(d=>d.shape===wantedCut);
  if(previewCut){composer.stone=previewCut.id;composeSetStage('review');}
 }
 page=next;if(page==='atelier')saveComposer();currentProduct=page==='product'?allProducts.find(p=>p.id===arg):null;
 const renderers={home,diamonds:()=>catalog(true),jewellery:()=>catalog(false),atelier:builderPage,bag:bagPage,checkout,invoice,guide,scope,product:()=>productPage(currentProduct),compare:comparePage,saved:()=>'<div class="wrap space-bottom">'+head('Your shortlist','Saved pieces','Favourites are stored only in this browser.')+'<div class="grid catalogue-grid">'+(allProducts.filter(p=>saved.includes(p.id)).map(card).join('')||'<p class="empty">Nothing saved yet. Select the heart on any sample.</p>')+'</div></div>'};
 $('#app').innerHTML=renderers[page]();if(['diamonds','jewellery'].includes(page)){$('#search').value=filter.q||'';results();revealShopSelection();}
 document.querySelectorAll('.nav-trigger').forEach(b=>b.closest('.nav-entry').classList.toggle('section-current',b.getAttribute('aria-controls')==='nav-'+page));counts();
 if(isNav){if($('#details').open)$('#details').close();window.scrollTo(0,0);$('#app').focus({preventScroll:true});}
}
const recoveryContent=$('#app').innerHTML;
let restoredBuilderHash='';
function renderSafely(isNav=false){
 try{render(isNav);}
 catch(error){
  console.error('Vellune could not render this page.',error);
  const app=$('#app');
  app.innerHTML=recoveryContent;
  const detail=$('#store-recovery-detail');
  if(detail)detail.textContent='The interactive page didn’t load. You can still browse the basic catalogue.';
 }
}
function detail(p){$('#detailBody').innerHTML='<button class="btn alt close" data-action="close">Close</button><p class="eyebrow">Sample catalogue / '+p.id+'</p><h2 id="detailTitle">'+p.name+'</h2><div class="detail-art">'+art(p)+'</div><p>'+label(p)+(p.cut?' · '+p.cut+' cut':'')+'</p><p class="price">'+cash(p.price)+'</p><div class="actions"><button class="btn" data-add="'+p.id+'">Add to demo bag</button>'+fav(p.id)+'</div><p class="muted">Illustrative specification and pricing. No grading report is issued for this sample.</p>';if(!$('#details').open)$('#details').showModal();}
function toast(t){clearTimeout(timer);$('#toast').textContent=t;timer=setTimeout(()=>$('#toast').textContent='',2800);}
document.addEventListener('input',e=>{if(e.target.id==='search'){filter.q=e.target.value;shown=24;results();}});
document.addEventListener('change',e=>{
 if(e.target.dataset.filter){filter[e.target.dataset.filter]=e.target.value;shown=24;results();}
 if(page==='atelier'&&e.target.id==='composer-metal'&&composerDesign()?.metals.includes(e.target.value)){swapListing(listingChoice(composerDesign(),e.target.value,composerVariant()?.weight));composeRender('#composer-metal',true);}
 if(page==='atelier'&&e.target.id==='composer-listing'){const v=variantIndex.get(e.target.value);if(v?.base===composer.design){swapListing(v);composeRender('#composer-listing',true);}}
 if(page==='atelier'&&e.target.id==='composer-review-option'&&composerStones().some(d=>d.id===e.target.value)){composer.stone=e.target.value;composeRender('#composer-review-option',true);}
 if(page==='atelier'&&e.target.id==='composer-origin'){composer.origin=e.target.value;composer.limit=12;composeRender('#composer-origin',true);}
 if(currentProduct&&e.target.id==='variant-metal'){const p=jewels.find(v=>v.base===currentProduct.base&&v.metal===e.target.value&&v.weight===currentProduct.weight);if(p)location.hash='product/'+p.id;}
 if(currentProduct&&e.target.id==='variant-weight'&&jewels.some(v=>v.id===e.target.value&&v.base===currentProduct.base))location.hash='product/'+e.target.value;
});
document.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const d=b.dataset,all=allProducts;if(composeEvent(b))return;
 if(page==='home'&&heartlineCuts.includes(d.homeCut)){
  const cut=d.homeCut,image=$('#home-heartline-image');
  image.src=heartlineImage(cut);image.alt=heartlineAlt(cut);
  $('#home-heartline-caption').textContent=cut+' cut · 18k yellow gold';
  $('#home-heartline-link').setAttribute('href','#atelier/J16/'+cut);
  document.querySelectorAll('[data-home-cut]').forEach(el=>el.setAttribute('aria-pressed',String(el===b)));
  return;
 }
 if(Object.hasOwn(d,'category')){
  const scroll=$('.category-strip')?.scrollLeft||0;
  filter[page==='diamonds'?'shape':'type']=d.category;filter.style='';
  if(page==='jewellery'&&filter.metal&&!jewels.some(p=>(!filter.type||p.type===filter.type)&&p.metal===filter.metal))filter.metal='';
  if(page==='jewellery'&&filter.weight&&!jewels.some(p=>(!filter.type||p.type===filter.type)&&p.weight===Number(filter.weight)))filter.weight='';
  shown=24;const wasFocused=d.category;render();
  $('.category-strip').scrollLeft=scroll;revealShopSelection();
  Array.from(document.querySelectorAll('[data-category]')).find(el=>el.dataset.category===wasFocused)?.focus({preventScroll:true});
 }
 if(d.compare){
  if(compareIds.includes(d.compare))compareIds=compareIds.filter(x=>x!==d.compare);
  else if(compareIds.length<3)compareIds.push(d.compare);
  else{toast('Compare up to three diamonds at once.');return;}
  if(page==='compare')render();
  else {
   const c=compareIds.includes(d.compare);
   b.setAttribute('aria-pressed',String(c));b.textContent=c?'✓ Added to compare':'Compare';
   if($('#compare-link'))$('#compare-link').textContent='Compare ('+compareIds.length+')';
   toast(c?'Added to comparison.':'Removed from comparison.');
  }
 }
 if(d.detail)detail(all.find(p=>p.id===d.detail));
 if(d.fav){const old=saved.includes(d.fav);saved=old?saved.filter(id=>id!==d.fav):[...saved,d.fav];write('saved',saved);document.querySelectorAll('[data-fav="'+d.fav+'"]').forEach(x=>{x.setAttribute('aria-pressed',String(!old));x.setAttribute('aria-label',old?'Save item':'Remove from saved');x.textContent=old?'♡':'♥';});if(page==='saved')render();counts();toast(old?'Removed from saved.':'Saved in this browser.');}
 if(d.add){const p=all.find(v=>v.id===d.add);add({id:p.id,name:p.name,price:p.price,spec:label(p)});}
 if(d.remove){const p=bag.find(v=>v.id===d.remove);if(p&&--p.qty===0)bag=bag.filter(v=>v!==p);write('bag',bag);render();}
 switch(d.action){case 'close':$('#details').close();break;case 'open-filters':$('#catalog-filters')?.showModal();break;
 case 'close-filters':$('#catalog-filters')?.close();break;
 case 'reset':{
  const k=page==='diamonds'?'shape':'type';filter={[k]:filter[k]};shown=24;
  $('#search').value='';document.querySelectorAll('.shop-tools [data-filter], .shop-filter-fields [data-filter]').forEach(el=>el.value='');results();break;
 }
 case 'more':{const old=shown;shown+=24;results();$('#results').children[old]?.querySelector('a')?.focus({preventScroll:true});break;} case 'place':if(bag.length){order={id:'DEMO-'+Date.now().toString(36).slice(-6).toUpperCase(),lines:bag.map(x=>({...x}))};bag=[];write('bag',bag);location.hash='invoice';}break;
 case 'print':window.print();break;
 case 'whatsapp':{const target=$('#whats');target.className='panel';target.textContent='Sample message: Your Vellune preview order '+order.id+' totals '+cash(sum(order.lines))+'. Your sample invoice is available in the demo. No payment was taken.';break;}
 }});
$('.store-nav').addEventListener('click',e=>{
 const link=e.target.closest('a[href^="#"]');
 if(link&&link.getAttribute('href')===location.hash){e.preventDefault();renderSafely(true);}
});
$('.skip').addEventListener('click',e=>{e.preventDefault();$('#app').focus();});
window.addEventListener('hashchange',()=>renderSafely(true));
window.addEventListener('popstate',()=>{applyConcept();if(page==='home')renderSafely();});
restoredBuilderHash=restoreComposer();
applyConcept();renderSafely();
