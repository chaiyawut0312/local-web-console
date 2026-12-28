const $ = id => document.getElementById(id);
const webPath = window.CONSOLE_CONFIG.webPath;
const webLabel = webPath.slice(1);
$('openWebsite').href = webPath + '/';

const fileMode = new URLSearchParams(location.search).get('file');
let current = '', logs = [];
async function request(url, body) {
  const options = body ? {method:'POST', ...(body instanceof FormData ? {body} : {headers:{'Content-Type':'application/json'},body:JSON.stringify(body)})} : {};
  const res = await fetch(url, options);
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || 'Request failed');
  return data;
}
let messageTimer;
function message(s){
  const toast=$('message');
  clearTimeout(messageTimer);
  toast.textContent=s;
  toast.classList.toggle('visible',Boolean(s));
  if(s && !s.startsWith('Uploading')){
    messageTimer=setTimeout(()=>toast.classList.remove('visible'),4000);
  }
}
function safe(fn){return async () => {try {await fn()} catch(e){message(e.message)}}}
function button(label, fn, className=''){
  const b=document.createElement('button');b.textContent=label;b.className=className;b.onclick=safe(fn);return b;
}
function icon(name,extra=''){
  const element=document.createElement('i');
  element.className='fa fa-'+(name==='file'?'file-o':name)+' icon '+extra;
  element.setAttribute('aria-hidden','true');
  return element;
}
function arrowIcon(expanded){
  const element=document.createElement('i');
  element.className=expanded ? 'fa fa-angle-down' : 'fa fa-angle-right';
  element.setAttribute('aria-hidden','true');
  return element;
}
function join(a,b){return a ? a+'/'+b : b}
function webUrl(p){return webPath+'/'+p.split('/').filter(Boolean).map(encodeURIComponent).join('/')}
function relativeTime(value){
  if(!value)return '—';
  const date=new Date(value), seconds=Math.round((date.getTime()-Date.now())/1000);
  if(!Number.isFinite(seconds))return '—';
  const r=new Intl.RelativeTimeFormat('en',{numeric:'auto'});
  const units=[['year',31536000],['month',2592000],['day',86400],['hour',3600],['minute',60]];
  for(const [unit,n] of units)if(Math.abs(seconds)>=n)return r.format(Math.round(seconds/n),unit);
  return 'just now';
}
const labels={
  'folder.create':'Create folder','file.upload':'Upload files','folder.upload':'Upload folder',
  'item.rename':'Rename','item.move':'Move item','item.delete':'Delete item','file.status':'Change file status','file.create':'Create file','file.edit':'Edit file','file.read':'Open file','console.open':'Open console','items.list':'List files','logs.view':'View log','tree.list':'Expand file tree','tree.search':'Search files'
};
function activityText(e){return e ? (labels[e.action] || e.action) : 'No activity yet'}
function renderCrumbs(){
  const el=$('crumb');el.replaceChildren();
  function segment(label,path,isCurrent){
    if(isCurrent){
      const text=document.createElement('span');
      text.className='current-crumb';text.setAttribute('aria-current','location');text.textContent=label;el.append(text);
    }else el.append(button(label,()=>navigate(path),'crumb'));
  }
  function slash(){
    const separator=document.createElement('span');separator.className='slash';separator.textContent='/';el.append(separator);
  }
  segment(webLabel,'',!current && !fileMode);
  let p='';
  for(const part of current.split('/').filter(Boolean)){
    p=join(p,part);slash();segment(part,p,p===current && !fileMode);
  }
  if(fileMode){slash();segment(fileMode.split('/').pop(),fileMode,true)}
}
async function navigate(p){
  if(fileMode){location.href='/console'+(p ? '#'+encodeURIComponent(p) : '');return}
  const hash=p ? '#'+encodeURIComponent(p) : '';
  if(location.hash===hash){current=p;await load()}
  else {location.hash=hash}
}
function pathFromHash(){try{return decodeURIComponent(location.hash.slice(1))}catch{return ''}}
function cell(text, title=''){
  const span=document.createElement('span');span.className='cell-muted';span.textContent=text;span.title=title;return span;
}
function rowMenu(item,p){
  const details=document.createElement('details');details.className='row-menu';
  const summary=document.createElement('summary');summary.append(icon('ellipsis-h'));summary.title='Manage '+item.name;
  const menu=document.createElement('div');menu.className='menu';
  const add=(label,iconName,fn)=>{
    const item=button('',async()=>{details.open=false;await fn()});
    const text=document.createElement('span');text.textContent=label;
    item.append(icon(iconName),text);menu.append(item);
  };
  if(item.type==='file')add(item.inactive ? 'Set active' : 'Set inactive','toggle-on',async()=>{
    await request('/api/file-status',{path:p,state:item.inactive ? 'active' : 'inactive'});
    await load();message('File status updated');
  });
  add('Rename','pencil',async()=>{const name=prompt('New name',item.name);if(name){await request('/api/rename',{path:p,name});await load()}});
  add('Move','angle-right',async()=>{const destination=prompt('Destination folder relative to '+webPath+' (leave blank for root)');if(destination!==null){await request('/api/move',{path:p,destination});await load()}});
  add('Delete','trash-o',async()=>{if(confirm('Delete '+item.name+'?')){await request('/api/delete',{path:p});await load()}});
  details.append(summary,menu);return details;
}
async function load(){
  const listingPath=current;
  const data=await request('/api/items?path='+encodeURIComponent(listingPath));
  if(listingPath!==current)return;
  renderCrumbs();
  const latest=data.latestActivity;
  $('latestActivity').textContent=latest ? activityText(latest)+' · '+relativeTime(latest.timestamp) : 'No activity yet';
  $('latestActivity').title=latest ? new Date(latest.timestamp).toLocaleString('en-US') : '';
  const items=$('items');items.replaceChildren();
  if(current){
    // The whole parent row is a single keyboard-accessible button.
    const parent=current.split('/').slice(0,-1).join('/');
    const row=button('',()=>navigate(parent),'parent-row');
    row.setAttribute('aria-label','Go to parent folder');
    const label=document.createElement('span');label.textContent='..';
    row.append(icon('folder','folder-icon'),label);
    items.append(row);
  }
  for(const item of data.items){
    const p=join(current,item.name);
    const row=document.createElement('div');row.className='table-row item-row';
    const name=document.createElement('div');name.className='item-name';
    name.append(icon(item.type==='folder'?'folder':'file',item.type==='folder'?'folder-icon':''));
    if(item.type==='folder')name.append(button(item.name,()=>navigate(p),'item-link'));
    else {
      const a=document.createElement('a');a.className='item-link'+(item.inactive ? ' inactive-name' : '');a.textContent=item.name;a.href='/console?file='+encodeURIComponent(p);name.append(a);
    }
    const activity=item.activity ? activityText(item.activity) : '—';
    row.append(name,cell(activity),cell(relativeTime(item.modifiedAt),new Date(item.modifiedAt).toLocaleString('en-US')),rowMenu(item,p));
    items.append(row);
  }
  if(!data.items.length){const empty=document.createElement('div');empty.className='empty';empty.textContent='Empty folder';items.append(empty)}
  if(typeof refreshSidebar==='function') await refreshSidebar();
}
async function showLogs(){logs=(await request('/api/logs')).entries;renderLogs()}
function renderLogs(){
  const q=$('filter').value.toLowerCase(), container=$('logs');
  container.replaceChildren();
  const visible=logs.filter(e=>JSON.stringify(e).toLowerCase().includes(q));
  if(!visible.length){
    const empty=document.createElement('div');empty.className='empty';
    empty.textContent=q ? 'No matching activity' : 'No file changes recorded yet';container.append(empty);return;
  }
  const header=document.createElement('div');header.className='activity-log-row activity-log-head';
  for(const label of ['Time','Action','Target','Status']){
    const cell=document.createElement('span');cell.textContent=label;header.append(cell);
  }
  container.append(header);
  for(const entry of visible){
    const row=document.createElement('div');row.className='activity-log-row';
    const target=entry.relativePath ? join(entry.path || '',entry.relativePath)
      : entry.names ? entry.names.map(n=>join(entry.path || '',n)).join(', ')
      : entry.name ? join(entry.path || '',entry.name) : entry.path || '/';
    const values=[new Date(entry.timestamp).toLocaleString('en-US'),labels[entry.action] || entry.action,
      target+(entry.destination !== undefined ? ' to '+(entry.destination || '/') : ''),
      entry.status+(entry.errorCode ? ' · '+entry.errorCode : '')];
    values.forEach((value,i)=>{
      const cell=document.createElement('span');cell.textContent=value;
      if(i===3)cell.className=entry.status==='error' ? 'log-error' : 'log-success';
      row.append(cell);
    });
    container.append(row);
  }
}
function tab(log){
  $('workspace').classList.toggle('logs-mode',log);
  $('filesPanel').hidden=log;$('logsPanel').hidden=!log;
  $('filesTab').classList.toggle('selected',!log);$('logsTab').classList.toggle('selected',log);
}
async function openHistory(){tab(true);await showLogs()}
$('filesTab').onclick=safe(async()=>{if(fileMode){await navigate(current);return}tab(false);await load()});
$('logsTab').onclick=safe(openHistory);
$('history').onclick=safe(openHistory);
$('refresh').onclick=safe(showLogs);
$('filter').oninput=renderLogs;
function closeMenu(){$('addMenu').open=false}
$('newFolder').onclick=safe(async()=>{
  closeMenu();const name=prompt('Folder name');if(name){await request('/api/folders',{path:current,name});await load()}
});
$('uploadButton').onclick=()=>{closeMenu();$('fileInput').click()};
$('fileInput').onchange=safe(async()=>{
  const input=$('fileInput'), form=new FormData();form.append('path',current);
  for(const f of input.files)form.append('files',f);
  try{await request('/api/upload',form);await load();message('Upload complete')}finally{input.value=''}
});
$('folderUploadButton').onclick=()=>{closeMenu();$('folderInput').click()};
$('folderInput').onchange=safe(async()=>{
  const input=$('folderInput'), files=Array.from(input.files);
  if(!files.length)return;
  const destination=current, failures=[];
  $('folderUploadButton').disabled=true;
  try{
    for(let i=0;i<files.length;i++){
      const file=files[i];message('Uploading '+(i+1)+' / '+files.length);
      const form=new FormData();form.append('path',destination);form.append('relativePath',file.webkitRelativePath);form.append('file',file);
      try{await request('/api/upload-folder',form)}catch(e){failures.push(file.webkitRelativePath+' — '+e.message)}
    }
    await load();
    message(failures.length ? 'Completed '+(files.length-failures.length)+' / '+files.length+' files • Failed: '+failures.join(' | ') : 'Folder uploaded: '+files.length+' files');
  }finally{input.value='';$('folderUploadButton').disabled=false}
});
$('copyPath').onclick=safe(async()=>{await navigator.clipboard.writeText(fileMode ? location.href : location.origin+'/console'+(current ? '#'+encodeURIComponent(current) : ''));message('URL copied')});
window.addEventListener('hashchange',safe(async()=>{if(fileMode)return;current=pathFromHash();tab(false);await load()}));
if(!fileMode){current=pathFromHash();safe(load)()}

$('createFile').onclick=safe(async()=>{
  closeMenu();
  const name=prompt('New file name, e.g. index.html');
  if(!name)return;
  await request('/api/create-file',{path:current,name});
  location.href='/console?file='+encodeURIComponent(join(current,name))+'&edit=1';
});
document.addEventListener('click',e=>{if(!$('addMenu').contains(e.target))closeMenu()});
document.addEventListener('keydown',e=>{if(e.key==='Escape')closeMenu()});

// Close other popup menus when one opens or the user clicks outside.
document.addEventListener('toggle',e=>{
  const menu=e.target;
  if(!(menu instanceof HTMLDetailsElement) || !menu.open || !menu.querySelector(':scope > .menu'))return;
  document.querySelectorAll('details[open]').forEach(other=>{
    if(other!==menu && other.querySelector(':scope > .menu'))other.open=false;
  });
},true);
document.addEventListener('click',e=>{
  document.querySelectorAll('details[open]').forEach(menu=>{
    if(menu.querySelector(':scope > .menu') && !menu.contains(e.target))menu.open=false;
  });
});
document.addEventListener('keydown',e=>{
  if(e.key!=='Escape')return;
  document.querySelectorAll('details[open]').forEach(menu=>{
    if(menu.querySelector(':scope > .menu')){menu.open=false;menu.querySelector('summary')?.focus()}
  });
});
