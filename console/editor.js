// Text editor for files in the web directory.
let originalText='', fileVersion='', editing=false, loadedFile=false, useCRLF=false;
function updateLines(){
  const count=$('fileContent').value.split('\n').length;
  $('lineNumbers').textContent=Array.from({length:Math.min(count,50000)},(_,i)=>i+1).join('\n');
}
function dirty(){return editing && $('fileContent').value!==originalText}
function setEditing(on){
  editing=on;
  $('fileContent').readOnly=!on;
  $('editFile').hidden=on || !loadedFile;
  $('saveFile').hidden=!on;
  $('cancelEdit').hidden=!on;
  $('rawFile').disabled=!loadedFile;
  $('downloadFile').disabled=!loadedFile;
  if(on)$('fileContent').focus();
}
async function openFile(){
  current=fileMode.split('/').slice(0,-1).join('/');
  renderCrumbs();
  $('activityBar').hidden=true;
  $('fileTable').hidden=true;
  $('addMenu').hidden=true;
  $('editorPanel').hidden=false;
  $('editorName').textContent=fileMode.split('/').pop();
  try{
    const data=await request('/api/file?path='+encodeURIComponent(fileMode));
    useCRLF=data.content.includes('\r\n');
    $('fileContent').value=data.content;
    originalText=$('fileContent').value;
    fileVersion=data.modifiedAt;loadedFile=true;
    $('editorHint').textContent='Text file · UTF-8';
    updateLines();setEditing(false);
    if(new URLSearchParams(location.search).get('edit')==='1')setEditing(true);
  }catch(e){
    $('editorHint').textContent=e.message+' · Only UTF-8 text files up to 2 MB are supported';
    $('fileContent').hidden=true;$('lineNumbers').hidden=true;
    $('editFile').disabled=true;$('rawFile').disabled=true;
    $('downloadFile').onclick=()=>{
      const a=document.createElement('a');a.href=webUrl(fileMode);a.download=fileMode.split('/').pop();a.click();
    };
  }
}
function fileBlob(){return new Blob([originalText],{type:'text/plain;charset=utf-8'})}
$('editFile').onclick=()=>setEditing(true);
$('cancelEdit').onclick=()=>{
  if(dirty() && !confirm('Discard unsaved changes?'))return;
  $('fileContent').value=originalText;updateLines();setEditing(false);
};
$('saveFile').onclick=safe(async()=>{
  const content=$('fileContent').value;
  $('saveFile').disabled=true;
  try{
    const result=await request('/api/file',{path:fileMode,content:useCRLF ? content.replace(/\n/g,'\r\n') : content,modifiedAt:fileVersion});
    fileVersion=result.modifiedAt;originalText=content;setEditing(false);message('File saved');
  }finally{$('saveFile').disabled=false}
});
$('rawFile').onclick=()=>{
  const url=URL.createObjectURL(fileBlob());
  window.open(url,'_blank','noopener');setTimeout(()=>URL.revokeObjectURL(url),60000);
};
$('downloadFile').onclick=()=>{
  const url=URL.createObjectURL(fileBlob());
  const a=document.createElement('a');a.href=url;a.download=fileMode.split('/').pop();a.click();
  setTimeout(()=>URL.revokeObjectURL(url),1000);
};
$('fileContent').addEventListener('input',updateLines);
$('fileContent').addEventListener('scroll',()=>{$('lineNumbers').scrollTop=$('fileContent').scrollTop});
$('fileContent').addEventListener('keydown',e=>{
  if(editing && e.key==='Tab'){
    e.preventDefault();const t=$('fileContent');t.setRangeText('  ',t.selectionStart,t.selectionEnd,'end');updateLines();
  }
});
window.addEventListener('keydown',e=>{
  if(fileMode && editing && (e.ctrlKey || e.metaKey) && e.key.toLowerCase()==='s'){e.preventDefault();$('saveFile').click()}
});
window.addEventListener('beforeunload',e=>{if(dirty()){e.preventDefault();e.returnValue=''}});
if(fileMode)safe(openFile)();
