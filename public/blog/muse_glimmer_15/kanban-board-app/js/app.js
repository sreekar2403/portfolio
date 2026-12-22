const COLUMNS=[
 {id:'backlog',title:'Backlog',color:'#64748b'},
 {id:'todo',title:'To Do',color:'#2563eb'},
 {id:'inprogress',title:'In Progress',color:'#ea580c'},
 {id:'done',title:'Done',color:'#16a34a'}
];
const KEY='kanban-board-v1';
const board=document.getElementById('board');
let tasks=[],dragId=null,touchId=null,selectedId=null;

const uid=()=> 'T-'+Math.random().toString(36).slice(2,7).toUpperCase();
const initials=n=> (n||'?').trim().split(/\s+/).map(w=>w[0]).slice(0,2).join('').toUpperCase()||'?';
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const now=()=>new Date().toLocaleString();

function demo(){const d=new Date();const iso=o=>{const x=new Date(d);x.setDate(x.getDate()+o);return x.toISOString().slice(0,10)};
 return [
  {id:uid(),title:'Design homepage mockup',description:'Create wireframes and high-fidelity designs for the new landing page, including hero section and CTA.',priority:'High',assignee:'Alice Johnson',due:iso(3),status:'backlog',created:now(),lastMoved:now(),history:['Backlog']},
  {id:uid(),title:'Set up CI pipeline',description:'Configure GitHub Actions for automated testing and deployment.',priority:'Medium',assignee:'Bob Smith',due:iso(5),status:'todo',created:now(),lastMoved:now(),history:['Backlog','To Do']},
  {id:uid(),title:'Build drag-and-drop board',description:'Implement HTML5 drag and drop with touch support and persistence.',priority:'High',assignee:'Carol Davis',due:iso(1),status:'inprogress',created:now(),lastMoved:now(),history:['Backlog','To Do','In Progress']},
  {id:uid(),title:'Write unit tests',description:'Cover core utilities and board rendering logic.',priority:'Low',assignee:'Alice Johnson',due:iso(7),status:'todo',created:now(),lastMoved:now(),history:['Backlog','To Do']},
  {id:uid(),title:'Launch v1.0',description:'Deploy first production release and announce to users.',priority:'High',assignee:'David Lee',due:iso(-1),status:'done',created:now(),lastMoved:now(),history:['Backlog','To Do','In Progress','Done']}
 ]}

function save(){try{localStorage.setItem(KEY,JSON.stringify(tasks))}catch(e){alert('Storage is full. Please delete some tasks and try again.')}}
function load(){try{const r=localStorage.getItem(KEY);tasks=r?JSON.parse(r):demo();if(!Array.isArray(tasks)||!tasks.length)tasks=demo()}catch{ tasks=demo() } save()}

function render(){
 board.innerHTML='';
 COLUMNS.forEach(col=>{
  const list=tasks.filter(t=>t.status===col.id);
  const el=document.createElement('section');el.className='column';el.dataset.status=col.id;
  el.setAttribute('aria-label',col.title+' column');
  el.innerHTML=`<div class="col-head"><span class="dot" style="background:${col.color}"></span><h2>${col.title}</h2><span class="badge" data-badge>${list.length}</span></div><div class="tasks"></div>`;
  const wrap=el.querySelector('.tasks');
  if(!list.length) wrap.innerHTML='<div class="empty">Drop here</div>';
  list.forEach(t=>wrap.appendChild(cardEl(t)));
  // HTML5 DnD
  el.addEventListener('dragover',e=>{e.preventDefault();el.classList.add('drag-over')});
  el.addEventListener('dragleave',()=>el.classList.remove('drag-over'));
  el.addEventListener('drop',e=>{e.preventDefault();el.classList.remove('drag-over');moveTask(dragId,col.id)});
  board.appendChild(el);
 });
 populateAssignees();applyFilters();
}
function cardEl(t){
 const c=document.createElement('article');c.className='card';c.draggable=true;c.dataset.id=t.id;c.tabIndex=0;
 c.setAttribute('aria-label',`Task ${t.title}, drag to move. Press Enter to open.`);
 c.innerHTML=`
  <button class="delete-btn" aria-label="Delete task">×</button>
  <h3 class="card-title" title="Click to edit title">${esc(t.title)}</h3>
  <p class="desc">${esc(t.description||'No description')}</p>
  <div class="meta">
    <span class="prio ${t.priority}">${t.priority}</span>
    <select class="prio-select" aria-label="Change priority">${['Low','Medium','High'].map(p=>`<option ${p===t.priority?'selected':''}>${p}</option>`).join('')}</select>
    <span class="avatar" title="${esc(t.assignee)}">${initials(t.assignee)}</span>
    <input class="assignee-input" value="${esc(t.assignee)}" aria-label="Reassign task">
    <span>📅 ${t.due||'—'}</span><span>#${t.id}</span>
  </div>`;
 c.addEventListener('dragstart',e=>{dragId=t.id;c.classList.add('dragging');e.dataTransfer.setData('text/plain',t.id);e.dataTransfer.effectAllowed='move';document.querySelector(`[data-status="${t.status}"]`)?.classList.add('source')});
 c.addEventListener('dragend',()=>{c.classList.remove('dragging');document.querySelectorAll('.column').forEach(x=>x.classList.remove('drag-over','source'))});
 c.addEventListener('click',e=>{if(e.target.closest('button,select,input,.card-title'))return;openDetail(t.id)});
 c.addEventListener('keydown',e=>{if(e.key==='Enter'&&e.target===c)openDetail(t.id)});
 c.querySelector('.delete-btn').onclick=e=>{e.stopPropagation();confirmDelete(t.id,c)};
 c.querySelector('.card-title').onclick=e=>{e.stopPropagation();const h=e.target;h.contentEditable=true;h.focus();document.execCommand('selectAll');
   h.onblur=()=>{h.contentEditable=false;if(h.textContent.trim()){t.title=h.textContent.trim();save();render()}}};
 c.querySelector('.prio-select').onchange=e=>{t.priority=e.target.value;save();render()};
 c.querySelector('.assignee-input').onchange=e=>{t.assignee=e.target.value.trim()||'Unassigned';save();render()};
 // Touch drag
 c.addEventListener('touchstart',e=>{touchId=t.id;setTimeout(()=>c.classList.add('dragging'),150)},{passive:true});
 c.addEventListener('touchmove',e=>{e.preventDefault();const el=document.elementFromPoint(e.touches[0].clientX,e.touches[0].clientY)?.closest('.column');document.querySelectorAll('.column').forEach(x=>x.classList.remove('drag-over'));el?.classList.add('drag-over')},{passive:false});
 c.addEventListener('touchend',e=>{const el=document.elementFromPoint(e.changedTouches[0].clientX,e.changedTouches[0].clientY)?.closest('.column');c.classList.remove('dragging');if(el)moveTask(touchId,el.dataset.status);touchId=null});
 return c;
}
function moveTask(id,status){
 if(!id||status===tasks.find(t=>t.id===id)?.status)return;
 const t=tasks.find(x=>x.id===id);if(!t)return;
 t.status=status;t.lastMoved=now();t.history.push(COLUMNS.find(c=>c.id===status).title);
 save();render();
 const badge=document.querySelector(`[data-status="${status}"] .badge`);badge?.classList.add('pulse');
}
function populateAssignees(){
 const sel=document.getElementById('assigneeFilter'),cur=sel.value;
 sel.innerHTML='<option value="">All Assignees</option>'+[...new Set(tasks.map(t=>t.assignee))].sort().map(a=>`<option>${esc(a)}</option>`).join('');
 sel.value=cur;
}
function applyFilters(){
 const q=document.getElementById('searchInput').value.toLowerCase(),p=document.getElementById('priorityFilter').value,a=document.getElementById('assigneeFilter').value;
 document.querySelectorAll('.card').forEach(c=>{
  const t=tasks.find(x=>x.id===c.dataset.id);if(!t)return;
  const ok=(!q||(t.title+' '+t.description).toLowerCase().includes(q))&&(!p||t.priority===p)&&(!a||t.assignee===a);
  c.classList.toggle('hidden',!ok);
 });
}
function showToast(msg,action){
 const el=document.getElementById('toast');el.innerHTML=esc(msg);el.hidden=false;
 if(action){const b=document.createElement('button');b.textContent=action.label;b.onclick=()=>{action.fn();el.hidden=true};el.appendChild(b)}
 setTimeout(()=>el.hidden=true,4000);
}
function confirmDelete(id,el){
 showToast('Delete this task?',{label:'Delete',fn:()=>{
  el.classList.add('deleting');setTimeout(()=>{tasks=tasks.filter(t=>t.id!==id);save();render()},300);
 }});
}
function openModal(id){document.getElementById(id).hidden=false}
function closeModal(id){document.getElementById(id).hidden=true}
function openDetail(id){
 selectedId=id;const t=tasks.find(x=>x.id===id);if(!t)return;
 document.getElementById('dTitle').textContent=t.title;
 document.getElementById('detailBody').innerHTML=`
  <p><b>ID:</b> ${t.id} &nbsp; <b>Priority:</b> ${t.priority} &nbsp; <b>Status:</b> ${COLUMNS.find(c=>c.id===t.status).title}</p>
  <p><b>Assignee:</b> ${esc(t.assignee)} &nbsp; <b>Due:</b> ${t.due||'—'}</p>
  <p><b>Description:</b><br>${esc(t.description||'—')}</p>
  <p><b>Created:</b> ${t.created}<br><b>Last moved:</b> ${t.lastMoved}<br><b>History:</b> ${t.history.join(' → ')}</p>`;
 openModal('detailModal');
}
document.getElementById('addBtn').onclick=()=>openModal('createModal');
document.querySelectorAll('[data-close]').forEach(b=>b.onclick=()=>closeModal(b.dataset.close));
document.querySelectorAll('.modal-overlay').forEach(o=>o.addEventListener('click',e=>{if(e.target===o)o.hidden=true}));
document.addEventListener('keydown',e=>{if(e.key==='Escape')document.querySelectorAll('.modal-overlay').forEach(m=>m.hidden=true)});
document.getElementById('createForm').onsubmit=e=>{
 e.preventDefault();
 const t={id:uid(),title:document.getElementById('fTitle').value.trim(),description:document.getElementById('fDesc').value,priority:document.getElementById('fPriority').value,assignee:document.getElementById('fAssignee').value.trim()||'Unassigned',due:document.getElementById('fDue').value,status:'backlog',created:now(),lastMoved:now(),history:['Backlog']};
 tasks.unshift(t);save();render();e.target.reset();closeModal('createModal');
 const el=document.querySelector(`[data-id="${t.id}"]`);el?.classList.add('scale-in');showToast('Task added to Backlog');
};
document.getElementById('detailEdit').onclick=()=>{closeModal('detailModal');setTimeout(()=>document.querySelector(`[data-id="${selectedId}"] .card-title`)?.click(),100)};
document.getElementById('detailDelete').onclick=()=>{closeModal('detailModal');const el=document.querySelector(`[data-id="${selectedId}"]`);if(el)confirmDelete(selectedId,el)};
document.getElementById('resetBtn').onclick=()=>{if(confirm('Reset board to demo tasks?')){localStorage.removeItem(KEY);tasks=demo();save();render()}};
['searchInput','priorityFilter','assigneeFilter'].forEach(id=>document.getElementById(id).addEventListener('input',applyFilters));
load();render();
