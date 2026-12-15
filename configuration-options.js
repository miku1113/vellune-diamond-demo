/* Demo only: catalogue SKUs expose 24 sample stone options each. No additional supplier stock is implied. */
const diamondOptionCount=24;
const variantIndex=new Map(jewels.map(v=>[v.id,v]));
const standardDiamondIndex=new Map(stones.map(d=>[d.id,d]));
const optionsCache=new Map();
function optionsForListing(v){
 if(!v)return [];
 const cached=optionsCache.get(v.id);if(cached)return cached;
 const p=composerDesign(v.base);if(!p)return [];
 const standard=stones.filter(d=>fitsDesign(p,d));
 const seed=[...v.id].reduce((x,ch,i)=>x+(i+5)*ch.charCodeAt(0),0);
 const generated=[];
 for(let i=0;i<diamondOptionCount-standard.length;i++){
  const shape=p.cuts[(i+seed)%p.cuts.length], origin=(i+seed)%3===0?'Natural':'Lab-grown';
  const limit=p.maxCt, centre=v.weight/centreCount(p);
  const carat=Number(Math.max(.18,Math.min(limit,centre+(i%6-1)*.045+((seed+i)%9)*.007)).toFixed(2));
  const colour=['D','E','F','G','H'][(seed+i)%5],clarity=['VVS2','VS1','VS2','SI1'][(seed+2*i+Math.floor(i/4))%4];
  const cut=i%3?'Excellent':'Very good',price=Math.round((origin==='Natural'?99000:28500)*carat**1.5/250)*250+((i+seed)%6)*250;
  generated.push({id:'O-'+v.id+'-'+String(i+1).padStart(2,'0'),listing:v.id,shape,origin,carat,colour,clarity,cut,price,name:carat.toFixed(2)+' ct '+shape,type:'Diamond',image:shapeAsset(shape)});
 }
 const all=[...standard,...generated], byCut=p.cuts.map(c=>all.filter(d=>d.shape===c));
 const mixed=[];
 while(byCut.some(a=>a.length))byCut.forEach(a=>{if(a.length)mixed.push(a.shift());});
 optionsCache.set(v.id,mixed);
 return mixed;
}
function configuredDiamond(id){
 if(standardDiamondIndex.has(id))return standardDiamondIndex.get(id);
 if(typeof id!=='string')return;
 const r=/^O-(J\d{2}(?:-[1-3][1-4])?)-\d{2}$/.exec(id);
 if(r)return optionsForListing(variantIndex.get(r[1])).find(d=>d.id===id);
}
function listingChoice(p,metal,weight){
 return jewels.find(v=>v.base===p.id&&v.metal===metal&&v.weight===weight)||
 jewels.find(v=>v.base===p.id&&v.metal===metal)||variantIndex.get(p.id);
}
