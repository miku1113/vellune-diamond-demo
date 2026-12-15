/* Whole-piece illustrative renders, matched to the setting, finish and cut.
   If there is no exact render, use the original reference unmodified. */
const finishedPieceRenders=new Map([
 ['J16|18k Yellow Gold|Pear','assets/finished/heartline-yellow-pear.webp'],
 ['J16|18k Yellow Gold|Round','assets/finished/heartline-yellow-round.webp'],
 ['J16|18k Yellow Gold|Heart','assets/finished/heartline-yellow-heart.webp'],
 ['J24|Platinum|Pear','assets/finished/open-cuff-platinum-pear.webp'],
 ['J24|Platinum|Trillion','assets/finished/open-cuff-platinum-trillion.webp'],
 ['J24|Platinum|Heart','assets/finished/open-cuff-platinum-heart.webp'],
 ['J24|18k Yellow Gold|Pear','assets/finished/open-cuff-yellow-pear.webp'],
 ['J24|18k Yellow Gold|Trillion','assets/finished/open-cuff-yellow-trillion.webp'],
 ['J24|18k Yellow Gold|Heart','assets/finished/open-cuff-yellow-heart.webp'],
 ['J24|18k White Gold|Pear','assets/finished/open-cuff-white-pear.webp'],
 ['J24|18k White Gold|Trillion','assets/finished/open-cuff-white-trillion.webp'],
 ['J24|18k White Gold|Heart','assets/finished/open-cuff-white-heart.webp']
]);
function finishedPhotoPath(p,d,m){
 return p&&d?finishedPieceRenders.get([p.base||p.id,m||p.metal,d.shape].join('|'))||'':'';
}
function setPhoto(p,d,m){
 const path=finishedPhotoPath(p,d,m);
 if(!path)return photo(p,'eager');
 const alt=(p.name+' in '+(m||p.metal)+', '+d.shape+' cut, full jewellery render').replace(/[&"<]/g,c=>({'&':'&amp;','"':'&quot;','<':'&lt;'}[c]));
 return '<img class="cutout finished-piece-photo" src="'+path+'" alt="'+alt+'" decoding="async">';
}
function previewPhotographyNote(p,d,m){
 if(finishedPhotoPath(p,d,m))return 'Full-piece demo render for this cut and metal. Stone size and grade are illustrative.';
 if(!p)return 'Illustrative preview. Not to scale.';
 const finish=p.refMetal||p.metal;
 return (d?'Original jewellery reference. A finished image for this combination isn’t available yet.':'Original jewellery reference.')+(m&&m!==finish?' The reference shows '+finish+'.':'');
}
