const assert=require('node:assert/strict');
const fs=require('node:fs'),vm=require('node:vm');
process.chdir(require('node:path').resolve(__dirname,'..'));
const sources=['catalog-data.js','fit-photo.js','configuration-options.js','configuration-render.js','builder.js'];
const matrix=vm.runInNewContext(sources.map(x=>fs.readFileSync(x,'utf8')).join('\n')+`
(()=>{
 let good=0,photo=0,illustrated=0,excluded=0;
 const counts={};
 for(const v of jewels){
  const p=composerDesign(v.base);
  for(const d of [...stones,...optionsForListing(v)]){
   const compatible=supportsDesign(p,d),markup=fittedPreview(p,d,v.metal);
   if(!compatible){if(markup)throw Error('Unsupported combination got preview');excluded++;continue;}
   good++;counts[p.id]=(counts[p.id]||0)+1;
   if(!markup.includes(d.shape))throw Error('Selected cut missing from preview for '+p.id+' '+d.id);
   if(hasFittedPreview(p,d,v.metal)){
    if(!hasFile(finishedPhotoPath(p,d,v.metal)))throw Error('Registered render is missing');
    photo++;
   }
   else {if(!markup.includes('data:image/svg+xml,'))throw Error('Illustration missing');illustrated++;}
  }
 }
 return {good,photo,illustrated,excluded,designs:Object.keys(counts).length};
})()`,{hasFile:fs.existsSync});
assert.equal(matrix.designs,24);assert.ok(matrix.photo>0&&matrix.illustrated>0&&matrix.excluded>0);console.log('Matrix:',matrix);
