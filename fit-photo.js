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
 ['J24|18k White Gold|Heart','assets/finished/open-cuff-white-heart.webp'],
 // BEGIN APPROVED BATCH
 ['J01|Platinum|Cushion','assets/finished/j01-platinum-cushion.webp'],
 ['J01|Platinum|Oval','assets/finished/j01-platinum-oval.webp'],
 ['J01|Platinum|Pear','assets/finished/j01-platinum-pear.webp'],
 ['J01|Platinum|Round','assets/finished/j01-platinum-round.webp'],
 ['J01|18k White Gold|Cushion','assets/finished/j01-white-cushion.webp'],
 ['J01|18k White Gold|Oval','assets/finished/j01-white-oval.webp'],
 ['J01|18k White Gold|Pear','assets/finished/j01-white-pear.webp'],
 ['J01|18k White Gold|Round','assets/finished/j01-white-round.webp'],
 ['J01|18k Yellow Gold|Cushion','assets/finished/j01-yellow-cushion.webp'],
 ['J01|18k Yellow Gold|Oval','assets/finished/j01-yellow-oval.webp'],
 ['J01|18k Yellow Gold|Pear','assets/finished/j01-yellow-pear.webp'],
 ['J01|18k Yellow Gold|Round','assets/finished/j01-yellow-round.webp'],
 ['J02|Platinum|Oval','assets/finished/j02-platinum-oval.webp'],
 ['J02|Platinum|Round','assets/finished/j02-platinum-round.webp'],
 ['J02|18k White Gold|Oval','assets/finished/j02-white-oval.webp'],
 ['J02|18k White Gold|Round','assets/finished/j02-white-round.webp'],
 ['J02|18k Yellow Gold|Oval','assets/finished/j02-yellow-oval.webp'],
 ['J02|18k Yellow Gold|Round','assets/finished/j02-yellow-round.webp'],
 ['J03|Platinum|Oval','assets/finished/j03-platinum-oval.webp'],
 ['J03|Platinum|Pear','assets/finished/j03-platinum-pear.webp'],
 ['J03|Platinum|Round','assets/finished/j03-platinum-round.webp'],
 ['J03|18k White Gold|Oval','assets/finished/j03-white-oval.webp'],
 ['J03|18k White Gold|Pear','assets/finished/j03-white-pear.webp'],
 ['J03|18k White Gold|Round','assets/finished/j03-white-round.webp'],
 ['J03|18k Yellow Gold|Oval','assets/finished/j03-yellow-oval.webp'],
 ['J03|18k Yellow Gold|Pear','assets/finished/j03-yellow-pear.webp'],
 ['J03|18k Yellow Gold|Round','assets/finished/j03-yellow-round.webp'],
 ['J04|Platinum|Cushion','assets/finished/j04-platinum-cushion.webp'],
 ['J04|Platinum|Oval','assets/finished/j04-platinum-oval.webp'],
 ['J04|Platinum|Radiant','assets/finished/j04-platinum-radiant.webp'],
 ['J04|Platinum|Round','assets/finished/j04-platinum-round.webp'],
 ['J04|18k White Gold|Cushion','assets/finished/j04-white-cushion.webp'],
 ['J04|18k White Gold|Oval','assets/finished/j04-white-oval.webp'],
 ['J04|18k White Gold|Radiant','assets/finished/j04-white-radiant.webp'],
 ['J04|18k White Gold|Round','assets/finished/j04-white-round.webp'],
 ['J04|18k Yellow Gold|Cushion','assets/finished/j04-yellow-cushion.webp'],
 ['J04|18k Yellow Gold|Oval','assets/finished/j04-yellow-oval.webp'],
 ['J04|18k Yellow Gold|Radiant','assets/finished/j04-yellow-radiant.webp'],
 ['J04|18k Yellow Gold|Round','assets/finished/j04-yellow-round.webp'],
 ['J05|Platinum|Asscher','assets/finished/j05-platinum-asscher.webp'],
 ['J05|Platinum|Baguette','assets/finished/j05-platinum-baguette.webp'],
 ['J05|Platinum|Emerald','assets/finished/j05-platinum-emerald.webp'],
 ['J05|Platinum|Radiant','assets/finished/j05-platinum-radiant.webp'],
 ['J05|18k White Gold|Asscher','assets/finished/j05-white-asscher.webp'],
 ['J05|18k White Gold|Baguette','assets/finished/j05-white-baguette.webp'],
 ['J05|18k White Gold|Emerald','assets/finished/j05-white-emerald.webp'],
 ['J05|18k White Gold|Radiant','assets/finished/j05-white-radiant.webp'],
 ['J05|18k Yellow Gold|Asscher','assets/finished/j05-yellow-asscher.webp'],
 ['J05|18k Yellow Gold|Baguette','assets/finished/j05-yellow-baguette.webp'],
 ['J05|18k Yellow Gold|Emerald','assets/finished/j05-yellow-emerald.webp'],
 ['J05|18k Yellow Gold|Radiant','assets/finished/j05-yellow-radiant.webp'],
 ['J09|Platinum|Asscher','assets/finished/j09-platinum-asscher.webp'],
 ['J09|Platinum|Princess','assets/finished/j09-platinum-princess.webp'],
 ['J09|Platinum|Round','assets/finished/j09-platinum-round.webp'],
 ['J09|18k White Gold|Asscher','assets/finished/j09-white-asscher.webp'],
 ['J09|18k White Gold|Princess','assets/finished/j09-white-princess.webp'],
 ['J09|18k White Gold|Round','assets/finished/j09-white-round.webp'],
 ['J09|18k Yellow Gold|Asscher','assets/finished/j09-yellow-asscher.webp'],
 ['J09|18k Yellow Gold|Princess','assets/finished/j09-yellow-princess.webp'],
 ['J09|18k Yellow Gold|Round','assets/finished/j09-yellow-round.webp'],
 ['J13|Platinum|Marquise','assets/finished/j13-platinum-marquise.webp'],
 ['J13|Platinum|Oval','assets/finished/j13-platinum-oval.webp'],
 ['J13|Platinum|Round','assets/finished/j13-platinum-round.webp'],
 ['J13|18k White Gold|Marquise','assets/finished/j13-white-marquise.webp'],
 ['J13|18k White Gold|Oval','assets/finished/j13-white-oval.webp'],
 ['J13|18k White Gold|Round','assets/finished/j13-white-round.webp'],
 ['J13|18k Yellow Gold|Marquise','assets/finished/j13-yellow-marquise.webp'],
 ['J13|18k Yellow Gold|Oval','assets/finished/j13-yellow-oval.webp'],
 ['J13|18k Yellow Gold|Round','assets/finished/j13-yellow-round.webp']
 // END APPROVED BATCH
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
