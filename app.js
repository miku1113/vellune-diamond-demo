'use strict';
const $=(s)=>document.querySelector(s);
const cash=n=>new Intl.NumberFormat('en-IN',{style:'currency',currency:'INR',maximumFractionDigits:0}).format(n);
const shapes=['Round','Oval','Emerald','Pear','Princess','Heart'];
const stones=[
 ['D01','Round','Lab-grown',1.08,'D','VS1','Excellent',38500],['D02','Oval','Lab-grown',1.42,'E','VS1','Excellent',49700],
 ['D03','Emerald','Natural',1.11,'G','VS2','Very good',146000],['D04','Pear','Lab-grown',1.28,'F','VVS2','Excellent',44200],
 ['D05','Princess','Natural',.91,'F','VS2','Excellent',106000],['D06','Heart','Lab-grown',1.20,'E','VS2','Very good',41000],
 ['D07','Round','Natural',.75,'H','SI1','Very good',77500],['D08','Oval','Natural',1.03,'F','VVS2','Excellent',138000],
 ['D09','Emerald','Lab-grown',1.52,'D','VVS2','Excellent',61500],['D10','Pear','Natural',.92,'G','VS1','Excellent',117000]
].map(([id,shape,origin,carat,colour,clarity,cut,price])=>({id,shape,origin,carat,colour,clarity,cut,price,name:carat.toFixed(2)+' ct '+shape,type:'Diamond'}));
const settings=[
 {id:'S01',name:'The Arc',metal:'Platinum',style:'Solitaire',price:28000,shapes:['Round','Oval','Emerald'],shape:'Oval'},
 {id:'S02',name:'The Halo',metal:'18k Yellow Gold',style:'Halo',price:34000,shapes:['Round','Oval','Pear','Heart'],shape:'Pear'},
 {id:'S03',name:'The Line',metal:'18k White Gold',style:'Pavé',price:31000,shapes:['Round','Princess','Emerald'],shape:'Princess'}
];
const jewels=[
 {id:'J01',name:'Arc Solitaire',type:'Ring',metal:'Platinum',price:66500,shape:'Round',style:'Solitaire'},
 {id:'J02',name:'Lightfall Studs',type:'Earrings',metal:'18k White Gold',price:42000,shape:'Round',style:'Studs'},
 {id:'J03',name:'Gilded Drop',type:'Pendant',metal:'18k Yellow Gold',price:46500,shape:'Pear',style:'Pendant'},
 {id:'J04',name:'Afterglow Halo',type:'Ring',metal:'18k Yellow Gold',price:77500,shape:'Oval',style:'Halo'},
 {id:'J05',name:'Quiet Line',type:'Ring',metal:'18k White Gold',price:89500,shape:'Emerald',style:'Pavé'},
 {id:'J06',name:'Twin Pears',type:'Earrings',metal:'18k Yellow Gold',price:61500,shape:'Pear',style:'Studs'}
];
const read=(key)=>{try {const v=JSON.parse(localStorage.getItem('vellune-'+key));return Array.isArray(v)?v:[];}catch{return [];}};
const write=(key,value)=>{try{localStorage.setItem('vellune-'+key,JSON.stringify(value));}catch{}};
function loadBag(){
 return read('bag').flatMap(x=>{
  if(!x||typeof x.id!=='string'||!Number.isInteger(x.qty)||x.qty<1||x.qty>999)return [];
  const p=[...stones,...jewels].find(v=>v.id===x.id);
  if(p)return [{id:p.id,name:p.name,price:p.price,spec:label(p),qty:x.qty}];
  const [sid,did,extra]=x.id.split('-'),s=settings.find(v=>v.id===sid),d=stones.find(v=>v.id===did);
  if(!extra&&s&&d&&s.shapes.includes(d.shape))return [{id:s.id+'-'+d.id,name:s.name+' / '+d.name,price:s.price+d.price,spec:s.metal+' · '+d.origin+' · '+s.id+' + '+d.id,qty:x.qty}];
  return [];
 });
}
let bag=loadBag(),saved=read('saved').filter(id=>[...stones,...jewels].some(p=>p.id===id)),order=null,step=1,setting=null,stone=null,timer,serial=0;
let filter={},page='';
const gemPaths={
 Round:'M50 5 72 11 89 28 95 50 89 72 72 89 50 95 28 89 11 72 5 50 11 28 28 11Z',
 Oval:'M50 3 68 8 82 24 88 50 82 76 68 92 50 97 32 92 18 76 12 50 18 24 32 8Z',
 Emerald:'M30 6 H70 L85 21 V79 L70 94 H30 L15 79 V21Z',
 Pear:'M50 3 C58 18 89 47 89 65 C89 85 74 96 50 96 C26 96 11 85 11 65 C11 47 42 18 50 3Z',
 Princess:'M11 11 H89 V89 H11Z',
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
function label(p){return p.type==='Diamond'?p.origin+' · '+p.colour+' colour · '+p.clarity+' clarity':p.metal+' · '+p.style;}
function fav(id){return '<button class="fav" type="button" data-fav="'+id+'" aria-pressed="'+saved.includes(id)+'" aria-label="'+(saved.includes(id)?'Remove from saved':'Save item')+'">'+(saved.includes(id)?'♥':'♡')+'</button>';}
function card(p){return '<article class="card"><button class="art" data-detail="'+p.id+'" aria-label="View '+p.name+'">'+art(p)+'</button><div class="body"><div class="row"><h3><button class="linkbtn" style="font:inherit;text-align:left;padding:0" data-detail="'+p.id+'">'+p.name+'</button></h3>'+fav(p.id)+'</div><p>'+label(p)+'</p><span class="price">'+cash(p.price)+'</span></div></article>';}
function head(k,t,d){return '<section class="pagehead"><p class="eyebrow">'+k+'</p><h1>'+t+'</h1><p class="lead">'+d+'</p></section>';}
const conceptNames=['atelier','precision','gallery'];
function getConcept(){const v=new URLSearchParams(location.search).get('design');return conceptNames.includes(v)?v:'atelier';}
function applyConcept(){
 const v=getConcept();
 document.body.dataset.concept=v;
 document.querySelectorAll('[data-concept]').forEach(el=>{if(el.tagName==='BUTTON')el.setAttribute('aria-pressed',String(el.dataset.concept===v));});
}
const shapeRow=()=>'<div class="shape-row">'+shapes.map((s,i)=>'<a href="#diamonds/'+s+'">'+icon(s)+'<span>'+s+'</span><small>0'+(i+1)+'</small></a>').join('')+'</div>';
function diamondsSection(){return '<section class="design-section"><div class="editorial-head"><div><p class="eyebrow">The stone index</p><h2>Explore by shape.</h2></div><a class="textlink" href="#diamonds">All loose diamonds</a></div>'+shapeRow()+'</section>';}
function jewelsSection(){return '<section class="design-section"><div class="editorial-head"><div><p class="eyebrow">Fine jewellery</p><h2>The jewellery edit.</h2></div><a class="textlink" href="#jewellery">View the collection</a></div><div class="grid showcase-grid">'+jewels.slice(0,3).map(card).join('')+'</div></section>';}
function journey(){return '<section class="journey"><div><p class="eyebrow">Made to your brief</p><h2>From setting<br>to stone.</h2><a class="btn alt" href="#atelier">Start your design <span aria-hidden="true">→</span></a></div><ol><li><span>01</span><div><h3>Find a setting</h3><p>Choose a solitaire, pavé or halo in a metal you love.</p></div></li><li><span>02</span><div><h3>Choose a diamond</h3><p>Compare stones that fit, then preview the combination.</p></div></li><li><span>03</span><div><h3>Review your ring</h3><p>See the exact pairing and combined price before checkout.</p></div></li></ol></section>';}
function home(){
 const concept=getConcept();
 const atelier='<section class="atelier-hero"><div class="atelier-copy"><p class="eyebrow"><span></span> THE BESPOKE COLLECTION</p><h1>A ring<br>of your <em>own.</em></h1><p>Choose the setting. Find the stone. See the two come together.</p><a class="btn" href="#atelier">Design your ring <span aria-hidden="true">→</span></a><a class="atelier-link" href="#jewellery">Explore fine jewellery</a></div><figure class="atelier-photo"><img src="assets/hero.webp" alt="Oval solitaire on a limestone plinth against burgundy velvet" width="1440" height="960" fetchpriority="high"><figcaption><span>01 / THE ATELIER</span><span>OVAL SOLITAIRE</span></figcaption></figure></section>';
 const precision='<section class="precision-hero"><div class="precision-copy"><p class="eyebrow"><span></span> THE DIAMOND INDEX</p><h1>Look<br><em>closer.</em></h1><p>Compare cut, colour, clarity and carat. Find the stone that fits your setting and your budget.</p><div class="actions"><a class="btn" href="#diamonds">Browse diamonds <span aria-hidden="true">→</span></a><a class="textlink" href="#atelier">Pair a ring</a></div><div class="precision-data"><span>01 <b>CARAT</b></span><span>02 <b>COLOUR</b></span><span>03 <b>CLARITY</b></span><span>04 <b>CUT</b></span></div></div><figure class="precision-photo"><img src="assets/precision.webp" alt="Pear-cut diamond shown in close detail against dark blue glass" width="1083" height="724" fetchpriority="high"><figcaption><span>SPECIMEN 01</span><span>PEAR CUT / ILLUSTRATIVE</span></figcaption></figure></section>';
 const gallery='<section class="gallery-hero"><div class="gallery-heading"><div><p class="eyebrow">THE FINE JEWELLERY GALLERY</p><h1>Pieces to <em>keep.</em></h1></div><p>Discover the ready-to-wear edit, or begin with a single diamond and make something of your own.</p></div><div class="gallery-stage"><figure><img src="assets/gallery.webp" alt="Gold chain with a pear-cut diamond pendant and earrings on pale limestone" width="1083" height="724" fetchpriority="high"><figcaption>FIG. 01 / THE JEWELLERY EDIT</figcaption></figure><div class="gallery-aside"><span class="gallery-num">01</span><p class="eyebrow">RINGS / EARRINGS / PENDANTS</p><h2>The collection.</h2><a class="textlink" href="#jewellery">Explore fine jewellery <span aria-hidden="true">→</span></a><a class="textlink" href="#atelier">Design a ring <span aria-hidden="true">→</span></a></div></div></section>';
 const body=concept==='precision'?diamondsSection()+journey()+jewelsSection():concept==='gallery'?jewelsSection()+diamondsSection()+journey():journey()+diamondsSection()+jewelsSection();
 return '<div class="design-home">'+({atelier,precision,gallery})[concept]+'<div class="design-content">'+body+'</div></div>';
}
function select(key,name,opts,all='Any'){return '<label>'+name+'<select data-filter="'+key+'"><option value="">'+all+'</option>'+opts.map(o=>'<option'+(filter[key]===o?' selected':'')+'>'+o+'</option>').join('')+'</select></label>';}
function catalog(d){return '<div class="wrap space-bottom">'+head(d?'The diamond edit':'Fine jewellery',d?'Loose diamonds':'The jewellery collection',d?'Compare sample stones by shape, origin and the 4Cs.':'Browse ready-to-wear rings, earrings and pendants.')+'<div class="panel filters"><label>Search<input id="search" type="search" placeholder="'+(d?'Shape or sample ID':'Name, type or metal')+'"></label>'+(d?select('shape','Shape',shapes)+select('origin','Origin',['Natural','Lab-grown'])+select('carat','Minimum carat',['0.75','1.00','1.25','1.50'])+select('colour','Colour',['D','E','F','G','H'])+select('clarity','Clarity',['VVS2','VS1','VS2','SI1'])+select('cut','Cut',['Excellent','Very good']):select('type','Type',['Ring','Earrings','Pendant'])+select('metal','Metal',['Platinum','18k White Gold','18k Yellow Gold']))+select('max','Budget cap',['₹50,000','₹1,00,000','₹1,50,000'])+select('sort','Sort by',['Price ↑','Price ↓',...(d?['Carat ↓']:[])],'Featured')+'</div><div class="row"><p id="count" class="count" aria-live="polite"></p><button class="linkbtn" data-action="reset">Clear filters</button></div><div id="results" class="grid"></div></div>';}
function results(){const d=page==='diamonds',q=(filter.q||'').toLowerCase().trim(),max=Number((filter.max||'').replace(/\D/g,''))||Infinity;
 let list=(d?stones:jewels).filter(p=>p.price<=max&&(!q||[p.name,p.id,label(p),p.type].join(' ').toLowerCase().includes(q))&&(!filter.carat||p.carat>=Number(filter.carat))&&['shape','origin','colour','clarity','cut','type','metal'].every(k=>!filter[k]||p[k]===filter[k]));
 if(filter.sort) list.sort((a,b)=>filter.sort==='Carat ↓'?b.carat-a.carat:filter.sort==='Price ↑'?a.price-b.price:b.price-a.price);
 $('#count').textContent=list.length+' '+(d?'diamond':'piece')+(list.length===1?'':'s');
 $('#results').innerHTML=list.length?list.map(card).join(''):'<p class="empty">No samples match these filters. Try widening the search.</p>';
}
function choice(p,selected,kind){return '<button class="choice" '+kind+'="'+p.id+'" aria-pressed="'+selected+'">'+art(p,p.type==='Diamond'?p.shape:'None')+'<span><strong>'+p.name+'</strong><br><small>'+(p.type==='Diamond'?label(p):p.metal+' · '+p.style)+'</small></span><b>'+cash(p.price)+'</b></button>';}
function atelier(){return '<div class="wrap space-bottom">'+head('The ring atelier','Design your ring','Start with a setting, then choose a compatible diamond. The preview and price change with your selection.')+'<div class="split"><div class="panel preview">'+art(setting||settings[0],stone?.shape||'None')+'<div class="body"><p class="eyebrow">Illustrative 2D preview</p><h3>'+(setting?.name||'Your setting')+(stone?' / '+stone.shape:'')+'</h3><dl><dt>Setting</dt><dd>'+(setting?cash(setting.price):'Not selected')+'</dd><dt>Diamond</dt><dd>'+(stone?cash(stone.price):'Not selected')+'</dd><dt class="total">Sample total</dt><dd class="total">'+cash((setting?.price||0)+(stone?.price||0))+'</dd></dl></div></div><div class="panel"><ol class="steps">'+['Setting','Diamond','Review'].map((t,i)=>'<li class="'+(i+1===step?'active':'')+'" '+(i+1===step?'aria-current="step"':'')+'>0'+(i+1)+' / '+t+'</li>').join('')+'</ol>'+(step===1?'<h3>Choose your setting</h3><p class="muted">The setting determines which diamond shapes will fit.</p><div class="vlist">'+settings.map(p=>choice(p,setting?.id===p.id,'data-setting')).join('')+'</div>':step===2?'<h3>Choose a compatible diamond</h3><p class="muted">Fits '+setting.name+': '+setting.shapes.join(', ')+'.</p><div class="vlist">'+stones.filter(p=>setting.shapes.includes(p.shape)).map(p=>choice(p,stone?.id===p.id,'data-stone')).join('')+'</div>':'<h3>Review your ring</h3><p class="muted">Your bag will keep this exact setting and diamond together.</p><dl><dt>Setting</dt><dd>'+setting.name+' · '+setting.metal+'</dd><dt>Diamond</dt><dd>'+stone.name+' · '+stone.origin+'</dd><dt>Sample ID</dt><dd>'+setting.id+' + '+stone.id+'</dd></dl>')+'<div class="actions">'+(step>1?'<button class="btn alt" data-action="back">Back</button>':'')+(step<3?'<button class="btn" data-action="next" '+((step===1&&!setting)||(step===2&&!stone)?'disabled':'')+'>'+(step===1?'Choose a diamond':'Review pairing')+'</button>':'<button class="btn" data-action="add-config">Add configured ring to bag</button>')+'</div></div></div></div>';}
function add(item){const entry=bag.find(p=>p.id===item.id);if(entry)entry.qty++;else bag.push({...item,qty:1});write('bag',bag);counts();toast('Added to the demo bag.');}
function counts(){$('#bagCount').textContent=bag.reduce((n,p)=>n+p.qty,0);$('#savedCount').textContent=saved.length;}
function sum(items){return items.reduce((n,p)=>n+p.price*p.qty,0);}
function orderLines(items,rem=false){return items.map(p=>'<div class="row"><p><strong>'+p.name+'</strong><br><small>'+p.spec+' · Qty '+p.qty+'</small></p><div><b>'+cash(p.price*p.qty)+'</b>'+(rem?' <button class="linkbtn" data-remove="'+p.id+'">Remove one</button>':'')+'</div></div>').join('');}
function bagPage(){return '<div class="wrap space-bottom">'+head('Selection','Your bag','The demo preserves the exact diamond and setting you choose.')+(bag.length?'<div class="panel">'+orderLines(bag,true)+'<dl><dt class="total">Sample subtotal</dt><dd class="total">'+cash(sum(bag))+'</dd></dl><a href="#checkout" class="btn">Preview checkout</a></div>':'<div class="empty">Your bag is empty. <a class="textlink" href="#atelier">Design a ring</a></div>')+'</div>';}
function checkout(){return '<div class="wrap space-bottom">'+head('Simulated checkout','Review the sample order','This preview does not request contact, address or card details.')+(bag.length?'<div class="panel">'+orderLines(bag)+'<dl><dt class="total">Sample total</dt><dd class="total">'+cash(sum(bag))+'</dd></dl><p class="muted">Shipping, tax and payment are not processed in this demo.</p><button class="btn" data-action="place">Generate sample order</button></div>':'<div class="empty">Add an item to your bag first. <a class="textlink" href="#atelier">Design a ring</a></div>')+'</div>';}
function invoice(){return '<div class="wrap space-bottom invoice">'+head('Order preview','Sample invoice','Illustration only. Not a tax invoice or proof of payment.')+(order?'<div class="panel"><p class="eyebrow">Reference '+order.id+'</p>'+orderLines(order.lines)+'<dl><dt class="total">Sample total</dt><dd class="total">'+cash(sum(order.lines))+'</dd></dl><div class="actions"><button class="btn" data-action="print">Print or save as PDF</button><button class="btn alt" data-action="whatsapp">Preview WhatsApp message</button></div><p class="muted">No WhatsApp message will be sent.</p><div id="whats"></div></div>':'<div class="empty">Complete a sample checkout in this tab first.</div>')+'</div>';}
function guide(){return '<div class="wrap space-bottom">'+head('The diamond edit','The 4Cs, in plain English','Four criteria help compare one diamond with another.')+'<div class="metrics">'+[['Cut','How the stone is proportioned and faceted. Cut is not the same as shape.'],['Colour','How much colour is visible. In the D–Z grading scale, D is colourless.'],['Clarity','A grade for visible internal and surface characteristics.'],['Carat','The weight of the stone, not its face-up dimensions.']].map(([a,b])=>'<div class="panel"><h3>'+a+'</h3><p>'+b+'</p></div>').join('')+'</div><div class="actions"><a href="#diamonds" class="btn">Compare sample diamonds</a></div></div>';}
function scope(){return '<div class="wrap space-bottom">'+head('Client presentation','From concept to storefront','This is an interactive preview of the shopping experience proposed by Aalekhan IT Solutions. It uses fictional inventory and illustrative media.')+'<div class="grid"><div class="panel"><h3>Try in this demo</h3><p>Search both catalogues, save favourites, pair a setting with a compatible stone, and walk through a sample order and invoice.</p></div><div class="panel"><h3>Connect for production</h3><p>Supplier diamond inventory, price and availability checks, payment, shipping, accounts, admin tools, GST invoicing, and WhatsApp delivery.</p></div><div class="panel"><h3>Preview fidelity</h3><p>The configurator shows shape and metal in 2D. Production imagery and richer previews depend on the catalogue and supplier media.</p></div></div></div>';}
function render(isNav=false){const [address,arg]=location.hash.slice(1).split('/');const next=({diamonds:1,jewellery:1,atelier:1,bag:1,checkout:1,invoice:1,saved:1,guide:1,scope:1})[address]?address:'home';if(isNav||next!==page){filter={};if(next==='diamonds'&&shapes.includes(arg))filter.shape=arg;}page=next;
 const renderers={home,diamonds:()=>catalog(true),jewellery:()=>catalog(false),atelier,bag:bagPage,checkout,invoice,guide,scope,saved:()=>'<div class="wrap space-bottom">'+head('Your shortlist','Saved pieces','Favourites are stored only in this browser.')+'<div class="grid">'+([...stones,...jewels].filter(p=>saved.includes(p.id)).map(card).join('')||'<p class="empty">Nothing saved yet. Select the heart on any sample.</p>')+'</div></div>'};
 $('#app').innerHTML=renderers[page]();if(['diamonds','jewellery'].includes(page)){$('#search').value=filter.q||'';results();}
 document.querySelectorAll('nav a').forEach(a=>a.getAttribute('href')==='#'+page?a.setAttribute('aria-current','page'):a.removeAttribute('aria-current'));counts();
 if(isNav){if($('#details').open)$('#details').close();window.scrollTo(0,0);$('#app').focus({preventScroll:true});}
}
function detail(p){$('#detailBody').innerHTML='<button class="btn alt close" data-action="close">Close</button><p class="eyebrow">Sample catalogue / '+p.id+'</p><h2 id="detailTitle">'+p.name+'</h2><div class="detail-art">'+art(p)+'</div><p>'+label(p)+(p.cut?' · '+p.cut+' cut':'')+'</p><p class="price">'+cash(p.price)+'</p><div class="actions"><button class="btn" data-add="'+p.id+'">Add to demo bag</button>'+fav(p.id)+'</div><p class="muted">Illustrative specification and pricing. No grading report is issued for this sample.</p>';if(!$('#details').open)$('#details').showModal();}
function toast(t){clearTimeout(timer);$('#toast').textContent=t;timer=setTimeout(()=>$('#toast').textContent='',2800);}
document.addEventListener('input',e=>{if(e.target.id==='search'){filter.q=e.target.value;results();}});
document.addEventListener('change',e=>{if(e.target.dataset.filter){filter[e.target.dataset.filter]=e.target.value;results();}});
document.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const d=b.dataset,all=[...stones,...jewels];
 if(d.concept&&conceptNames.includes(d.concept)){
  const u=new URL(location.href);u.searchParams.set('design',d.concept);
  history.pushState(null,'',u);applyConcept();if(page==='home')render();
 }
 if(d.detail)detail(all.find(p=>p.id===d.detail));
 if(d.fav){const old=saved.includes(d.fav);saved=old?saved.filter(id=>id!==d.fav):[...saved,d.fav];write('saved',saved);document.querySelectorAll('[data-fav="'+d.fav+'"]').forEach(x=>{x.setAttribute('aria-pressed',String(!old));x.setAttribute('aria-label',old?'Save item':'Remove from saved');x.textContent=old?'♡':'♥';});if(page==='saved')render();counts();toast(old?'Removed from saved.':'Saved in this browser.');}
 if(d.add){const p=all.find(v=>v.id===d.add);add({id:p.id,name:p.name,price:p.price,spec:label(p)});}
 if(d.remove){const p=bag.find(v=>v.id===d.remove);if(p&&--p.qty===0)bag=bag.filter(v=>v!==p);write('bag',bag);render();}
 if(d.setting){setting=settings.find(p=>p.id===d.setting);if(stone&&!setting.shapes.includes(stone.shape))stone=null;builderUpdate('[data-setting="'+d.setting+'"]');}
 if(d.stone){const p=stones.find(v=>v.id===d.stone);if(setting?.shapes.includes(p.shape)){stone=p;builderUpdate('[data-stone="'+d.stone+'"]');}}
 switch(d.action){case 'close':$('#details').close();break;case 'reset':filter={};render();$('#search').focus();break;case 'next':if(step===1&&setting||step===2&&stone){step++;builderUpdate('.steps li.active');}break;case 'back':step--;builderUpdate('.steps li.active');break;
 case 'add-config':if(setting&&stone&&setting.shapes.includes(stone.shape)){add({id:setting.id+'-'+stone.id,name:setting.name+' / '+stone.name,price:setting.price+stone.price,spec:setting.metal+' · '+stone.origin+' · '+setting.id+' + '+stone.id});step=1;location.hash='bag';}break;
 case 'place':if(bag.length){order={id:'DEMO-'+Date.now().toString(36).slice(-6).toUpperCase(),lines:bag.map(x=>({...x}))};bag=[];write('bag',bag);location.hash='invoice';}break;
 case 'print':window.print();break;
 case 'whatsapp':{const target=$('#whats');target.className='panel';target.textContent='Sample message: Your Vellune preview order '+order.id+' totals '+cash(sum(order.lines))+'. Your sample invoice is available in the demo. No payment was taken.';break;}
 }});
function builderUpdate(to){render();const el=$(to);if(el){if(el.tagName!=='BUTTON')el.setAttribute('tabindex','-1');el.focus({preventScroll:true});}}
$('.skip').addEventListener('click',e=>{e.preventDefault();$('#app').focus();});
window.addEventListener('hashchange',()=>render(true));
window.addEventListener('popstate',()=>{applyConcept();if(page==='home')render();});
applyConcept();render();
