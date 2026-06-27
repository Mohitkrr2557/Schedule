// ─── Constants ────────────────────────────────────────────────────────────────
const CATEGORIES=[
  {id:"work",    label:"Work",    color:"#2563EB",bg:"#EFF6FF",text:"#1E40AF"},
  {id:"personal",label:"Personal",color:"#059669",bg:"#ECFDF5",text:"#065F46"},
  {id:"health",  label:"Health",  color:"#DC2626",bg:"#FEF2F2",text:"#991B1B"},
  {id:"social",  label:"Social",  color:"#D97706",bg:"#FFFBEB",text:"#92400E"},
  {id:"other",   label:"Other",   color:"#7C3AED",bg:"#F5F3FF",text:"#4C1D95"},
];
const PROFILE_COLORS=["#2563EB","#059669","#DC2626","#D97706","#7C3AED","#0891B2","#BE185D"];
const DAYS=["Sun","Mon","Tue","Wed","Thu","Fri","Sat"];
const MONTHS=["January","February","March","April","May","June","July","August","September","October","November","December"];
const HOURS=Array.from({length:24},(_,i)=>i);

// ─── Helpers ──────────────────────────────────────────────────────────────────
const pad=n=>String(n).padStart(2,"0");
const dateKey=d=>`${d.getFullYear()}-${pad(d.getMonth()+1)}-${pad(d.getDate())}`;
const today=()=>{const d=new Date();d.setHours(0,0,0,0);return d;};
const sameDay=(a,b)=>dateKey(a)===dateKey(b);
const fmt12=t=>{if(!t)return"";const[h,m]=t.split(":").map(Number);return`${h%12||12}:${pad(m)}${h>=12?"pm":"am"}`;};
const getDaysInMonth=(y,m)=>new Date(y,m+1,0).getDate();
const getFirstDayOfMonth=(y,m)=>new Date(y,m,1).getDay();
const cat=id=>CATEGORIES.find(c=>c.id===id)||CATEGORIES[4];
const getWeekDays=d=>{const s=new Date(d);s.setDate(d.getDate()-d.getDay());return Array.from({length:7},(_,i)=>{const x=new Date(s);x.setDate(s.getDate()+i);return x;});};

// ─── Holidays ─────────────────────────────────────────────────────────────────
function getHolidays(year){
  function nthWeekday(y,m,weekday,n){let count=0;for(let d=1;d<=31;d++){const dt=new Date(y,m-1,d);if(dt.getMonth()!==m-1)break;if(dt.getDay()===weekday){count++;if(count===n)return d;}}return 1;}
  function lastWeekday(y,m,weekday){const days=new Date(y,m,0).getDate();for(let d=days;d>=1;d--){if(new Date(y,m-1,d).getDay()===weekday)return d;}return 1;}
  function easter(y){const a=y%19,b=Math.floor(y/100),c=y%100,d=Math.floor(b/4),e=b%4,f=Math.floor((b+8)/25),g=Math.floor((b-f+1)/3),h=(19*a+b-d-g+15)%30,i=Math.floor(c/4),k=c%4,l=(32+2*e+2*i-h-k)%7,m2=Math.floor((a+11*h+22*l)/451),month=Math.floor((h+l-7*m2+114)/31),day=((h+l-7*m2+114)%31)+1;return{month,day};}
  const fmt=(m,d)=>`${year}-${String(m).padStart(2,"0")}-${String(d).padStart(2,"0")}`;
  const e=easter(year);
  const gf=new Date(year,e.month-1,e.day-2);
  const em=new Date(year,e.month-1,e.day+1);
  return[
    {date:fmt(1,1),name:"New Year's Day",emoji:"🎆"},
    {date:fmt(2,nthWeekday(year,2,1,3)),name:"Family Day (ON)",emoji:"👨‍👩‍👧"},
    {date:fmt(2,14),name:"Valentine's Day",emoji:"❤️"},
    {date:fmt(3,17),name:"St. Patrick's Day",emoji:"🍀"},
    {date:fmt(gf.getMonth()+1,gf.getDate()),name:"Good Friday",emoji:"✝️"},
    {date:fmt(e.month,e.day),name:"Easter Sunday",emoji:"🐣"},
    {date:fmt(em.getMonth()+1,em.getDate()),name:"Easter Monday",emoji:"🐰"},
    {date:fmt(5,nthWeekday(year,5,0,2)),name:"Mother's Day",emoji:"💐"},
    {date:fmt(5,lastWeekday(year,5,1)),name:"Victoria Day (CA)",emoji:"👑"},
    {date:fmt(6,nthWeekday(year,6,0,3)),name:"Father's Day",emoji:"👔"},
    {date:fmt(7,1),name:"Canada Day",emoji:"🍁"},
    {date:fmt(7,4),name:"Independence Day (US)",emoji:"🇺🇸"},
    {date:fmt(8,nthWeekday(year,8,1,1)),name:"Civic Holiday",emoji:"🏙️"},
    {date:fmt(9,nthWeekday(year,9,1,1)),name:"Labour Day",emoji:"⚒️"},
    {date:fmt(10,nthWeekday(year,10,1,2)),name:"Thanksgiving (CA)",emoji:"🦃"},
    {date:fmt(10,31),name:"Halloween",emoji:"🎃"},
    {date:fmt(11,11),name:"Remembrance Day",emoji:"🌺"},
    {date:fmt(11,nthWeekday(year,11,4,4)),name:"Thanksgiving (US)",emoji:"🍂"},
    {date:fmt(12,25),name:"Christmas Day",emoji:"🎄"},
    {date:fmt(12,26),name:"Boxing Day",emoji:"🎁"},
    {date:fmt(12,31),name:"New Year's Eve",emoji:"🥂"},
  ];
}
function buildHolidayMap(){
  const map={};const y=new Date().getFullYear();
  [y-1,y,y+1,y+2].forEach(yr=>{getHolidays(yr).forEach(h=>{if(!map[h.date])map[h.date]=[];map[h.date].push(h);});});
  return map;
}
const HOLIDAY_MAP=buildHolidayMap();

// ─── Storage ─────────────────────────────────────────────────────────────────
const PROFILES_KEY="schedapp_profiles_v2";
const EVENTS_KEY=pid=>`schedapp_events_v2_${pid}`;
function loadProfiles(){try{return JSON.parse(localStorage.getItem(PROFILES_KEY)||"null");}catch{return null;}}
function saveProfiles(ps){try{localStorage.setItem(PROFILES_KEY,JSON.stringify(ps));}catch{}}
function loadEventsFor(pid){try{return JSON.parse(localStorage.getItem(EVENTS_KEY(pid))||"null");}catch{return null;}}
function saveEventsFor(pid,evs){try{localStorage.setItem(EVENTS_KEY(pid),JSON.stringify(evs));}catch{}}

function makeSampleEvents(pid){
  const t=today();
  return[
    {id:`${pid}-1`,title:"Team standup",date:dateKey(t),startTime:"09:00",endTime:"09:30",cat:"work",allDay:false,notes:"Daily sync with the team",done:false},
    {id:`${pid}-2`,title:"Lunch break",date:dateKey(t),startTime:"12:30",endTime:"13:30",cat:"personal",allDay:false,notes:"",done:false},
    {id:`${pid}-3`,title:"Gym session",date:dateKey(t),startTime:"17:30",endTime:"18:30",cat:"health",allDay:false,notes:"Leg day",done:false},
    {id:`${pid}-4`,title:"Project deadline",date:dateKey(new Date(t.getTime()+2*86400000)),startTime:"",endTime:"",cat:"work",allDay:true,notes:"Submit final report",done:false},
  ];
}
const DEFAULT_PROFILES=[
  {id:"p1",name:"Alex",color:PROFILE_COLORS[0]},
  {id:"p2",name:"Sam",color:PROFILE_COLORS[1]},
];

// ─── App State ────────────────────────────────────────────────────────────────
let profiles=loadProfiles()||DEFAULT_PROFILES;
let activeProfileId=(loadProfiles()||DEFAULT_PROFILES)[0]?.id||"p1";
let showProfilePanel=false;
let showNewProfile=false;
let npName="";
let npColor=PROFILE_COLORS[0];

let allEvents={};
(loadProfiles()||DEFAULT_PROFILES).forEach(p=>{allEvents[p.id]=loadEventsFor(p.id)??makeSampleEvents(p.id);});

let view="month";
let viewKey=0;
let currentDate=today();
let selectedDate=today();
let showModal=false;
let editingEvent=null;
let searchQuery="";
let filterCat="all";
let form={title:"",date:dateKey(today()),startTime:"09:00",endTime:"10:00",cat:"work",allDay:false,notes:""};

let draggingId=null;
let dropTarget=null;
let dragIdRef=null;

Object.defineProperty(window,"activeProfile",{get:()=>profiles.find(p=>p.id===activeProfileId)||profiles[0]});

function getEvents(){return allEvents[activeProfileId]||[];}
function setEvents(updater){
  const cur=allEvents[activeProfileId]||[];
  const next=typeof updater==="function"?updater(cur):updater;
  allEvents={...allEvents,[activeProfileId]:next};
  saveEventsFor(activeProfileId,next);
}
function getFilteredEvents(){
  return getEvents().filter(ev=>{
    if(filterCat!=="all"&&ev.cat!==filterCat)return false;
    if(searchQuery&&!ev.title.toLowerCase().includes(searchQuery.toLowerCase()))return false;
    return true;
  });
}
function eventsForDate(d){
  return getFilteredEvents().filter(ev=>ev.date===dateKey(d)).sort((a,b)=>{
    if(a.allDay&&!b.allDay)return-1;if(!a.allDay&&b.allDay)return 1;
    return(a.startTime||"").localeCompare(b.startTime||"");
  });
}
const periodLabel=()=>{
  if(view==="month")return`${MONTHS[currentDate.getMonth()]} ${currentDate.getFullYear()}`;
  if(view==="week"){const ds=getWeekDays(currentDate);return`${MONTHS[ds[0].getMonth()].slice(0,3)} ${ds[0].getDate()} – ${MONTHS[ds[6].getMonth()].slice(0,3)} ${ds[6].getDate()}, ${ds[6].getFullYear()}`;}
  return`${DAYS[currentDate.getDay()]}, ${MONTHS[currentDate.getMonth()].slice(0,3)} ${currentDate.getDate()}, ${currentDate.getFullYear()}`;
};

// ─── DOM helpers ──────────────────────────────────────────────────────────────
const el=(tag,style,attrs)=>{
  const e=document.createElement(tag);
  if(style)Object.assign(e.style,style);
  if(attrs)Object.entries(attrs).forEach(([k,v])=>{if(k==="class")e.className=v;else e.setAttribute(k,v);});
  return e;
};
const txt=t=>document.createTextNode(t);
function ap(parent,...children){children.flat().forEach(c=>{if(c!=null&&c!==false&&c!==undefined)parent.appendChild(typeof c==="string"?txt(c):c)});return parent;}

// ─── Actions ──────────────────────────────────────────────────────────────────
function switchProfile(pid){
  activeProfileId=pid;showProfilePanel=false;
  if(!allEvents[pid])allEvents[pid]=loadEventsFor(pid)??makeSampleEvents(pid);
  viewKey++;render();
}
function addProfile(){
  if(!npName.trim())return;
  const pid="p"+Date.now();
  const p={id:pid,name:npName.trim(),color:npColor};
  profiles=[...profiles,p];saveProfiles(profiles);
  const evs=makeSampleEvents(pid);saveEventsFor(pid,evs);
  allEvents={...allEvents,[pid]:evs};
  activeProfileId=pid;showNewProfile=false;npName="";showProfilePanel=false;
  viewKey++;render();
}
function deleteProfile(pid){
  if(profiles.length<=1)return;
  profiles=profiles.filter(p=>p.id!==pid);saveProfiles(profiles);
  const m={...allEvents};delete m[pid];allEvents=m;
  if(activeProfileId===pid){activeProfileId=profiles[0].id;viewKey++;}
  render();
}
function openAdd(date){
  editingEvent=null;
  form={title:"",date:dateKey(date||selectedDate),startTime:"09:00",endTime:"10:00",cat:"work",allDay:false,notes:""};
  showModal=true;render();
  setTimeout(()=>{const t=document.getElementById("modal-title-input");if(t)t.focus();},60);
}
function openEdit(ev){
  editingEvent=ev;
  form={title:ev.title,date:ev.date,startTime:ev.startTime||"09:00",endTime:ev.endTime||"10:00",cat:ev.cat,allDay:ev.allDay,notes:ev.notes||""};
  showModal=true;render();
  setTimeout(()=>{const t=document.getElementById("modal-title-input");if(t)t.focus();},60);
}
function closeModal(){showModal=false;editingEvent=null;render();}
function saveEvent(){
  if(!form.title.trim())return;
  if(editingEvent)setEvents(es=>es.map(e=>e.id===editingEvent.id?{...editingEvent,...form}:e));
  else setEvents(es=>[...es,{...form,id:`${activeProfileId}-${Date.now()}`,done:false}]);
  closeModal();
}
function deleteEvent(id){setEvents(es=>es.filter(e=>e.id!==id));render();}
function toggleDone(id){setEvents(es=>es.map(ev=>ev.id===id?{...ev,done:!ev.done}:ev));render();}
function prevPeriod(){
  viewKey++;
  if(view==="month"){const d=new Date(currentDate);d.setMonth(d.getMonth()-1);currentDate=d;}
  else if(view==="week"){const d=new Date(currentDate);d.setDate(d.getDate()-7);currentDate=d;}
  else{const d=new Date(currentDate);d.setDate(d.getDate()-1);currentDate=d;selectedDate=d;}
  render();
}
function nextPeriod(){
  viewKey++;
  if(view==="month"){const d=new Date(currentDate);d.setMonth(d.getMonth()+1);currentDate=d;}
  else if(view==="week"){const d=new Date(currentDate);d.setDate(d.getDate()+7);currentDate=d;}
  else{const d=new Date(currentDate);d.setDate(d.getDate()+1);currentDate=d;selectedDate=d;}
  render();
}
function goToday(){currentDate=today();selectedDate=today();viewKey++;render();}
function changeView(v){view=v;viewKey++;render();}

// ─── Drag ─────────────────────────────────────────────────────────────────────
function onDragStart(e,id){e.dataTransfer.effectAllowed="move";dragIdRef=id;draggingId=id;render();}
function onDragEnd(){draggingId=null;dropTarget=null;dragIdRef=null;render();}
function onDragOver(e,dk){e.preventDefault();e.dataTransfer.dropEffect="move";if(dropTarget!==dk){dropTarget=dk;render();}}
function onDragLeave(){if(dropTarget!==null){dropTarget=null;render();}}
function onDrop(e,dk){
  e.preventDefault();const id=dragIdRef;
  if(id&&dk)setEvents(es=>es.map(ev=>ev.id===id?{...ev,date:dk}:ev));
  draggingId=null;dropTarget=null;dragIdRef=null;render();
}

// ─── Component builders ───────────────────────────────────────────────────────
function makeEventPill(ev){
  const c=cat(ev.cat);
  const wrap=el("div",{display:"flex",alignItems:"center",gap:"10px",padding:"9px 12px",borderRadius:"9px",
    background:c.bg,cursor:"grab",border:`1px solid ${c.color}22`,
    transition:"opacity 120ms,transform 120ms",userSelect:"none",marginBottom:"4px"});
  if(draggingId===ev.id)wrap.classList.add("dragging");
  wrap.draggable=true;
  wrap.addEventListener("dragstart",e=>onDragStart(e,ev.id));
  wrap.addEventListener("dragend",onDragEnd);
  wrap.addEventListener("click",e=>{e.stopPropagation();openEdit(ev);});
  const bar=el("div",{width:"3px",height:"32px",borderRadius:"2px",background:c.color,flexShrink:0});
  const info=el("div",{flex:1,minWidth:0});
  const title=el("div",{fontSize:"13px",fontWeight:600,color:c.text,textDecoration:ev.done?"line-through":"none",
    overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap"});
  title.textContent=ev.title;
  const sub=el("div",{fontSize:"11px",color:c.text,opacity:0.7});
  sub.textContent=ev.allDay?"All day":`${fmt12(ev.startTime)}${ev.endTime?` – ${fmt12(ev.endTime)}`:""}`;
  if(ev.notes){const ns=el("span",{marginLeft:"8px",fontStyle:"italic",opacity:0.6});ns.textContent=ev.notes.slice(0,40)+(ev.notes.length>40?"…":"");sub.appendChild(ns);}
  ap(info,title,sub);
  const btns=el("div",{display:"flex",gap:"3px",flexShrink:0});
  const chk=el("button",{border:"none",background:"none",cursor:"pointer",fontSize:"14px",color:ev.done?c.color:"#9ca3af",padding:"3px"});
  chk.textContent="✓";chk.addEventListener("click",e=>{e.stopPropagation();toggleDone(ev.id);});
  const del=el("button",{border:"none",background:"none",cursor:"pointer",fontSize:"13px",color:"#dc2626",padding:"3px"});
  del.textContent="✕";del.addEventListener("click",e=>{e.stopPropagation();deleteEvent(ev.id);});
  ap(btns,chk,del);
  return ap(wrap,bar,info,btns);
}

function makeDraggableChip(ev){
  const c=cat(ev.cat);
  const d=el("div",{fontSize:"11px",padding:"2px 6px",borderRadius:"5px",background:c.bg,color:c.text,
    fontWeight:600,whiteSpace:"nowrap",overflow:"hidden",textOverflow:"ellipsis",
    cursor:"grab",border:`1px solid ${c.color}33`,marginBottom:"2px",
    textDecoration:ev.done?"line-through":"none",transition:"opacity 120ms,box-shadow 120ms",userSelect:"none"});
  if(draggingId===ev.id)d.classList.add("dragging");
  d.draggable=true;
  d.addEventListener("dragstart",e=>onDragStart(e,ev.id));
  d.addEventListener("dragend",onDragEnd);
  d.addEventListener("click",e=>{e.stopPropagation();openEdit(ev);});
  if(!ev.allDay&&ev.startTime){const ts=el("span",{opacity:0.6,marginRight:"2px"});ts.textContent=fmt12(ev.startTime);d.appendChild(ts);}
  d.appendChild(txt(ev.title));
  return d;
}

function makeDropCell(dk,onClick,styleObj,children){
  const d=el("div",{transition:"background 150ms ease",cursor:"pointer",...styleObj});
  if(dropTarget===dk)d.classList.add("drop-active");
  d.addEventListener("click",onClick);
  d.addEventListener("dragover",e=>onDragOver(e,dk));
  d.addEventListener("dragleave",onDragLeave);
  d.addEventListener("drop",e=>onDrop(e,dk));
  children.forEach(c=>c&&d.appendChild(c));
  return d;
}

// ─── Month View ───────────────────────────────────────────────────────────────
function buildMonthView(){
  const year=currentDate.getFullYear(),month=currentDate.getMonth();
  const firstDay=getFirstDayOfMonth(year,month);
  const daysInMonth=getDaysInMonth(year,month);
  const prevDays=getDaysInMonth(year,month-1);
  const cells=[];
  for(let i=0;i<firstDay;i++)cells.push({d:new Date(year,month-1,prevDays-firstDay+1+i),cur:false});
  for(let i=1;i<=daysInMonth;i++)cells.push({d:new Date(year,month,i),cur:true});
  while(cells.length%7!==0)cells.push({d:new Date(year,month+1,cells.length-daysInMonth-firstDay+1),cur:false});
  const wrap=el("div",{flex:1,overflow:"auto",padding:"0 1rem 1rem"});
  const grid=el("div",{display:"grid",gridTemplateColumns:"repeat(7,1fr)",gap:"1px",background:"#e5e7eb",borderRadius:"12px",overflow:"hidden"});
  DAYS.forEach(d=>{
    const h=el("div",{background:"#f9fafb",padding:"8px 10px",fontSize:"11px",fontWeight:700,color:"#9ca3af",textAlign:"center",textTransform:"uppercase",letterSpacing:"0.06em"});
    h.textContent=d;grid.appendChild(h);
  });
  cells.forEach(({d,cur})=>{
    const evs=eventsForDate(d),dk=dateKey(d);
    const isToday=sameDay(d,today()),isSel=sameDay(d,selectedDate);
    const holidays=HOLIDAY_MAP[dk]||[];
    const isHoliday=holidays.length>0;
    const children=[];
    const hdr=el("div",{display:"flex",alignItems:"center",justifyContent:"space-between",marginBottom:"2px"});
    const numSpan=el("span",{width:"26px",height:"26px",borderRadius:"50%",display:"flex",alignItems:"center",justifyContent:"center",
      background:isToday?activeProfile.color:"transparent",color:isToday?"#fff":"#111827",fontSize:"13px",fontWeight:isToday?700:500});
    numSpan.textContent=d.getDate();
    hdr.appendChild(numSpan);
    if(cur){
      const addBtn=el("span",{width:"18px",height:"18px",borderRadius:"50%",background:"#e0e7ff",display:"flex",alignItems:"center",
        justifyContent:"center",fontSize:"14px",color:"#2563EB",cursor:"pointer",opacity:0,transition:"opacity 150ms"});
      addBtn.textContent="+";
      addBtn.addEventListener("mouseenter",e=>e.currentTarget.style.opacity=1);
      addBtn.addEventListener("mouseleave",e=>e.currentTarget.style.opacity=0);
      addBtn.addEventListener("click",e=>{e.stopPropagation();openAdd(d);});
      hdr.appendChild(addBtn);
    }
    children.push(hdr);
    holidays.forEach(h=>{
      const hol=el("div",{fontSize:"10px",padding:"1px 5px",borderRadius:"4px",background:"#fef3c7",color:"#92400e",
        fontWeight:600,whiteSpace:"nowrap",overflow:"hidden",textOverflow:"ellipsis",marginBottom:"2px",border:"1px solid #fde68a"});
      hol.textContent=`${h.emoji} ${h.name}`;children.push(hol);
    });
    evs.slice(0,2).forEach(ev=>children.push(makeDraggableChip(ev)));
    if(evs.length>2){const more=el("div",{fontSize:"11px",color:"#6b7280",paddingLeft:"2px"});more.textContent=`+${evs.length-2} more`;children.push(more);}
    const cell=makeDropCell(dk,()=>{selectedDate=d;if(cur)currentDate=d;render();},
      {background:isHoliday&&cur?"#fffbf0":"#fff",minHeight:"96px",padding:"6px 8px",
       borderTop:`2px solid ${isSel?activeProfile.color:isHoliday&&cur?"#fbbf24":"transparent"}`,opacity:cur?1:0.35},
      children);
    grid.appendChild(cell);
  });
  wrap.appendChild(grid);
  return wrap;
}

// ─── Week View ────────────────────────────────────────────────────────────────
function buildWeekView(){
  const days=getWeekDays(currentDate);
  const wrap=el("div",{flex:1,overflow:"auto",padding:"0 1rem 1rem"});
  const grid=el("div",{display:"grid",gridTemplateColumns:"52px repeat(7,1fr)",gap:"1px",background:"#e5e7eb",borderRadius:"12px",overflow:"hidden"});
  grid.appendChild(el("div",{background:"#f9fafb"}));
  days.forEach(d=>{
    const isToday=sameDay(d,today());
    const cell=el("div",{background:"#f9fafb",padding:"8px 4px",textAlign:"center",cursor:"pointer"});
    cell.addEventListener("click",()=>{selectedDate=d;currentDate=d;changeView("day");});
    const dayLbl=el("div",{fontSize:"11px",fontWeight:700,color:"#9ca3af",textTransform:"uppercase",letterSpacing:"0.05em"});
    dayLbl.textContent=DAYS[d.getDay()];
    const numWrap=el("div",{width:"30px",height:"30px",borderRadius:"50%",margin:"3px auto 0",display:"flex",alignItems:"center",justifyContent:"center",
      background:isToday?activeProfile.color:"transparent",color:isToday?"#fff":"#111827",fontSize:"14px",fontWeight:600});
    numWrap.textContent=d.getDate();
    cell.appendChild(dayLbl);cell.appendChild(numWrap);
    (HOLIDAY_MAP[dateKey(d)]||[]).forEach(h=>{
      const he=el("div",{fontSize:"9px",color:"#92400e",fontWeight:600,lineHeight:1.2,marginTop:"1px"});
      he.textContent=h.emoji;cell.appendChild(he);
    });
    grid.appendChild(cell);
  });
  HOURS.forEach(h=>{
    const lbl=el("div",{background:"#fff",padding:"0 8px",textAlign:"right",fontSize:"11px",color:"#9ca3af",paddingTop:"5px",borderTop:"1px solid #f3f4f6"});
    lbl.textContent=h===0?"":fmt12(`${pad(h)}:00`);
    grid.appendChild(lbl);
    days.forEach(d=>{
      const dk=dateKey(d);
      const evs=eventsForDate(d).filter(ev=>!ev.allDay&&ev.startTime&&parseInt(ev.startTime.split(":")[0])===h);
      const children=evs.map(ev=>{
        const pill=el("div",{fontSize:"11px",padding:"2px 5px",borderRadius:"4px",background:cat(ev.cat).color,color:"#fff",
          fontWeight:600,marginBottom:"2px",cursor:"grab",userSelect:"none",
          textDecoration:ev.done?"line-through":"none",transition:"opacity 120ms"});
        if(draggingId===ev.id)pill.classList.add("dragging");
        pill.draggable=true;pill.textContent=ev.title;
        pill.addEventListener("dragstart",e=>onDragStart(e,ev.id));
        pill.addEventListener("dragend",onDragEnd);
        pill.addEventListener("click",e=>{e.stopPropagation();openEdit(ev);});
        return pill;
      });
      grid.appendChild(makeDropCell(dk,()=>openAdd(d),{background:"#fff",minHeight:"52px",borderTop:"1px solid #f3f4f6",padding:"3px 4px"},children));
    });
  });
  wrap.appendChild(grid);
  return wrap;
}

// ─── Day View ─────────────────────────────────────────────────────────────────
function buildDayView(){
  const dk=dateKey(currentDate);
  const allDayEvs=eventsForDate(currentDate).filter(e=>e.allDay);
  const timed=eventsForDate(currentDate).filter(e=>!e.allDay);
  const dayHolidays=HOLIDAY_MAP[dk]||[];
  const wrap=el("div",{flex:1,overflow:"auto",padding:"0 1rem 1rem",display:"flex",flexDirection:"column",gap:"12px"});
  if(dayHolidays.length>0){
    const hb=el("div",{background:"linear-gradient(135deg,#fef3c7,#fde68a)",borderRadius:"10px",padding:"10px 16px",display:"flex",alignItems:"center",gap:"10px",border:"1px solid #fcd34d"});
    const em=el("span",{fontSize:"22px"});em.textContent=dayHolidays[0].emoji;
    const di=el("div");
    const dn=el("div",{fontSize:"14px",fontWeight:700,color:"#78350f"});dn.textContent=dayHolidays.map(h=>h.name).join(" · ");
    const ds=el("div",{fontSize:"12px",color:"#92400e",opacity:0.8});ds.textContent="Public Holiday";
    ap(di,dn,ds);ap(hb,em,di);wrap.appendChild(hb);
  }
  if(allDayEvs.length>0){
    const label=el("div",{fontSize:"11px",fontWeight:700,color:"#9ca3af",marginBottom:"6px",textTransform:"uppercase",letterSpacing:"0.06em"});
    label.textContent="All day";
    wrap.appendChild(makeDropCell(dk,()=>openAdd(currentDate),{background:"#f9fafb",borderRadius:"10px",padding:"10px 14px"},[label,...allDayEvs.map(makeEventPill)]));
  }
  const timeline=el("div",{background:"#fff",border:"1px solid #e5e7eb",borderRadius:"10px",overflow:"hidden"});
  HOURS.forEach(h=>{
    const evs=timed.filter(ev=>ev.startTime&&parseInt(ev.startTime.split(":")[0])===h);
    const isNow=new Date().getHours()===h&&sameDay(currentDate,today());
    const timeLbl=el("div",{width:"60px",padding:"8px 10px",fontSize:"12px",color:isNow?activeProfile.color:"#9ca3af",fontWeight:isNow?700:400,flexShrink:0,borderRight:"1px solid #f3f4f6"});
    timeLbl.textContent=h===0?"12am":h<12?`${h}am`:h===12?"12pm":`${h-12}pm`;
    const evArea=el("div",{flex:1,padding:"4px 8px",display:"flex",flexDirection:"column",gap:"3px"});
    evs.forEach(ev=>{
      const pill=el("div",{display:"flex",alignItems:"center",gap:"8px",padding:"5px 8px",borderRadius:"7px",
        background:cat(ev.cat).bg,cursor:"grab",userSelect:"none",transition:"opacity 120ms"});
      if(draggingId===ev.id)pill.classList.add("dragging");
      pill.draggable=true;
      pill.addEventListener("dragstart",e=>onDragStart(e,ev.id));
      pill.addEventListener("dragend",onDragEnd);
      pill.addEventListener("click",e=>{e.stopPropagation();openEdit(ev);});
      const bar=el("div",{width:"3px",height:"28px",borderRadius:"2px",background:cat(ev.cat).color,flexShrink:0});
      const info=el("div",{flex:1});
      const t=el("div",{fontSize:"13px",fontWeight:600,color:cat(ev.cat).text,textDecoration:ev.done?"line-through":"none"});t.textContent=ev.title;
      const s=el("div",{fontSize:"11px",color:cat(ev.cat).text,opacity:0.7});
      s.textContent=`${fmt12(ev.startTime)}${ev.endTime?` – ${fmt12(ev.endTime)}`:""}`;
      ap(info,t,s);
      const btns=el("div",{display:"flex",gap:"2px"});
      const chk=el("button",{border:"none",background:"none",cursor:"pointer",fontSize:"14px",padding:"3px",color:ev.done?activeProfile.color:"#9ca3af"});
      chk.textContent="✓";chk.addEventListener("click",e=>{e.stopPropagation();toggleDone(ev.id);});
      const del=el("button",{border:"none",background:"none",cursor:"pointer",fontSize:"13px",color:"#dc2626",padding:"3px"});
      del.textContent="✕";del.addEventListener("click",e=>{e.stopPropagation();deleteEvent(ev.id);});
      ap(btns,chk,del);ap(pill,bar,info,btns);evArea.appendChild(pill);
    });
    timeline.appendChild(makeDropCell(dk,()=>openAdd(currentDate),{display:"flex",borderBottom:"1px solid #f3f4f6",minHeight:"56px",background:isNow?"#eff6ff":"#fff"},[timeLbl,evArea]));
  });
  wrap.appendChild(timeline);
  return wrap;
}

// ─── List View ────────────────────────────────────────────────────────────────
function buildListView(){
  const sorted=[...getFilteredEvents()].sort((a,b)=>a.date.localeCompare(b.date)||(a.startTime||"").localeCompare(b.startTime||""));
  const groups={};
  sorted.forEach(ev=>{if(!groups[ev.date])groups[ev.date]=[];groups[ev.date].push(ev);});
  const wrap=el("div",{flex:1,overflow:"auto",padding:"0 1rem 1rem",display:"flex",flexDirection:"column",gap:"14px"});
  if(!Object.keys(groups).length){
    const empty=el("div",{flex:1,display:"flex",flexDirection:"column",alignItems:"center",justifyContent:"center",color:"#9ca3af",gap:"10px",padding:"40px 0"});
    const ico=el("div",{fontSize:"44px"});ico.textContent="📅";
    const msg=el("div",{fontSize:"15px",fontWeight:500});msg.textContent="No events found";
    ap(empty,ico,msg);wrap.appendChild(empty);return wrap;
  }
  Object.entries(groups).forEach(([dk,evs])=>{
    const d=new Date(dk+"T00:00:00"),isToday=dk===dateKey(today());
    const group=el("div");
    const hdr=el("div",{display:"flex",alignItems:"center",gap:"10px",marginBottom:"7px"});
    const circle=el("div",{width:"38px",height:"38px",borderRadius:"50%",
      background:isToday?activeProfile.color:"#f3f4f6",display:"flex",flexDirection:"column",alignItems:"center",justifyContent:"center",flexShrink:0,
      boxShadow:isToday?`0 2px 8px ${activeProfile.color}44`:"none"});
    const mo=el("span",{fontSize:"9px",fontWeight:800,color:isToday?"#bfdbfe":"#9ca3af",lineHeight:1,textTransform:"uppercase",letterSpacing:"0.05em"});
    mo.textContent=MONTHS[d.getMonth()].slice(0,3);
    const dy=el("span",{fontSize:"16px",fontWeight:700,color:isToday?"#fff":"#374151",lineHeight:1});
    dy.textContent=d.getDate();
    ap(circle,mo,dy);
    const info=el("div");
    const dl=el("div",{fontSize:"14px",fontWeight:600,color:"#111827"});dl.textContent=`${isToday?"Today — ":""}${DAYS[d.getDay()]}, ${MONTHS[d.getMonth()]} ${d.getDate()}`;
    const cnt=el("div",{fontSize:"12px",color:"#9ca3af"});cnt.textContent=`${evs.length} event${evs.length!==1?"s":""}`;
    ap(info,dl,cnt);ap(hdr,circle,info);
    const pills=el("div",{display:"flex",flexDirection:"column",gap:"2px",paddingLeft:"48px"});
    evs.forEach(ev=>pills.appendChild(makeEventPill(ev)));
    ap(group,hdr,pills);wrap.appendChild(group);
  });
  return wrap;
}

// ─── Top Bar ──────────────────────────────────────────────────────────────────
function buildTopbar(){
  const topbar=document.getElementById("topbar");
  topbar.innerHTML="";
  const profWrap=el("div",{position:"relative"});
  const profBtn=el("button",{display:"flex",alignItems:"center",gap:"8px",padding:"5px 10px 5px 6px",
    border:`1.5px solid ${activeProfile.color}`,borderRadius:"10px",background:"#fff",cursor:"pointer",transition:"box-shadow 150ms"});
  profBtn.addEventListener("mouseenter",e=>e.currentTarget.style.boxShadow=`0 0 0 3px ${activeProfile.color}22`);
  profBtn.addEventListener("mouseleave",e=>e.currentTarget.style.boxShadow="none");
  profBtn.addEventListener("click",e=>{e.stopPropagation();showProfilePanel=!showProfilePanel;showNewProfile=false;render();});
  const avatar=el("div",{width:"26px",height:"26px",borderRadius:"50%",background:activeProfile.color,display:"flex",alignItems:"center",justifyContent:"center",fontSize:"12px",color:"#fff",fontWeight:800});
  avatar.textContent=activeProfile.name[0].toUpperCase();
  const nameSpan=el("span",{fontSize:"13px",fontWeight:600,color:"#111827"});nameSpan.textContent=activeProfile.name;
  const arr=el("span",{fontSize:"10px",color:"#9ca3af",marginLeft:"2px"});arr.textContent="▾";
  ap(profBtn,avatar,nameSpan,arr);
  profWrap.appendChild(profBtn);
  if(showProfilePanel){
    const panel=el("div",{position:"absolute",top:"calc(100% + 8px)",left:0,background:"#fff",
      border:"1px solid #e5e7eb",borderRadius:"14px",boxShadow:"0 10px 40px rgba(0,0,0,0.13)",minWidth:"230px",zIndex:100,overflow:"hidden"});
    panel.className="profile-panel";
    panel.addEventListener("click",e=>e.stopPropagation());
    const ptitle=el("div",{padding:"12px 14px 6px",fontSize:"11px",fontWeight:700,color:"#9ca3af",textTransform:"uppercase",letterSpacing:"0.08em"});
    ptitle.textContent="Profiles";panel.appendChild(ptitle);
    profiles.forEach(p=>{
      const row=el("div",{display:"flex",alignItems:"center",gap:"10px",padding:"9px 14px",cursor:"pointer",
        background:p.id===activeProfileId?"#f0f9ff":"#fff",transition:"background 120ms"});
      row.addEventListener("mouseenter",e=>{if(p.id!==activeProfileId)e.currentTarget.style.background="#f9fafb";});
      row.addEventListener("mouseleave",e=>{e.currentTarget.style.background=p.id===activeProfileId?"#f0f9ff":"#fff";});
      row.addEventListener("click",()=>switchProfile(p.id));
      const av=el("div",{width:"30px",height:"30px",borderRadius:"50%",background:p.color,display:"flex",alignItems:"center",justifyContent:"center",fontSize:"13px",color:"#fff",fontWeight:800,flexShrink:0});
      av.textContent=p.name[0].toUpperCase();
      const nm=el("span",{flex:1,fontSize:"14px",fontWeight:p.id===activeProfileId?600:400,color:"#111827"});nm.textContent=p.name;
      row.appendChild(av);row.appendChild(nm);
      if(p.id===activeProfileId){const ck=el("span",{fontSize:"13px",color:p.color,fontWeight:700});ck.textContent="✓";row.appendChild(ck);}
      if(profiles.length>1&&p.id!==activeProfileId){
        const del=el("button",{border:"none",background:"none",cursor:"pointer",color:"#dc2626",fontSize:"13px",padding:"2px 4px",opacity:0.55,borderRadius:"4px"});
        del.title="Remove profile";del.textContent="✕";
        del.addEventListener("click",e=>{e.stopPropagation();deleteProfile(p.id);});
        row.appendChild(del);
      }
      panel.appendChild(row);
    });
    const footer=el("div",{borderTop:"1px solid #f3f4f6",padding:"8px 10px"});
    if(!showNewProfile){
      const addBtn=el("button",{width:"100%",padding:"7px 12px",border:"1.5px dashed #d1d5db",borderRadius:"9px",background:"none",
        cursor:"pointer",fontSize:"13px",color:"#6b7280",fontWeight:500,transition:"border-color 150ms"});
      addBtn.textContent="+ Add profile";
      addBtn.addEventListener("mouseenter",e=>e.target.style.borderColor=activeProfile.color);
      addBtn.addEventListener("mouseleave",e=>e.target.style.borderColor="#d1d5db");
      addBtn.addEventListener("click",e=>{e.stopPropagation();showNewProfile=true;render();});
      footer.appendChild(addBtn);
    } else {
      const form2=el("div",{display:"flex",flexDirection:"column",gap:"8px",padding:"2px 4px 4px"});
      form2.addEventListener("click",e=>e.stopPropagation());
      const inp=el("input",{width:"100%",padding:"7px 10px",border:"1.5px solid #e5e7eb",borderRadius:"8px",fontSize:"13px",outline:"none"});
      inp.placeholder="Name…";inp.value=npName;
      inp.addEventListener("input",e=>{npName=e.target.value;});
      inp.addEventListener("keydown",e=>{if(e.key==="Enter")addProfile();});
      setTimeout(()=>inp.focus(),30);
      const colors=el("div",{display:"flex",gap:"5px",flexWrap:"wrap"});
      PROFILE_COLORS.forEach(c=>{
        const swatch=el("div",{width:"22px",height:"22px",borderRadius:"50%",background:c,cursor:"pointer",
          border:npColor===c?"3px solid #111827":"2px solid transparent",transition:"border 120ms"});
        swatch.addEventListener("click",e=>{e.stopPropagation();npColor=c;render();showProfilePanel=true;showNewProfile=true;});
        colors.appendChild(swatch);
      });
      const btnRow=el("div",{display:"flex",gap:"6px"});
      const cancel=el("button",{flex:1,padding:"6px",border:"1px solid #e5e7eb",borderRadius:"7px",background:"#fff",cursor:"pointer",fontSize:"12px"});
      cancel.textContent="Cancel";cancel.addEventListener("click",e=>{e.stopPropagation();showNewProfile=false;npName="";render();showProfilePanel=true;});
      const create=el("button",{flex:1,padding:"6px",border:"none",borderRadius:"7px",
        background:npName.trim()?"#2563EB":"#93c5fd",color:"#fff",
        cursor:npName.trim()?"pointer":"not-allowed",fontSize:"12px",fontWeight:600});
      create.textContent="Create";create.addEventListener("click",e=>{e.stopPropagation();addProfile();});
      ap(btnRow,cancel,create);ap(form2,inp,colors,btnRow);footer.appendChild(form2);
    }
    panel.appendChild(footer);
    profWrap.appendChild(panel);
  }
  topbar.appendChild(profWrap);
  const div=el("div",{width:"1px",height:"24px",background:"#e5e7eb"});topbar.appendChild(div);
  const todayBtn=el("button",{padding:"5px 12px",border:"1px solid #d1d5db",borderRadius:"8px",fontSize:"13px",background:"#fff",cursor:"pointer",fontWeight:500,color:"#374151",transition:"background 120ms"});
  todayBtn.textContent="Today";
  todayBtn.addEventListener("mouseenter",e=>e.target.style.background="#f3f4f6");
  todayBtn.addEventListener("mouseleave",e=>e.target.style.background="#fff");
  todayBtn.addEventListener("click",goToday);
  topbar.appendChild(todayBtn);
  const navWrap=el("div",{display:"flex",gap:"1px",background:"#f3f4f6",borderRadius:"8px",padding:"2px"});
  const prev=el("button",{border:"none",background:"none",cursor:"pointer",padding:"4px 9px",borderRadius:"6px",fontSize:"16px",color:"#374151",transition:"background 120ms"});
  prev.textContent="‹";prev.addEventListener("mouseenter",e=>e.target.style.background="#e5e7eb");prev.addEventListener("mouseleave",e=>e.target.style.background="none");prev.addEventListener("click",prevPeriod);
  const next=el("button",{border:"none",background:"none",cursor:"pointer",padding:"4px 9px",borderRadius:"6px",fontSize:"16px",color:"#374151",transition:"background 120ms"});
  next.textContent="›";next.addEventListener("mouseenter",e=>e.target.style.background="#e5e7eb");next.addEventListener("mouseleave",e=>e.target.style.background="none");next.addEventListener("click",nextPeriod);
  ap(navWrap,prev,next);topbar.appendChild(navWrap);
  const lbl=el("span",{fontSize:"14px",fontWeight:600,color:"#111827",flex:1,minWidth:"130px"});
  lbl.textContent=periodLabel();topbar.appendChild(lbl);
  const tabs=el("div",{display:"flex",gap:"2px",background:"#f3f4f6",borderRadius:"9px",padding:"2px"});
  ["month","week","day","list"].forEach(v=>{
    const btn=el("button",{padding:"5px 10px",borderRadius:"7px",border:"none",fontSize:"12px",fontWeight:600,cursor:"pointer",textTransform:"capitalize",
      background:view===v?"#fff":"none",color:view===v?activeProfile.color:"#6b7280",
      boxShadow:view===v?"0 1px 4px rgba(0,0,0,0.1)":"none",transition:"background 160ms,color 160ms,box-shadow 160ms"});
    btn.textContent=v;btn.addEventListener("click",()=>changeView(v));tabs.appendChild(btn);
  });
  topbar.appendChild(tabs);
  const searchWrap=el("div",{position:"relative"});
  const searchIcon=el("span",{position:"absolute",left:"10px",top:"50%",transform:"translateY(-50%)",fontSize:"13px",color:"#9ca3af",pointerEvents:"none",userSelect:"none"});
  searchIcon.textContent="⌕";
  const searchInp=el("input",{paddingLeft:"28px",paddingRight:"10px",height:"34px",border:"1px solid #d1d5db",borderRadius:"8px",fontSize:"13px",outline:"none",width:"150px",background:"#f9fafb",transition:"border-color 150ms"});
  searchInp.value=searchQuery;searchInp.placeholder="Search…";
  searchInp.addEventListener("focus",e=>e.target.style.borderColor=activeProfile.color);
  searchInp.addEventListener("blur",e=>e.target.style.borderColor="#d1d5db");
  searchInp.addEventListener("input",e=>{searchQuery=e.target.value;render();});
  ap(searchWrap,searchIcon,searchInp);topbar.appendChild(searchWrap);
  const sel=el("select",{height:"34px",border:"1px solid #d1d5db",borderRadius:"8px",fontSize:"13px",padding:"0 8px",background:"#f9fafb",color:"#374151"});
  const allOpt=el("option");allOpt.value="all";allOpt.textContent="All";sel.appendChild(allOpt);
  CATEGORIES.forEach(c=>{const opt=el("option");opt.value=c.id;opt.textContent=c.label;sel.appendChild(opt);});
  sel.value=filterCat;sel.addEventListener("change",e=>{filterCat=e.target.value;render();});
  topbar.appendChild(sel);
  const newBtn=el("button",{padding:"7px 16px",background:activeProfile.color,color:"#fff",border:"none",borderRadius:"8px",fontSize:"13px",
    fontWeight:600,cursor:"pointer",boxShadow:`0 2px 8px ${activeProfile.color}44`,transition:"filter 150ms,box-shadow 150ms"});
  newBtn.textContent="+ New Event";
  newBtn.addEventListener("mouseenter",e=>{e.target.style.filter="brightness(1.1)";e.target.style.boxShadow=`0 4px 16px ${activeProfile.color}66`;});
  newBtn.addEventListener("mouseleave",e=>{e.target.style.filter="none";e.target.style.boxShadow=`0 2px 8px ${activeProfile.color}44`;});
  newBtn.addEventListener("click",()=>openAdd(selectedDate));
  topbar.appendChild(newBtn);
  if(showProfilePanel){
    document.addEventListener("click",function handler(){showProfilePanel=false;render();document.removeEventListener("click",handler);},{once:true});
  }
}

// ─── Modal ────────────────────────────────────────────────────────────────────
function buildModal(){
  const root=document.getElementById("modal-root");
  root.innerHTML="";
  if(!showModal)return;
  const backdrop=el("div",{position:"fixed",inset:0,background:"rgba(0,0,0,0.38)",display:"flex",alignItems:"center",justifyContent:"center",zIndex:1000,padding:"16px"});
  backdrop.className="modal-backdrop";
  backdrop.addEventListener("click",closeModal);
  const panel=el("div",{background:"#fff",borderRadius:"18px",padding:"26px",width:"100%",maxWidth:"460px",boxShadow:"0 24px 60px rgba(0,0,0,0.18)"});
  panel.className="modal-panel";
  panel.addEventListener("click",e=>e.stopPropagation());
  const hdr=el("div",{display:"flex",alignItems:"center",gap:"10px",marginBottom:"20px"});
  const accent=el("div",{width:"6px",height:"28px",borderRadius:"3px",background:activeProfile.color});
  const htitle=el("h2",{fontSize:"17px",fontWeight:700,color:"#111827",flex:1});htitle.textContent=editingEvent?"Edit Event":"New Event";
  const profName=el("span",{fontSize:"12px",color:"#9ca3af",fontWeight:500});profName.textContent=activeProfile.name;
  const closeBtn=el("button",{border:"none",background:"none",fontSize:"22px",cursor:"pointer",color:"#9ca3af",lineHeight:1,padding:"0 4px"});
  closeBtn.textContent="×";closeBtn.addEventListener("click",closeModal);
  ap(hdr,accent,htitle,profName,closeBtn);
  const body=el("div",{display:"flex",flexDirection:"column",gap:"14px"});
  // Title
  const titleGroup=el("div");
  const titleLbl=el("label",{fontSize:"12px",fontWeight:600,color:"#374151",marginBottom:"4px",display:"block"});titleLbl.textContent="Title";
  const titleInp=el("input",{width:"100%",padding:"9px 12px",border:"1.5px solid #e5e7eb",borderRadius:"8px",fontSize:"14px",outline:"none",transition:"border-color 150ms",fontFamily:"inherit"});
  titleInp.id="modal-title-input";titleInp.value=form.title;titleInp.placeholder="Event title…";
  titleInp.addEventListener("input",e=>{form.title=e.target.value;});
  titleInp.addEventListener("keydown",e=>{if(e.key==="Enter")saveEvent();});
  titleInp.addEventListener("focus",e=>e.target.style.borderColor=activeProfile.color);
  titleInp.addEventListener("blur",e=>e.target.style.borderColor="#e5e7eb");
  ap(titleGroup,titleLbl,titleInp);
  // Date + All Day
  const dateRow=el("div",{display:"flex",gap:"10px"});
  const dateGroup=el("div",{flex:1});
  const dateLbl=el("label",{fontSize:"12px",fontWeight:600,color:"#374151",marginBottom:"4px",display:"block"});dateLbl.textContent="Date";
  const dateInp=el("input",{width:"100%",padding:"9px 12px",border:"1.5px solid #e5e7eb",borderRadius:"8px",fontSize:"14px",outline:"none",transition:"border-color 150ms"});
  dateInp.type="date";dateInp.value=form.date;
  dateInp.addEventListener("change",e=>{form.date=e.target.value;});
  ap(dateGroup,dateLbl,dateInp);
  const allDayGroup=el("div",{display:"flex",flexDirection:"column",justifyContent:"flex-end",paddingBottom:"3px"});
  const allDayLbl=el("label",{display:"flex",alignItems:"center",gap:"6px",fontSize:"13px",color:"#374151",cursor:"pointer",whiteSpace:"nowrap"});
  const allDayChk=el("input",{width:"15px",height:"15px",accentColor:activeProfile.color});
  allDayChk.type="checkbox";allDayChk.checked=form.allDay;
  allDayChk.addEventListener("change",e=>{form.allDay=e.target.checked;rebuildModalBody();});
  ap(allDayLbl,allDayChk,"All day");allDayGroup.appendChild(allDayLbl);
  ap(dateRow,dateGroup,allDayGroup);
  // Time
  let timeRow=null;
  if(!form.allDay){
    timeRow=el("div",{display:"flex",gap:"10px"});
    const sg=el("div",{flex:1}),eg=el("div",{flex:1});
    const sl=el("label",{fontSize:"12px",fontWeight:600,color:"#374151",marginBottom:"4px",display:"block"});sl.textContent="Start";
    const si=el("input",{width:"100%",padding:"9px 12px",border:"1.5px solid #e5e7eb",borderRadius:"8px",fontSize:"14px",outline:"none"});
    si.type="time";si.value=form.startTime;si.addEventListener("change",e=>{form.startTime=e.target.value;});
    const el2=el("label",{fontSize:"12px",fontWeight:600,color:"#374151",marginBottom:"4px",display:"block"});el2.textContent="End";
    const ei=document.createElement("input");Object.assign(ei.style,{width:"100%",padding:"9px 12px",border:"1.5px solid #e5e7eb",borderRadius:"8px",fontSize:"14px",outline:"none"});
    ei.type="time";ei.value=form.endTime;ei.addEventListener("change",e=>{form.endTime=e.target.value;});
    ap(sg,sl,si);ap(eg,el2,ei);ap(timeRow,sg,eg);
  }
  // Category
  const catGroup=el("div");
  const catLbl=el("label",{fontSize:"12px",fontWeight:600,color:"#374151",marginBottom:"4px",display:"block"});catLbl.textContent="Category";
  const catBtns=el("div",{display:"flex",gap:"6px",flexWrap:"wrap"});
  CATEGORIES.forEach(c=>{
    const btn=el("button",{padding:"5px 12px",borderRadius:"20px",border:`1.5px solid ${form.cat===c.id?c.color:"#e5e7eb"}`,
      background:form.cat===c.id?c.bg:"#fff",color:form.cat===c.id?c.text:"#374151",
      fontSize:"12px",fontWeight:600,cursor:"pointer",transition:"all 140ms"});
    btn.textContent=c.label;
    btn.addEventListener("click",()=>{form.cat=c.id;rebuildModalBody();});
    catBtns.appendChild(btn);
  });
  ap(catGroup,catLbl,catBtns);
  // Notes
  const notesGroup=el("div");
  const notesLbl=el("label",{fontSize:"12px",fontWeight:600,color:"#374151",marginBottom:"4px",display:"block"});notesLbl.textContent="Notes";
  const notesTA=el("textarea",{width:"100%",padding:"9px 12px",border:"1.5px solid #e5e7eb",borderRadius:"8px",fontSize:"14px",outline:"none",resize:"vertical",fontFamily:"inherit",transition:"border-color 150ms"});
  notesTA.rows=2;notesTA.value=form.notes;notesTA.placeholder="Optional notes…";
  notesTA.addEventListener("input",e=>{form.notes=e.target.value;});
  notesTA.addEventListener("focus",e=>e.target.style.borderColor=activeProfile.color);
  notesTA.addEventListener("blur",e=>e.target.style.borderColor="#e5e7eb");
  ap(notesGroup,notesLbl,notesTA);
  // Buttons
  const btnRow=el("div",{display:"flex",gap:"8px",justifyContent:"flex-end",marginTop:"4px"});
  if(editingEvent){
    const delBtn=el("button",{padding:"8px 16px",border:"1.5px solid #fca5a5",borderRadius:"8px",background:"#fff",color:"#dc2626",fontSize:"13px",fontWeight:600,cursor:"pointer"});
    delBtn.textContent="Delete";delBtn.addEventListener("click",()=>{deleteEvent(editingEvent.id);closeModal();});btnRow.appendChild(delBtn);
  }
  const cancelBtn=el("button",{padding:"8px 16px",border:"1.5px solid #e5e7eb",borderRadius:"8px",background:"#fff",color:"#374151",fontSize:"13px",fontWeight:600,cursor:"pointer"});
  cancelBtn.textContent="Cancel";cancelBtn.addEventListener("click",closeModal);
  const saveBtn=el("button",{padding:"8px 20px",border:"none",borderRadius:"8px",color:"#fff",fontSize:"13px",fontWeight:600,
    background:form.title.trim()?activeProfile.color:"#93c5fd",cursor:form.title.trim()?"pointer":"not-allowed",
    boxShadow:form.title.trim()?`0 2px 10px ${activeProfile.color}44`:"none",transition:"box-shadow 150ms"});
  saveBtn.textContent=editingEvent?"Save changes":"Add event";
  saveBtn.disabled=!form.title.trim();
  saveBtn.addEventListener("click",saveEvent);
  ap(btnRow,cancelBtn,saveBtn);
  ap(body,titleGroup,dateRow,...(timeRow?[timeRow]:[]),catGroup,notesGroup,btnRow);
  ap(panel,hdr,body);
  backdrop.appendChild(panel);
  root.appendChild(backdrop);
}

function rebuildModalBody(){
  const titleVal=document.getElementById("modal-title-input")?.value;
  if(titleVal!==undefined)form.title=titleVal;
  buildModal();
  setTimeout(()=>{const t=document.getElementById("modal-title-input");if(t){t.focus();t.setSelectionRange(t.value.length,t.value.length);}},10);
}

// ─── Main Render ──────────────────────────────────────────────────────────────
let lastViewKey=-1;
function render(){
  buildTopbar();
  const vc=document.getElementById("view-container");
  const shouldAnimate=viewKey!==lastViewKey;
  lastViewKey=viewKey;
  if(shouldAnimate){vc.style.opacity="0";vc.style.transform="translateY(10px)";vc.style.transition="";}
  vc.innerHTML="";
  if(view==="month")vc.appendChild(buildMonthView());
  else if(view==="week")vc.appendChild(buildWeekView());
  else if(view==="day")vc.appendChild(buildDayView());
  else vc.appendChild(buildListView());
  if(shouldAnimate){
    requestAnimationFrame(()=>{
      vc.style.transition="opacity 230ms ease,transform 230ms ease";
      vc.style.opacity="1";vc.style.transform="translateY(0)";
    });
  }
  buildModal();
}

render();
