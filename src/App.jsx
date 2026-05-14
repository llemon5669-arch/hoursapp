import { useState, useEffect } from "react";
import { supabase } from "./supabase.js";
function Auth({ onLogin }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isSignup, setIsSignup] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  async function handleSubmit() {
    setLoading(true);
    setError('');
    if (isSignup) {
      const { error } = await supabase.auth.signUp({ email, password });
      if (error) setError(error.message);
      else setError('Check your email to confirm your account!');
    } else {
      const { data, error } = await supabase.auth.signInWithPassword({ email, password });
      if (error) setError(error.message);
      else onLogin(data.user);
    }
    setLoading(false);
  }

  return (
    <div style={{ maxWidth: 400, margin: '60px auto', padding: '32px 24px', background: '#fff', borderRadius: 16, border: '1px solid #eee', fontFamily: 'system-ui, sans-serif' }}>
      <h2 style={{ fontSize: 22, fontWeight: 700, marginBottom: 6, color: '#222' }}>📋 HoursApp</h2>
      <p style={{ fontSize: 13, color: '#aaa', marginBottom: 24 }}>{isSignup ? 'Create your account' : 'Sign in to your account'}</p>
      <div style={{ marginBottom: 12 }}>
        <label style={{ fontSize: 12, color: '#888', display: 'block', marginBottom: 4 }}>Email</label>
        <input type="email" value={email} onChange={e => setEmail(e.target.value)} placeholder="you@email.com" style={{ width: '100%', padding: '9px 12px', borderRadius: 8, border: '1px solid #ddd', fontSize: 13 }} />
      </div>
      <div style={{ marginBottom: 16 }}>
        <label style={{ fontSize: 12, color: '#888', display: 'block', marginBottom: 4 }}>Password</label>
        <input type="password" value={password} onChange={e => setPassword(e.target.value)} placeholder="••••••••" style={{ width: '100%', padding: '9px 12px', borderRadius: 8, border: '1px solid #ddd', fontSize: 13 }} />
      </div>
      {error && <p style={{ fontSize: 12, color: error.includes('Check') ? 'green' : 'red', marginBottom: 12 }}>{error}</p>}
      <button onClick={handleSubmit} disabled={loading} style={{ width: '100%', padding: 11, borderRadius: 10, background: '#7F77DD', color: '#fff', border: 'none', fontSize: 14, fontWeight: 600, cursor: 'pointer', marginBottom: 12 }}>
        {loading ? 'Loading...' : isSignup ? 'Create account' : 'Sign in'}
      </button>
      <p style={{ fontSize: 12, color: '#aaa', textAlign: 'center', cursor: 'pointer' }} onClick={() => setIsSignup(!isSignup)}>
        {isSignup ? 'Already have an account? Sign in' : "Don't have an account? Sign up"}
      </p>
    </div>
  );
}const volCats = ['Community service','Tutoring / mentoring','Food bank','Animal shelter','Crisis support','Environmental','Other'];
const clinCats = ['Patient care','Clinical shadowing','Research','Hospital volunteering','Scribing','Simulation lab','Other'];

const presets = [
  { hex: '#7F77DD', label: 'Purple' },
  { hex: '#1D9E75', label: 'Teal' },
  { hex: '#378ADD', label: 'Blue' },
  { hex: '#D4537E', label: 'Pink' },
  { hex: '#D85A30', label: 'Coral' },
  { hex: '#BA7517', label: 'Amber' },
];

function hexToRgb(hex) {
  const r = parseInt(hex.slice(1,3),16);
  const g = parseInt(hex.slice(3,5),16);
  const b = parseInt(hex.slice(5,7),16);
  return {r,g,b};
}
function lighten(hex, amt) {
  const {r,g,b} = hexToRgb(hex);
  return `rgb(${Math.min(255,Math.round(r+(255-r)*amt))},${Math.min(255,Math.round(g+(255-g)*amt))},${Math.min(255,Math.round(b+(255-b)*amt))})`;
}
function darken(hex, amt) {
  const {r,g,b} = hexToRgb(hex);
  return `rgb(${Math.max(0,Math.round(r*(1-amt)))},${Math.max(0,Math.round(g*(1-amt)))},${Math.max(0,Math.round(b*(1-amt)))})`;
}

export default function App() {
  const [user, setUser] = useState(null);

useEffect(() => {
  supabase.auth.getSession().then(({ data: { session } }) => {
    setUser(session?.user ?? null);
    if (session?.user) loadEntries(session.user.id);
  });
  supabase.auth.onAuthStateChange((_event, session) => {
    setUser(session?.user ?? null);
    if (session?.user) loadEntries(session.user.id);
  });
}, []);

async function loadEntries(userId) {
  const { data, error } = await supabase.from('entries').select('*').eq('user_id', userId).order('date', { ascending: false });
  if (!error) setEntries(data);
}


const [entries, setEntries] = useState([]);
  const [mode, setModeState] = useState('all');
  const [catFilter, setCatFilter] = useState('all');
  const [viewMode, setViewMode] = useState('cards');
  const [sortKey, setSortKey] = useState('date');
  const [sortAsc, setSortAsc] = useState(false);
  const [color, setColor] = useState('#7F77DD');
  const [goalVol, setGoalVol] = useState(100);
  const [goalClin, setGoalClin] = useState(200);
  const [org, setOrg] = useState('');
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [hours, setHours] = useState('');
  const [type, setType] = useState('volunteer');
  const [cat, setCat] = useState(volCats[0]);
  const [notes, setNotes] = useState('');

  const light = lighten(color, 0.82);
  const dark = darken(color, 0.35);

  const cats = type === 'clinical' ? clinCats : volCats;

  async function addEntry() {
    if (!org || !date || !hours || isNaN(parseFloat(hours))) return alert('Please fill in organization, date, and hours.');
    const newEntry = { org, date, hours: parseFloat(hours), type, cat, notes, user_id: user.id };
    const { data, error } = await supabase.from('entries').insert([newEntry]).select();
    if (error) return alert('Error saving entry: ' + error.message);
    setEntries(prev => [data[0], ...prev]);
    setOrg(''); setHours(''); setNotes('');
  }
  

async function deleteEntry(id) {
    await supabase.from('entries').delete().eq('id', id);
    setEntries(prev => prev.filter(e => e.id !== id));
  }
  function getFiltered() {
    let list = [...entries];
    if (mode !== 'all') list = list.filter(e => e.type === mode);
    if (catFilter !== 'all') list = list.filter(e => e.cat === catFilter);
    list.sort((a, b) => {
      let av = a[sortKey], bv = b[sortKey];
      if (typeof av === 'string') { av = av.toLowerCase(); bv = bv.toLowerCase(); }
      return sortAsc ? (av > bv ? 1 : -1) : (av < bv ? 1 : -1);
    });
    return list;
  }

  function handleSort(key) {
    if (sortKey === key) setSortAsc(!sortAsc);
    else { setSortKey(key); setSortAsc(true); }
  }

  function exportCSV() {
    const list = getFiltered();
    if (!list.length) return alert('No entries to export.');
    const header = ['Date','Organization','Type','Category','Hours','Notes'];
    const rows = list.map(e => [e.date, `"${e.org.replace(/"/g,'""')}"`, e.type, `"${e.cat}"`, e.hours, `"${(e.notes||'').replace(/"/g,'""')}"`].join(','));
    const csv = [header.join(','), ...rows].join('\n');
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url; a.download = 'hours_log.csv'; a.click();
    URL.revokeObjectURL(url);
  }

  const volHrs = entries.filter(e => e.type === 'volunteer').reduce((s,e) => s+parseFloat(e.hours||0), 0);
const clinHrs = entries.filter(e => e.type === 'clinical').reduce((s,e) => s+parseFloat(e.hours||0), 0);
  const pv = Math.min(100, Math.round((volHrs/Math.max(1,goalVol))*100));
  const pc = Math.min(100, Math.round((clinHrs/Math.max(1,goalClin))*100));
  const filtered = getFiltered();
  const visibleCats = [...new Set((mode === 'all' ? entries : entries.filter(e => e.type === mode)).map(e => e.cat))];
if (!user) return <Auth onLogin={setUser} />;
  const s = {
    app: { maxWidth: 480, margin: '0 auto', padding: '20px 16px', fontFamily: 'system-ui, sans-serif', minHeight: '100vh' },
    modeRow: { display: 'flex', gap: 8, marginBottom: 20 },
    modeBtn: (active) => ({ flex: 1, padding: '10px 0', borderRadius: 10, border: `1px solid ${active ? color : '#ddd'}`, background: active ? light : '#fff', color: active ? dark : '#888', fontWeight: active ? 600 : 400, fontSize: 13, cursor: 'pointer' }),
    statsGrid: { display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 10, marginBottom: 14 },
    statCard: { background: light, borderRadius: 10, padding: '12px 10px' },
    statLabel: { fontSize: 11, color: dark, marginBottom: 2 },
    statValue: { fontSize: 20, fontWeight: 700, color: dark },
    statSub: { fontSize: 10, color: dark, opacity: 0.7 },
    goalsGrid: { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10, marginBottom: 16 },
    goalCard: { background: '#fff', border: '1px solid #eee', borderRadius: 10, padding: '12px 14px' },
    goalTitle: { fontSize: 12, fontWeight: 600, color: dark, display: 'flex', alignItems: 'center', gap: 5, marginBottom: 8 },
    goalRow: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 },
    goalInput: { width: 56, fontSize: 13, padding: '3px 6px', borderRadius: 6, border: '1px solid #ddd', textAlign: 'right' },
    track: { height: 7, background: '#eee', borderRadius: 99, overflow: 'hidden', marginBottom: 5 },
    fill: (pct) => ({ height: '100%', width: pct+'%', background: color, borderRadius: 99, transition: 'width 0.3s' }),
    goalMeta: { display: 'flex', justifyContent: 'space-between', fontSize: 10, color: '#999' },
    goalPct: { fontWeight: 700, color: dark },
    section: { background: '#fff', border: '1px solid #eee', borderRadius: 12, padding: '14px 16px', marginBottom: 12 },
    sectionTitle: { fontSize: 14, fontWeight: 600, color: '#222', marginBottom: 12, display: 'flex', alignItems: 'center', gap: 6 },
    sectionHeader: { display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 },
    formGroup: { marginBottom: 10 },
    label: { fontSize: 11, color: '#888', display: 'block', marginBottom: 3 },
    input: { width: '100%', padding: '8px 10px', borderRadius: 8, border: '1px solid #ddd', fontSize: 13, background: '#fafafa' },
    formRow: { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 },
    addBtn: { width: '100%', padding: 11, borderRadius: 10, background: color, color: '#fff', border: 'none', fontSize: 14, fontWeight: 600, cursor: 'pointer', marginTop: 4 },
    exportBtn: { padding: '6px 12px', borderRadius: 8, background: '#fff', border: '1px solid #ddd', color: '#888', fontSize: 12, cursor: 'pointer' },
    tabRow: { display: 'flex', gap: 4, marginBottom: 12, borderBottom: '1px solid #eee' },
    tab: (active) => ({ padding: '7px 14px', fontSize: 13, color: active ? dark : '#aaa', fontWeight: active ? 600 : 400, borderBottom: `2px solid ${active ? color : 'transparent'}`, background: 'none', border: 'none', borderBottom: `2px solid ${active ? color : 'transparent'}`, cursor: 'pointer' }),
    pillRow: { display: 'flex', flexWrap: 'wrap', gap: 6, marginBottom: 12 },
    pill: (active) => ({ padding: '4px 10px', borderRadius: 99, border: `1px solid ${active ? color : '#ddd'}`, background: active ? light : '#fff', color: active ? dark : '#999', fontSize: 11, cursor: 'pointer' }),
    entry: { display: 'flex', gap: 10, padding: '11px 0', borderBottom: '1px solid #f0f0f0', alignItems: 'flex-start' },
    entryIcon: { width: 34, height: 34, borderRadius: '50%', background: light, color: dark, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, fontSize: 15 },
    entryName: { fontSize: 13, fontWeight: 600, color: '#222' },
    entryHrs: { fontSize: 13, fontWeight: 700, color: dark, marginLeft: 'auto' },
    entryMeta: { fontSize: 11, color: '#aaa', marginTop: 2 },
    entryNotes: { fontSize: 11, color: '#bbb', fontStyle: 'italic', marginTop: 2 },
    badge: { fontSize: 10, padding: '2px 7px', borderRadius: 99, background: light, color: dark },
    badgeCat: { fontSize: 10, padding: '2px 7px', borderRadius: 99, background: '#f0f0f0', color: '#888' },
    deleteBtn: { background: 'none', border: 'none', color: '#ccc', cursor: 'pointer', fontSize: 14, padding: 4, flexShrink: 0 },
    themeBar: { background: '#fff', border: '1px solid #eee', borderRadius: 12, padding: '12px 16px', marginBottom: 16, display: 'flex', alignItems: 'center', gap: 12, flexWrap: 'wrap' },
    themeLabel: { fontSize: 12, color: '#888' },
    swatch: (hex, selected) => ({ width: 24, height: 24, borderRadius: '50%', background: hex, border: selected ? `2px solid #333` : '2px solid transparent', cursor: 'pointer', flexShrink: 0 }),
    colorInput: { width: 24, height: 24, borderRadius: '50%', border: 'none', padding: 0, cursor: 'pointer', background: 'none' },
    tbl: { width: '100%', borderCollapse: 'collapse', fontSize: 12 },
    th: { textAlign: 'left', fontSize: 10, color: '#aaa', padding: '5px 6px', borderBottom: '1px solid #eee', fontWeight: 500 },
    td: { padding: '9px 6px', borderBottom: '1px solid #f5f5f5', color: '#333', verticalAlign: 'middle' },
    sortBtn: { background: 'none', border: 'none', cursor: 'pointer', color: '#aaa', fontSize: 10, fontWeight: 500, padding: 0 },
  };

  return (
    <div style={s.app}>
      {/* Theme bar */}
      <div style={s.themeBar}>
        <span style={s.themeLabel}>🎨 Theme</span>
        {presets.map(p => (
          <div key={p.hex} style={s.swatch(p.hex, color === p.hex)} onClick={() => setColor(p.hex)} title={p.label} />
        ))}
        <div style={{ width: 1, height: 18, background: '#eee' }} />
        <input type="color" value={color} onChange={e => setColor(e.target.value)} style={s.colorInput} title="Custom color" />
        <span style={{ fontSize: 11, color: '#aaa' }}>Custom</span>
      </div>

      {/* Mode toggle */}
      <div style={s.modeRow}>
        {['all','volunteer','clinical'].map(m => (
          <button key={m} style={s.modeBtn(mode === m)} onClick={() => { setModeState(m); setCatFilter('all'); }}>
            {m === 'all' ? '📋 All' : m === 'volunteer' ? '❤️ Volunteer' : '🩺 Clinical'}
          </button>
        ))}
      </div>

      {/* Stats */}
      <div style={s.statsGrid}>
        <div style={s.statCard}><div style={s.statLabel}>Total</div><div style={s.statValue}>{(volHrs+clinHrs).toFixed(1)}</div><div style={s.statSub}>all hrs</div></div>
        <div style={s.statCard}><div style={s.statLabel}>Volunteer</div><div style={s.statValue}>{volHrs.toFixed(1)}</div><div style={s.statSub}>hrs</div></div>
        <div style={s.statCard}><div style={s.statLabel}>Clinical</div><div style={s.statValue}>{clinHrs.toFixed(1)}</div><div style={s.statSub}>hrs</div></div>
      </div>

      {/* Goals */}
      <div style={s.goalsGrid}>
        {[{label:'❤️ Volunteer', goal: goalVol, setGoal: setGoalVol, hrs: volHrs, pct: pv},
          {label:'🩺 Clinical', goal: goalClin, setGoal: setGoalClin, hrs: clinHrs, pct: pc}].map(g => (
          <div key={g.label} style={s.goalCard}>
            <div style={s.goalRow}>
              <span style={s.goalTitle}>{g.label}</span>
              <div style={{ display:'flex', alignItems:'center', gap:4 }}>
                <input type="number" style={s.goalInput} value={g.goal} min={1} onChange={e => g.setGoal(Number(e.target.value))} />
                <span style={{ fontSize:10, color:'#aaa' }}>hrs</span>
              </div>
            </div>
            <div style={s.track}><div style={s.fill(g.pct)} /></div>
            <div style={s.goalMeta}>
              <span>{g.hrs.toFixed(1)} of {g.goal} hrs{g.pct >= 100 ? ' 🎉' : ''}</span>
              <span style={s.goalPct}>{g.pct}%</span>
            </div>
          </div>
        ))}
      </div>

      {/* Log form */}
      <div style={s.section}>
        <div style={s.sectionTitle}>➕ Log hours</div>
        <div style={s.formRow}>
          <div style={s.formGroup}>
            <label style={s.label}>Type</label>
            <select style={s.input} value={type} onChange={e => { setType(e.target.value); setCat(e.target.value === 'clinical' ? clinCats[0] : volCats[0]); }}>
              <option value="volunteer">Volunteer</option>
              <option value="clinical">Clinical</option>
            </select>
          </div>
          <div style={s.formGroup}>
            <label style={s.label}>Category</label>
            <select style={s.input} value={cat} onChange={e => setCat(e.target.value)}>
              {cats.map(c => <option key={c}>{c}</option>)}
            </select>
          </div>
        </div>
        <div style={s.formGroup}>
          <label style={s.label}>Organization / site</label>
          <input style={s.input} value={org} onChange={e => setOrg(e.target.value)} placeholder="e.g. Valley Children's Hospital" />
        </div>
        <div style={s.formRow}>
          <div style={s.formGroup}>
            <label style={s.label}>Date</label>
            <input type="date" style={s.input} value={date} onChange={e => setDate(e.target.value)} />
          </div>
          <div style={s.formGroup}>
            <label style={s.label}>Hours</label>
            <input type="number" style={s.input} value={hours} onChange={e => setHours(e.target.value)} placeholder="e.g. 3.5" min="0.5" step="0.5" />
          </div>
        </div>
        <div style={s.formGroup}>
          <label style={s.label}>Notes</label>
          <input style={s.input} value={notes} onChange={e => setNotes(e.target.value)} placeholder="Optional notes" />
        </div>
        <button style={s.addBtn} onClick={addEntry}>+ Add entry</button>
      </div>

      {/* Entries */}
      <div style={s.section}>
        <div style={s.sectionHeader}>
          <div style={s.sectionTitle}>📋 <span>{mode === 'all' ? 'All entries' : mode === 'volunteer' ? 'Volunteer entries' : 'Clinical entries'}</span></div>
          <div style={{display:'flex', gap:8}}>
  <button style={s.exportBtn} onClick={exportCSV}>⬇ Export CSV</button>
  <button style={s.exportBtn} onClick={() => supabase.auth.signOut()}>Sign out</button>
</div>
        </div>
        <div style={s.tabRow}>
          {['cards','table'].map(v => (
            <button key={v} style={s.tab(viewMode === v)} onClick={() => setViewMode(v)}>{v === 'cards' ? 'Card view' : 'Table view'}</button>
          ))}
        </div>
        {visibleCats.length > 1 && (
          <div style={s.pillRow}>
            {['all', ...visibleCats].map(c => (
              <button key={c} style={s.pill(catFilter === c)} onClick={() => setCatFilter(c)}>{c === 'all' ? 'All' : c}</button>
            ))}
          </div>
        )}
        {viewMode === 'cards' ? (
          filtered.length === 0 ? <div style={{ textAlign:'center', padding: '2rem', color:'#ccc', fontSize:13 }}>No entries yet. Log your first session above.</div> :
          filtered.map(e => (
            <div key={e.id} style={s.entry}>
              <div style={s.entryIcon}>{e.type === 'clinical' ? '🩺' : '❤️'}</div>
              <div style={{ flex:1, minWidth:0 }}>
                <div style={{ display:'flex', alignItems:'center', gap:6, flexWrap:'wrap' }}>
                  <span style={s.entryName}>{e.org}</span>
                  <span style={s.badge}>{e.type}</span>
                  <span style={s.badgeCat}>{e.cat}</span>
                  <span style={s.entryHrs}>{parseFloat(e.hours) % 1 === 0 ? parseFloat(e.hours) : parseFloat(e.hours).toFixed(1)} hrs</span>
                </div>
                <div style={s.entryMeta}>{e.date}</div>
                {e.notes && <div style={s.entryNotes}>{e.notes}</div>}
              </div>
              <button style={s.deleteBtn} onClick={() => deleteEntry(e.id)}>🗑</button>
            </div>
          ))
        ) : (
          <div style={{ overflowX:'auto' }}>
            <table style={s.tbl}>
              <thead>
                <tr>
                  {[['org','Organization'],['date','Date'],['type','Type'],['cat','Category'],['hours','Hours']].map(([k,l]) => (
                    <th key={k} style={s.th}><button style={s.sortBtn} onClick={() => handleSort(k)}>{l} ↕</button></th>
                  ))}
                  <th style={s.th}></th>
                </tr>
              </thead>
              <tbody>
                {filtered.length === 0 ? <tr><td colSpan={6} style={{ textAlign:'center', padding:'2rem', color:'#ccc', fontSize:12 }}>No entries yet.</td></tr> :
                filtered.map(e => (
                  <tr key={e.id}>
                    <td style={s.td}>{e.org}</td>
                    <td style={s.td}>{e.date}</td>
                    <td style={s.td}><span style={s.badge}>{e.type}</span></td>
                    <td style={s.td}><span style={s.badgeCat}>{e.cat}</span></td>
                    <td style={{ ...s.td, fontWeight:700, color:dark }}>{e.hours % 1 === 0 ? e.hours : e.hours.toFixed(1)}</td>
                    <td style={s.td}><button style={s.deleteBtn} onClick={() => deleteEntry(e.id)}>🗑</button></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}