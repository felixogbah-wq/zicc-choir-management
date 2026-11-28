import React,{useEffect,useMemo,useState} from 'react';
import {createClient} from '@supabase/supabase-js';
import {LayoutDashboard,Users,CalendarDays,Music2,BookOpen,ClipboardCheck,HeartHandshake,StickyNote,Settings,Plus,Search,LogOut,Menu,X,Cloud,Download,CheckCircle2,Clock3,Mic2,MessageCircle} from 'lucide-react';
const url=import.meta.env.VITE_SUPABASE_URL,key=import.meta.env.VITE_SUPABASE_ANON_KEY;
const supabase=url&&key?createClient(url,key):null;
const nav=[['Overview',LayoutDashboard],['Members',Users],['Management Chat',MessageCircle],['Attendance',ClipboardCheck],['Repertoire',Music2],['Hymns',BookOpen],['Events',CalendarDays],['Follow-up',HeartHandshake],['Notes',StickyNote]];
const today=()=>new Date().toISOString().slice(0,10);
export default function App(){
 const [section,setSection]=useState('Overview'),[mobile,setMobile]=useState(false),[session,setSession]=useState(null),[email,setEmail]=useState(''),[fullName,setFullName]=useState(''),[password,setPassword]=useState(''),[notice,setNotice]=useState(''),[loading,setLoading]=useState(false); 
const [chatMessages,setChatMessages]=useState([]),[chatText,setChatText]=useState(''),[editingChatId,setEditingChatId]=useState(null);
 const [members,setMembers]=useState([]),[songs,setSongs]=useState([]),[hymns,setHymns]=useState([]),[events,setEvents]=useState([]),[followups,setFollowups]=useState([]),[notes,setNotes]=useState([]),[attendance,setAttendance]=useState([]),[date,setDate]=useState(today()),[search,setSearch]=useState('');
 const [memberName,setMemberName]=useState(''),[memberSection,setMemberSection]=useState('Soprano'),[songName,setSongName]=useState(''),[hymnName,setHymnName]=useState(''),[eventName,setEventName]=useState(''),[eventWhen,setEventWhen]=useState(''),[eventPlace,setEventPlace]=useState(''),[followMember,setFollowMember]=useState(''),[followReason,setFollowReason]=useState(''),[noteText,setNoteText]=useState('');
 useEffect(()=>{if(!supabase)return;supabase.auth.getSession().then(({data})=>setSession(data.session));const{data:{subscription}}=supabase.auth.onAuthStateChange((_e,s)=>setSession(s));return()=>subscription.unsubscribe()},[]);
 useEffect(()=>{if(session)loadAll()},[session]);
 async function loadAll(){setLoading(true);try{const tables=['members','songs','hymns','events','followups','notes','attendance'];const results=await Promise.all(tables.map(t=>supabase.from(t).select('*').order('created_at',{ascending:false})));const setters=[setMembers,setSongs,setHymns,setEvents,setFollowups,setNotes,setAttendance];results.forEach((r,i)=>{if(r.error)throw r.error;setters[i](r.data||[])});setNotice('Cloud data is up to date.')}catch(e){setNotice(e.message)}finally{setLoading(false)}}
 async function add(table,row,setter){if(!supabase){setNotice('Connect your Supabase project to enable cloud saving.');return}const{data,error}=await supabase.from(table).insert(row).select().single();if(error){setNotice(error.message);return}setter(v=>[data,...v]);setNotice('Saved to the shared cloud workspace.')}
 async function remove(table,id,setter){const{error}=await supabase.from(table).delete().eq('id',id);if(error){setNotice(error.message);return}setter(v=>v.filter(x=>x.id!==id))}
 async function signIn(e){e.preventDefault();if(!supabase){setNotice('Cloud connection is not configured yet. Follow SETUP.md to connect Supabase.');return}const{error}=await supabase.auth.signInWithPassword({email,password});setNotice(error?error.message:'Welcome back.')}
 async function signUp(e){
  e.preventDefault();
  if(!supabase){
    setNotice('Cloud connection is not configured.');
    return;
  }
  if(!fullName.trim()){
    setNotice('Please enter your full name.');
    return;
  }
  setLoading(true);
  const {error}=await supabase.auth.signUp({
    email,
    password,
    options:{data:{full_name:fullName.trim()}}
  });
  setLoading(false);
  setNotice(error?error.message:'Registration submitted. Please check your email if confirmation is required.');
}
 async function signOut(){await supabase?.auth.signOut();setSession(null)}
 const checked=attendance.filter(a=>a.service_date===date),checkedIds=new Set(checked.map(a=>a.member_id));
 const filtered=members.filter(m=>(m.name||'').toLowerCase().includes(search.toLowerCase()));
 const sections=['Soprano','Alto','Tenor','Bass','Other'];
 const stat=(label,value,sub,Icon)=><div className="stat"><div className="stat-top"><span>{label}</span><Icon size={18}/></div><strong>{value}</strong><small>{sub}</small></div>;
 const addAttendance=async m=>{if(checkedIds.has(m.id)){setNotice('Already checked in for this service.');return}await add('attendance',{member_id:m.id,service_date:date},setAttendance)};

if(!session)return <main className="login-wrap"><div className="login-card"><div className="brand-mark"><Mic2/></div><p className="eyebrow">ZION INTERNATIONAL CHOIR</p><h1>Welcome to your<br/><em>choir workspace.</em></h1><p className="muted">Sign in or create your ZICC Choir account.</p><form onSubmit={signIn}><label>Full name (for new accounts)</label><input type="text" value={fullName} onChange={e=>setFullName(e.target.value)} placeholder="Your full name"/><label>Email address</label><input type="email" value={email} onChange={e=>setEmail(e.target.value)} placeholder="leader@yourchurch.org" required/><label>Password</label><input type="password" value={password} onChange={e=>setPassword(e.target.value)} placeholder="Your password" required/><button type="submit" className="primary full">Sign in <span>→</span></button><button type="button" className="primary full" onClick={signUp} disabled={loading}>{loading?'Creating account...':'Create Account'}</button></form><p className="fine">ZICC Choir · Secure cloud access</p>{notice&&<p className="notice">{notice}</p>}</div></main>;
 return <div className="app-shell"><aside className={mobile?'sidebar open':'sidebar'}><div className="brand"><div className="brand-mark"><Mic2/></div><div><b>ZICC</b><small>CHOIR MANAGEMENT</small></div><button className="mobile-close" onClick={()=>setMobile(false)}><X/></button></div><div className="workspace-label">WORKSPACE</div><nav>{nav.map(([name,Icon])=><button key={name} className={section===name?'nav-item active':'nav-item'} onClick={()=>{setSection(name);setMobile(false)}}><Icon size={18}/>{name}{name==='Follow-up'&&followups.length>0&&<span className="nav-count">{followups.length}</span>}</button>)}</nav><div className="sidebar-bottom"><div className="cloud-status"><span className="dot"/><div><b>Cloud workspace</b><small>{loading?'Syncing…':'Connected session'}</small></div></div><button className="nav-item" onClick={signOut}><LogOut size={18}/>Sign out</button></div></aside>
 <main className="main"><header className="topbar"><button className="hamburger" onClick={()=>setMobile(true)}><Menu/></button><div><p className="eyebrow">ZICC / {section.toUpperCase()}</p><h2>{section==='Overview'?'Good day, choir team':section}</h2></div><div className="top-actions"><span className="date-chip"><CalendarDays size={15}/>{new Date().toLocaleDateString(undefined,{weekday:'short',month:'short',day:'numeric'})}</span><div className="avatar">Z</div></div></header>
 {notice&&<div className="notice-bar" onClick={()=>setNotice('')}>{notice}<button>Dismiss</button></div>}
 {section==='Overview'&&<><section className="welcome"><div><span className="welcome-tag">SUNDAY SERVICE</span><h1>Every voice. <em>One purpose.</em></h1><p>Keep your choir connected, prepared and in harmony.</p></div><div className="welcome-icon"><Music2 size={54}/></div></section><div className="section-heading"><div><h3>Choir at a glance</h3><p>Your ministry overview</p></div><span className="live-label"><span className="dot"/> LIVE DATA</span></div><div className="stats">{stat('Total members',members.length,'In your choir roster',Users)}{stat('Checked in today',checked.length,`of ${members.length} members`,CheckCircle2)}{stat('Upcoming events',events.length,'Scheduled activities',CalendarDays)}{stat('Follow-ups',followups.length,'Members needing attention',HeartHandshake)}</div><div className="content-grid"><section className="panel"><div className="panel-head"><div><h3>Service attendance</h3><p>Track participation by section</p></div><input className="date-input" type="date" value={date} onChange={e=>setDate(e.target.value)}/></div>{sections.map(s=><div className="section-row" key={s}><span>{s}</span><div className="bar"><i style={{width:`${members.filter(m=>m.section===s&&checkedIds.has(m.id)).length/(members.filter(m=>m.section===s).length||1)*100}%`}}/></div><b>{members.filter(m=>m.section===s&&checkedIds.has(m.id)).length}<small> / {members.filter(m=>m.section===s).length}</small></b></div>)}</section><section className="panel"><div className="panel-head"><div><h3>Coming up</h3><p>Next choir activities</p></div><button className="text-button" onClick={()=>setSection('Events')}>View all →</button></div>{events.slice(0,4).length?events.slice(0,4).map(e=><div className="event-mini" key={e.id}><div className="event-date"><b>{new Date(e.event_date||today()).getDate()}</b><small>{new Date(e.event_date||today()).toLocaleDateString(undefined,{month:'short'})}</small></div><div><b>{e.name}</b><small>{e.event_time||''} {e.place?'· '+e.place:''}</small></div></div>):<div className="empty">No events added yet.</div>}</section></div></>}
 {section==='Members'&&<section className="panel page-panel"><div className="panel-head"><div><h3>Choir members</h3><p>Maintain your member roster and vocal sections</p></div></div><form className="inline-form" onSubmit={e=>{e.preventDefault();if(memberName.trim())add('members',{name:memberName.trim(),section:memberSection},setMembers).then(()=>setMemberName(''))}}><input value={memberName} onChange={e=>setMemberName(e.target.value)} placeholder="New member name" required/><select value={memberSection} onChange={e=>setMemberSection(e.target.value)}>{sections.map(s=><option>{s}</option>)}</select><button className="primary"><Plus size={16}/> Add member</button></form><div className="search"><Search size={17}/><input value={search} onChange={e=>setSearch(e.target.value)} placeholder="Search members"/></div><DataTable headers={['Member','Section','']} rows={filtered.map(m=>[m.name,m.section,<button className="delete" onClick={()=>remove('members',m.id,setMembers)}>Remove</button>])}/></section>}
 {section==='Attendance'&&<section className="panel page-panel"><div className="panel-head"><div><h3>Service check-in</h3><p>Record attendance for each service</p></div><input className="date-input" type="date" value={date} onChange={e=>setDate(e.target.value)}/></div><div className="attendance-summary"><b>{checked.length} <small>/ {members.length} present</small></b><div className="bar"><i style={{width:`${checked.length/(members.length||1)*100}%`}}/></div></div><div className="member-checks">{members.map(m=><button key={m.id} onClick={()=>addAttendance(m)} className={checkedIds.has(m.id)?'check-member checked':'check-member'}><span>{m.name?.[0]?.toUpperCase()}</span><div><b>{m.name}</b><small>{m.section}</small></div><CheckCircle2 size={19}/></button>)}</div>{!members.length&&<div className="empty">Add choir members first to begin check-in.</div>}</section>}
 
{section==='Management Chat'&&<section className="panel page-panel">
  <div className="panel-head">
    <div>
      <h3>Management Chat</h3>
      <p>Private discussions for administrators, choir director and section leaders</p>
    </div>
    <button className="primary" onClick={async()=>{const{data,error}=await supabase.from('management_chat_messages').select('*').order('created_at',{ascending:true});if(error){setNotice(error.message);return}setChatMessages(data||[])}}>Load messages</button>
  </div>
  <div className="chat-messages">
    {chatMessages.map(m=><div key={m.id} className="panel">
  {editingChatId===m.id ? <>
    <input
      value={chatText}
      onChange={e=>setChatText(e.target.value)}
    />
    <button className="primary" onClick={async()=>{
      const{error}=await supabase.from('management_chat_messages').update({message:chatText.trim()}).eq('id',m.id);
      if(error){setNotice(error.message);return}
      setChatMessages(v=>v.map(x=>x.id===m.id?{...x,message:chatText.trim()}:x));
      setEditingChatId(null);
      setChatText('');
    }}>Save</button>
    <button onClick={()=>{setEditingChatId(null);setChatText('')}}>Cancel</button>
  </> : <>
    <p>{m.message}</p>
    <small>{new Date(m.created_at).toLocaleString()}</small>
    {m.sender_id===session?.user?.id&&<>
      <button onClick={()=>{setEditingChatId(m.id);setChatText(m.message)}}>Edit</button>
      <button className="delete" onClick={async()=>{
        if(!window.confirm('Delete this message?'))return;
        const{error}=await supabase.from('management_chat_messages').delete().eq('id',m.id);
        if(error){setNotice(error.message);return}
        setChatMessages(v=>v.filter(x=>x.id!==m.id));
      }}>Delete</button>
    </>}
  </>}
</div>)}
    {!chatMessages.length&&<div className="empty">No messages loaded yet. Select Load messages.</div>}
  </div>
  <form className="inline-form" onSubmit={async e=>{e.preventDefault();if(!chatText.trim()||!session?.user?.id)return;const{data,error}=await supabase.from('management_chat_messages').insert({sender_id:session.user.id,message:chatText.trim()}).select().single();if(error){setNotice(error.message);return}setChatMessages(v=>[...v,data]);setChatText('')}}>
    <input value={chatText} onChange={e=>setChatText(e.target.value)} placeholder="Write a management message..." required/>
    <button className="primary">Send</button>
  </form>
</section>}
{section==='Repertoire'&&<section className="panel page-panel"><div className="panel-head"><div><h3>Song repertoire</h3><p>Keep your choir's music list organized</p></div></div><form className="inline-form" onSubmit={e=>{e.preventDefault();if(songName.trim())add('songs',{title:songName.trim()},setSongs).then(()=>setSongName(''))}}><input value={songName} onChange={e=>setSongName(e.target.value)} placeholder="Song title" required/><button className="primary"><Plus size={16}/> Add song</button></form><DataTable headers={['Song title','Added','']} rows={songs.map(s=>[s.title,new Date(s.created_at).toLocaleDateString(),<button className="delete" onClick={()=>remove('songs',s.id,setSongs)}>Remove</button>])}/></section>}
 {section==='Hymns'&&<section className="panel page-panel"><div className="panel-head"><div><h3>Hymn library</h3><p>Search and maintain hymn titles or numbers</p></div></div><form className="inline-form" onSubmit={e=>{e.preventDefault();if(hymnName.trim())add('hymns',{title:hymnName.trim()},setHymns).then(()=>setHymnName(''))}}><input value={hymnName} onChange={e=>setHymnName(e.target.value)} placeholder="Hymn title or number" required/><button className="primary"><Plus size={16}/> Add hymn</button></form><DataTable headers={['Hymn','Added','']} rows={hymns.filter(h=>h.title.toLowerCase().includes(search.toLowerCase())).map(h=>[h.title,new Date(h.created_at).toLocaleDateString(),<button className="delete" onClick={()=>remove('hymns',h.id,setHymns)}>Remove</button>])}/></section>}
 {section==='Events'&&<section className="panel page-panel"><div className="panel-head"><div><h3>Choir events</h3><p>Plan services, rehearsals and special programs</p></div></div><form className="inline-form event-form" onSubmit={e=>{e.preventDefault();if(eventName.trim())add('events',{name:eventName.trim(),event_date:eventWhen||today(),place:eventPlace},setEvents).then(()=>{setEventName('');setEventPlace('')})}}><input value={eventName} onChange={e=>setEventName(e.target.value)} placeholder="Event name" required/><input type="date" value={eventWhen} onChange={e=>setEventWhen(e.target.value)}/><input value={eventPlace} onChange={e=>setEventPlace(e.target.value)} placeholder="Time and place"/><button className="primary"><Plus size={16}/> Add event</button></form><DataTable headers={['Event','Date','Time / place','']} rows={events.map(e=>[e.name,e.event_date,e.place,<button className="delete" onClick={()=>remove('events',e.id,setEvents)}>Remove</button>])}/></section>}
 {section==='Follow-up'&&<section className="panel page-panel"><div className="panel-head"><div><h3>Member follow-up</h3><p>Coordinate care and check-ins with choir members</p></div></div><form className="inline-form" onSubmit={e=>{e.preventDefault();add('followups',{member_id:followMember||null,reason:followReason},setFollowups).then(()=>setFollowReason(''))}}><select value={followMember} onChange={e=>setFollowMember(e.target.value)}><option value="">Select member (optional)</option>{members.map(m=><option value={m.id}>{m.name}</option>)}</select><input value={followReason} onChange={e=>setFollowReason(e.target.value)} placeholder="Reason or next step" required/><button className="primary"><Plus size={16}/> Add follow-up</button></form><DataTable headers={['Member','Reason / next step','']} rows={followups.map(f=>[members.find(m=>m.id===f.member_id)?.name||'General',f.reason,<button className="delete" onClick={()=>remove('followups',f.id,setFollowups)}>Complete</button>])}/></section>}
 {section==='Notes'&&<section className="panel page-panel"><div className="panel-head"><div><h3>Choir notes</h3><p>Shared notes for leaders and administrators</p></div></div><form className="inline-form" onSubmit={e=>{e.preventDefault();add('notes',{body:noteText},setNotes).then(()=>setNoteText(''))}}><input value={noteText} onChange={e=>setNoteText(e.target.value)} placeholder="Write a choir note…" required/><button className="primary"><Plus size={16}/> Save note</button></form>{notes.map(n=><article className="note-card" key={n.id}><p>{n.body}</p><small>{new Date(n.created_at).toLocaleString()}</small><button className="delete" onClick={()=>remove('notes',n.id,setNotes)}>Delete</button></article>)}</section>}
 <footer>© {new Date().getFullYear()} ZICC Choir · Built for ministry in harmony</footer></main></div>
}
function DataTable({headers,rows}){return <div className="table-wrap"><table><thead><tr>{headers.map(h=><th>{h}</th>)}</tr></thead><tbody>{rows.map((r,i)=><tr key={i}>{r.map((c,j)=><td key={j}>{c}</td>)}</tr>)}</tbody></table>{!rows.length&&<div className="empty">Nothing here yet. Add your first item above.</div>}</div>}
