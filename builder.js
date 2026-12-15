/* Explicit demo compatibility rules and finished-piece catalogue previews. */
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
// Additional concept mounts. Originals stay in pairingRules and keep their fitted render.
const alternateMounts={
 J01:'Emerald Princess Heart Radiant Asscher Marquise Baguette',
 J02:'Emerald Pear Princess Heart Cushion Radiant Asscher',
 J03:'Emerald Princess Heart Cushion Radiant Marquise Baguette Trillion',
 J04:'Emerald Pear Princess Heart Asscher Marquise',
 J05:'Round Oval Pear Princess Cushion Marquise',
 J06:'Emerald Heart Radiant Trillion',
 J07:'Emerald Princess Heart Cushion Radiant Asscher Baguette',
 J08:'Oval Emerald Pear Radiant Asscher Baguette',
 J09:'Oval Emerald Cushion Radiant Baguette',
 J10:'Oval Emerald Cushion Radiant Asscher Baguette',
 J11:'Round Emerald Princess Heart Cushion Radiant Marquise Baguette',
 J12:'Round Oval Emerald Pear Heart Radiant',
 J13:'Emerald Pear Princess Cushion Radiant Asscher Baguette',
 J14:'Emerald Pear Princess Heart Radiant Asscher Marquise Baguette',
 J15:'Oval Emerald Pear Heart Radiant Baguette',
 J16:'Oval Emerald Princess Cushion Radiant Asscher Marquise Trillion',
 J17:'Oval Princess Cushion Asscher Marquise',
 J18:'Oval Pear Princess Cushion Radiant Asscher Marquise Baguette',
 J19:'Emerald Pear Princess Radiant Asscher Baguette',
 J20:'Oval Emerald Cushion Radiant Baguette',
 J21:'Oval Emerald Princess Cushion Radiant Asscher Marquise Baguette',
 J22:'Round Oval Princess Cushion Asscher',
 J23:'Emerald Princess Heart Cushion Radiant Asscher Baguette Trillion',
 J24:'Round Oval Emerald Princess Cushion Marquise'
};
const builderDesigns=pairingRules.map(([id,settingPrice,maxCt,cuts])=>({
 ...jewels.find(p=>p.id===id),settingPrice,maxCt,cuts:cuts.split('|'),
 customCuts:(alternateMounts[id]||'').split(' ').filter(Boolean),
 metals:[...new Set(jewels.filter(p=>p.base===id).map(p=>p.metal))]
}));
const typeGroups={Ring:'Rings',Earrings:'Earrings',Necklace:'Necklaces',Bracelet:'Bracelets'};
const blankComposer=()=>({flow:null,stage:'start',design:null,variant:null,stone:null,metal:null,category:'',shape:'',origin:'',limit:12});
let composer=blankComposer();
const composerSessionKey='vellune-builder-v1';
function saveComposer(){
 try{sessionStorage.setItem(composerSessionKey,JSON.stringify({hash:location.hash,selection:composer}));}catch{}
}
function restoreComposer(){
 try{
  const saved=JSON.parse(sessionStorage.getItem(composerSessionKey));
  const source=saved?.selection;
  if(!source||!['diamond','jewellery'].includes(source.flow))return '';
  const listing=typeof source.variant==='string'?variantIndex.get(source.variant):null;
  const setting=listing?composerDesign(listing.base):null;
  const candidate=typeof source.stone==='string'?configuredDiamond(source.stone):null;
  const stone=candidate&&(!candidate.listing||candidate.listing===listing?.id)&&(!setting||supportsDesign(setting,candidate))?candidate:null;
  const hydrated={...blankComposer(),flow:source.flow,design:setting?.id||null,variant:listing?.id||null,metal:listing?.metal||null,stone:stone?.id||null,
   category:Object.hasOwn(typeGroups,source.category)?source.category:'',
   shape:shapes.includes(source.shape)?source.shape:'',
   origin:['Natural','Lab-grown'].includes(source.origin)?source.origin:'',
   limit:Number.isInteger(source.limit)?Math.max(12,Math.min(48,source.limit)):12};
  composer=hydrated;
  const order=composerOrder();
  composer.stage=order.includes(source.stage)&&composerCanVisit(source.stage)?source.stage:order[0];
  return typeof saved.hash==='string'?saved.hash:'';
 }catch{
  composer=blankComposer();
  return '';
 }
}
function composerDesign(id=composer.design){return builderDesigns.find(p=>p.id===id);}
function composerStone(id=composer.stone){return configuredDiamond(id);}
function composerVariant(){return variantIndex.get(composer.variant)||variantIndex.get(composer.design);}
function fitsDesign(p,d){return !!p&&!!d&&p.cuts.includes(d.shape)&&d.carat<=p.maxCt;}
function supportsDesign(p,d){return fitsDesign(p,d)||!!p&&!!d&&p.customCuts.includes(d.shape)&&d.carat<=p.maxCt;}
function hasFittedPreview(p,d,m){return supportsDesign(p,d)&&!!finishedPhotoPath(p,d,m);}
function settingQuote(p,m){return p.settingPrice+[0,4500,6500][p.metals.indexOf(m)]||0;}
function centreCount(p){return p?.type==='Earrings'?2:1;}
function composerPrice(p,d,m){return (p?settingQuote(p,m):0)+(d?d.price*centreCount(p):0);}
function composedLine(p,d,m,v){
 if(!supportsDesign(p,d)||!p.metals.includes(m)||v&&v.base!==p.id||d.listing&&d.listing!==v?.id)return null;
 const n=centreCount(p);
 return {id:v?'CX:'+v.id+':'+d.id:'C-'+p.id+'-'+d.id+'-'+p.metals.indexOf(m),name:p.name+' / '+d.name,price:composerPrice(p,d,m),
 spec:(fitsDesign(p,d)?'':'Custom-fit concept · ')+m+' · '+d.origin+' · '+(n===2?'2 × '+d.carat.toFixed(2)+' ct simulated pair · ':'')+(v?.id||p.id)+' + '+d.id};
}
function compositionParts(id){
 const exact=/^CX:(J\d{2}(?:-[1-3][1-4])?):((?:D\d{2})|(?:O-J\d{2}(?:-[1-3][1-4])?-\d{2}))$/.exec(id);
 if(exact){
  const v=variantIndex.get(exact[1]),p=v&&composerDesign(v.base),d=configuredDiamond(exact[2]);return p&&d&&composedLine(p,d,v.metal,v)?[p,d,v.metal,v]:null;
 }
 const old=/^C-(J\d{2})-(D\d{2})-([0-2])$/.exec(id);
 if(!old)return null;
 const p=composerDesign(old[1]),d=composerStone(old[2]),m=p?.metals[Number(old[3])];return p&&d&&composedLine(p,d,m)?[p,d,m]:null;
}
function storedComposition(id){const parts=compositionParts(id);return parts?composedLine(...parts):null;}
function swapListing(v){
 if(!v)return;
 composer.variant=v.id;composer.metal=v.metal;
 const d=composerStone();if(d?.listing&&d.listing!==v.id)composer.stone=null;
}
function openComposer(flow,p=null){
 composer=blankComposer();composer.flow=flow;
 if(flow==='diamond'){composer.stage=p?'setting':'diamond';composer.stone=p?.id||null;}
 else {composer.stage=p?'diamond':'setting';composer.design=p?.base||p?.id||null;composer.category=p?.type||'';if(p)swapListing(p);}
}
function composerSettings(){
 const d=composerStone();
 return d?builderDesigns.filter(p=>supportsDesign(p,d)).sort((a,b)=>Number(hasFittedPreview(b,d,b.id===composer.design?composer.metal:b.metal))-Number(hasFittedPreview(a,d,a.id===composer.design?composer.metal:a.metal))):builderDesigns;
}
function composerStones(){
 const v=composerVariant(),p=composerDesign();
 return v&&p?[...optionsForListing(v),...stones.filter(d=>supportsDesign(p,d)&&!fitsDesign(p,d))]:stones;
}
function pairPhotoNote(p,d,m){
 if(supportsDesign(p,d)&&!fitsDesign(p,d))return hasFittedPreview(p,d,m)?'Full-piece demo render for this cut and metal. Stone size and grade are illustrative; the custom mount still needs approval.':'Custom-fit concept. The references are shown separately; a fitted render and mounting approval are still needed.';
 return previewPhotographyNote(p,d,m);
}

function pairVisual(p,d,m,v){
 if(supportsDesign(p,d)&&!hasFittedPreview(p,d,m)){
  return '<div class="custom-fit-visual" aria-label="Unassembled setting and diamond references"><div>'+photo(p,'eager')+'<span>Setting reference</span></div><div>'+photo(d,'eager')+'<span>Selected '+d.shape+' diamond</span></div></div>';
 }
 if(p)return setPhoto(p,d,m,v);
 return d?'<div class="single-stone">'+photo(d,'eager')+'</div>':'<div class="single-stone visual-placeholder"><span>THE ATELIER</span><span>Choose a design or a diamond to begin.</span></div>';
}
function composePreview(){
 const p=composerDesign(),d=composerStone(),both=p&&d&&supportsDesign(p,d),pair=p&&centreCount(p)===2;
 return '<aside class="composer-preview" aria-label="Your piece"><div class="composer-picture">'+pairVisual(p,d,composer.metal,composerVariant())+'</div><div class="composer-preview-copy"><p class="eyebrow">'+(both?(hasFittedPreview(p,d,composer.metal)?'Your configured piece':'Your custom-fit concept'):'LIVE PREVIEW')+'</p><h2>'+[p?.name,d?.name].filter(Boolean).join(' / ') .replace(/^$/,'Your piece')+'</h2><p class="muted">'+(p?(composer.metal||p.metal)+' · '+typeGroups[p.type]:d?d.origin+' · '+d.colour+' colour · '+d.clarity+' clarity':'Choose either starting point.')+'</p><dl class="spec-table"><dt>Setting</dt><dd>'+(p?cash(settingQuote(p,composer.metal)):'Not selected')+'</dd><dt>'+(pair?'Diamonds (2 ×)':'Diamond')+'</dt><dd>'+(d?cash(d.price*centreCount(p)):'Not selected')+'</dd><dt><strong>Sample total</strong></dt><dd><strong>'+cash(composerPrice(p,d,composer.metal))+'</strong></dd></dl><p class="muted fineprint">'+pairPhotoNote(p,d,composer.metal)+(pair?' Both stones are included in the sample total.':'')+'</p></div></aside>';
}
function composeTile(item,kind){
 const isStone=kind==='stone',sel=(isStone?composer.stone:composer.design)===item.id;
 const d=isStone?item:composerStone(),p=isStone?composerDesign():item;
 const metal=isStone||sel?composer.metal:item.metal;
 const ready=hasFittedPreview(p,d,metal);
 const tag=p&&d?'<small class="c-fit-badge'+(!ready?' c-fit-custom':'')+'">'+(ready?'Fitted preview available':'Custom fit · preview pending')+'</small>':'';
 const pic=!isStone&&ready?setPhoto(item,d,metal):photo(item);
 return '<button data-c-'+kind+'="'+item.id+'" aria-pressed="'+sel+'" type="button" class="composer-tile">'+pic+'<span><b>'+item.name+'</b>'+tag+'<small>'+(isStone?item.origin+' · '+item.colour+' · '+item.clarity:[...new Set([...item.cuts,...item.customCuts])].join(', '))+'</small><strong>'+cash(isStone?item.price*centreCount(composerDesign()):settingQuote(item,item.metal))+(isStone&&centreCount(composerDesign())===2?' / pair':'')+'</strong></span></button>';
}
function composeCategories(options){return '<div class="c-pills" aria-label="Choose jewellery category">'+['',...Object.keys(typeGroups)].map(group=>{
 const count=group?options.filter(p=>p.type===group).length:options.length;
 return '<button type="button" data-c-category="'+group+'" aria-pressed="'+(composer.category===group)+'" '+(!count?'disabled':'')+'>'+(group?typeGroups[group]:'All settings')+' <small>'+count+'</small></button>';}).join('')+'</div>';}
function composeSettingsStage(){
 const all=composerSettings(),options=composer.category?all.filter(p=>p.type===composer.category):all;
 const group=composerDesign(),diamond=composerStone();
 const ready=diamond?options.filter(p=>hasFittedPreview(p,diamond,p.id===group?.id?composer.metal:p.metal)).length:0;
 return '<h3 id="composer-stage">Choose a jewellery setting</h3><p class="muted">'+(diamond?'Showing settings for '+diamond.name+'. Custom-fit concepts require mounting approval.':'Browse rings, earrings, necklaces and bracelets. Prices here are for the setting only.')+'</p>'+composeCategories(all)+'<p class="count">'+options.length+' '+(options.length===1?'matching setting':'matching settings')+(diamond?' · '+ready+' with fitted previews':'')+'</p><div class="composer-grid">'+((diamond?options:options.slice(0,composer.limit)).map(x=>composeTile(x,'design')).join('')||'<p class="empty">No compatible settings in this category.</p>')+'</div>'+(diamond?'':composeMore(options.length))+(group?'<div class="c-listing"><label>Metal for '+group.name+'<select id="composer-metal">'+group.metals.map(m=>'<option '+(m===composer.metal?'selected':'')+'>'+m+'</option>').join('')+'</select></label><label>Starting catalogue weight<select id="composer-listing">'+jewels.filter(v=>v.base===group.id&&v.metal===composer.metal).map(v=>'<option value="'+v.id+'" '+(v.id===composer.variant?'selected':'')+'>'+v.weight.toFixed(2)+' ct tw</option>').join('')+'</select></label></div><p class="muted fineprint">The selected diamond determines the demo configuration.</p>':'');
}
function composeMore(n){return n>composer.limit?'<div class="actions"><button class="btn alt" data-c-action="more">Show more ('+(n-composer.limit)+' remaining)</button></div>':'';}
function composeStonesStage(){
 const group=composerDesign(),all=composerStones(),opts=all.filter(d=>(!composer.shape||d.shape===composer.shape)&&(!composer.origin||d.origin===composer.origin)),cuts=shapes.filter(shape=>all.some(d=>d.shape===shape));
 return '<h3 id="composer-stage">Choose a diamond</h3><p class="muted">'+(group?'Choose a diamond for '+group.name+' (up to '+group.maxCt.toFixed(2)+' ct per stone).':'Choose any loose diamond to see the jewellery settings it can fit.')+'</p><div class="c-pills" aria-label="Choose diamond shape">'+['',...cuts].map(shape=>'<button type="button" aria-pressed="'+(composer.shape===shape)+'" data-c-shape="'+shape+'">'+(shape||'All shapes')+'</button>').join('')+'</div><label class="c-metal">Diamond origin<select id="composer-origin">'+['','Natural','Lab-grown'].map(v=>'<option value="'+v+'" '+(v===composer.origin?'selected':'')+'>'+(v||'Any origin')+'</option>').join('')+'</select></label><p class="count">'+opts.length+' '+(opts.length===1?'stone':'stones')+'</p><div class="composer-grid">'+(opts.slice(0,composer.limit).map(d=>composeTile(d,'stone')).join('')||'<p class="empty">No stones match these filters.</p>')+'</div>'+composeMore(opts.length);
}
function composeReviewStage(){
 const p=composerDesign(),d=composerStone(),v=composerVariant(),line=composedLine(p,d,composer.metal,v);
 if(!line)return '<p class="empty">Finish choosing compatible pieces before review.</p>';
 const options=composerStones(),cuts=shapes.filter(c=>options.some(x=>x.shape===c)),custom=!fitsDesign(p,d),ready=hasFittedPreview(p,d,composer.metal);
 const row=(key,item,detail,price)=>'<li data-review-part="'+key+'">'+(key==='setting'&&ready?setPhoto(p,d,composer.metal):photo(item))+'<div><strong>'+item.name+'</strong><small>'+detail+'</small><div class="atelier-review-links"><button type="button" data-c-stage="'+key+'">View</button><button type="button" data-c-remove="'+key+'" aria-label="Remove '+key+'">Remove</button></div></div><b>'+cash(price)+'</b></li>';
 const preview='<figure class="atelier-review-photo" aria-label="Configured jewellery"><div class="composer-picture">'+pairVisual(p,d,composer.metal,composerVariant())+'</div><figcaption>'+pairPhotoNote(p,d,composer.metal)+'</figcaption></figure>';
 const summary='<section class="atelier-review-summary" aria-labelledby="composer-stage"><h1 id="composer-stage">'+(custom?'Review your custom fit':p.type==='Ring'?'Your completed ring':'Your completed piece')+'</h1><p class="muted atelier-review-progress">Step 3 of 3 · '+typeGroups[p.type]+'</p><ul class="atelier-review-items">'+row('setting',p,composer.metal,settingQuote(p,composer.metal))+row('diamond',d,d.origin+' · '+d.colour+' / '+d.clarity+(centreCount(p)===2?' · Matched pair':''),d.price*centreCount(p))+'</ul><div class="c-swap"><strong>Try another cut</strong><div class="c-pills" aria-label="Try another diamond cut">'+cuts.map(c=>'<button type="button" aria-pressed="'+(d.shape===c)+'" data-c-review-shape="'+c+'">'+c+'</button>').join('')+'</div><label>Diamond option<select id="composer-review-option">'+options.map(o=>'<option value="'+o.id+'" '+(o.id===d.id?'selected':'')+'>'+o.name+' · '+o.origin+' · '+o.colour+'/'+o.clarity+' · '+cash(o.price*centreCount(p))+(fitsDesign(p,o)?'':' · Custom fit')+'</option>').join('')+'</select></label><small>'+options.length+' sample diamond options for this listing</small></div><p class="atelier-review-total"><span>Sample total</span><strong>'+cash(line.price)+'</strong></p><button type="button" class="btn atelier-review-add" data-c-action="add">'+(custom?'Save custom-fit concept to bag':'Add configured piece to bag')+'</button><p class="muted fineprint">'+(custom?(ready?'Demo estimate only. The custom mount still needs approval.':'Demo estimate only. The mount and finished preview still need approval.'):'Demo only. No payment is taken.')+'</p><button type="button" class="linkbtn" data-c-action="reset">Start over</button></section>';
 return '<div class="atelier-review">'+preview+summary+'</div>';
}
const composerIcons={
 setting:'<circle cx="12" cy="14.6" r="6.1"/><path d="m12 8.5-3.1-3.2 1.3-1.8h3.6l1.3 1.8L12 8.5z"/>',
 diamond:'<path d="m3 9 4-5h10l4 5-9 11L3 9Zm0 0h18M9 9l3 11 3-11-3-5-3 5Z"/>',
 review:'<path d="M5 5h14v15H5zM9 3h6v4H9zM8.8 13l2.1 2.1 4.4-4.5"/>'
};
function composerIcon(key){return '<span class="atelier-icon" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.45" stroke-linecap="round" stroke-linejoin="round">'+composerIcons[key]+'</svg></span>';}
function composerOrder(){return composer.flow==='diamond'?['diamond','setting','review']:['setting','diamond','review'];}
function composerCanReview(){return !!composedLine(composerDesign(),composerStone(),composer.metal,composerVariant());}
function composerCanVisit(key){
 const order=composerOrder();
 return key===order[0]||(key===order[1]&&(order[0]==='diamond'?!!composerStone():!!composerDesign()))||(key==='review'&&composerCanReview());
}
function composerStepper(){
 const p=composerDesign(),d=composerStone(),names={setting:'Setting',diamond:'Diamond',review:p?.type==='Ring'?'Your ring':'Your piece'};
 return '<nav class="atelier-stepper" aria-label="Design progress"><ol>'+composerOrder().map((key,i)=>{
  const current=key===composer.stage,enabled=composerCanVisit(key);
  const chosen=key==='setting'?p:key==='diamond'?d:null,complete=!!chosen&&!current;
  return '<li class="atelier-step-item'+(complete?' is-complete':'')+(current?' is-current':'')+'"><button type="button" data-c-stage="'+key+'" class="atelier-step" '+(current?'aria-current="step" ':'')+(!enabled?'disabled ':'')+'><span class="atelier-step-number" aria-hidden="true">'+(complete?'✓':i+1)+'</span><span class="sr-only">Step '+(i+1)+': </span><strong>'+names[key]+'</strong>'+(complete?'<span class="sr-only">, selected</span>':'')+'</button>'+(complete?'<span class="atelier-step-picked"><span class="atelier-step-detail" title="'+chosen.name+'">'+chosen.name+'</span><button type="button" class="atelier-step-link" data-c-stage="'+key+'" aria-label="View '+key+'">View</button><button type="button" class="atelier-step-link" data-c-remove="'+key+'" aria-label="Remove '+key+'">Remove</button></span>':'')+'</li>';
 }).join('')+'</ol></nav>';
}
function composerStart(){
 const entry=(key,kicker,title,detail)=>'<button type="button" data-c-flow="'+key+'" class="atelier-entry">'+composerIcon(key==='diamond'?'diamond':'setting')+'<span><small>'+kicker+'</small><strong>'+title+'</strong><span>'+detail+'</span></span><span class="atelier-entry-arrow" aria-hidden="true">→</span></button>';
 return '<div class="wrap space-bottom composer-page">'+head('The jewellery atelier','Design your piece','Choose a setting or a diamond first. We’ll show you the options that fit.')+'<div class="atelier-entries" aria-label="Choose how to start">'+entry('jewellery','FROM THE DESIGN','Start with a setting','Choose a ring, earrings, a necklace or a bracelet, then find a diamond that fits.')+entry('diamond','FROM THE STONE','Start with a diamond','Browse natural and lab-grown stones, then see the settings each stone fits.')+'</div></div>';
}
function builderPage(){
 const p=composerDesign(),d=composerStone();
 if(composer.stage==='start')return composerStart();
 if(composer.stage==='review'&&composerCanReview())return '<div class="wrap space-bottom composer-page composer-review-page">'+composerStepper()+composeReviewStage()+'</div>';
 const nextText=composer.stage==='setting'?(d?'Review your piece':'Continue to diamonds'):(p?'Review your piece':'Continue to settings');
 const canNext=composer.stage==='setting'?!!p:!!d;
 const controls='<div class="actions composer-actions"><button class="btn alt" data-c-action="back">Back</button>'+(composer.stage==='review'?'<button class="btn" data-c-action="add">Add configured piece to bag</button>':'<button class="btn" data-c-action="next" '+(!canNext?'disabled':'')+'>'+nextText+'</button>')+'<button class="linkbtn" data-c-action="reset">Start over</button></div>';
 return '<div class="wrap space-bottom composer-page">'+composerStepper()+head('The jewellery atelier','Design your piece',composer.flow==='diamond'?'Diamond-first: select a stone, then find jewellery designed to fit it.':'Jewellery-first: choose a setting, then find a diamond designed to fit it.')+'<div class="composer-layout">'+composePreview()+'<section class="panel composer-panel">'+controls+(composer.stage==='setting'?composeSettingsStage():composer.stage==='diamond'?composeStonesStage():composeReviewStage())+'</section></div></div>';
}
function composeSetStage(next){composer.stage=next;composer.shape='';composer.origin='';composer.limit=12;}
function composeEvent(b) {
 const a=b.dataset;
 if(a.cFlow||a.cOpen){const ref=a.cOpen?allProducts.find(p=>p.id===a.cOpen):null;openComposer(a.cFlow||(ref?.type==='Diamond'?'diamond':'jewellery'),ref);if(page!=='atelier')location.hash='atelier';else composeRender('#composer-stage');return true;}
 if(page!=='atelier'||!Object.keys(a).some(k=>k.startsWith('c')&&k[1]&&k[1]===k[1].toUpperCase()))return false;
 if(a.cStage){
  if(a.cStage!==composer.stage&&composerCanVisit(a.cStage)){composeSetStage(a.cStage);composeRender('[aria-current="step"].atelier-step');}
  return true;
 }
 if(a.cRemove==='setting'||a.cRemove==='diamond'){
  if(a.cRemove==='setting'){composer.design=null;composer.metal=null;composer.variant=null;composer.category='';if(composerStone()?.listing)composer.stone=null;}
  else composer.stone=null;
  composeSetStage(composerCanVisit(a.cRemove)?a.cRemove:composerOrder()[0]);
  composeRender('[aria-current="step"].atelier-step');
  return true;
 }
 let focus='#composer-stage', persistScroll=false;
 if(Object.hasOwn(a,'cCategory')){composer.category=a.cCategory;composer.limit=12;focus='[data-c-category="'+a.cCategory+'"]';persistScroll=true;}
 if(Object.hasOwn(a,'cShape')){composer.shape=a.cShape;composer.limit=12;focus='[data-c-shape="'+a.cShape+'"]';persistScroll=true;}
 if(a.cDesign){const p=composerDesign(a.cDesign);if(!p)return true;const d=composerStone();if(d&&!supportsDesign(p,d))composer.stone=null;const last=composerVariant();composer.design=p.id;swapListing(listingChoice(p,p.metals.includes(composer.metal)?composer.metal:p.metal,last?.base===p.id?last.weight:null));focus='[data-c-design="'+p.id+'"]';persistScroll=true;}
 if(a.cStone){const d=composerStone(a.cStone),p=composerDesign();if(!d)return true;if(composer.flow==='diamond'&&d.id!==composer.stone)composer.category='';if(p&&!supportsDesign(p,d)){composer.design=null;composer.metal=null;composer.variant=null;}composer.stone=d.id;focus='[data-c-stone="'+d.id+'"]';persistScroll=true;}
 if(a.cReviewShape){const cur=composerStone(),list=composerStones().filter(d=>d.shape===a.cReviewShape);
  const pick=list.sort((x,y)=>((x.origin!==cur?.origin)-(y.origin!==cur?.origin))+(Math.abs(x.carat-(cur?.carat||0))-Math.abs(y.carat-(cur?.carat||0)))*.35)[0];
  if(pick)composer.stone=pick.id;focus='[data-c-review-shape="'+a.cReviewShape+'"]';persistScroll=true;
 }
 switch(a.cAction){
 case 'more':composer.limit+=12;focus='[data-c-action="more"]';persistScroll=true;break;
 case 'reset':composer=blankComposer();focus='[data-c-flow]';break;
 case 'edit-setting':composeSetStage('setting');break;
 case 'edit-diamond':composeSetStage('diamond');break;
 case 'back':if(composer.stage==='review'){composeSetStage(composer.flow==='diamond'?'setting':'diamond');}
 else if(composer.flow==='diamond'&&composer.stage==='setting')composeSetStage('diamond');
 else if(composer.flow==='jewellery'&&composer.stage==='diamond')composeSetStage('setting');
 else{composer=blankComposer();focus='[data-c-flow]';}break;
 case 'next':{const p=composerDesign(),d=composerStone();if(composerCanReview())composeSetStage('review');else if(p)composeSetStage('diamond');else if(d)composeSetStage('setting');break;}
 case 'add':{const line=composedLine(composerDesign(),composerStone(),composer.metal,composerVariant());if(line){add(line);location.hash='bag';return true;}break;}
 }
 composeRender(focus,persistScroll);return true;
}
function composeRender(selector,keepScroll=false){
 saveComposer();
 render();const target=$(selector)||$('#composer-stage');
 if(target){if(!['BUTTON','SELECT'].includes(target.tagName))target.setAttribute('tabindex','-1');target.focus({preventScroll:true});if(!keepScroll)target.scrollIntoView({block:'nearest'});}
}
