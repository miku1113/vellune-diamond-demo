/* Illustrative client-review inventory. No supplier, live stock or grading reports. */
const shapes=['Round','Oval','Emerald','Pear','Princess','Heart','Cushion','Radiant','Asscher','Marquise','Baguette','Trillion'];
const shapeAsset=shape=>'assets/catalog/D'+String(shapes.indexOf(shape)+1).padStart(2,'0')+'.webp';
const starterStones=[
 ['D01','Round','Lab-grown',1.08,'D','VS1','Excellent',38500],['D02','Oval','Lab-grown',1.42,'E','VS1','Excellent',49700],
 ['D03','Emerald','Natural',1.11,'G','VS2','Very good',146000],['D04','Pear','Lab-grown',1.28,'F','VVS2','Excellent',44200],
 ['D05','Princess','Natural',.91,'F','VS2','Excellent',106000],['D06','Heart','Lab-grown',1.20,'E','VS2','Very good',41000],
 ['D07','Round','Natural',.75,'H','SI1','Very good',77500],['D08','Oval','Natural',1.03,'F','VVS2','Excellent',138000],
 ['D09','Emerald','Lab-grown',1.52,'D','VVS2','Excellent',61500],['D10','Pear','Natural',.92,'G','VS1','Excellent',117000]
];
let serialStone=11;
const stoneRows=[...starterStones];
for(let k=0;k<4;k++)shapes.forEach((shape,i)=>{
 if(stoneRows.filter(d=>d[1]===shape).length>=4)return;
 const origin=stoneRows.filter(d=>d[1]===shape&&d[2]==='Lab-grown').length<2&&(k%2===0||stoneRows.filter(d=>d[1]===shape&&d[2]==='Natural').length>=2)?'Lab-grown':'Natural';
 const ct=Number(([.68,.95,1.36,1.82][k]+(((i*7+k*3)%12)*.03)).toFixed(2));
 const grade=['D','E','F','G','H'][(i+k)%5], clarity=['VVS2','VS1','VS2','SI1'][(i+2*k)%4];
 const price=Math.round((origin==='Natural'?92500:25500)*ct**1.55/500)*500+(i%3)*500;
 stoneRows.push(['D'+String(serialStone++).padStart(2,'0'),shape,origin,ct,grade,clarity,k%2?'Excellent':'Very good',price]);
});
const stones=stoneRows.map(([id,shape,origin,carat,colour,clarity,cut,price])=>({id,shape,origin,carat,colour,clarity,cut,price,name:carat.toFixed(2)+' ct '+shape,type:'Diamond',image:shapeAsset(shape)}));
const metalOptions=['Platinum','18k Yellow Gold','18k White Gold','18k Rose Gold'];
const jewelleryDesigns=[
 ['J01','Arc Solitaire','Ring','Platinum',66500,'Round','Solitaire','A single round centre stone over a tapering polished band.','R01'],
 ['J02','Lightfall Studs','Earrings','18k White Gold',42000,'Round','Studs','Two brilliant-cut stones in a matched, low-profile pair.','R07'],
 ['J03','Gilded Drop','Necklace','18k Yellow Gold',46500,'Pear','Pendant','A pear-shaped drop on a fine chain, designed to sit close to the collarbone.','N01'],
 ['J04','Afterglow Halo','Ring','18k Yellow Gold',77500,'Oval','Halo','An oval centre surrounded by a close halo of small stones.','R02'],
 ['J05','Quiet Line','Ring','18k White Gold',89500,'Emerald','Pavé','An elongated step-cut centre set above a fine pavé band.','R03'],
 ['J06','Twin Pears','Earrings','18k Yellow Gold',61500,'Pear','Studs','A matching pair of pear cuts, with the points set to face up.','R08'],
 ['J07','The Fine Bezel','Ring','18k Yellow Gold',57000,'Pear','Bezel','A slim polished rim follows the tapered outline of the stone.','R04'],
 ['J08','Rose Trilogy','Ring','18k Rose Gold',73500,'Cushion','Three-stone','A soft square centre with smaller stones on each shoulder.','R05'],
 ['J09','Orbit Band','Ring','Platinum',63500,'Round','Eternity','A full circle of closely spaced stones on a smooth band.','R06'],
 ['J10','Petite Huggies','Earrings','18k Yellow Gold',36000,'Round','Hoops','Small hoops that sit close to the lobe, with stones across the front.','R09'],
 ['J11','Rainlight Drops','Earrings','18k White Gold',68000,'Pear','Drops','A pair of pear drops suspended on fine, understated fittings.','R10'],
 ['J12','Square Light','Earrings','18k White Gold',49500,'Princess','Studs','Princess-cut studs with a clean, square outline.','R11'],
 ['J13','The Fine Oval','Earrings','18k Yellow Gold',52000,'Round','Hoops','Elongated hoops with a narrow line of small diamonds.','R12'],
 ['J14','Round Bezel Chain','Necklace','18k White Gold',39000,'Round','Pendant','A simple round bezel suspended from a fine white-metal chain.','N02'],
 ['J15','Five Lights','Necklace','18k Rose Gold',46500,'Round','Station','Five small stones form a compact row across the neckline.','N03'],
 ['J16','Heartline','Necklace','18k Yellow Gold',45500,'Heart','Pendant','A small heart drop paired with a delicate chain.','N04'],
 ['J17','The Baguette Line','Necklace','18k White Gold',52500,'Baguette','Pendant','A single step-cut bar, balanced on a minimal chain.','N05'],
 ['J18','Crescent & Stone','Necklace','18k Yellow Gold',37500,'Round','Pendant','A tiny round stone alongside a slender polished crescent.','N06'],
 ['J19','First Light Tennis','Bracelet','18k White Gold',78000,'Round','Tennis','A line of matched round stones in an articulated bracelet.','N07'],
 ['J20','Five-Stone Bangle','Bracelet','18k Yellow Gold',61500,'Round','Bangle','Five diamonds sit along the face of a slim oval bangle.','N08'],
 ['J21','Rose Station','Bracelet','18k Rose Gold',42000,'Round','Station','Small round stones spaced along a fine rose-metal chain.','N09'],
 ['J22','Step-Cut Tennis','Bracelet','18k White Gold',86500,'Baguette','Tennis','A continuous line of rectangular step-cut stones.','N10'],
 ['J23','Oval on a Chain','Bracelet','18k Yellow Gold',43500,'Oval','Chain','A single oval bezel sits at the centre of a delicate bracelet.','N11'],
 ['J24','Open Pear Cuff','Bracelet','Platinum',69500,'Pear','Cuff','Two pear-shaped stones face one another at the ends of an open cuff.','N12']
];
const weights={Ring:[.50,.75,1.00,1.50],Earrings:[.30,.50,.75,1.00],Necklace:[.25,.50,.75,1.00],Bracelet:[.50,1.00,1.50,2.00]};
const groups=jewelleryDesigns.map(([id,name,type,baseMetal,basePrice,shape,style,description,asset])=>{
 const metals=[baseMetal,...metalOptions.filter(m=>m!==baseMetal)].slice(0,3);
 return metals.flatMap((metal,mi)=>weights[type].map((weight,wi)=>({
  id:mi||wi?id+'-'+(mi+1)+(wi+1):id,base:id,name,type,metal,weight,shape,style,description,
  image:'assets/catalog/'+asset+'.webp',refMetal:baseMetal,
  price:basePrice+([0,8500,16500,29500][wi])+([0,5500,7500][mi])
 })));
});
const jewels=Array.from({length:12},(_,i)=>groups.map(g=>g[i])).flat();
