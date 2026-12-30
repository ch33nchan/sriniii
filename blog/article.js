document.documentElement.classList.add('js');
const $=id=>document.getElementById(id);

/* window, taskbar, section menu */
const framed=document.documentElement.classList.contains('framed'),win=$('win'),desk=$('desk'),tbtn=$('tbtn'),start=$('start'),menu=$('menu');let savedY=0;
function show(open){
 if(open===!win.hidden)return;
 if(!open)savedY=scrollY;
 win.hidden=!open;document.body.classList.toggle('gone',!open);tbtn.hidden=false;tbtn.setAttribute('aria-pressed',open);
 if(open){scrollTo({top:savedY,behavior:'instant'});spy()}
}
$('bmin').onclick=()=>{show(false);tbtn.focus()};
$('bclose').onclick=()=>{location.href='../../index.html#blog'};
$('reopen').onclick=tbtn.onclick=()=>show(win.hidden);
let mouse=false;desk.onpointerdown=e=>{mouse=e.pointerType==='mouse'};
desk.addEventListener('click',e=>{const i=mouse&&e.target.closest('.dicon');mouse=false;if(i&&e.detail%2&&!(e.ctrlKey||e.metaKey||e.shiftKey||e.altKey)){e.preventDefault();e.stopPropagation();i.focus()}},true);
$('bmax').onclick=e=>{const on=document.body.classList.toggle('max'),b=e.currentTarget;b.setAttribute('aria-pressed',on);b.setAttribute('aria-label',(on?'Restore':'Maximize')+' the article window');b.title=on?'Restore':'Maximize'};
const locationList=$('location');
for(const link of $('toc').querySelectorAll('a')){
 locationList.add(new Option(link.textContent,link.hash));
}
locationList.onchange=()=>{location.hash=locationList.value};
menu.querySelector('ol').innerHTML=$('toc').innerHTML;
function setMenu(open){menu.hidden=!open;start.setAttribute('aria-expanded',open)}
start.onclick=()=>setMenu(menu.hidden);
menu.addEventListener('click',e=>{if(e.target.closest('a')){show(true);setMenu(false)}});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!menu.hidden){setMenu(false);start.focus()}});
document.addEventListener('click',e=>{if(!menu.hidden&&!menu.contains(e.target)&&!start.contains(e.target))setMenu(false)});

/* current section and reading progress */
const marks=[$('entry'),...document.querySelectorAll('main section[id]')],links=[...document.querySelectorAll('#toc a, #menu ol a')];
function spy(){
 if(win.hidden)return;
 let cur=0;marks.forEach((m,i)=>{if(m.getBoundingClientRect().top<=innerHeight*.4)cur=i});
 const id='#'+marks[cur].id;if(document.activeElement!==locationList)locationList.value=id;links.forEach(a=>a.getAttribute('href')===id?a.setAttribute('aria-current','true'):a.removeAttribute('aria-current'));
 $('where').textContent=links[cur].textContent;
 const r=win.getBoundingClientRect(),pct=Math.round(100*Math.min(1,Math.max(0,-r.top/(r.height-innerHeight+(framed?0:34)))));
 $('bar').style.width=pct+'%';$('pct').textContent=pct+'% read';
}
locationList.addEventListener('blur',()=>requestAnimationFrame(spy));
let tick=0;addEventListener('scroll',()=>{tick=tick||requestAnimationFrame(()=>{tick=0;spy()})},{passive:true});addEventListener('resize',spy);spy();

/* tray clock */
const now=$('now');function clockTick(){const d=new Date();now.dateTime=d.toISOString();now.textContent=d.toLocaleTimeString([],{hour:'numeric',minute:'2-digit'})}
clockTick();setInterval(clockTick,15000);
