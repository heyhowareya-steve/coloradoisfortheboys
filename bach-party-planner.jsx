import { useState, useEffect } from "react";

const CREW = ["Jacob","Neck","Irv","Dalton","Sammy","Seung","Gerritt","Bucci","Jackie","Troy","Luke","Chrissy"];
const BEST_MEN = ["Neck","Irv"];
const JACOB_PASS = "cousin";
const TABS = ["basecamp","cousins","dates","ideas","cribs","monies"];
const TAB_LABELS = { basecamp:"Base Camp", cousins:"Cousins", dates:"Dates", ideas:"Ideas", cribs:"Cribs", monies:"Monies" };

const WEEKENDS = [
  { id:"aug6",  thu:"Aug 6",  sun:"Aug 9",  mon:"Aug 10" },
  { id:"aug13", thu:"Aug 13", sun:"Aug 16", mon:"Aug 17" },
  { id:"aug20", thu:"Aug 20", sun:"Aug 23", mon:"Aug 24" },
  { id:"aug27", thu:"Aug 27", sun:"Aug 30", mon:"Aug 31" },
  { id:"sep3",  thu:"Sep 3",  sun:"Sep 6",  mon:"Sep 7",  badge:"Labor Day" },
  { id:"sep10", thu:"Sep 10", sun:"Sep 13", mon:"Sep 14" },
  { id:"sep17", thu:"Sep 17", sun:"Sep 20", mon:"Sep 21" },
  { id:"sep24", thu:"Sep 24", sun:"Sep 27", mon:"Sep 28" },
  { id:"oct1",  thu:"Oct 1",  sun:"Oct 4",  mon:"Oct 5"  },
  { id:"oct8",  thu:"Oct 8",  sun:"Oct 11", mon:"Oct 12", badge:"Columbus Day" },
  { id:"oct15", thu:"Oct 15", sun:"Oct 18", mon:"Oct 19" },
];

const SEED_IDEAS = [];

const SEED_CRIBS = [
  { id:"ab1", title:"The Mountain Lodge", link:"https://www.airbnb.com/rooms/1235053328993928614?unique_share_id=976d3993-bb22-446d-8254-ff9b31180736&viralityEntryPoint=1&s=76&source_impression_id=p3_1777502955_P30ETkU-XlMPnBqM", by:"Jacob", upvotes:[], downvotes:[], note:"" },
  { id:"ab2", title:"The Big House",       link:"https://www.airbnb.com/rooms/927609328398974370?adults=10&children=0&infants=0&pets=0&wishlist_item_id=11006253534006&check_in=2026-09-17&check_out=2026-09-20&source_impression_id=p3_1777503058_P3Um3x1piNNMLemw&previous_page_section_name=1000", by:"Jacob", upvotes:[], downvotes:[], note:"" },
];

const EMPTY = { brigade:{}, tripFormat:{}, unavailable:{}, preferred:{}, ideas:[], cribs:[], budget:{}, lastSeen:{} };

const dateLabel = (w, fmt) => `${w.thu} – ${fmt==="thu-mon" ? w.mon : w.sun}`;
const domain    = (url)    => { try { return url.replace(/^https?:\/\/(www\.)?/,"").split("/")[0]; } catch { return "link"; } };
const getScore  = (item)   => (item.upvotes?.length||0) - (item.downvotes?.length||0);

const F     = "'DM Sans', system-ui, sans-serif";
const SERIF = "'Playfair Display', Georgia, serif";
const GREEN = "#1A5C3A";
const GOLD  = "#B8892A";
const RED   = "#B84040";

export default function App() {
  const [user, setUser]           = useState(null);
  const [data, setData]           = useState(null);
  const [tab, setTab]             = useState("basecamp");
  const [loading, setLoading]     = useState(true);
  const [saved, setSaved]         = useState(false);
  const [pending, setPending]     = useState(null);
  const [passInput, setPassInput] = useState("");
  const [passError, setPassError] = useState("");
  const [showAdmin, setShowAdmin] = useState(false);
  const [adminPass, setAdminPass] = useState("");
  const [adminMsg, setAdminMsg]   = useState("");

  // Ideas form
  const [newIdeaText, setNewIdeaText] = useState("");
  const [newIdeaLink, setNewIdeaLink] = useState("");

  // Ideas inline edit / delete confirm
  const [editingId, setEditingId]       = useState(null);
  const [editText, setEditText]         = useState("");
  const [editLink, setEditLink]         = useState("");
  const [confirmDeleteId, setConfirmDeleteId] = useState(null);

  // Cribs form
  const [newCribTitle, setNewCribTitle] = useState("");
  const [newCribLink, setNewCribLink]   = useState("");
  const [newCribNote, setNewCribNote]   = useState("");

  useEffect(() => {
    const link = document.createElement("link");
    link.rel = "stylesheet";
    link.href = "https://fonts.googleapis.com/css2?family=Playfair+Display:wght@400;600;700&family=DM+Sans:wght@400;500;600&display=swap";
    document.head.appendChild(link);
    return () => { try { document.head.removeChild(link); } catch {} };
  }, []);

  useEffect(() => {
    (async () => {
      try {
        const r = await window.storage.get("bach_v6", true);
        if (r) {
          const d = JSON.parse(r.value);
          if (!d.cribs || d.cribs.length === 0) d.cribs = [...SEED_CRIBS];
          if (!d.ideas) d.ideas = [];
          setData(d);
        } else {
          setData({ ...EMPTY, ideas:[...SEED_IDEAS], cribs:[...SEED_CRIBS] });
        }
      } catch { setData({ ...EMPTY, ideas:[...SEED_IDEAS], cribs:[...SEED_CRIBS] }); }
      setLoading(false);
    })();
  }, []);

  const persist = async (next) => {
    setData(next);
    try {
      await window.storage.set("bach_v6", JSON.stringify(next), true);
      setSaved(true); setTimeout(()=>setSaved(false), 1400);
    } catch {}
  };

  const handleNameClick = (name) => {
    if (name === "Jacob") { setPending("Jacob"); setPassInput(""); setPassError(""); }
    else confirmUser(name);
  };

  const confirmUser = async (name) => {
    setUser(name);
    if (data) {
      const next = { ...data, lastSeen:{ ...data.lastSeen, [name]:new Date().toISOString() } };
      setData(next);
      try { await window.storage.set("bach_v6", JSON.stringify(next), true); } catch {}
    }
  };

  const submitJacobPass = () => {
    if (passInput === JACOB_PASS) { setPending(null); confirmUser("Jacob"); }
    else setPassError("That's not it, chief.");
  };

  const setBrigade    = (v) => persist({ ...data, brigade:   { ...data.brigade,   [user]:v } });
  const setTripFormat = (v) => persist({ ...data, tripFormat:{ ...data.tripFormat,[user]:v } });
  const setBudget     = (v) => persist({ ...data, budget:    { ...data.budget,    [user]:v } });

  const toggleArr = (field, wid) => {
    const arr = [...(data[field][user]||[])];
    const i = arr.indexOf(wid); if (i>-1) arr.splice(i,1); else arr.push(wid);
    persist({ ...data, [field]:{ ...data[field], [user]:arr } });
  };

  // ── IDEA ACTIONS ──
  const addIdea = () => {
    if (!newIdeaText.trim()) return;
    persist({ ...data, ideas:[...data.ideas, { id:"i_"+Date.now(), text:newIdeaText.trim(), link:newIdeaLink.trim(), by:user, upvotes:[], downvotes:[] }] });
    setNewIdeaText(""); setNewIdeaLink("");
  };

  const voteIdea = (id, dir) => {
    const ideas = data.ideas.map(idea => {
      if (idea.id !== id) return idea;
      let ups   = [...(idea.upvotes   || idea.votes || [])];
      let downs = [...(idea.downvotes || [])];
      if (dir === "up") {
        const i = ups.indexOf(user);
        if (i > -1) { ups.splice(i,1); }
        else { ups.push(user); const j=downs.indexOf(user); if(j>-1) downs.splice(j,1); }
      } else {
        const i = downs.indexOf(user);
        if (i > -1) { downs.splice(i,1); }
        else { downs.push(user); const j=ups.indexOf(user); if(j>-1) ups.splice(j,1); }
      }
      return { ...idea, upvotes:ups, downvotes:downs, votes:undefined };
    });
    persist({ ...data, ideas });
  };

  const startEdit = (idea) => {
    setEditingId(idea.id); setEditText(idea.text); setEditLink(idea.link||"");
    setConfirmDeleteId(null);
  };

  const saveEdit = (id) => {
    if (!editText.trim()) return;
    const ideas = data.ideas.map(idea => idea.id!==id ? idea : { ...idea, text:editText.trim(), link:editLink.trim() });
    persist({ ...data, ideas });
    setEditingId(null);
  };

  const deleteIdea = (id) => {
    persist({ ...data, ideas:data.ideas.filter(i=>i.id!==id) });
    setConfirmDeleteId(null);
  };

  const canEdit   = (idea) => user==="Jacob" || idea.by===user;
  const canDelete = (idea) => user==="Jacob" || idea.by===user;

  // ── CRIB ACTIONS ──
  const addCrib = () => {
    if (!newCribTitle.trim() && !newCribLink.trim()) return;
    persist({ ...data, cribs:[...data.cribs, { id:"c_"+Date.now(), title:newCribTitle.trim()||"New Option", link:newCribLink.trim(), note:newCribNote.trim(), by:user, upvotes:[], downvotes:[] }] });
    setNewCribTitle(""); setNewCribLink(""); setNewCribNote("");
  };

  const voteCrib = (id, dir) => {
    const cribs = data.cribs.map(c => {
      if (c.id !== id) return c;
      let ups   = [...(c.upvotes   || c.votes || [])];
      let downs = [...(c.downvotes || [])];
      if (dir === "up") {
        const i=ups.indexOf(user); if(i>-1){ups.splice(i,1);}else{ups.push(user);const j=downs.indexOf(user);if(j>-1)downs.splice(j,1);}
      } else {
        const i=downs.indexOf(user); if(i>-1){downs.splice(i,1);}else{downs.push(user);const j=ups.indexOf(user);if(j>-1)ups.splice(j,1);}
      }
      return { ...c, upvotes:ups, downvotes:downs };
    });
    persist({ ...data, cribs });
  };

  const adminDelete = async () => {
    if (adminPass !== JACOB_PASS) { setAdminMsg("Nope."); return; }
    await persist({ ...EMPTY, ideas:[], cribs:[...SEED_CRIBS] });
    setShowAdmin(false); setAdminPass(""); setAdminMsg("");
  };

  if (loading) return <div style={{ minHeight:"100vh",display:"flex",alignItems:"center",justifyContent:"center",fontFamily:F,color:"#555" }}>Loading...</div>;

  if (pending==="Jacob") return (
    <div style={{ background:"#FAFAF8",minHeight:"100vh",display:"flex",alignItems:"center",justifyContent:"center",fontFamily:F }}>
      <div style={{ background:"#fff",border:"1px solid #E5E3DE",borderRadius:12,padding:"2rem",maxWidth:320,width:"90%",textAlign:"center" }}>
        <div style={{ fontFamily:SERIF,fontSize:"1.3rem",fontWeight:700,color:"#111",marginBottom:6 }}>Hey, Jacob.</div>
        <p style={{ fontSize:14,color:"#444",marginBottom:"1.25rem",lineHeight:1.6 }}>Prove it's you. You know the word.</p>
        <input type="password" value={passInput} onChange={e=>setPassInput(e.target.value)} onKeyDown={e=>e.key==="Enter"&&submitJacobPass()} placeholder="Password..." style={{ width:"100%",background:"#fff",border:"1px solid #CFCCC5",borderRadius:8,color:"#111",fontFamily:F,fontSize:14,padding:"0.6rem 0.85rem",outline:"none",boxSizing:"border-box",marginBottom:8,textAlign:"center" }} />
        {passError&&<p style={{ fontSize:13,color:RED,margin:"0 0 8px",fontWeight:600 }}>{passError}</p>}
        <button onClick={submitJacobPass} style={{ width:"100%",background:"#111",color:"#fff",border:"none",borderRadius:8,padding:"0.65rem",fontSize:14,fontWeight:600,cursor:"pointer",fontFamily:F,marginBottom:8 }}>Let me in</button>
        <button onClick={()=>setPending(null)} style={{ fontSize:12,color:"#888",background:"none",border:"none",cursor:"pointer",fontFamily:F }}>Go back</button>
      </div>
    </div>
  );

  if (!user) return (
    <div style={{ background:"#FAFAF8",minHeight:"100vh",fontFamily:F }}>
      <div style={{ maxWidth:500,margin:"0 auto",padding:"3.5rem 1.5rem" }}>
        <div style={{ marginBottom:"2.5rem" }}>
          <div style={{ fontFamily:SERIF,fontSize:"3.2rem",fontWeight:700,color:"#111",lineHeight:1,letterSpacing:2,textTransform:"uppercase",marginBottom:8 }}>Colorado</div>
          <div style={{ fontSize:15,color:"#444",fontStyle:"italic" }}>One last rodeo before the ring.</div>
        </div>
        <div style={{ fontSize:11,color:"#555",letterSpacing:1.5,textTransform:"uppercase",fontWeight:700,marginBottom:14 }}>Who are you?</div>
        <div style={{ display:"grid",gridTemplateColumns:"1fr 1fr 1fr",gap:8 }}>
          {CREW.map(name=>(
            <button key={name} onClick={()=>handleNameClick(name)}
              onMouseEnter={e=>e.currentTarget.style.borderColor="#111"}
              onMouseLeave={e=>e.currentTarget.style.borderColor="#E5E3DE"}
              style={{ background:"#fff",border:"1px solid #E5E3DE",borderRadius:10,padding:"0.85rem 0.75rem",fontSize:14,color:"#111",cursor:"pointer",fontFamily:F,textAlign:"left",transition:"border-color 0.15s" }}>
              <div style={{ fontWeight:500 }}>{name}</div>
              {name==="Jacob"&&<div style={{ fontSize:9,color:GREEN,fontWeight:700,marginTop:2,letterSpacing:0.5 }}>GROOM 🔒</div>}
              {BEST_MEN.includes(name)&&<div style={{ fontSize:9,color:GOLD,fontWeight:700,marginTop:2,letterSpacing:0.5 }}>BEST MAN</div>}
            </button>
          ))}
        </div>
      </div>
    </div>
  );

  // ── COMPUTED ──
  const fmtVotes   = Object.values(data.tripFormat||{});
  const monVotes   = fmtVotes.filter(v=>v==="thu-mon").length;
  const sunVotes   = fmtVotes.filter(v=>v==="thu-sun").length;
  const winFmt     = monVotes>=sunVotes?"thu-mon":"thu-sun";
  const displayFmt = data.tripFormat[user]||winFmt;
  const myUnavail  = data.unavailable[user]||[];

  const brigYes     = Object.values(data.brigade||{}).filter(v=>v==="yes").length;
  const brigNo      = Object.values(data.brigade||{}).filter(v=>v==="no").length;
  const brigadePending = CREW.length-brigYes-brigNo;

  const dateSummary = WEEKENDS.map(w=>({
    ...w,
    prefCount:Object.values(data.preferred||{}).filter(a=>a.includes(w.id)).length,
    unavCount:Object.values(data.unavailable||{}).filter(a=>a.includes(w.id)).length,
  })).map(d=>({...d,score:d.prefCount-1.5*d.unavCount})).sort((a,b)=>b.score-a.score);

  const hasAnyDateActivity = dateSummary.some(d=>d.prefCount>0||d.unavCount>0);
  const hasAnyUnavail = Object.values(data.unavailable||{}).some(a=>a.length>0);

  const sortedIdeas = [...(data.ideas||[])].sort((a,b)=>getScore(b)-getScore(a));
  const sortedCribs = [...(data.cribs||[])].sort((a,b)=>getScore(b)-getScore(a));

  const budgetVals  = Object.values(data.budget||{});
  const b350        = budgetVals.filter(v=>v==="$350–500").length;
  const b500        = budgetVals.filter(v=>v==="$500+").length;
  const totalBudget = budgetVals.length;

  const inp = { width:"100%",background:"#fff",border:"1px solid #CFCCC5",borderRadius:8,color:"#111",fontFamily:F,fontSize:14,padding:"0.6rem 0.85rem",outline:"none",boxSizing:"border-box" };
  const secHead = { fontSize:11,fontWeight:700,letterSpacing:1.5,textTransform:"uppercase",color:"#555",marginBottom:12,marginTop:0 };
  const hr = { border:"none",borderTop:"1px solid #EBEBEB",margin:"1.75rem 0" };
  const emptyMsg = (msg) => <p style={{ fontSize:13,color:"#888",fontStyle:"italic",margin:"4px 0 0" }}>{msg}</p>;

  const VoteControls = ({ item, onVote }) => {
    const ups   = item.upvotes  ||item.votes||[];
    const downs = item.downvotes||[];
    const score = ups.length - downs.length;
    const myUp   = ups.includes(user);
    const myDown = downs.includes(user);
    return (
      <div style={{ display:"flex",flexDirection:"column",alignItems:"center",gap:2,minWidth:36,userSelect:"none" }}>
        <button onClick={()=>onVote("up")} style={{ background:"none",border:"none",cursor:"pointer",padding:"2px 4px",lineHeight:1,display:"flex",flexDirection:"column",alignItems:"center",gap:1 }}>
          <span style={{ fontSize:16,color:myUp?GREEN:"#CCC",lineHeight:1,display:"block" }}>▲</span>
          <span style={{ fontSize:10,color:myUp?GREEN:"#BBB",fontWeight:600 }}>{ups.length}</span>
        </button>
        <span style={{ fontFamily:SERIF,fontSize:"1rem",fontWeight:700,color:score>0?GREEN:score<0?RED:"#999",lineHeight:1 }}>{score>0?"+":""}{score}</span>
        <button onClick={()=>onVote("down")} style={{ background:"none",border:"none",cursor:"pointer",padding:"2px 4px",lineHeight:1,display:"flex",flexDirection:"column",alignItems:"center",gap:1 }}>
          <span style={{ fontSize:10,color:myDown?RED:"#BBB",fontWeight:600 }}>{downs.length}</span>
          <span style={{ fontSize:16,color:myDown?RED:"#CCC",lineHeight:1,display:"block" }}>▼</span>
        </button>
      </div>
    );
  };

  const DateChip = ({ weekend, field }) => {
    const marked  = (data[field][user]||[]).includes(weekend.id);
    const isRed   = field==="unavailable";
    const blocked = field==="preferred"&&myUnavail.includes(weekend.id);
    if (blocked) return (
      <div style={{ border:"1px dashed #CFCCC5",background:"#F5F5F5",borderRadius:8,padding:"0.7rem 0.4rem",textAlign:"center",opacity:0.45 }}>
        <div style={{ fontSize:11,fontWeight:600,color:"#AAA",lineHeight:1.4 }}>{dateLabel(weekend,displayFmt)}</div>
        {weekend.badge&&<div style={{ fontSize:9,color:"#CCC",fontWeight:700,marginTop:2 }}>{weekend.badge}</div>}
        <div style={{ fontSize:10,marginTop:3,color:"#AAA",fontWeight:600 }}>Blocked</div>
      </div>
    );
    return (
      <div onClick={()=>toggleArr(field,weekend.id)} style={{ border:marked?`2px solid ${isRed?RED:GREEN}`:"1px solid #CFCCC5",background:marked?(isRed?"#FDF0F0":"#EBF3EE"):"#FAFAF8",borderRadius:8,padding:"0.7rem 0.4rem",textAlign:"center",cursor:"pointer",transition:"all 0.15s" }}>
        <div style={{ fontSize:11,fontWeight:700,color:marked?(isRed?RED:GREEN):"#222",lineHeight:1.4 }}>{dateLabel(weekend,displayFmt)}</div>
        {weekend.badge&&<div style={{ fontSize:9,color:GOLD,fontWeight:700,marginTop:2,letterSpacing:0.4 }}>{weekend.badge}</div>}
        <div style={{ fontSize:10,marginTop:3,color:marked?(isRed?RED:GREEN):"#888",fontWeight:600 }}>{marked?(isRed?"🚫 Blocked":"✓ Want it"):"Tap to select"}</div>
      </div>
    );
  };

  return (
    <div style={{ background:"#fff",minHeight:"100vh",fontFamily:F,color:"#111" }}>

      <div style={{ borderBottom:"1px solid #EBEBEB",padding:"1.25rem 1.5rem 0" }}>
        <div style={{ display:"flex",justifyContent:"space-between",alignItems:"flex-start",marginBottom:"1rem" }}>
          <div>
            <div style={{ fontFamily:SERIF,fontSize:"1.65rem",fontWeight:700,color:"#111",lineHeight:1,letterSpacing:1,textTransform:"uppercase" }}>Colorado</div>
            <div style={{ fontSize:13,color:"#555",marginTop:4,fontStyle:"italic" }}>One last rodeo before the ring.</div>
          </div>
          <div style={{ textAlign:"right" }}>
            <div style={{ fontSize:13,fontWeight:600,color:"#111" }}>{user}{user==="Jacob"&&<span style={{ color:GOLD }}> 👑</span>}{saved&&<span style={{ color:GREEN,fontWeight:400,fontSize:11,marginLeft:8 }}>saved ✓</span>}</div>
            <button onClick={()=>setUser(null)} style={{ fontSize:11,color:"#888",background:"none",border:"none",cursor:"pointer",fontFamily:F,padding:0 }}>switch</button>
          </div>
        </div>
        <div style={{ display:"flex",overflowX:"auto" }}>
          {TABS.map(t=>(
            <button key={t} onClick={()=>setTab(t)} style={{ padding:"0.65rem 1rem",fontSize:13,fontWeight:tab===t?700:400,cursor:"pointer",color:tab===t?"#111":"#555",background:"transparent",border:"none",borderBottom:tab===t?"2px solid #111":"2px solid transparent",whiteSpace:"nowrap",fontFamily:F }}>
              {TAB_LABELS[t]}
            </button>
          ))}
        </div>
      </div>

      <div style={{ padding:"1.5rem",maxWidth:700,margin:"0 auto" }}>

        {/* ══ BASE CAMP ══ */}
        {tab==="basecamp"&&<>
          <div style={{ background:"#F8F7F3",border:"1px solid #E5E3DE",borderRadius:12,padding:"1.5rem",marginBottom:"2rem" }}>
            <div style={{ fontFamily:SERIF,fontSize:"1.25rem",fontWeight:700,color:"#111",marginBottom:12 }}>Cousins. The brigade is going into the foxhole.</div>
            <p style={{ fontSize:14,color:"#333",lineHeight:1.8,margin:"0 0 12px" }}>
              I'm getting married. Before that whole situation unfolds, we are going to <strong>Colorado</strong> — one final, glorious, legally-gray-area long weekend in the mountains. This page tells you everything you need to do. It takes four minutes. Please don't make me ask twice.
            </p>
            <p style={{ fontSize:14,color:"#333",lineHeight:1.8,margin:"0 0 16px" }}>Here's the play — in order:</p>
            <div style={{ display:"flex",flexDirection:"column",gap:10,marginBottom:16 }}>
              {[
                ["1","Cousins","RSVP. In or out. This isn't a LinkedIn connection request — don't leave me on read."],
                ["2","Dates","Vote on trip length. Then mark when you can't go AND when you'd actually want to go. Both matter."],
                ["3","Ideas","Vote on what we're doing out there. Making picks as we speak."],
                ["4","Cribs","I found places to stay. Go pick your favorite."],
                ["5","Monies","Budget. No surprises on the mountain. Pick your range and commit."],
              ].map(([num,name,desc])=>(
                <div key={num} style={{ display:"flex",gap:12,alignItems:"flex-start" }}>
                  <div style={{ background:"#111",color:"#fff",borderRadius:"50%",width:22,height:22,display:"flex",alignItems:"center",justifyContent:"center",fontSize:11,fontWeight:700,flexShrink:0,marginTop:1 }}>{num}</div>
                  <div style={{ fontSize:14,color:"#333",lineHeight:1.6 }}><span style={{ fontWeight:700,color:"#111" }}>{name}</span> — {desc}</div>
                </div>
              ))}
            </div>
            <p style={{ fontSize:13,color:"#555",margin:0,fontStyle:"italic" }}>This page updates live as people fill it out. — Me</p>
          </div>

          <p style={secHead}>Cousins — who's in</p>
          <div style={{ display:"flex",gap:8,marginBottom:12 }}>
            {[["Confirmed",brigYes,GREEN,"#EBF3EE"],["Can't make it",brigNo,RED,"#FDF0F0"],["Pending",brigadePending,"#555","#F0EEE9"]].map(([label,val,fg,bg])=>(
              <div key={label} style={{ background:bg,borderRadius:10,padding:"0.9rem 0.5rem",flex:1,textAlign:"center" }}>
                <div style={{ fontFamily:SERIF,fontSize:"2rem",fontWeight:700,color:fg,lineHeight:1 }}>{val}</div>
                <div style={{ fontSize:10,color:fg,marginTop:4,fontWeight:700 }}>{label}</div>
              </div>
            ))}
          </div>
          <div style={{ display:"flex",flexWrap:"wrap",gap:6,marginBottom:"1.75rem" }}>
            {CREW.map(name=>{ const st=data.brigade[name]||"pending"; const fg=st==="yes"?GREEN:st==="no"?RED:"#777"; const bg=st==="yes"?"#EBF3EE":st==="no"?"#FDF0F0":"#F0EEE9"; return <span key={name} style={{ fontSize:12,background:bg,color:fg,borderRadius:20,padding:"4px 12px",fontWeight:600 }}>{name}</span>; })}
          </div>

          <hr style={hr} />
          <p style={secHead}>Trip length — crew vote</p>
          {fmtVotes.length===0?emptyMsg("Nobody's voted on trip length yet."):(
            <div style={{ display:"flex",gap:8,marginBottom:"1.5rem" }}>
              {[["thu-sun","Thu → Sun","3 nights",sunVotes],["thu-mon","Thu → Mon","4 nights",monVotes]].map(([val,label,sub,count])=>(
                <div key={val} style={{ background:"#FAFAF8",border:"1px solid #E5E3DE",borderRadius:10,padding:"0.9rem 1rem",flex:1,textAlign:"center" }}>
                  <div style={{ fontWeight:700,fontSize:14,color:"#111" }}>{label}</div>
                  <div style={{ fontSize:12,color:"#555",marginTop:2 }}>{sub}</div>
                  <div style={{ fontFamily:SERIF,fontSize:"1.5rem",fontWeight:700,color:count>0?GREEN:"#CCC",marginTop:4,lineHeight:1 }}>{count}</div>
                  <div style={{ fontSize:11,color:"#555",marginTop:2 }}>vote{count!==1?"s":""}</div>
                </div>
              ))}
            </div>
          )}

          <hr style={hr} />
          <p style={secHead}>Best date overlap</p>
          <p style={{ fontSize:13,color:"#444",marginTop:-8,marginBottom:14 }}>Format winning: <strong style={{ color:"#111" }}>{winFmt==="thu-mon"?"Thu – Mon (4 nights)":"Thu – Sun (3 nights)"}</strong></p>
          {!hasAnyDateActivity?emptyMsg("Nobody's filled out dates yet. Go nudge them."):dateSummary.slice(0,5).map((d,i)=>(
            <div key={d.id} style={{ display:"flex",alignItems:"center",justifyContent:"space-between",padding:"0.65rem 0",borderBottom:i<4?"1px solid #EBEBEB":"none" }}>
              <span style={{ fontSize:14 }}>
                <span style={{ fontFamily:SERIF,fontWeight:700,color:i===0?GOLD:"#CCC",marginRight:10,fontSize:15 }}>{i+1}</span>
                <strong>{dateLabel(d,winFmt)}</strong>
                {d.badge&&<span style={{ fontSize:10,color:GOLD,fontWeight:700,marginLeft:8 }}>{d.badge}</span>}
              </span>
              <span style={{ fontSize:13 }}>
                {d.prefCount>0&&<span style={{ color:GREEN,fontWeight:700 }}>{d.prefCount} prefer</span>}
                {d.unavCount>0&&<span style={{ color:RED,marginLeft:10,fontWeight:700 }}>{d.unavCount} out</span>}
                {d.prefCount===0&&d.unavCount===0&&<span style={{ color:"#AAA" }}>—</span>}
              </span>
            </div>
          ))}

          <hr style={hr} />
          <p style={secHead}>Dates people can't do</p>
          {!hasAnyUnavail?emptyMsg("Nobody's blocked off dates yet."):CREW.map(name=>{ const blocked=(data.unavailable[name]||[]); if(!blocked.length)return null; const labels=blocked.map(id=>{ const w=WEEKENDS.find(x=>x.id===id); return w?dateLabel(w,winFmt):"?"; }).join(", "); return <div key={name} style={{ display:"flex",justifyContent:"space-between",flexWrap:"wrap",gap:4,padding:"0.55rem 0",borderBottom:"1px solid #EBEBEB",fontSize:13 }}><span style={{ fontWeight:600,color:"#111" }}>{name}</span><span style={{ color:"#555" }}>{labels}</span></div>; })}

          <hr style={hr} />
          <p style={secHead}>All ideas ({sortedIdeas.length})</p>
          {sortedIdeas.length===0?emptyMsg("Nothing submitted yet — go to Ideas."):sortedIdeas.map((idea,i)=>{
            const dm=idea.link?domain(idea.link):null;
            const isJacob=idea.by==="Jacob";
            const score=getScore(idea);
            return (
              <div key={idea.id} style={{ display:"flex",alignItems:"flex-start",gap:12,padding:"0.6rem 0",borderBottom:i<sortedIdeas.length-1?"1px solid #EBEBEB":"none" }}>
                <span style={{ fontFamily:SERIF,fontWeight:700,color:i===0?GOLD:i<3?"#AAA":"#DDD",minWidth:22,fontSize:i<3?"1.2rem":"0.95rem",paddingTop:2 }}>{i+1}</span>
                <div style={{ flex:1 }}>
                  <span style={{ fontSize:14,fontWeight:700,color:"#111" }}>{idea.text}</span>
                  {dm&&<a href={idea.link} target="_blank" rel="noopener noreferrer" style={{ fontSize:12,color:GREEN,marginLeft:8,textDecoration:"none",fontWeight:500 }}>{dm} ↗</a>}
                  <div style={{ fontSize:12,color:"#555",marginTop:2 }}>by {isJacob?<strong style={{ color:GOLD }}>Jacob 👑</strong>:<span>{idea.by}</span>}</div>
                </div>
                <span style={{ fontSize:13,fontWeight:700,color:score>0?GREEN:score<0?RED:"#888" }}>{score>0?"+":""}{score}</span>
              </div>
            );
          })}

          <hr style={hr} />
          <p style={secHead}>Cribs — leading vote</p>
          {sortedCribs.slice(0,3).map((crib,i)=>{ const dm=crib.link?domain(crib.link):null; return (
            <div key={crib.id} style={{ display:"flex",alignItems:"center",gap:12,padding:"0.6rem 0",borderBottom:i<Math.min(sortedCribs.length,3)-1?"1px solid #EBEBEB":"none" }}>
              <span style={{ fontFamily:SERIF,fontWeight:700,color:i===0?GOLD:"#CCC",minWidth:22,fontSize:"1.2rem" }}>{i+1}</span>
              <div style={{ flex:1 }}><span style={{ fontSize:14,fontWeight:700 }}>{crib.title}</span>{dm&&<a href={crib.link} target="_blank" rel="noopener noreferrer" style={{ fontSize:12,color:GREEN,marginLeft:8,textDecoration:"none",fontWeight:500 }}>{dm} ↗</a>}</div>
              <span style={{ fontSize:13,color:"#555",fontWeight:700 }}>{getScore(crib)>0?"+":""}{getScore(crib)}</span>
            </div>
          );})}

          <hr style={hr} />
          <p style={secHead}>Budget snapshot</p>
          {totalBudget===0?emptyMsg("Go vote in Monies."):[["$350–500",b350],["$500+",b500]].map(([label,count])=>{ const pct=Math.round(count/totalBudget*100); return (
            <div key={label} style={{ marginBottom:12 }}>
              <div style={{ display:"flex",justifyContent:"space-between",fontSize:14,marginBottom:5 }}><span style={{ fontWeight:600 }}>{label}</span><span style={{ color:"#555" }}>{pct}% ({count})</span></div>
              <div style={{ background:"#F0EEE9",borderRadius:4,height:6 }}><div style={{ background:GREEN,borderRadius:4,height:6,width:pct+"%",transition:"width 0.4s" }} /></div>
            </div>
          );})}

          <hr style={hr} />
          {!showAdmin
            ?<button onClick={()=>setShowAdmin(true)} style={{ fontSize:11,color:"#CCC",background:"none",border:"none",cursor:"pointer",fontFamily:F,padding:0 }}>Admin</button>
            :<div style={{ background:"#FAFAF8",border:"1px solid #EBEBEB",borderRadius:10,padding:"1rem 1.25rem" }}>
              <p style={{ fontSize:13,color:"#444",margin:"0 0 10px",fontWeight:500 }}>Nuclear option — wipe everything and start fresh.</p>
              <div style={{ display:"flex",gap:8 }}>
                <input type="password" value={adminPass} onChange={e=>setAdminPass(e.target.value)} placeholder="Password" style={{ ...inp,flex:1 }} />
                <button onClick={adminDelete} style={{ background:RED,color:"#fff",border:"none",borderRadius:6,padding:"0 1rem",fontSize:13,cursor:"pointer",fontFamily:F,fontWeight:600 }}>Delete all</button>
                <button onClick={()=>{setShowAdmin(false);setAdminPass("");setAdminMsg("");}} style={{ background:"transparent",color:"#555",border:"1px solid #CFCCC5",borderRadius:6,padding:"0 0.75rem",fontSize:13,cursor:"pointer",fontFamily:F }}>Cancel</button>
              </div>
              {adminMsg&&<p style={{ fontSize:13,color:RED,marginTop:8,marginBottom:0,fontWeight:600 }}>{adminMsg}</p>}
            </div>
          }
        </>}

        {/* ══ COUSINS ══ */}
        {tab==="cousins"&&<>
          <p style={{ fontSize:14,color:"#333",marginTop:0,marginBottom:"1.5rem",lineHeight:1.7 }}>First tab. Start here. In or out — no maybes, this isn't a group project.</p>
          <div style={{ display:"flex",gap:10,marginBottom:"1.25rem" }}>
            {[["yes","I'm in 🤙",GREEN,"#EBF3EE"],["no","Can't make it",RED,"#FDF0F0"]].map(([val,label,fg,bg])=>{ const sel=data.brigade[user]===val; return <button key={val} onClick={()=>setBrigade(val)} style={{ flex:1,padding:"1.1rem",borderRadius:10,border:sel?`2px solid ${fg}`:"1px solid #CFCCC5",background:sel?bg:"#fff",color:sel?fg:"#444",fontSize:15,fontWeight:sel?700:400,cursor:"pointer",fontFamily:F,transition:"all 0.15s" }}>{label}</button>; })}
          </div>
          {data.brigade[user]&&<p style={{ fontSize:14,fontWeight:600,marginBottom:"1.5rem",color:data.brigade[user]==="yes"?GREEN:RED }}>{data.brigade[user]==="yes"?"Locked in. Colorado is going to be a problem — in the best way.":"Noted. Your absence will be felt. Mostly at the bar tab."}</p>}
          <hr style={hr} />
          <p style={secHead}>Roll call ({brigYes} in · {brigNo} out · {brigadePending} pending)</p>
          {CREW.map((name,i)=>{ const st=data.brigade[name]||"pending"; const fg=st==="yes"?GREEN:st==="no"?RED:"#777"; const label=st==="yes"?"In 🤙":st==="no"?"Out":"Pending..."; return <div key={name} style={{ display:"flex",justifyContent:"space-between",alignItems:"center",padding:"0.75rem 0",borderBottom:i<CREW.length-1?"1px solid #EBEBEB":"none" }}><span style={{ fontSize:14,fontWeight:500 }}>{name}{name==="Jacob"&&<span style={{ fontSize:10,color:GREEN,marginLeft:8,fontWeight:700 }}>GROOM</span>}{BEST_MEN.includes(name)&&<span style={{ fontSize:10,color:GOLD,marginLeft:8,fontWeight:700 }}>BEST MAN</span>}</span><span style={{ fontSize:13,fontWeight:700,color:fg }}>{label}</span></div>; })}
        </>}

        {/* ══ DATES ══ */}
        {tab==="dates"&&<>
          <p style={{ fontSize:14,color:"#333",marginTop:0,marginBottom:"1.25rem",lineHeight:1.7 }}>Vote on trip length first. Then tap every date you <strong>can't</strong> go. Then tap every date you'd <strong>want</strong> to go. <strong>Both grids are multi-select</strong> — tap as many as apply.</p>
          <p style={secHead}>Trip format</p>
          <div style={{ display:"flex",gap:8,marginBottom:"2rem" }}>
            {[["thu-sun","Thu → Sunday","3 nights"],["thu-mon","Thu → Monday","4 nights"]].map(([val,label,sub])=>{ const sel=data.tripFormat[user]===val; const count=Object.values(data.tripFormat).filter(v=>v===val).length; return <button key={val} onClick={()=>setTripFormat(val)} style={{ flex:1,padding:"1rem 0.75rem",borderRadius:10,border:sel?"2px solid #111":"1px solid #CFCCC5",background:sel?"#111":"#fff",color:sel?"#fff":"#444",cursor:"pointer",fontFamily:F,textAlign:"center",transition:"all 0.15s" }}><div style={{ fontSize:15,fontWeight:700 }}>{label}</div><div style={{ fontSize:12,marginTop:3,opacity:0.75 }}>{sub} · {count} vote{count!==1?"s":""}</div></button>; })}
          </div>
          <hr style={hr} />
          <p style={secHead}>Tap dates not available</p>
          <p style={{ fontSize:13,color:"#333",marginTop:-8,marginBottom:14,fontWeight:500 }}><strong>Multi-select.</strong> Tap every window you can't make. Showing {displayFmt==="thu-mon"?"Thu – Mon":"Thu – Sun"}.</p>
          <div style={{ display:"grid",gridTemplateColumns:"repeat(auto-fill, minmax(112px, 1fr))",gap:8,marginBottom:"2rem" }}>
            {WEEKENDS.map(w=><DateChip key={w.id} weekend={w} field="unavailable" />)}
          </div>
          <hr style={hr} />
          <p style={secHead}>Tap dates you prefer</p>
          <p style={{ fontSize:13,color:"#333",marginTop:-8,marginBottom:14,fontWeight:500 }}><strong>Multi-select.</strong> Tap every window you'd actually want. Blocked dates don't appear here.</p>
          <div style={{ display:"grid",gridTemplateColumns:"repeat(auto-fill, minmax(112px, 1fr))",gap:8 }}>
            {WEEKENDS.filter(w=>!myUnavail.includes(w.id)).map(w=><DateChip key={w.id} weekend={w} field="preferred" />)}
          </div>
          {myUnavail.length===WEEKENDS.length&&<p style={{ fontSize:13,color:RED,marginTop:12,fontWeight:600 }}>You blocked every single date. Impressive.</p>}
        </>}

        {/* ══ IDEAS ══ */}
        {tab==="ideas"&&<>
          <p style={{ fontSize:14,color:"#333",marginTop:0,marginBottom:"1.25rem",lineHeight:1.7 }}>
            We're going to Colorado. Vote on what we do when we get there. Making picks as we speak — upvote what sounds good, trash what doesn't, or add your own.
          </p>

          {sortedIdeas.length===0&&<div style={{ padding:"2rem",textAlign:"center",background:"#FAFAF8",border:"1px solid #E5E3DE",borderRadius:12,marginBottom:"1.5rem" }}><p style={{ fontSize:14,color:"#888",margin:0 }}>No ideas yet — be the first to throw something in.</p></div>}

          {sortedIdeas.map((idea,i)=>{
            const isEditing = editingId===idea.id;
            const isConfirming = confirmDeleteId===idea.id;
            const dm = idea.link?domain(idea.link):null;
            const isJacob = idea.by==="Jacob";

            if (isEditing) return (
              <div key={idea.id} style={{ background:"#F8F7F3",border:"1px solid #E5E3DE",borderRadius:10,padding:"1rem",marginBottom:8 }}>
                <p style={{ fontSize:12,fontWeight:700,color:"#555",textTransform:"uppercase",letterSpacing:1,margin:"0 0 10px" }}>Editing idea</p>
                <div style={{ marginBottom:8 }}>
                  <label style={{ fontSize:12,fontWeight:700,color:"#333",display:"block",marginBottom:4 }}>Idea Name</label>
                  <input value={editText} onChange={e=>setEditText(e.target.value)} style={inp} />
                </div>
                <div style={{ marginBottom:12 }}>
                  <label style={{ fontSize:12,fontWeight:700,color:"#333",display:"block",marginBottom:4 }}>Link</label>
                  <input value={editLink} onChange={e=>setEditLink(e.target.value)} placeholder="https://..." style={inp} />
                </div>
                <div style={{ display:"flex",gap:8 }}>
                  <button onClick={()=>saveEdit(idea.id)} style={{ background:"#111",color:"#fff",border:"none",borderRadius:7,padding:"0.5rem 1.25rem",fontSize:13,fontWeight:600,cursor:"pointer",fontFamily:F }}>Save</button>
                  <button onClick={()=>setEditingId(null)} style={{ background:"transparent",color:"#555",border:"1px solid #CFCCC5",borderRadius:7,padding:"0.5rem 1rem",fontSize:13,cursor:"pointer",fontFamily:F }}>Cancel</button>
                </div>
              </div>
            );

            return (
              <div key={idea.id} style={{ padding:"1rem 0",borderBottom:i<sortedIdeas.length-1?"1px solid #EBEBEB":"none" }}>
                <div style={{ display:"flex",gap:14,alignItems:"flex-start" }}>
                  <VoteControls item={idea} onVote={(dir)=>voteIdea(idea.id,dir)} />
                  <div style={{ flex:1,minWidth:0 }}>
                    <div style={{ fontSize:15,fontWeight:700,color:"#111" }}>{idea.text}</div>
                    {dm&&<a href={idea.link} target="_blank" rel="noopener noreferrer" style={{ fontSize:12,color:GREEN,marginTop:4,display:"inline-block",textDecoration:"none",fontWeight:500 }}>{dm} ↗</a>}
                    <div style={{ fontSize:12,color:"#555",marginTop:4 }}>
                      by {isJacob?<strong style={{ color:GOLD }}>Jacob 👑</strong>:<span>{idea.by}</span>}
                    </div>
                  </div>
                  {canEdit(idea)&&!isConfirming&&(
                    <div style={{ display:"flex",gap:6,alignItems:"center",flexShrink:0 }}>
                      <button onClick={()=>startEdit(idea)}
                        style={{ fontSize:12,color:"#555",background:"none",border:"1px solid #E5E3DE",borderRadius:6,padding:"3px 10px",cursor:"pointer",fontFamily:F,fontWeight:500 }}>
                        Edit
                      </button>
                      <button onClick={()=>{setConfirmDeleteId(idea.id);setEditingId(null);}}
                        onMouseEnter={e=>e.currentTarget.style.color=RED}
                        onMouseLeave={e=>e.currentTarget.style.color="#CCC"}
                        style={{ background:"none",border:"none",color:"#CCC",cursor:"pointer",fontSize:20,padding:"0 4px",lineHeight:1 }}>×</button>
                    </div>
                  )}
                </div>

                {isConfirming&&(
                  <div style={{ marginTop:10,background:"#FDF0F0",border:"1px solid #F5C0C0",borderRadius:8,padding:"0.75rem 1rem",display:"flex",alignItems:"center",justifyContent:"space-between",gap:12 }}>
                    <span style={{ fontSize:13,color:"#444",fontWeight:500 }}>Delete "{idea.text}"? This can't be undone.</span>
                    <div style={{ display:"flex",gap:8,flexShrink:0 }}>
                      <button onClick={()=>deleteIdea(idea.id)} style={{ background:RED,color:"#fff",border:"none",borderRadius:6,padding:"0.4rem 1rem",fontSize:13,fontWeight:600,cursor:"pointer",fontFamily:F }}>Delete</button>
                      <button onClick={()=>setConfirmDeleteId(null)} style={{ background:"transparent",color:"#555",border:"1px solid #CFCCC5",borderRadius:6,padding:"0.4rem 0.9rem",fontSize:13,cursor:"pointer",fontFamily:F }}>Cancel</button>
                    </div>
                  </div>
                )}
              </div>
            );
          })}

          <div style={{ background:"#FAFAF8",border:"1px solid #E5E3DE",borderRadius:12,padding:"1.25rem",marginTop:"1.5rem" }}>
            <p style={{ ...secHead,marginBottom:14 }}>Got an idea?</p>
            <div style={{ marginBottom:8 }}>
              <label style={{ fontSize:12,fontWeight:700,color:"#333",display:"block",marginBottom:4 }}>Idea Name</label>
              <input value={newIdeaText} onChange={e=>setNewIdeaText(e.target.value)} placeholder="What are we doing?" style={inp} />
            </div>
            <div style={{ marginBottom:14 }}>
              <label style={{ fontSize:12,fontWeight:700,color:"#333",display:"block",marginBottom:4 }}>Link (optional)</label>
              <input value={newIdeaLink} onChange={e=>setNewIdeaLink(e.target.value)} placeholder="https://..." style={inp} />
            </div>
            <button onClick={addIdea} style={{ width:"100%",background:"#111",color:"#fff",border:"none",borderRadius:8,padding:"0.65rem",fontSize:14,fontWeight:600,cursor:"pointer",fontFamily:F }}>Add idea</button>
          </div>
        </>}

        {/* ══ CRIBS ══ */}
        {tab==="cribs"&&<>
          <p style={{ fontSize:14,color:"#333",marginTop:0,marginBottom:"1.25rem",lineHeight:1.7 }}>
            I found some spots. Vote on which one we're staying at — click the link to check it out, then upvote / downvote your picks.
          </p>
          {sortedCribs.map((crib,i)=>{ const dm=crib.link?domain(crib.link):null; const isJacob=crib.by==="Jacob"; return (
            <div key={crib.id} style={{ display:"flex",gap:14,alignItems:"flex-start",padding:"1.1rem 0",borderBottom:i<sortedCribs.length-1?"1px solid #EBEBEB":"none" }}>
              <VoteControls item={crib} onVote={(dir)=>voteCrib(crib.id,dir)} />
              <div style={{ flex:1 }}>
                <div style={{ fontSize:15,fontWeight:700,color:"#111" }}>{crib.title}</div>
                {dm&&<a href={crib.link} target="_blank" rel="noopener noreferrer" style={{ fontSize:12,color:GREEN,marginTop:4,display:"inline-block",textDecoration:"none",fontWeight:500 }}>View on {dm} ↗</a>}
                {crib.note&&<div style={{ fontSize:13,color:"#444",marginTop:4,lineHeight:1.5 }}>{crib.note}</div>}
                <div style={{ fontSize:12,color:"#555",marginTop:4 }}>added by {isJacob?<strong style={{ color:GOLD }}>Jacob 👑</strong>:<span>{crib.by}</span>}</div>
              </div>
            </div>
          );})}
          <div style={{ background:"#FAFAF8",border:"1px solid #E5E3DE",borderRadius:12,padding:"1.25rem",marginTop:"1.5rem" }}>
            <p style={{ ...secHead,marginBottom:14 }}>Found a better spot?</p>
            <div style={{ marginBottom:8 }}><label style={{ fontSize:12,fontWeight:700,color:"#333",display:"block",marginBottom:4 }}>Property Name</label><input value={newCribTitle} onChange={e=>setNewCribTitle(e.target.value)} placeholder="e.g. The Ranch House" style={inp} /></div>
            <div style={{ marginBottom:8 }}><label style={{ fontSize:12,fontWeight:700,color:"#333",display:"block",marginBottom:4 }}>Airbnb / VRBO Link</label><input value={newCribLink} onChange={e=>setNewCribLink(e.target.value)} placeholder="https://www.airbnb.com/rooms/..." style={inp} /></div>
            <div style={{ marginBottom:14 }}><label style={{ fontSize:12,fontWeight:700,color:"#333",display:"block",marginBottom:4 }}>Notes (optional)</label><input value={newCribNote} onChange={e=>setNewCribNote(e.target.value)} placeholder="Sleeps 12, hot tub, etc." style={inp} /></div>
            <button onClick={addCrib} style={{ width:"100%",background:"#111",color:"#fff",border:"none",borderRadius:8,padding:"0.65rem",fontSize:14,fontWeight:600,cursor:"pointer",fontFamily:F }}>Add option</button>
          </div>
        </>}

        {/* ══ MONIES ══ */}
        {tab==="monies"&&<>
          <p style={{ fontSize:14,color:"#333",marginTop:0,marginBottom:"1.5rem",lineHeight:1.7 }}>Per-person budget — covers flights, lodging, activities, and the bar tab. Flying out of Charleston, SC. Be honest, nobody's judging, and lying only hurts you on the mountain.</p>
          <div style={{ display:"flex",flexDirection:"column",gap:10,marginBottom:"1.5rem" }}>
            {["$350–500","$500+"].map(opt=>{ const sel=data.budget[user]===opt; const count=budgetVals.filter(v=>v===opt).length; const pct=totalBudget>0?Math.round(count/totalBudget*100):0; return (
              <div key={opt} onClick={()=>setBudget(opt)} style={{ border:sel?"2px solid #111":"1px solid #CFCCC5",borderRadius:12,padding:"1.1rem 1.25rem",cursor:"pointer",background:sel?"#F8F7F4":"#fff",position:"relative",overflow:"hidden",transition:"all 0.15s" }}>
                <div style={{ position:"absolute",left:0,top:0,bottom:0,width:pct+"%",background:"#11111108",zIndex:0,transition:"width 0.4s" }} />
                <div style={{ position:"relative",zIndex:1,display:"flex",justifyContent:"space-between",alignItems:"center" }}>
                  <span style={{ fontSize:18,fontWeight:sel?700:400,color:"#111" }}>{opt}</span>
                  <span style={{ fontSize:13,color:"#555",fontWeight:500 }}>{pct}% · {count} vote{count!==1?"s":""}</span>
                </div>
              </div>
            );})}
          </div>
          {data.budget[user]&&<p style={{ fontSize:14,color:GREEN,fontWeight:600 }}>Locked in at {data.budget[user]}. Appreciated.</p>}
          {totalBudget>0&&<p style={{ fontSize:13,color:"#555" }}>{totalBudget} of {CREW.length} have voted.</p>}
        </>}

      </div>
    </div>
  );
}
