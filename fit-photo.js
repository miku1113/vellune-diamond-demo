/* The photo is never redrawn: these are the centre-stone mounts in the existing 480×440 cutouts. */
const photoMounts={
 R01:[[241,208,151,156,0,'round']],R02:[[240,219,118,182,0,'oval']],
 R03:[[238,220,124,164,0,'step']],R04:[[241,222,132,204,0,'pear']],
 R05:[[241,200,142,133,0,'step']],R06:[[239,178,48,48,0,'round']],
 R07:[[136,217,147,149,0,'round'],[343,217,147,149,0,'round']],
 R08:[[134,229,147,209,0,'pear'],[343,229,147,209,0,'pear']],
 R09:[[82,223,47,49,0,'round'],[286,222,47,49,0,'round']],
 R10:[[176,299,94,135,0,'pear'],[301,299,94,135,0,'pear']],
 R11:[[135,219,140,139,0,'step'],[342,219,140,139,0,'step']],
 R12:[[67,227,28,42,0,'oval'],[269,226,28,42,0,'oval']],
 N01:[[247,326,70,98,0,'pear']],N02:[[235,332,76,76,0,'round']],
 N03:[[234,351,36,34,0,'round']],N04:[[241,327,77,70,0,'step']],
 N05:[[249,269,65,37,90,'step']],N06:[[262,288,40,40,0,'round']],
 N07:[[240,269,37,31,0,'round']],N08:[[239,261,33,33,0,'round']],
 N09:[[236,359,29,29,0,'round']],N10:[[240,267,35,36,0,'step']],
 N11:[[245,298,67,49,90,'oval']],N12:[[155,256,66,37,90,'pear']]
};
const gemBox={
 Round:[84,65,394,375],Oval:[133,65,346,375],Emerald:[134,65,346,375],Pear:[141,65,339,375],
 Princess:[84,67,396,374],Heart:[75,66,405,373],Cushion:[81,66,398,374],Radiant:[130,65,349,375],
 Asscher:[84,66,396,374],Marquise:[157,65,323,375],Baguette:[180,66,300,375],Trillion:[75,68,405,371]
};
const photoMetal={Platinum:'#acabb3','18k White Gold':'#bcc2cb','18k Yellow Gold':'#c89d4c','18k Rose Gold':'#cb9987'};
function mountMarkup(m,kind,color){
 const [x,y,w,h,angle,form]=m;
 // Shape the aperture like the old stone. The chain, bail, accents and rest of the photograph remain unchanged.
 const ellipse=(rx,ry)=>'<ellipse cx="'+x+'" cy="'+y+'" rx="'+rx+'" ry="'+ry+'" '+kind+'/>';
 if(form==='round'||form==='oval')return ellipse(w*.51,h*.51);
 if(form==='step')return '<rect x="'+(x-w*.51)+'" y="'+(y-h*.51)+'" width="'+w*1.02+'" height="'+h*1.02+'" rx="'+Math.min(w,h)*.14+'" '+kind+'/>';
 if(angle===90)return '<path d="M '+(x-w*.53)+' '+y+' Q '+(x-w*.08)+' '+(y-h*.69)+' '+(x+w*.29)+' '+(y-h*.43)+' Q '+(x+w*.59)+' '+y+' '+(x+w*.28)+' '+(y+h*.46)+' Q '+(x-w*.15)+' '+(y+h*.61)+' '+(x-w*.53)+' '+y+' Z" '+kind+'/>';
 return '<path d="M '+x+' '+(y-h*.52)+' C '+(x+w*.24)+' '+(y-h*.39)+' '+(x+w*.51)+' '+(y-h*.02)+' '+(x+w*.51)+' '+(y+h*.19)+' C '+(x+w*.49)+' '+(y+h*.59)+' '+(x-w*.49)+' '+(y+h*.59)+' '+(x-w*.51)+' '+(y+h*.19)+' C '+(x-w*.51)+' '+(y-h*.02)+' '+(x-w*.25)+' '+(y-h*.40)+' '+x+' '+(y-h*.52)+' Z" '+kind+'/>';
}
let mountSerial=0;
function legacySettingPhoto(p,d,m){
 const mount=photoMounts[p.image.split('/').at(-1).split('.')[0]];
 if(!d||!mount)return photo(p,'eager');
 const id='photo-mount-'+(++mountSerial),tone=photoMetal[m]||photoMetal[p.metal]||photoMetal.Platinum;
 const box=gemBox[d.shape],ogW=box[2]-box[0],ogH=box[3]-box[1],bx=(box[2]+box[0])/2,by=(box[3]+box[1])/2;
 const stoneAt=a=>{
  const [x,y,w,h,angle]=a,tall=ogW/ogH<.82,turn=tall?angle:0;
  const dW=turn?ogH:ogW,dH=turn?ogW:ogH;
  const scale=Math.min((w*1.1)/dW,(h*1.15)/dH)*Math.max(.91,Math.min(1.08,.93+Math.sqrt(d.carat)*.08));
  const aW=dW*scale,aH=dH*scale;
  // Only the diamond layer changes as a cut is selected; the setting photo never moves.
  const image='<g transform="translate('+x+' '+y+') rotate('+turn+') scale('+scale+') translate('+(-bx)+' '+(-by)+')"><image class="placed-stone" href="'+d.image+'" x="0" y="0" width="480" height="440"/></g>';
  const under=w>55&&p.style==='Bezel'?'<ellipse cx="'+x+'" cy="'+y+'" rx="'+(aW/2+2)+'" ry="'+(aH/2+2)+'" fill="none" stroke="'+tone+'" stroke-width="2.5"/>':'';
  return under+image;
 };
 return '<svg class="composer-visual setting-photo-visual" role="img" aria-label="'+p.name+' setting with '+d.name+'" viewBox="0 0 480 440"><defs><mask id="'+id+'" maskUnits="userSpaceOnUse" x="0" y="0" width="480" height="440" style="mask-type:luminance"><rect width="480" height="440" fill="white"/>'+mount.map(a=>mountMarkup(a,'fill="black"')).join('')+'</mask></defs><image class="setting-photo" href="'+p.image+'" width="480" height="440" mask="url(#'+id+')"/>'+mount.map(stoneAt).join('')+'</svg>';
}

/* Whole-piece concept renders. Never claim these represent a specific graded stone. */
const finishedPieceRenders=new Map([
 ['J16|18k Yellow Gold|Pear','assets/finished/heartline-yellow-pear.webp'],
 ['J16|18k Yellow Gold|Round','assets/finished/heartline-yellow-round.webp'],
 ['J16|18k Yellow Gold|Heart','assets/finished/heartline-yellow-heart.webp']
]);
function finishedPhotoPath(p,d,m){
 return p&&d?finishedPieceRenders.get([p.id,m,d.shape].join('|'))||'':'';
}
function setPhoto(p,d,m){
 const path=finishedPhotoPath(p,d,m);
 if(!path)return legacySettingPhoto(p,d,m);
 const alt=(p.name+' in '+m+' with a '+d.shape+' cut, complete demo render').replace(/[&"<]/g,c=>({'&':'&amp;','"':'&quot;','<':'&lt;'}[c]));
 return '<img class="cutout finished-piece-photo" src="'+path+'" alt="'+alt+'" decoding="async">';
}
function previewPhotographyNote(p,d,m){
 if(finishedPhotoPath(p,d,m))return 'Full-piece demo render for this cut and metal. Stone size and grade are illustrative.';
 return 'Illustrative preview. Not to scale.'+(p&&m&&m!==p.metal?' Photo shows the '+p.metal+' reference finish.':'');
}
