/* Keep GitHub Pages independent from separately cached script files.
   Edit the source modules, then run: node scripts/build-storefront.cjs */
'use strict';
const fs=require('fs'), vm=require('vm'), path=require('path');
process.chdir(path.resolve(__dirname,'..'));
const load=name=>fs.readFileSync(name,'utf8').trimEnd();
const data=vm.runInNewContext(load('catalog-data.js')+'\n;({stones,jewels,shapes})');
const escapeHTML=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const cash=n=>new Intl.NumberFormat('en-IN',{style:'currency',currency:'INR',maximumFractionDigits:0}).format(n);
const names={Ring:'Rings',Earrings:'Earrings',Necklace:'Necklaces',Bracelet:'Bracelets'};
const pill=(id,title)=>'<a href="#'+id+'">'+escapeHTML(title)+'</a>';
const card=p=>'<article class="card product-card"><div class="media-frame"><a class="product-photo" href="./?load=22#product/'+p.id+'"><img class="cutout" loading="lazy" width="480" height="440" src="'+p.image+'" alt="'+escapeHTML(p.name)+'"></a></div><div class="body"><h3><a href="./?load=22#product/'+p.id+'">'+escapeHTML(p.name)+'</a></h3><p class="product-meta">'+escapeHTML(p.type==='Diamond'?p.origin+' · '+p.colour+' · '+p.clarity:p.metal+' · '+p.style)+'</p><b class="price">'+cash(p.price)+'</b></div></article>';
const group=(key,title,items)=>'<section id="'+key+'" class="design-section"><h2>'+escapeHTML(title)+'</h2><div class="grid catalogue-grid">'+items.map(card).join('')+'</div></section>';
const diamonds=data.shapes.map(shape=>group('diamond-'+shape,shape+' diamonds',data.stones.filter(s=>s.shape===shape))).join('');
const jewellery=Object.entries(names).map(([type,title])=>group('jewellery-'+type,title,data.jewels.filter(p=>p.id===p.base&&p.type===type))).join('');
fs.writeFileSync('catalogue.html',`<!doctype html><html lang="en-IN"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex,nofollow"><title>Vellune Basic Catalogue</title><link rel="stylesheet" href="styles.css"><link rel="stylesheet" href="concepts.css?v=19"><link rel="stylesheet" href="catalog.css?v=20"><style>
.basic-links{display:flex;flex-wrap:wrap;gap:6px;margin:10px 0 18px}.basic-links a{padding:6px 10px;border:1px solid var(--edge);background:var(--surface)}.basic-links a:hover{text-decoration:underline}.basic-catalogue h2{margin-bottom:14px}.basic-catalogue section{scroll-margin-top:12px}.basic-catalogue .design-section{padding:28px 0}.basic-brand{padding:18px 5%;border-bottom:1px solid var(--edge);background:var(--nav)}
</style></head><body><div class="basic-brand"><a class="wordmark" href="./?load=22#home">VELLUNE<span>DIAMOND ATELIER</span></a></div><main class="wrap space-bottom basic-catalogue"><section class="pagehead"><p class="eyebrow">BASIC CATALOGUE</p><h1>Explore diamonds &amp; jewellery</h1><p class="lead">Browse sample designs and prices without JavaScript. To configure a piece or use advanced filters, open the interactive storefront.</p><p><a class="btn alt" href="./?load=22#home">Open interactive storefront</a></p></section><nav class="basic-links" aria-label="Diamond shapes">${data.shapes.map(s=>pill('diamond-'+s,s)).join('')}</nav><nav class="basic-links" aria-label="Jewellery categories">${Object.entries(names).map(([k,v])=>pill('jewellery-'+k,v)).join('')}</nav>${diamonds}${jewellery}</main><footer><p>Vellune is a demo. Sample prices and images are illustrative.</p></footer></body></html>\n`);
const modules=['catalog-data.js','fit-photo.js','configuration-options.js','configuration-render.js','builder.js','app.js','header.js'];
const code=modules.map(name=>'/* Source: '+name+' */\n'+load(name)+'\n;').join('\n');
const helper=`'use strict';
{
 const fallback=document.getElementById('basic-catalogue-link');
 const [section,slug]=location.hash.slice(1).split('/');
 if(fallback&&/^[A-Za-z]+$/.test(slug||'')&&(section==='diamonds'||section==='jewellery')){
  fallback.href='catalogue.html#'+(section==='diamonds'?'diamond-':'jewellery-')+slug;
 }
}
`;
const program='(function(){\n"use strict";\ntry{\n'+code+'\n}catch(error){\n console.error("Vellune startup could not complete.", error);\n}\n})();';
new vm.Script(helper);new vm.Script(program);
let shell=fs.readFileSync('index.html','utf8');
shell=shell.replace(/\s*<!-- BEGIN STOREFRONT BUILD -->[\s\S]*?<!-- END STOREFRONT BUILD -->\s*(?=<\/body>)/,'');
shell=shell.replace(/<script\s+defer\s+src="(?:catalog-data|fit-photo|configuration-options|configuration-render|builder|app|header)\.js[^"]*"><\/script>/g,'');
const payload='\n<!-- BEGIN STOREFRONT BUILD -->\n<script>'+helper+'</script>\n<script>'+program.replace(/<\/script/gi,'<\\/script')+'</script>\n<!-- END STOREFRONT BUILD -->\n';
if(!shell.includes('</body>'))throw Error('Missing document body');
fs.writeFileSync('index.html',shell.replace('</body>',()=>payload+'</body>'));
