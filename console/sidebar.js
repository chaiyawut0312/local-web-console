// Expandable file browser for the Console sidebar.
const treeCache=new Map(), expandedFolders=new Set(['']);
let treeGeneration=0, searchTimer;
const workspace=$('workspace');
function setSidebarOpen(open){
  workspace.classList.toggle('sidebar-collapsed',!open);
  $('toggleSidebar').setAttribute('aria-expanded',String(open));
}
setSidebarOpen(!matchMedia('(max-width: 760px)').matches);
$('toggleSidebar').onclick=()=>setSidebarOpen(workspace.classList.contains('sidebar-collapsed'));
function selectedPath(){return fileMode || current}
function expandAncestors(path){
  const parts=path.split('/').filter(Boolean);
  let p='';expandedFolders.add('');
  for(const part of parts){p=join(p,part);expandedFolders.add(p)}
}
async function treeChildren(path){
  if(!treeCache.has(path)){
    const data=await request('/api/tree?path='+encodeURIComponent(path));
    treeCache.set(path,data.items);
  }
  return treeCache.get(path);
}
function treeLink(label,path,type,depth,search=false,inactive=false){
  const row=document.createElement('div');row.className='tree-row';row.style.setProperty('--depth',depth);
  if(path===selectedPath())row.classList.add('tree-selected');
  if(type==='folder' && !search){
    const toggle=button('',async()=>{
      if(expandedFolders.has(path))expandedFolders.delete(path);else expandedFolders.add(path);
      await renderTree();
    },'tree-toggle');
    toggle.append(arrowIcon(expandedFolders.has(path)));
    toggle.setAttribute('aria-label',(expandedFolders.has(path) ? 'Collapse ' : 'Expand ')+label);
    toggle.setAttribute('aria-expanded',String(expandedFolders.has(path)));
    row.append(toggle);
  }else if(!search){const spacer=document.createElement('span');spacer.className='tree-spacer';row.append(spacer)}
  const link=document.createElement(type==='folder' ? 'button' : 'a');
  link.className='tree-link';
  link.append(icon(type==='folder' ? 'folder' : 'file',type==='folder' ? 'folder-icon' : ''));
  const text=document.createElement('span');text.textContent=label;if(inactive)text.className='inactive-name';link.append(text);
  if(type==='folder')link.onclick=safe(async()=>{
    expandedFolders.add(path);$('fileSearch').value='';
    if(fileMode){await navigate(path);return}
    tab(false);await navigate(path);await renderTree();
  });
  else link.href='/console?file='+encodeURIComponent(path);
  row.append(link);
  if(type==='file' && /\.html$/i.test(path)){
    const open=document.createElement('a');
    open.className='tree-open-site';
    open.href=webUrl(path);open.target='_blank';open.rel='noopener';
    open.setAttribute('aria-label','Open website: '+path);
    open.title='Open website';
    const external=document.createElement('i');
    external.className='fa fa-external-link-square';external.setAttribute('aria-hidden','true');
    open.append(external);row.append(open);
  }
  return row;
}
async function renderTree(){
  const generation=++treeGeneration, root=$('fileTree'), query=$('fileSearch').value.trim();
  const fragment=document.createDocumentFragment();
  if(query){
    const data=await request('/api/tree-search?q='+encodeURIComponent(query));
    if(generation!==treeGeneration)return;
    for(const item of data.items)fragment.append(treeLink(item.path,item.path,item.type,0,true,item.inactive));
    if(!data.items.length || data.limited){
      const note=document.createElement('p');note.className='tree-note';
      note.textContent=data.limited ? 'Showing the first 200 results' : 'No files found';fragment.append(note);
    }
  }else{
    async function appendFolder(path,label,depth){
      fragment.append(treeLink(label,path,'folder',depth));
      if(!expandedFolders.has(path))return;
      const children=await treeChildren(path);
      for(const child of children){
        const p=join(path,child.name);
        if(child.type==='folder')await appendFolder(p,child.name,depth+1);
        else fragment.append(treeLink(child.name,p,'file',depth+1,false,child.inactive));
      }
    }
    await appendFolder('',webLabel,0);
  }
  if(generation===treeGeneration)root.replaceChildren(fragment);
}
async function refreshSidebar(){
  treeCache.clear();expandAncestors(current);await renderTree();
}
$('fileSearch').addEventListener('input',()=>{
  clearTimeout(searchTimer);++treeGeneration;
  searchTimer=setTimeout(()=>safe(renderTree)(),250);
});
$('fileSearch').addEventListener('keydown',e=>{
  if(e.key==='Escape'){$('fileSearch').value='';safe(renderTree)();$('fileSearch').blur()}
  if(e.key==='Enter'){$('fileTree').querySelector('.tree-link')?.click()}
});
window.addEventListener('keydown',e=>{
  if(e.key.toLowerCase()==='t' && !e.ctrlKey && !e.metaKey && !e.altKey &&
    !['INPUT','TEXTAREA','SELECT'].includes(document.activeElement?.tagName) && !document.activeElement?.isContentEditable){
    e.preventDefault();setSidebarOpen(true);$('fileSearch').focus();
  }
});
expandAncestors(current);safe(renderTree)();
