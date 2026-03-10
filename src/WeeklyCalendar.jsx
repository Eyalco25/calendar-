import { useState, useRef, useEffect } from "react";

const DAYS_HE = ["ראשון", "שני", "שלישי", "רביעי", "חמישי", "שישי", "שבת"];
const HOURS = Array.from({ length: 17 }, (_, i) => i + 7); // 07:00–23:00
const HOUR_HEIGHT = 64;
const COL_START = 56;

const COLORS = [
  { id:"c1",  accent:"#FB923C", bg:"rgba(251,146,60,.14)"  },
  { id:"c2",  accent:"#60A5FA", bg:"rgba(96,165,250,.13)"  },
  { id:"c3",  accent:"#C084FC", bg:"rgba(192,132,252,.13)" },
  { id:"c4",  accent:"#34D399", bg:"rgba(52,211,153,.13)"  },
  { id:"c5",  accent:"#FACC15", bg:"rgba(250,204,21,.12)"  },
  { id:"c6",  accent:"#F87171", bg:"rgba(248,113,113,.13)" },
  { id:"c7",  accent:"#38BDF8", bg:"rgba(56,189,248,.12)"  },
  { id:"c8",  accent:"#F472B6", bg:"rgba(244,114,182,.13)" },
  { id:"c9",  accent:"#A3E635", bg:"rgba(163,230,53,.11)"  },
  { id:"c10", accent:"#94A3B8", bg:"rgba(148,163,184,.1)"  },
];

const THEMES = {
  dark: {
    bg:"#0D0A1A", surface:"#130F24", surface2:"#1A1530", surface3:"#221D3A",
    border:"#2D2650", border2:"#3D3560",
    text:"#EDE9FF", text2:"#9B93C4", text3:"#4E4873",
    accent:"#A78BFA", today:"#7C3AED",
    gridLine:"#2D2650", gridHalf:"#1E1A32", satBg:"#0F0B1E",
    nb:"#1A1530", nbBorder:"#2D2650", nbText:"#9B93C4",
    taskShadow:"rgba(120,80,255,.25)",
  },
  light: {
    bg:"#F4F2FF", surface:"#FFFFFF", surface2:"#FFFFFF", surface3:"#F0EEFF",
    border:"#DDD8F8", border2:"#C9C2F0",
    text:"#1E1340", text2:"#6B5FA8", text3:"#A89FCC",
    accent:"#7C3AED", today:"#7C3AED",
    gridLine:"#EAE6FA", gridHalf:"#F2F0FC", satBg:"#FAF8FF",
    nb:"#FFFFFF", nbBorder:"#DDD8F8", nbText:"#6B5FA8",
    taskShadow:"rgba(124,58,237,.12)",
  }
};
let D = THEMES.dark;

function getWeekStart(d) { const x=new Date(d); x.setDate(x.getDate()-x.getDay()); x.setHours(0,0,0,0); return x; }
function addDays(d,n) { const x=new Date(d); x.setDate(x.getDate()+n); return x; }
function fhm(h,m=0){ return `${String(h).padStart(2,"0")}:${String(m).padStart(2,"0")}`; }
function yToTime(y) {
  const raw=Math.max(0,y)/HOUR_HEIGHT+7;
  const hour=Math.floor(raw);
  let minute=Math.round(((raw-hour)*60)/15)*15;
  if(minute===60) return {hour:Math.min(hour+1,23),minute:0};
  return {hour:Math.min(hour,23),minute};
}
function timeToY(h,m=0){ return (h-7+m/60)*HOUR_HEIGHT; }
function getColor(id){ return COLORS.find(c=>c.id===id)||COLORS[1]; }

// Normalize title for matching: lowercase, strip punctuation/spaces
function normTitle(t){ return t.trim().toLowerCase().replace(/[\s\-_,\.]/g,""); }

let gid = 50;

// ── TIME PICKER: hour grid + 4 minute buttons, no scrolling ──────────
function TimePicker({ hour, minute, onChange, label, theme }) {
  const T = THEMES[theme];
  const [raw, setRaw] = useState("");
  const [inputErr, setInputErr] = useState(false);
  const hourRows = [];
  for (let i = 0; i < HOURS.length; i += 4) hourRows.push(HOURS.slice(i, i + 4));

  const parseRaw = (val) => {
    const clean = val.replace(/[^0-9]/g, "");
    if (clean.length === 3) {
      const h = parseInt(clean[0], 10);
      const m = parseInt(clean.slice(1), 10);
      return { h, m };
    } else if (clean.length === 4) {
      const h = parseInt(clean.slice(0, 2), 10);
      const m = parseInt(clean.slice(2), 10);
      return { h, m };
    } else if (clean.length === 1 || clean.length === 2) {
      const h = parseInt(clean, 10);
      return { h, m: 0 };
    }
    return null;
  };

  const commitRaw = () => {
    if (!raw) return;
    const parsed = parseRaw(raw);
    if (parsed && parsed.h >= 7 && parsed.h <= 23 && (parsed.m === 0 || parsed.m === 15 || parsed.m === 30 || parsed.m === 45)) {
      onChange(parsed.h, parsed.m);
      setRaw("");
      setInputErr(false);
    } else if (parsed && parsed.h >= 7 && parsed.h <= 23) {
      const rounded = Math.round(parsed.m / 15) * 15;
      const m = rounded >= 60 ? 45 : rounded;
      onChange(parsed.h, m);
      setRaw("");
      setInputErr(false);
    } else {
      setInputErr(true);
    }
  };

  return (
    <div style={{ flex:1 }}>
      <LL theme={theme}>{label}</LL>

      <input
        value={raw}
        onChange={e => { setRaw(e.target.value); setInputErr(false); }}
        onKeyDown={e => e.key === "Enter" && commitRaw()}
        onBlur={commitRaw}
        placeholder={fhm(hour, minute)}
        style={{
          width:"100%", padding:"7px 10px", borderRadius:8, marginBottom:8,
          border:`1.5px solid ${inputErr ? "#F87171" : T.border2}`,
          background:T.surface3, color:T.text, fontSize:15, fontWeight:700,
          fontFamily:"inherit", outline:"none", textAlign:"center",
          letterSpacing:"1px", colorScheme: theme === "dark" ? "dark" : "light",
        }}
      />

      <div style={{ textAlign:"center", fontSize:20, fontWeight:700, color:T.accent, letterSpacing:"2px", marginBottom:6 }}>
        {fhm(hour, minute)}
      </div>

      <div style={{ marginBottom:6 }}>
        {hourRows.map((row, ri) => (
          <div key={ri} style={{ display:"flex", gap:3, marginBottom:3 }}>
            {row.map(h => {
              const sel = h === hour;
              return (
                <div key={h} onClick={() => onChange(h, minute)}
                  style={{ flex:1, padding:"5px 0", textAlign:"center", borderRadius:6, cursor:"pointer", fontSize:11, fontWeight:sel?700:400,
                    color: sel ? "#fff" : T.text2,
                    background: sel ? T.accent : T.surface3,
                    border: `1px solid ${sel ? T.accent : T.border}`,
                    transition:"all .1s",
                  }}
                >{String(h).padStart(2,"0")}</div>
              );
            })}
          </div>
        ))}
      </div>

      <div style={{ display:"flex", gap:4 }}>
        {[0,15,30,45].map(m => {
          const sel = m === minute;
          return (
            <div key={m} onClick={() => onChange(hour, m)}
              style={{ flex:1, padding:"6px 0", textAlign:"center", borderRadius:6, cursor:"pointer", fontSize:12, fontWeight:sel?700:500,
                color: sel ? "#fff" : T.text2,
                background: sel ? T.accent : T.surface3,
                border: `1px solid ${sel ? T.accent : T.border}`,
                transition:"all .1s",
              }}
            >:{String(m).padStart(2,"0")}</div>
          );
        })}
      </div>
    </div>
  );
}

// ── TASK VIEW PANEL ───────────────────────────────────────────────────
function TaskPanel({ task, onClose, onEdit, onDelete }) {
  const color = getColor(task.colorId);
  return (
    <div onMouseDown={e=>e.stopPropagation()} style={{ position:"fixed", inset:0, zIndex:900, display:"flex", alignItems:"center", justifyContent:"center" }}>
      <div style={{ position:"absolute", inset:0, background:"rgba(0,0,0,.5)", backdropFilter:"blur(4px)" }} onClick={onClose} />
      <div style={{ position:"relative", zIndex:1, background:D.surface2, borderRadius:18, padding:"22px 24px", width:340, maxWidth:"92vw",
        boxShadow:`0 24px 60px rgba(0,0,0,.8), 0 0 0 1px ${D.border}`, direction:"rtl", borderTop:`3px solid ${color.accent}` }}>
        <button onClick={onClose} style={{ position:"absolute", top:14, left:16, background:"transparent", border:"none", color:D.text3, fontSize:18, cursor:"pointer", padding:4 }}>✕</button>
        <div style={{ display:"flex", alignItems:"center", gap:10, marginBottom:6 }}>
          <div style={{ width:10, height:10, borderRadius:"50%", background:color.accent, flexShrink:0 }} />
          <h2 style={{ margin:0, fontSize:18, fontWeight:700, color:D.text }}>{task.title}</h2>
        </div>
        <div style={{ fontSize:13, color:D.text2, marginBottom:3, paddingRight:20 }}>
          {fhm(task.startHour,task.startMin)} – {fhm(task.endHour,task.endMin)}
          {task.recurring && <span style={{ marginRight:8, fontSize:11, color:D.text3 }}>· ↻ מחזורי</span>}
        </div>
        <div style={{ fontSize:12, color:D.text3, marginBottom:16, paddingRight:20 }}>
          {task.days.map(i=>DAYS_HE[i]).join(", ")}
        </div>
        {task.note && (
          <div style={{ fontSize:13, color:D.text2, background:D.surface3, borderRadius:9, padding:"9px 12px", marginBottom:16, lineHeight:1.6 }}>
            {task.note}
          </div>
        )}
        <div style={{ display:"flex", gap:8 }}>
          <button onClick={()=>onDelete(task.id)} style={{ flex:1, padding:"9px 0", borderRadius:9, border:"1.5px solid #7F1D1D", background:"rgba(239,68,68,.08)", color:"#F87171", fontSize:13, fontWeight:600, cursor:"pointer", fontFamily:"inherit" }}>מחיקה</button>
          <button onClick={()=>onEdit(task)} style={{ flex:2, padding:"9px 0", borderRadius:9, border:"none", background:"linear-gradient(135deg,#7C3AED,#A78BFA)", color:"#fff", fontSize:13, fontWeight:700, cursor:"pointer", fontFamily:"inherit" }}>עריכה</button>
        </div>
      </div>
    </div>
  );
}

// ── COLOR SUGGESTION BANNER ───────────────────────────────────────────
function ColorSuggestion({ colorId, title, onAccept, onDismiss }) {
  const color = getColor(colorId);
  return (
    <div style={{ display:"flex", alignItems:"center", gap:10, padding:"9px 12px", borderRadius:10,
      border:`1px solid ${color.accent}44`, background:`${color.accent}11`, marginBottom:12 }}>
      <div style={{ width:10, height:10, borderRadius:"50%", background:color.accent, flexShrink:0 }} />
      <span style={{ fontSize:12, color:D.text2, flex:1 }}>
        קיימת כבר "<b style={{color:D.text}}>{title}</b>" — לשייך לאותה קבוצת צבע?
      </span>
      <button onClick={onAccept} style={{ padding:"4px 10px", borderRadius:7, border:`1px solid ${color.accent}`, background:"transparent", color:color.accent, fontSize:12, fontWeight:600, cursor:"pointer", fontFamily:"inherit" }}>כן</button>
      <button onClick={onDismiss} style={{ padding:"4px 8px", borderRadius:7, border:"none", background:"transparent", color:D.text3, fontSize:12, cursor:"pointer", fontFamily:"inherit" }}>✕</button>
    </div>
  );
}

// ── LABEL ─────────────────────────────────────────────────────────────
function LL({children, theme="dark"}){
  const T = THEMES[theme];
  return <div style={{fontSize:11,fontWeight:600,color:T.text3,marginBottom:5,letterSpacing:"0.4px",textTransform:"uppercase"}}>{children}</div>;
}

// ── MAIN ──────────────────────────────────────────────────────────────
export default function WeeklyCalendar() {
  const today = new Date();
  const [theme, setTheme] = useState("dark");
  D = THEMES[theme];
  const toggleTheme = () => setTheme(t => t === "dark" ? "light" : "dark");
  const [weekStart, setWeekStart] = useState(() => getWeekStart(today));

  const [colorMemory, setColorMemory] = useState(() => {
    try { return JSON.parse(localStorage.getItem("cal_colorMemory") || "{}"); } catch { return {}; }
  });

  const [tasks, setTasks] = useState(() => {
    try { return JSON.parse(localStorage.getItem("cal_tasks") || "[]"); } catch { return []; }
  });

  useEffect(() => {
    try { localStorage.setItem("cal_tasks", JSON.stringify(tasks)); } catch {}
  }, [tasks]);

  useEffect(() => {
    try { localStorage.setItem("cal_colorMemory", JSON.stringify(colorMemory)); } catch {}
  }, [colorMemory]);

  const [showModal, setShowModal]     = useState(false);
  const [viewTask, setViewTask]       = useState(null);
  const [editId, setEditId]           = useState(null);
  const [form, setForm]               = useState(null);
  const [colorSuggestion, setColorSuggestion] = useState(null);
  const [dragging, setDragging]       = useState(null);
  const [resizing, setResizing]       = useState(null);
  const [drawing, setDrawing]         = useState(null);
  const [formError, setFormError]     = useState("");
  const colRefs = useRef({});

  const isCurrentWeek = getWeekStart(today).getTime() === weekStart.getTime();
  const currentWeekKey = weekStart.getTime();
  const visibleTasks = dayIdx => tasks.filter(t => {
    if (!t.days.includes(dayIdx)) return false;
    if (t.recurring) return true;
    return (t.weekKey ?? getWeekStart(today).getTime()) === currentWeekKey;
  });

  const prevWeek = () => setWeekStart(d=>addDays(d,-7));
  const nextWeek = () => setWeekStart(d=>addDays(d,7));
  const goToday  = () => setWeekStart(getWeekStart(today));

  const weekLabel = () => {
    const M=["ינואר","פברואר","מרץ","אפריל","מאי","יוני","יולי","אוגוסט","ספטמבר","אוקטובר","נובמבר","דצמבר"];
    const s=weekStart, e=addDays(s,6);
    return s.getMonth()===e.getMonth()?`${M[s.getMonth()]} ${s.getFullYear()}`:`${M[s.getMonth()]}–${M[e.getMonth()]} ${s.getFullYear()}`;
  };

  const handleTitleChange = (val) => {
    const norm = normTitle(val);
    if (norm && colorMemory[norm]) {
      setColorSuggestion(null);
      setForm(f => ({...f, title:val, colorId:colorMemory[norm]}));
      return;
    }
    const match = norm && norm.length >= 2
      ? tasks.find(t => t.id !== editId && normTitle(t.title) === norm)
      : null;
    setColorSuggestion(match ? { colorId: match.colorId, matchTitle: match.title } : null);
    setForm(f => ({...f, title:val}));
  };

  const openNew = (pre={}) => {
    setEditId(null);
    setColorSuggestion(null);
    setFormError("");
    setForm({ title:"", days:pre.days??[0], startHour:pre.startHour??9, startMin:pre.startMin??0,
              endHour:pre.endHour??10, endMin:pre.endMin??0, colorId:"c2", recurring:false, note:"" });
    setShowModal(true);
  };

  const openEdit = task => {
    setViewTask(null);
    setEditId(task.id);
    setColorSuggestion(null);
    setFormError("");
    setForm({...task, days:[...task.days]});
    setShowModal(true);
  };

  const saveTask = () => {
    if (!form.title.trim()) { setFormError("יש להזין שם למשימה"); return; }
    if (form.days.length === 0) { setFormError("יש לבחור לפחות יום אחד"); return; }
    if (form.endHour*60+form.endMin <= form.startHour*60+form.startMin) { setFormError("שעת הסיום חייבת להיות אחרי שעת ההתחלה"); return; }
    setFormError("");
    const norm = normTitle(form.title);
    if (norm) setColorMemory(m => ({...m, [norm]: form.colorId}));
    if (editId!==null) setTasks(t=>t.map(x=>x.id===editId?{...form,id:editId}:x));
    else setTasks(t=>[...t,{...form,id:gid++,weekKey:currentWeekKey}]);
    setShowModal(false);
    setColorSuggestion(null);
  };

  const deleteTask = id => { setTasks(t=>t.filter(x=>x.id!==id)); setViewTask(null); setShowModal(false); };

  const fixOverlaps = () => {
    setTasks(prev => {
      const fixed = [...prev];
      for (let i = 0; i < fixed.length; i++) {
        for (let j = i+1; j < fixed.length; j++) {
          const a = fixed[i], b = fixed[j];
          const sharedDays = a.days.filter(d => b.days.includes(d));
          if (sharedDays.length === 0) continue;
          const as = a.startHour*60+a.startMin, ae = a.endHour*60+a.endMin;
          const bs = b.startHour*60+b.startMin, be = b.endHour*60+b.endMin;
          if (as < be && ae > bs) {
            const dur = be - bs;
            const newStart = ae;
            const newEnd = newStart + dur;
            if (newEnd <= 23*60) {
              fixed[j] = {...b, startHour:Math.floor(newStart/60), startMin:newStart%60, endHour:Math.floor(newEnd/60), endMin:newEnd%60};
            }
          }
        }
      }
      return fixed;
    });
  };

  const acceptSuggestion = () => {
    if (!colorSuggestion) return;
    const norm = normTitle(form.title);
    setColorMemory(m => ({...m, [norm]: colorSuggestion.colorId}));
    setForm(f => ({...f, colorId: colorSuggestion.colorId}));
    setColorSuggestion(null);
  };

  const onColDown = (e, dayIdx) => {
    if (e.button!==0) return;
    const col=colRefs.current[dayIdx]; if(!col) return;
    const rect=col.getBoundingClientRect();
    const sy=e.clientY-rect.top;
    setDrawing({dayIdx,startY:sy,endY:sy});
    const onMove=mv=>{const y=mv.clientY-rect.top; setDrawing(d=>d?{...d,endY:y}:null);};
    const onUp=mv=>{
      const y=mv.clientY-rect.top;
      const topY=Math.min(sy,y), botY=Math.max(sy,y);
      setDrawing(null);
      window.removeEventListener("mousemove",onMove);
      window.removeEventListener("mouseup",onUp);
      if(botY-topY<8) return;
      const s=yToTime(topY), e2=yToTime(botY);
      openNew({days:[dayIdx],startHour:s.hour,startMin:s.minute,endHour:e2.hour,endMin:e2.minute});
    };
    window.addEventListener("mousemove",onMove);
    window.addEventListener("mouseup",onUp);
  };

  const didDragRef = useRef(false);

  const hasCollision = (taskId, day, sh, sm, eh, em) => {
    const start = sh*60+sm, end = eh*60+em;
    return tasks.some(t => {
      if (t.id === taskId) return false;
      if (!t.days.includes(day)) return false;
      const ts = t.startHour*60+t.startMin, te = t.endHour*60+t.endMin;
      if (!(start < te && end > ts)) return false;
      const dragged = tasks.find(x => x.id === taskId);
      if (!dragged) return true;
      const ds = dragged.startHour*60+dragged.startMin, de = dragged.endHour*60+dragged.endMin;
      const alreadyOverlapping = ds < te && de > ts;
      return !alreadyOverlapping;
    });
  };

  const onTaskDown = (e, task, dayIdx) => {
    e.stopPropagation();
    if (e.target.dataset.resize) return;
    const col=colRefs.current[dayIdx]; if(!col) return;
    const rect=col.getBoundingClientRect();
    const offset=(e.clientY-rect.top)-timeToY(task.startHour,task.startMin);
    const dur=(task.endHour*60+task.endMin)-(task.startHour*60+task.startMin);
    didDragRef.current = false;
    setDragging(task.id);

    const onMove=mv=>{
      let targetDay = dayIdx;
      for (const [di, colEl] of Object.entries(colRefs.current)) {
        if (!colEl) continue;
        const r = colEl.getBoundingClientRect();
        if (mv.clientX >= r.left && mv.clientX <= r.right) { targetDay = parseInt(di); break; }
      }
      const targetCol = colRefs.current[targetDay];
      const targetRect = targetCol ? targetCol.getBoundingClientRect() : rect;
      const y = mv.clientY - targetRect.top - offset;
      const s = yToTime(Math.max(0, y));
      let sh=s.hour, sm=s.minute;
      const etm=sh*60+sm+dur;
      let eh=Math.floor(etm/60), em=etm%60;
      if(eh>23){eh=23;em=0;sh=Math.floor((1380-dur)/60);sm=(1380-dur)%60;}

      if (hasCollision(task.id, targetDay, sh, sm, eh, em)) return;

      didDragRef.current = true;
      const newDays = task.days.includes(targetDay)
        ? task.days
        : [...task.days.filter(d => d !== dayIdx), targetDay].sort((a,b)=>a-b);

      setTasks(t=>t.map(x=>x.id===task.id
        ? {...x, startHour:sh, startMin:sm, endHour:eh, endMin:em, days:newDays}
        : x
      ));
    };

    const onUp=()=>{
      setDragging(null);
      window.removeEventListener("mousemove",onMove);
      window.removeEventListener("mouseup",onUp);
    };
    window.addEventListener("mousemove",onMove);
    window.addEventListener("mouseup",onUp);
  };

  const onResizeDown = (e, task, dayIdx) => {
    e.stopPropagation();
    const col=colRefs.current[dayIdx]; if(!col) return;
    const rect=col.getBoundingClientRect();
    const origStart=task.startHour*60+task.startMin;
    setResizing(task.id);
    const onMove=mv=>{
      const t2=yToTime(mv.clientY-rect.top);
      if(t2.hour*60+t2.minute<=origStart+15) return;
      if(hasCollision(task.id, dayIdx, task.startHour, task.startMin, t2.hour, t2.minute)) return;
      setTasks(t=>t.map(x=>x.id===task.id?{...x,endHour:t2.hour,endMin:t2.minute}:x));
    };
    const onUp=()=>{ setResizing(null); window.removeEventListener("mousemove",onMove); window.removeEventListener("mouseup",onUp); };
    window.addEventListener("mousemove",onMove);
    window.addEventListener("mouseup",onUp);
  };

  const totalH = HOURS.length * HOUR_HEIGHT;

  const IS = {
    width:"100%", padding:"8px 12px", borderRadius:10,
    border:`1.5px solid ${D.border2}`, fontSize:14, color:D.text,
    fontFamily:"inherit", marginBottom:10, outline:"none",
    background:D.surface3, colorScheme:"dark",
  };

  return (
    <div style={{fontFamily:"'Rubik','Heebo',sans-serif",direction:"rtl",background:D.bg,minHeight:"100vh",padding:"18px 14px",boxSizing:"border-box",backgroundImage:theme==="dark"?"radial-gradient(ellipse 80% 50% at 50% -10%,rgba(124,58,237,.18) 0%,transparent 70%)":"radial-gradient(ellipse 80% 50% at 50% -10%,rgba(124,58,237,.08) 0%,transparent 70%)",transition:"background .3s"}}>
      <div style={{maxWidth:1100,margin:"0 auto"}}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Rubik:wght@300;400;500;600;700&display=swap');
        *{box-sizing:border-box}
        ::-webkit-scrollbar{width:5px;height:5px}
        ::-webkit-scrollbar-track{background:transparent}
        ::-webkit-scrollbar-thumb{background:${D.border2};border-radius:3px}
        .tb{cursor:grab;transition:box-shadow .12s,opacity .12s}
        .tb:hover{box-shadow:0 4px 28px ${D.taskShadow}!important;z-index:50!important}
        .tb:active{cursor:grabbing}
        .rzh{cursor:ns-resize;height:7px;position:absolute;bottom:0;left:0;right:0;border-radius:0 0 7px 7px}
        .rzh:hover{background:rgba(124,58,237,.15)}
        .nb{background:${D.nb};border:1.5px solid ${D.nbBorder};border-radius:9px;padding:6px 13px;font-size:13px;font-weight:600;color:${D.nbText};cursor:pointer;font-family:inherit;transition:all .12s}
        .nb:hover{background:${D.surface2};color:${D.text}}
        .db{width:36px;height:36px;border-radius:9px;border:1.5px solid;font-size:11px;font-weight:600;cursor:pointer;font-family:inherit;transition:all .12s}
        select option,input,textarea{background:${D.surface3};color:${D.text}}
        input::placeholder,textarea::placeholder{color:${D.text3}}
      `}</style>

      {/* HEADER */}
      <div style={{display:"flex",alignItems:"center",justifyContent:"space-between",marginBottom:16,flexWrap:"wrap",gap:10}}>
        <div style={{display:"flex",alignItems:"center",gap:10,flexWrap:"wrap"}}>
          <h1 style={{margin:0,fontSize:21,fontWeight:700,color:D.text,letterSpacing:"-0.3px"}}>לוח שבועי</h1>
          <div style={{display:"flex",alignItems:"center",gap:4}}>
            <button className="nb" onClick={prevWeek} style={{padding:"5px 11px"}}>‹</button>
            <button className="nb" onClick={nextWeek} style={{padding:"5px 11px"}}>›</button>
            {!isCurrentWeek && <button className="nb" onClick={goToday} style={{color:"#A78BFA",borderColor:"#3D2D6A"}}>היום</button>}
          </div>
          <span style={{fontSize:13,fontWeight:500,color:D.text2}}>{weekLabel()}</span>
          {(() => {
            const hasOverlap = tasks.some((a,i) => tasks.slice(i+1).some(b => {
              if (!a.days.filter(d=>b.days.includes(d)).length) return false;
              return a.startHour*60+a.startMin < b.endHour*60+b.endMin && a.endHour*60+a.endMin > b.startHour*60+b.startMin;
            }));
            return hasOverlap ? (
              <button onClick={fixOverlaps} style={{background:"rgba(248,113,113,.12)",border:"1.5px solid #7F1D1D",borderRadius:9,padding:"5px 12px",fontSize:12,fontWeight:600,color:"#F87171",cursor:"pointer",fontFamily:"inherit"}}>
                ⚠️ תקן חפיפות
              </button>
            ) : null;
          })()}
        </div>
        <div style={{display:"flex",gap:8,alignItems:"center"}}>
          <button onClick={toggleTheme}
            style={{background:D.nb,border:`1.5px solid ${D.nbBorder}`,borderRadius:10,padding:"8px 14px",cursor:"pointer",fontFamily:"inherit",fontSize:13,fontWeight:600,color:D.nbText,transition:"all .2s",display:"flex",alignItems:"center",gap:6}}>
            {theme==="dark" ? "☀️ יום" : "🌙 לילה"}
          </button>
          <button onClick={()=>openNew()} style={{background:"linear-gradient(135deg,#7C3AED,#A78BFA)",color:"#fff",border:"none",borderRadius:11,padding:"9px 17px",fontSize:13,fontWeight:700,cursor:"pointer",display:"flex",alignItems:"center",gap:6,fontFamily:"inherit",boxShadow:"0 4px 16px rgba(124,58,237,.4)"}}>
            <span style={{fontSize:17,lineHeight:1}}>+</span> משימה חדשה
          </button>
        </div>
      </div>

      {/* GRID */}
      <div style={{background:D.surface,borderRadius:14,border:`1px solid ${D.border}`,overflow:"auto",boxShadow:"0 2px 12px rgba(0,0,0,.4)"}}>
        <div style={{display:"grid",gridTemplateColumns:`${COL_START}px repeat(7,1fr)`,borderBottom:`1px solid ${D.border}`,position:"sticky",top:0,background:D.surface,zIndex:20}}>
          <div/>
          {DAYS_HE.map((d,i)=>{
            const dd=addDays(weekStart,i);
            const isT=dd.toDateString()===today.toDateString();
            return (
              <div key={i} style={{padding:"10px 4px 9px",textAlign:"center",borderRight:i<6?`1px solid ${D.border}`:"none"}}>
                <div style={{fontSize:10,color:D.text3,fontWeight:500,marginBottom:3,letterSpacing:"0.4px",textTransform:"uppercase"}}>{d}</div>
                <div style={{display:"inline-flex",alignItems:"center",justifyContent:"center",width:28,height:28,borderRadius:"50%",background:isT?"#7C3AED":"transparent",color:isT?"#fff":D.text2,fontSize:12,fontWeight:isT?700:400,boxShadow:isT?"0 0 12px rgba(124,58,237,.5)":"none"}}>
                  {dd.getDate()}/{dd.getMonth()+1}
                </div>
              </div>
            );
          })}
        </div>

        <div style={{display:"grid",gridTemplateColumns:`${COL_START}px repeat(7,1fr)`}}>
          <div style={{position:"relative",height:totalH,borderRight:`1px solid ${D.border}`}}>
            {HOURS.map(h=>(
              <div key={h} style={{position:"absolute",top:(h-7)*HOUR_HEIGHT+4,right:6,fontSize:10,color:D.text3,fontWeight:500}}>{fhm(h)}</div>
            ))}
          </div>

          {DAYS_HE.map((_,dayIdx)=>{
            const draw=drawing?.dayIdx===dayIdx;
            const drawTop=draw?Math.min(drawing.startY,drawing.endY):0;
            const drawH=draw?Math.abs(drawing.endY-drawing.startY):0;
            return (
              <div key={dayIdx} ref={el=>colRefs.current[dayIdx]=el} onMouseDown={e=>onColDown(e,dayIdx)}
                style={{position:"relative",height:totalH,borderRight:dayIdx<6?`1px solid ${D.border}`:"none",background:dayIdx===6?D.satBg:"transparent",cursor:"crosshair"}}>
                {HOURS.map(h=>(
                  <div key={h} style={{position:"absolute",top:(h-7)*HOUR_HEIGHT,left:0,right:0,borderTop:`1px solid ${D.gridLine}`,pointerEvents:"none"}}/>
                ))}
                {HOURS.map(h=>(
                  <div key={h+"d"} style={{position:"absolute",top:(h-7+0.5)*HOUR_HEIGHT,left:0,right:0,borderTop:`1px solid ${D.gridHalf}`,pointerEvents:"none"}}/>
                ))}
                {draw&&drawH>5&&(
                  <div style={{position:"absolute",top:drawTop,left:3,right:3,height:drawH,background:"rgba(167,139,250,.08)",border:"1.5px dashed rgba(167,139,250,.35)",borderRadius:7,pointerEvents:"none",zIndex:5}}/>
                )}
                {visibleTasks(dayIdx).map(task=>{
                  const col=getColor(task.colorId);
                  const top=timeToY(task.startHour,task.startMin);
                  const h=timeToY(task.endHour,task.endMin)-top;
                  const isDrag=dragging===task.id, isRes=resizing===task.id;
                  return (
                    <div key={task.id} className="tb"
                      onMouseDown={e=>onTaskDown(e,task,dayIdx)}
                      onClick={e=>{e.stopPropagation(); if(!didDragRef.current) setViewTask(task);}}
                      style={{position:"absolute",top:top+2,left:3,right:3,height:Math.max(h-4,20),
                        background:col.bg, border:`1px solid ${col.accent}44`, borderLeft:`3px solid ${col.accent}`,
                        borderRadius:7,padding:"3px 7px",overflow:"hidden",
                        opacity:isDrag||isRes?.7:1,
                        boxShadow:isDrag?"0 12px 32px rgba(0,0,0,.6)":"0 1px 4px rgba(0,0,0,.3)",
                        zIndex:isDrag||isRes?200:2,userSelect:"none"}}>
                      <div style={{fontSize:11,fontWeight:700,color:col.accent,whiteSpace:"nowrap",overflow:"hidden",textOverflow:"ellipsis"}}>
                        {task.recurring&&<span style={{opacity:.45,marginLeft:3}}>↻ </span>}
                        {task.title}
                      </div>
                      {h>34&&<div style={{fontSize:10,color:col.accent,opacity:.6}}>{fhm(task.startHour,task.startMin)}–{fhm(task.endHour,task.endMin)}</div>}
                      <div className="rzh" data-resize="true" onMouseDown={e=>onResizeDown(e,task,dayIdx)}/>
                    </div>
                  );
                })}
              </div>
            );
          })}
        </div>
      </div>

      {/* TASK VIEW */}
      {viewTask && (() => { const fresh = tasks.find(t=>t.id===viewTask.id); return fresh ? <TaskPanel task={fresh} onClose={()=>setViewTask(null)} onEdit={openEdit} onDelete={deleteTask}/> : null; })()}

      {/* MODAL */}
      {showModal && form && (
        <div style={{position:"fixed",inset:0,background:"rgba(0,0,0,.75)",display:"flex",alignItems:"center",justifyContent:"center",zIndex:1000,backdropFilter:"blur(6px)"}}
          onClick={e=>e.target===e.currentTarget&&setShowModal(false)}>
          <div style={{background:D.surface2,borderRadius:20,padding:"20px 24px",width:520,maxWidth:"96vw",
            boxShadow:`0 32px 80px rgba(0,0,0,.85),0 0 0 1px ${D.border}`,direction:"rtl",maxHeight:"96vh",overflowY:"auto"}}>

            <h2 style={{margin:"0 0 14px",fontSize:16,fontWeight:700,color:D.text}}>
              {editId!==null?"עריכת משימה":"משימה חדשה"}
            </h2>

            <LL theme={theme}>שם המשימה</LL>
            <input autoFocus value={form.title} onChange={e=>handleTitleChange(e.target.value)}
              placeholder="לדוגמה: איגרוף, פגישת צוות..." style={IS}
              onKeyDown={e=>e.key==="Enter"&&saveTask()}/>

            {colorSuggestion && (
              <ColorSuggestion
                colorId={colorSuggestion.colorId}
                title={form.title}
                onAccept={acceptSuggestion}
                onDismiss={()=>setColorSuggestion(null)}
              />
            )}

            <LL theme={theme}>צבע</LL>
            <div style={{display:"flex",gap:8,marginBottom:10,flexWrap:"wrap"}}>
              {COLORS.map(c=>(
                <div key={c.id} onClick={()=>setForm(f=>({...f,colorId:c.id}))}
                  style={{width:26,height:26,borderRadius:7,background:c.accent,cursor:"pointer",
                    outline:form.colorId===c.id?`2.5px solid ${D.text}`:"2.5px solid transparent",
                    outlineOffset:2,transition:"transform .1s",
                    transform:form.colorId===c.id?"scale(1.18)":"scale(1)"}}
                />
              ))}
            </div>

            <LL theme={theme}>ימים בשבוע</LL>
            <div style={{display:"flex",gap:5,marginBottom:form.days.length===0?4:10,flexWrap:"wrap"}}>
              {DAYS_HE.map((d,i)=>{
                const sel=form.days.includes(i);
                return (
                  <button key={i} className="db"
                    onClick={()=>{ setFormError(""); setForm(f=>({...f,days:sel?f.days.filter(x=>x!==i):[...f.days,i]})); }}
                    style={{borderColor:sel?D.accent:formError&&form.days.length===0?"#F87171":D.border,background:sel?D.accent:D.surface3,color:sel?"#fff":D.text2}}>
                    {d}
                  </button>
                );
              })}
            </div>
            {formError && <div style={{fontSize:12,color:"#F87171",marginBottom:8,marginTop:-4}}>{formError}</div>}

            <div style={{display:"flex",gap:14,marginBottom:10}}>
              <TimePicker label="שעת התחלה" hour={form.startHour} minute={form.startMin}
                onChange={(h,m)=>setForm(f=>({...f,startHour:h,startMin:m}))} theme={theme}/>
              <div style={{width:1,background:D.border,flexShrink:0}}/>
              <TimePicker label="שעת סיום" hour={form.endHour} minute={form.endMin}
                onChange={(h,m)=>setForm(f=>({...f,endHour:h,endMin:m}))} theme={theme}/>
            </div>

            <div onClick={()=>setForm(f=>({...f,recurring:!f.recurring}))}
              style={{display:"flex",alignItems:"center",gap:10,margin:"10px 0 12px",padding:"10px 13px",borderRadius:11,
                border:`1.5px solid ${form.recurring?"#34D399":D.border2}`,
                background:form.recurring?"rgba(52,211,153,.07)":D.surface3,
                cursor:"pointer",userSelect:"none",transition:"all .15s"}}>
              <div style={{width:20,height:20,borderRadius:6,border:`2px solid ${form.recurring?"#34D399":D.border2}`,
                background:form.recurring?"#34D399":"transparent",display:"flex",alignItems:"center",justifyContent:"center",flexShrink:0,transition:"all .12s"}}>
                {form.recurring&&<span style={{color:"#000",fontSize:12,fontWeight:700}}>✓</span>}
              </div>
              <div>
                <div style={{fontSize:13,fontWeight:600,color:form.recurring?"#34D399":D.text2}}>↻ משימה מחזורית</div>
                <div style={{fontSize:11,color:D.text3}}>תחזור כל שבוע באותם ימים</div>
              </div>
            </div>

            <div style={{display:"flex",gap:8}}>
              {editId!==null&&(
                <button onClick={()=>deleteTask(editId)} style={{flex:1,padding:"10px 0",borderRadius:10,border:"1.5px solid #7F1D1D",background:"rgba(239,68,68,.08)",color:"#F87171",fontSize:13,fontWeight:600,cursor:"pointer",fontFamily:"inherit"}}>מחיקה</button>
              )}
              <button onClick={()=>setShowModal(false)} style={{flex:1,padding:"10px 0",borderRadius:10,border:`1.5px solid ${D.border2}`,background:D.surface3,color:D.text2,fontSize:13,fontWeight:600,cursor:"pointer",fontFamily:"inherit"}}>ביטול</button>
              <button onClick={saveTask} style={{flex:2,padding:"10px 0",borderRadius:10,border:"none",background:"linear-gradient(135deg,#7C3AED,#A78BFA)",color:"#fff",fontSize:13,fontWeight:700,cursor:"pointer",fontFamily:"inherit",boxShadow:"0 4px 14px rgba(124,58,237,.35)"}}>
                {editId!==null?"שמירה":"הוספה"}
              </button>
            </div>
          </div>
        </div>
      )}
      </div>
    </div>
  );
}
