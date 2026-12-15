/* Illustrative whole-piece preview. Every mount and stone is drawn in a single
   scene; catalogue photographs are never used as backplates. */
function configurationRender(p,d,metal){
 const cut=d.shape, id=p.base||p.id;
 const kind=p.type, style=p.style;
 const warm={
  '18k Yellow Gold':['#493320','#fff1b8','#c69652','#fff9df','#927041'],
  '18k Rose Gold':['#593027','#ffe2ca','#bb7962','#fff0e3','#864b3d'],
  '18k White Gold':['#3e4247','#f5f9fc','#a5adb0','#fff','#6b7075'],
  'Platinum':['#313740','#f0f5fe','#a0a6ae','#fff','#505863']
 }[metal]||['#313740','#f0f5fe','#a0a6ae','#fff','#505863'];
 const cuts={
  Round:{ratio:1,ring:true},Oval:{ratio:.72,ring:true},
  Princess:{ratio:1,pts:[[-1,-1],[0,-1],[1,-1],[1,0],[1,1],[0,1],[-1,1],[-1,0]]},
  Cushion:{ratio:1,power:.63},Emerald:{ratio:.67,chamfer:.26,step:true},
  Asscher:{ratio:1,chamfer:.38,step:true},Radiant:{ratio:.76,chamfer:.20},
  Baguette:{ratio:.53,chamfer:.035,step:true},
  Pear:{ratio:.76,pts:[[0,-1],[.44,-.56],[.80,-.16],[1,.30],[.92,.64],[.62,.91],[0,1],[-.62,.91],[-.92,.64],[-1,.30],[-.80,-.16],[-.44,-.56]]},
  Marquise:{ratio:.55,pts:[[0,-1],[.55,-.71],[.87,-.37],[1,0],[.87,.37],[.55,.71],[0,1],[-.55,.71],[-.87,.37],[-1,0],[-.87,-.37],[-.55,-.71]]},
  Heart:{ratio:1.04,pts:[[0,-.44],[.36,-.85],[.70,-.86],[.95,-.63],[1,-.27],[.85,.12],[.50,.52],[0,1],[-.50,.52],[-.85,.12],[-1,-.27],[-.95,-.63],[-.70,-.86],[-.36,-.85]]},
  Trillion:{ratio:1.10,pts:[[0,-1],[.46,-.40],[.83,.24],[1,.72],[.65,.86],[0,.91],[-.65,.86],[-1,.72],[-.83,.24],[-.46,-.40]]}
 };
 const round=(n)=>Array.from({length:n},(_,i)=>{const a=-Math.PI/2+2*Math.PI*i/n;return [Math.cos(a),Math.sin(a)];});
 const ring=round(16),fmt=n=>Number(n.toFixed(1));
 function profile(shape){
  const c=cuts[shape]||cuts.Round;
  const h=c.chamfer;
  const points=c.pts||(h!==undefined?[[-1+h,-1],[1-h,-1],[1,-1+h],[1,1-h],[1-h,1],[-1+h,1],[-1,1-h],[-1,-1+h]]:ring.map(pt=>pt.map(v=>Math.sign(v)*Math.abs(v)**(c.power||1))));
  return {...c,points};
 }
 function gem(cx,cy,r,shape,setting='prong',tilt=0){
  const c=profile(shape),raw=c.points;
  const map=(k)=>raw.map(([x,y])=>[cx+x*r*c.ratio*k,cy+y*r*k]);
  const out=map(1),inner=map(c.step?.49:.52),mid=map(.76);
  const coords=ps=>ps.map(([x,y])=>fmt(x)+','+fmt(y)).join(' ');
  const poly=(pts,fill,extra='')=>'<polygon points="'+coords(pts)+'" fill="'+fill+'" '+extra+'/>';
  const tones=['#ecf5fd','#8397a6','#fcfbf4','#c1ced9','#4a5b6e','#eef0f2','#a5b7c9','#fff7de'];
  let s='';
  if(setting==='halo'){
   const halo=map(1.27);
   s+=poly(map(1.46),'url(#m)','stroke="'+warm[0]+'" stroke-width="1.1" stroke-linejoin="round"');
   halo.forEach((a,i)=>{const b=halo[(i+1)%halo.length],count=Math.max(1,Math.round(Math.hypot(a[0]-b[0],a[1]-b[1])/(r*.30)));for(let j=0;j<count;j++)s+=melee(a[0]+(b[0]-a[0])*j/count,a[1]+(b[1]-a[1])*j/count,r*.115);});
  }else if(setting==='bezel')s+=poly(map(1.14),'url(#m)','stroke="'+warm[0]+'" stroke-width="1.1" stroke-linejoin="round"');
  else if(setting==='prong')s+=poly(map(1.034),'url(#m)','stroke-width="1" stroke="'+warm[4]+'" stroke-linejoin="round"');
  s+=poly(out,'url(#g)','stroke="#7a8991" stroke-width=".85" stroke-linejoin="round"');
  for(let i=0;i<out.length;i++){
   const j=(i+1)%out.length;
   if(c.step){
    s+=poly([out[i],out[j],mid[j],mid[i]],tones[(i*3+2)%8])+poly([mid[i],mid[j],inner[j],inner[i]],tones[(i*5+5)%8]);
   }else{
    s+=poly([out[i],out[j],inner[j]],tones[(i*5+2)%8])+poly([out[i],inner[j],inner[i]],tones[(i*3+5)%8]);
    s+=poly([[cx,cy],inner[j],inner[i]],tones[(i*5+3)%8]);
    s+=poly([inner[i],out[j],[cx+(inner[i][0]+inner[j][0]-2*cx)*.32,cy+(inner[i][1]+inner[j][1]-2*cy)*.32]],tones[(i*7+1)%8],'opacity=".54"');
   }
  }
  if(c.step)s+=poly(inner,'url(#g)','stroke="#f9fbfe" stroke-width=".72"');
  else s+=poly(inner,'url(#g)','opacity=".21"');
  if(setting==='prong'||setting==='halo'){
   const ends=cutProngs(shape,raw);
   for(const i of ends){const [x,y]=out[i];s+=ellipse(x,y,r*.075,r*.052,'url(#pin)','stroke="'+warm[4]+'" stroke-width=".65" transform="rotate('+fmt(Math.atan2(y-cy,x-cx)*180/Math.PI)+' '+fmt(x)+' '+fmt(y)+')"');}
  }
  return tilt?'<g transform="rotate('+tilt+' '+cx+' '+cy+')">'+s+'</g>':s;
 }
 function cutProngs(shape,raw){
  if(shape==='Princess')return [0,2,4,6];
  if(shape==='Heart')return [2,5,7,9,12];
  if(shape==='Pear')return [0,2,5,7,10];
  if(shape==='Trillion')return [0,3,7];
  return Array.from({length:4},(_,i)=>Math.floor((i+.5)*raw.length/4));
 }
 function ellipse(x,y,rx,ry,fill,extra=''){return '<ellipse cx="'+fmt(x)+'" cy="'+fmt(y)+'" rx="'+fmt(rx)+'" ry="'+fmt(ry)+'" fill="'+fill+'" '+extra+'/>';}
 function melee(x,y,r){return ellipse(x,y,r*1.14,r*1.12,'url(#pin)')+ellipse(x,y,r*.88,r*.88,'url(#d)','stroke="#9a9b91" stroke-width=".45"');}
 function stroke(path,color,weight,extra=''){return '<path d="'+path+'" fill="none" stroke="'+color+'" stroke-width="'+weight+'" stroke-linecap="round" '+extra+'/>';}
 function mount(path,w){return stroke(path,warm[0],w+2)+stroke(path,'url(#m)',w)+stroke(path,warm[1],Math.max(.8,w*.079),'opacity=".44"');}
 function chain(path,w){return stroke(path,warm[4],w*.71)+stroke(path,'url(#m)',w,'stroke-dasharray="'+w*.65+' '+w*.75+'"')+stroke(path,warm[3],Math.max(.8,w*.20),'stroke-dasharray="'+w*.74+' '+w*.66+'"');}
 const r=43*Math.max(.75,Math.min(1.22,Math.cbrt(d.carat/1.05)));
 let body='',sx=151,sy=37,shadowY=324;
 if(kind==='Ring'){
  const band='M111 258C111 222 180 194 280 194S449 222 449 258 380 322 280 322 111 295 111 258Z';
  body+=mount(band,id==='J07'?18:21);
  if(style==='Halo'||style==='Pavé'){
   for(const side of [-1,1])for(let i=0;i<8;i++){
    const distance=r+14+i*9;
    const y=258-64*Math.sqrt(1-(distance/169)**2);
    body+=melee(280+side*distance,y,5.05-i*.24);
   }
  }
  if(style==='Three-stone')for(const s of [-1,1])body+=gem(280+s*(r*.84+26),232,r*.41,'Round');
  if(style==='Eternity')for(let i=-4;i<=4;i++)body+=gem(280+i*33,226+i*i*1.53,Math.min(17,r*.42),cut);
  else body+=gem(280,211,r,cut,style==='Halo'?'halo':style==='Bezel'?'bezel':'prong');
 }else if(kind==='Earrings'){
  sx=126;shadowY=352;
  for(const x of [192,368]){
   if(style==='Hoops'){
    body+=mount('M'+x+' 160c-76 4-77 146 5 153 60-4 61-141-5-153z',id==='J10'?22:12);
    for(let i=0;i<5;i++)body+=gem(x-22-i*5,180+25*i,Math.max(8,r*.27),cut);
   }else if(style==='Drops'){
    body+=mount('M'+x+' 165q35-49 44-17 4 19-25 51l-11 26',8);
    body+=gem(x+6,251,r*.89,cut);
   }else{
    body+=ellipse(x,229,r*.94,r*.94,'url(#pin)')+gem(x,227,r*.91,cut);
   }
  }
 }else if(kind==='Necklace'){
  sx=129;shadowY=363;
  if(style==='Station'){
   body+=chain('M105 137Q158 280 280 277Q402 280 455 137',5.1);
   for(let i=-2;i<=2;i++)body+=gem(280+i*36,275-i*i*6,r*(.48-Math.abs(i)*.065),cut,'bezel');
  }else{
   body+=chain('M108 126C151 212 211 242 280 251C349 242 409 212 452 126',5.5);
   body+=ellipse(280,256,10,14,'none','stroke="url(#m)" stroke-width="6"');
   if(id==='J18')body+=mount('M258 276q-35 49 10 78 22 10 53-4-43-1-47-39-3-27 12-37',6);
   body+=gem(id==='J18'?298:280,301,r*(id==='J18'?.43:.71),cut,id==='J14'?'bezel':'prong',id==='J17'?90:0);
  }
 }else{
  sx=156;shadowY=338;
  if(style==='Cuff'){
   body+=mount('M220 287C120 282 96 238 131 211 167 176 385 173 430 211 465 240 434 278 340 287',14);
   body+=gem(220,287,r*.57,cut,'prong',65)+gem(340,287,r*.57,cut,'prong',-65);
  }else{
   const band='M104 252C104 219 191 191 280 191S456 221 456 252 369 312 280 312 104 282 104 252Z';
   if(style==='Chain'||style==='Station'||style==='Tennis')body+=chain(band,style==='Tennis'?11:6);
   else body+=mount(band,14);
   const count=style==='Tennis'?8:style==='Bangle'?2:style==='Station'?3:0;
   const spacing=style==='Station'?37:style==='Tennis'?18:35;
   for(let i=-count;i<=count;i++){
    const rr=Math.min(style==='Tennis'?11:count?18:33,r*(style==='Tennis'?.3:count?.51:.67));
    body+=gem(280+i*spacing,302-(i*i*spacing*spacing)*.0016,rr,cut,(style==='Chain'||style==='Station')?'bezel':'prong',id==='J22'?90:0);
   }
  }
 }
 const metalStops=[warm[0],warm[4],warm[1],warm[2],warm[3],warm[2],warm[0]];
 const defs='<defs><radialGradient id="bg" cx=".42" cy=".34" r=".77"><stop stop-color="#fffaf2"/><stop offset=".67" stop-color="#f7efe4"/><stop offset="1" stop-color="#eadbcc"/></radialGradient><linearGradient id="m" x1=".10" y1="0" x2=".31" y2="1">'+metalStops.map((color,i)=>'<stop offset="'+[0,.12,.25,.44,.60,.79,1][i]+'" stop-color="'+color+'"/>').join('')+'</linearGradient><radialGradient id="pin" cx=".34" cy=".26"><stop stop-color="'+warm[3]+'"/><stop offset=".31" stop-color="'+warm[1]+'"/><stop offset=".68" stop-color="'+warm[2]+'"/><stop offset="1" stop-color="'+warm[0]+'"/></radialGradient><linearGradient id="g" x2="1" y2="1"><stop stop-color="#fcfcfb"/><stop offset=".47" stop-color="#bac6d0"/><stop offset=".54" stop-color="#fff"/><stop offset="1" stop-color="#98a5af"/></linearGradient><radialGradient id="d" cx=".35" cy=".28"><stop stop-color="#fff"/><stop offset=".44" stop-color="#d1dae2"/><stop offset=".54" stop-color="#fafafa"/><stop offset="1" stop-color="#6d7b8b"/></radialGradient><radialGradient id="shadow"><stop stop-color="#342311" stop-opacity=".25"/><stop offset="1" stop-color="#342311" stop-opacity="0"/></radialGradient></defs>';
 return '<svg xmlns="http://www.w3.org/2000/svg" width="560" height="460" viewBox="0 0 560 460">'+defs+'<rect width="560" height="460" fill="url(#bg)"/>'+ellipse(280,shadowY,sx,sy,'url(#shadow)')+body+'</svg>';
}
const configurationCache=new Map();
function configurationPreview(p,d,m){
 if(!supportsDesign(p,d))return '';
 const metal=m||p.metal,key=[p.id,d.shape,d.carat,metal].join('|');
 let uri=configurationCache.get(key);
 if(!uri){
  uri='data:image/svg+xml,'+encodeURIComponent(configurationRender(p,d,metal));
  if(configurationCache.size>=48)configurationCache.delete(configurationCache.keys().next().value);
  configurationCache.set(key,uri);
 }
 const alt=(p.name+' in '+metal+' with '+d.shape+' cut; illustrative fitted preview').replace(/[&"<]/g,c=>({'&':'&amp;','"':'&quot;','<':'&lt;'}[c]));
 return '<img class="cutout finished-piece-photo configuration-render" data-cut="'+d.shape+'" src="'+uri+'" alt="'+alt+'" decoding="async">';
}
