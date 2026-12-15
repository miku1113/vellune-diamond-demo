/* Explicit demo compatibility rules and illustrative CAD-style composition. */
const pairingRules=[
 ['J01',23500,2.1,'Round|Oval|Cushion|Pear'], ['J02',16000,1.45,'Round|Oval'], ['J03',18500,2.25,'Pear|Oval|Round'],
 ['J04',27500,2.1,'Oval|Round|Cushion|Radiant'], ['J05',26000,2.25,'Emerald|Asscher|Radiant|Baguette'], ['J06',21000,1.8,'Pear|Marquise'],
 ['J07',23500,2.0,'Pear|Oval|Round|Marquise'], ['J08',33000,2.05,'Cushion|Round|Trillion|Princess'], ['J09',28500,1.1,'Round|Princess|Asscher'],
 ['J10',20000,.99,'Round|Princess'], ['J11',24000,1.7,'Pear|Oval|Trillion'], ['J12',17500,1.45,'Princess|Asscher|Cushion'],
 ['J13',27000,1.18,'Oval|Round|Marquise'], ['J14',16500,1.85,'Round|Oval|Cushion'], ['J15',24000,1.35,'Round|Princess|Cushion'],
 ['J16',19500,1.95,'Heart|Pear|Round'], ['J17',19000,2.05,'Baguette|Emerald|Radiant'], ['J18',20500,1.5,'Round|Trillion|Heart'],
 ['J19',38000,1.25,'Round|Oval|Cushion'], ['J20',43000,1.6,'Round|Princess|Asscher'], ['J21',23000,1.25,'Round|Pear|Heart'],
 ['J22',42000,1.85,'Baguette|Emerald|Radiant'], ['J23',22500,1.75,'Oval|Round|Pear|Marquise'], ['J24',33500,1.85,'Pear|Trillion|Heart']
];
const builderDesigns=pairingRules.map(([id,settingPrice,maxCt,cuts])=>({
 ...jewels.find(p=>p.id===id),settingPrice,maxCt,cuts:cuts.split('|'),
 metals:[...new Set(jewels.filter(p=>p.base===id).map(p=>p.metal))]
}));
const typeGroups={Ring:'Rings',Earrings:'Earrings',Necklace:'Necklaces',Bracelet:'Bracelets'};
const metalsFinishes={
 Platinum:['#6c6670','#fffaf1','#aba5ad','#4a4651'],
 '18k White Gold':['#676d7a','#fafbff','#b1b9c6','#46505f'],
 '18k Yellow Gold':['#8d5927','#fff1bd','#ce9d48','#74421c'],
 '18k Rose Gold':['#854b41','#ffddd1','#c58d7b','#653630']
};
const blankComposer=()=>({flow:null,stage:'start',design:null,stone:null,metal:null,category:'',shape:'',origin:'',limit:12});
let composer=blankComposer(), mountSerial=0;
function composerDesign(id=composer.design){return builderDesigns.find(p=>p.id===id);}
function composerStone(id=composer.stone){return stones.find(p=>p.id===id);}
function fitsDesign(p,d){return !!p&&!!d&&p.cuts.includes(d.shape)&&d.carat<=p.maxCt;}
function settingQuote(p,m){return p.settingPrice+[0,4500,6500][p.metals.indexOf(m)]||0;}
function centreCount(p){return p?.type==='Earrings'?2:1;}
function composerPrice(p,d,m){return (p?settingQuote(p,m):0)+(d?d.price*centreCount(p):0);}
function composedLine(p,d,m){
 if(!fitsDesign(p,d)||!p.metals.includes(m))return null;
 const n=centreCount(p);
 return {id:'C-'+p.id+'-'+d.id+'-'+p.metals.indexOf(m),name:p.name+' / '+d.name,price:composerPrice(p,d,m),
 spec:m+' · '+d.origin+' · '+(n===2?'2 × '+d.carat.toFixed(2)+' ct simulated pair · ':'')+p.id+' + '+d.id};
}
function storedComposition(id){
 const match=/^C-(J\d{2})-(D\d{2})-([0-2])$/.exec(id);
 if(!match)return null;
 const p=composerDesign(match[1]),d=composerStone(match[2]);
 return p&&d?composedLine(p,d,p.metals[Number(match[3])]):null;
}
function openComposer(flow,p=null){
 composer=blankComposer();composer.flow=flow;
 if(flow==='diamond'){composer.stage=p?'setting':'diamond';composer.stone=p?.id||null;}
 else {composer.stage=p?'diamond':'setting';composer.design=p?.base||p?.id||null;composer.metal=p?.metal||null;composer.category=p?.type||'';}
}
function composerSettings(){const d=composerStone();return builderDesigns.filter(p=>!d||fitsDesign(p,d));}
function composerStones(){const p=composerDesign();return stones.filter(d=>!p||fitsDesign(p,d));}
function pairVisual(p,d,m){
 if(!p)return d?'<div class="single-stone">'+photo(d,'eager')+'</div>':'<div class="single-stone visual-placeholder"><span>THE ATELIER</span><span>Choose a design or a diamond to begin.</span></div>';
 const id='metal'+(++mountSerial),colors=metalsFinishes[m]||metalsFinishes[p.metal]||metalsFinishes.Platinum;
 const gradient='url(#'+id+'g)',shadow='url(#'+id+'s)';
 const grad='<defs><linearGradient id="'+id+'g" x1="5%" y1="12%" x2="84%" y2="86%"><stop stop-color="'+colors[0]+'"/><stop offset=".29" stop-color="'+colors[1]+'"/><stop offset=".49" stop-color="'+colors[2]+'"/><stop offset=".76" stop-color="'+colors[3]+'"/><stop offset="1" stop-color="'+colors[1]+'"/></linearGradient><filter id="'+id+'s"><feGaussianBlur stdDeviation="9"/></filter></defs>';
 const path=(v,w=7,opacity=1)=>'<path d="'+v+'" fill="none" stroke="'+gradient+'" stroke-width="'+w+'" opacity="'+opacity+'" stroke-linecap="round" stroke-linejoin="round"/>';
 const beads=(coords)=>coords.map(([x,y,r])=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="#fafaff" stroke="'+colors[2]+'" stroke-width="2"/><circle cx="'+(x-1.5)+'" cy="'+(y-1.5)+'" r="'+(r*.33)+'" fill="#c4d7e4"/>').join('');
 const ellipse=(x,y,a,b,w)=>'<ellipse cx="'+x+'" cy="'+y+'" rx="'+a+'" ry="'+b+'" fill="none" stroke="'+gradient+'" stroke-width="'+w+'"/>';
 let structure='',mounts=[];
 if(p.type==='Ring'){
  const w=p.style==='Eternity'?17:p.style==='Solitaire'?13:15;
  structure=ellipse(260,179,121,70,w)+ellipse(260,180,119,66,2)+path('M151 157 C184 118 226 112 260 113 C294 112 336 118 369 157',p.style==='Bezel'?7:8);
  if(['Pavé','Eternity'].includes(p.style))structure+=beads([[157,150,6],[173,137,6],[190,127,6],[207,120,6],[313,120,6],[330,127,6],[347,137,6],[363,150,6]]);
  if(p.style==='Three-stone')structure+=beads([[211,131,13],[309,131,13]]);
  if(p.style==='Halo')structure+=ellipse(260,115,45,37,3)+beads([[260,78,4],[283,84,4],[301,102,4],[301,129,4],[283,145,4],[260,152,4],[237,145,4],[219,129,4],[219,102,4],[237,84,4]]);
  mounts=[[260,115,100]];
 }else if(p.type==='Earrings'){
  if(p.style==='Hoops'){for(const x of [181,339]){structure+=ellipse(x,150,35,63,9)+ellipse(x,150,37,63,2);if(p.id==='J10')structure+=beads([[x-30,174,4],[x-24,188,4],[x-14,199,4]]);}mounts=[[181,179,80],[339,179,80]];}
  else if(p.style==='Drops'){for(const x of [181,339])structure+=path('M'+x+' 73 v79',8)+beads([[x,73,9],[x,92,4],[x,109,4],[x,126,4],[x,144,4]]);mounts=[[181,184,94],[339,184,94]];}
  else {structure=ellipse(181,160,34,36,6)+ellipse(339,160,34,36,6);mounts=[[181,160,104],[339,160,104]];}
 }else if(p.type==='Necklace'){
  structure=path('M68 30 Q128 128 260 173 Q392 128 452 30',5)+path('M68 30 Q128 128 260 173 Q392 128 452 30',1.3);
  if(p.style==='Station')structure+=beads([[191,144,7],[225,160,8],[295,160,8],[329,144,7]]);
  if(p.id==='J18')structure+=path('M223 197 q-19 22 0 39 q-25-2-26-25 q0-19 26-14',4);
  structure+=ellipse(260,176,7,9,4);mounts=[[260,213,96]];
 }else{
  if(p.style==='Cuff'){structure=path('M215 205 C171 212 113 188 105 149 C96 100 158 77 260 77 C362 77 424 100 415 149 C407 182 365 206 308 208',16)+beads([[309,208,13]]);mounts=[[211,205,104]];}
  else {structure=ellipse(260,154,157,59,p.style==='Bangle'?14:8);
   if(['Tennis','Station'].includes(p.style)||p.id==='J20')structure+=beads([[142,180,7],[164,194,8],[192,204,8],[221,210,8],[299,210,8],[328,204,8],[356,194,8],[378,180,7]]);
   mounts=[[260,211,p.style==='Chain'?86:96]];}
 }
 const mount=(x,y,diam)=>{const scale=d?Math.max(.84,Math.min(1.12,.83+Math.sqrt(d.carat)*.17)):1;
  const w=diam*scale,h=w*440/480;
  const mat=p.style==='Bezel'?ellipse(x,y,w*.36,w*.33,3):'';
  return d?mat+'<image class="placed-stone" href="'+d.image+'" x="'+(x-w/2)+'" y="'+(y-h/2)+'" width="'+w+'" height="'+h+'"/>'+beads([[x-w*.24,y-w*.23,2.5],[x+w*.24,y-w*.23,2.5],[x-w*.24,y+w*.23,2.5],[x+w*.24,y+w*.23,2.5]]):ellipse(x,y,diam*.32,diam*.29,4);
 };
 return '<svg class="composer-visual" role="img" aria-label="'+p.name+' in '+(m||p.metal)+(d?' with '+d.name:' empty setting')+'" viewBox="0 0 520 294">'+grad+'<ellipse cx="260" cy="257" rx="149" ry="13" opacity=".25" fill="#716253" filter="'+shadow+'"/>'+structure+mounts.map(a=>mount(...a)).join('')+'</svg>';
}
function composePreview(){
 const p=composerDesign(),d=composerStone(),both=p&&d&&fitsDesign(p,d),pair=p&&centreCount(p)===2;
 return '<aside class="composer-preview" aria-label="Your piece"><div class="composer-picture">'+pairVisual(p,d,composer.metal)+'</div><div class="composer-preview-copy"><p class="eyebrow">'+(both?'Your configured piece':'LIVE PREVIEW')+'</p><h2>'+[p?.name,d?.name].filter(Boolean).join(' / ') .replace(/^$/,'Your piece')+'</h2><p class="muted">'+(p?(composer.metal||p.metal)+' · '+typeGroups[p.type]:d?d.origin+' · '+d.colour+' colour · '+d.clarity+' clarity':'Choose either starting point.')+'</p><dl class="spec-table"><dt>Setting</dt><dd>'+(p?cash(settingQuote(p,composer.metal)):'Not selected')+'</dd><dt>'+(pair?'Diamonds (2 ×)':'Diamond')+'</dt><dd>'+(d?cash(d.price*centreCount(p)):'Not selected')+'</dd><dt><strong>Sample total</strong></dt><dd><strong>'+cash(composerPrice(p,d,composer.metal))+'</strong></dd></dl><p class="muted fineprint">Illustrative cutout preview; not to scale.'+(pair?' A simulated matched pair uses the selected stone reference twice; both stones are included in the total.':'')+'</p></div></aside>';
}
function composeTile(item,kind){
 const isStone=kind==='stone',sel=(isStone?composer.stone:composer.design)===item.id;
 return '<button data-c-'+kind+'="'+item.id+'" aria-pressed="'+sel+'" type="button" class="composer-tile">'+photo(item)+'<span><b>'+item.name+'</b><small>'+(isStone?item.origin+' · '+item.colour+' · '+item.clarity:item.cuts.join(', '))+'</small><strong>'+cash(isStone?item.price*centreCount(composerDesign()):settingQuote(item,item.metal))+(isStone&&centreCount(composerDesign())===2?' / pair':'')+'</strong></span></button>';
}
function composeCategories(options){return '<div class="c-pills" aria-label="Choose jewellery category">'+['',...Object.keys(typeGroups)].map(group=>{
 const count=group?options.filter(p=>p.type===group).length:options.length;
 return '<button type="button" data-c-category="'+group+'" aria-pressed="'+(composer.category===group)+'" '+(!count?'disabled':'')+'>'+(group?typeGroups[group]:'All settings')+' <small>'+count+'</small></button>';}).join('')+'</div>';}
function composeSettingsStage(){
 const all=composerSettings(),options=composer.category?all.filter(p=>p.type===composer.category):all;
 const group=composerDesign(),diamond=composerStone();
 return '<h3 id="composer-stage">Choose a jewellery setting</h3><p class="muted">'+(diamond?'Only designs that fit '+diamond.name+' are available.':'Browse rings, earrings, necklaces and bracelets. Prices here are for the setting only.')+'</p>'+composeCategories(all)+'<p class="count">'+options.length+' compatible '+(options.length===1?'setting':'settings')+'</p><div class="composer-grid">'+(options.slice(0,composer.limit).map(x=>composeTile(x,'design')).join('')||'<p class="empty">No compatible settings in this category.</p>')+'</div>'+composeMore(options.length)+(group?'<label class="c-metal">Metal for '+group.name+'<select id="composer-metal">'+group.metals.map(m=>'<option '+(m===composer.metal?'selected':'')+'>'+m+'</option>').join('')+'</select></label>':'');
}
function composeMore(n){return n>composer.limit?'<div class="actions"><button class="btn alt" data-c-action="more">Show more ('+(n-composer.limit)+' remaining)</button></div>':'';}
function composeStonesStage(){
 const group=composerDesign(),all=composerStones(),opts=all.filter(d=>(!composer.shape||d.shape===composer.shape)&&(!composer.origin||d.origin===composer.origin)),cuts=shapes.filter(shape=>all.some(d=>d.shape===shape));
 return '<h3 id="composer-stage">Choose a diamond</h3><p class="muted">'+(group?'Choose a cutout that fits '+group.name+' (up to '+group.maxCt.toFixed(2)+' ct per stone).':'Choose any loose diamond to see the jewellery settings it can fit.')+'</p><div class="c-pills" aria-label="Choose diamond shape">'+['',...cuts].map(shape=>'<button type="button" aria-pressed="'+(composer.shape===shape)+'" data-c-shape="'+shape+'">'+(shape||'All shapes')+'</button>').join('')+'</div><label class="c-metal">Diamond origin<select id="composer-origin">'+['','Natural','Lab-grown'].map(v=>'<option value="'+v+'" '+(v===composer.origin?'selected':'')+'>'+(v||'Any origin')+'</option>').join('')+'</select></label><p class="count">'+opts.length+' '+(opts.length===1?'stone':'stones')+'</p><div class="composer-grid">'+(opts.slice(0,composer.limit).map(d=>composeTile(d,'stone')).join('')||'<p class="empty">No stones match these filters.</p>')+'</div>'+composeMore(opts.length);
}
function composeReviewStage(){
 const p=composerDesign(),d=composerStone(),line=composedLine(p,d,composer.metal);
 if(!line)return '<p class="empty">Finish choosing compatible pieces before review.</p>';
 return '<h3 id="composer-stage">Review your jewellery</h3><p class="muted">Your choice of setting, metal and diamond stays together in the bag and sample invoice.</p><dl class="spec-table"><dt>Category</dt><dd>'+typeGroups[p.type]+'</dd><dt>Setting</dt><dd>'+p.name+' · '+p.id+'</dd><dt>Metal</dt><dd>'+composer.metal+'</dd><dt>Diamond</dt><dd>'+d.name+' · '+d.id+'</dd><dt>Origin</dt><dd>'+d.origin+'</dd><dt>Diamond count</dt><dd>'+centreCount(p)+(centreCount(p)===2?' (simulated pair)':'')+'</dd><dt>Colour / clarity</dt><dd>'+d.colour+' / '+d.clarity+'</dd><dt><b>Sample total</b></dt><dd><b>'+cash(line.price)+'</b></dd></dl><div class="actions"><button class="linkbtn" data-c-action="edit-setting">Change setting</button><button class="linkbtn" data-c-action="edit-diamond">Change diamond</button></div>';
}
function builderPage(){
 const p=composerDesign(),d=composerStone(),ord=composer.flow==='diamond'?['diamond','setting','review']:['setting','diamond','review'];
 const captions={start:'Choose a starting point',setting:'Setting',diamond:'Diamond',review:'Review'};
 if(composer.stage==='start')return '<div class="wrap space-bottom composer-page">'+head('The jewellery atelier','Design your piece','Start with a diamond or a jewellery design. See compatible matches, then watch the cutout and price update as you build.')+'<div class="composer-start"><button type="button" data-c-flow="diamond" class="panel composer-start-card">'+photo(stones[1])+'<span><span class="eyebrow">01 / FROM THE STONE</span><strong>Start with a diamond</strong><small>Pick a natural or lab-grown stone, then see which settings fit it.</small><span class="textlink">Browse diamond cutouts →</span></span></button><button type="button" data-c-flow="jewellery" class="panel composer-start-card">'+photo(jewels[0])+'<span><span class="eyebrow">02 / FROM THE DESIGN</span><strong>Start with jewellery</strong><small>Choose a ring, earrings, a necklace or a bracelet, then see its compatible diamonds.</small><span class="textlink">Browse jewellery settings →</span></span></button></div></div>';
 const nextText=composer.stage==='setting'?(d?'Review your piece':'Continue to diamonds'):(p?'Review your piece':'Continue to settings');
 const canNext=composer.stage==='setting'?!!p:!!d;
 const controls='<div class="actions composer-actions"><button class="btn alt" data-c-action="back">Back</button>'+(composer.stage==='review'?'<button class="btn" data-c-action="add">Add configured piece to bag</button>':'<button class="btn" data-c-action="next" '+(!canNext?'disabled':'')+'>'+nextText+'</button>')+'<button class="linkbtn" data-c-action="reset">Start over</button></div>';
 return '<div class="wrap space-bottom composer-page">'+head('The jewellery atelier','Design your piece',composer.flow==='diamond'?'Diamond-first: select a stone, then find jewellery designed to fit it.':'Jewellery-first: choose a setting, then find a diamond designed to fit it.')+'<div class="composer-layout">'+composePreview()+'<section class="panel composer-panel"><ol class="steps">'+ord.map((key,i)=>'<li class="'+(key===composer.stage?'active':'')+'" '+(key===composer.stage?'aria-current="step"':'')+'>0'+(i+1)+' / '+captions[key]+'</li>').join('')+'</ol>'+controls+(composer.stage==='setting'?composeSettingsStage():composer.stage==='diamond'?composeStonesStage():composeReviewStage())+'</section></div></div>';
}
function composeSetStage(next){composer.stage=next;composer.shape='';composer.origin='';composer.limit=12;}
function composeEvent(b) {
 const a=b.dataset;
 if(a.cFlow||a.cOpen){const ref=a.cOpen?allProducts.find(p=>p.id===a.cOpen):null;openComposer(a.cFlow||(ref?.type==='Diamond'?'diamond':'jewellery'),ref);if(page!=='atelier')location.hash='atelier';else composeRender('#composer-stage');return true;}
 if(page!=='atelier'||!Object.keys(a).some(k=>k.startsWith('c')&&k[1]&&k[1]===k[1].toUpperCase()))return false;
 let focus='#composer-stage', persistScroll=false;
 if(Object.hasOwn(a,'cCategory')){composer.category=a.cCategory;composer.limit=12;focus='[data-c-category="'+a.cCategory+'"]';persistScroll=true;}
 if(Object.hasOwn(a,'cShape')){composer.shape=a.cShape;composer.limit=12;focus='[data-c-shape="'+a.cShape+'"]';persistScroll=true;}
 if(a.cDesign){const p=composerDesign(a.cDesign);if(!p)return true;const d=composerStone();if(d&&!fitsDesign(p,d))composer.stone=null;composer.design=p.id;composer.metal=p.metals.includes(composer.metal)?composer.metal:p.metal;focus='[data-c-design="'+p.id+'"]';persistScroll=true;}
 if(a.cStone){const d=composerStone(a.cStone),p=composerDesign();if(!d)return true;if(p&&!fitsDesign(p,d)){composer.design=null;composer.metal=null;}composer.stone=d.id;focus='[data-c-stone="'+d.id+'"]';persistScroll=true;}
 switch(a.cAction){
 case 'more':composer.limit+=12;focus='[data-c-action="more"]';persistScroll=true;break;
 case 'reset':composer=blankComposer();focus='[data-c-flow]';break;
 case 'edit-setting':composeSetStage('setting');break;
 case 'edit-diamond':composeSetStage('diamond');break;
 case 'back':if(composer.stage==='review'){composeSetStage(composer.flow==='diamond'?'setting':'diamond');}
 else if(composer.flow==='diamond'&&composer.stage==='setting')composeSetStage('diamond');
 else if(composer.flow==='jewellery'&&composer.stage==='diamond')composeSetStage('setting');
 else{composer=blankComposer();focus='[data-c-flow]';}break;
 case 'next':{const p=composerDesign(),d=composerStone();if(p&&d&&fitsDesign(p,d))composeSetStage('review');else if(p)composeSetStage('diamond');else if(d)composeSetStage('setting');break;}
 case 'add':{const line=composedLine(composerDesign(),composerStone(),composer.metal);if(line){add(line);location.hash='bag';return true;}break;}
 }
 composeRender(focus,persistScroll);return true;
}
function composeRender(selector,keepScroll=false){
 render();const target=$(selector)||$('#composer-stage');
 if(target){if(!['BUTTON','SELECT'].includes(target.tagName))target.setAttribute('tabindex','-1');target.focus({preventScroll:true});if(!keepScroll)target.scrollIntoView({block:'nearest'});}
}
