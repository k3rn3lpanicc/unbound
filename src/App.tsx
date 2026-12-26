import { useEffect, useState } from 'react'
import { Activity, ArrowDownToLine, ArrowUpFromLine, Award, CalendarDays, Check, Clock3, Coins, Flame, History, Leaf, LockKeyhole, RotateCcw, Settings, ShieldCheck, Sparkles, Target, Trash2, TrendingUp } from 'lucide-react'
import type { AppData } from './lib/types'
import { CURRENCIES, createAppData, formatDate, formatDuration, formatMoney, getLongestStreak, getMilestoneProgress, getMoneySaved, getTotalTime, resetCurrentAttempt, isValidAppData, loadAppData, MILESTONES, saveAppData, STORAGE_KEY } from './lib/types'

import { Modal, NavButton, Onboarding, StatCard, type Tab } from './components/UI'
function App() {
  const [data, setData] = useState<AppData | null>(() => loadAppData())
  const [tab, setTab] = useState<Tab>('home')
  const [now, setNow] = useState(Date.now())
  const [habitInput, setHabitInput] = useState('')
  const [initialDateInput, setInitialDateInput] = useState(() => toLocalInput(Date.now()))
  const [modal, setModal] = useState<'reset' | 'delete' | 'import' | 'date' | null>(null)
  const [notice, setNotice] = useState('')
  const [dateInput, setDateInput] = useState('')
  const [importText, setImportText] = useState('')

  useEffect(() => { const id = window.setInterval(() => setNow(Date.now()), 1000); return () => window.clearInterval(id) }, [])
  useEffect(() => { if (data) { try { saveAppData(data) } catch { setNotice('Your browser could not save changes. Check available storage.') } } }, [data])
  useEffect(() => { if (!notice) return; const id = window.setTimeout(() => setNotice(''), 3600); return () => window.clearTimeout(id) }, [notice])

  const elapsed = data ? Math.max(0, now - data.currentStartAt) : 0
  const duration = formatDuration(elapsed)
  const milestone = getMilestoneProgress(elapsed)
  const longest = data ? getLongestStreak(data, now) : 0
  const totalTime = data ? getTotalTime(data, now) : 0
  const saved = data ? getMoneySaved(data, now) : 0
  const totalAttempts = data ? data.attempts.length + 1 : 0

  function createProfile() {
    if (!habitInput.trim()) return
    const startedAt = new Date(initialDateInput).getTime()
    if (!Number.isFinite(startedAt) || startedAt > Date.now()) { setNotice('Choose a valid start date and time in the past.'); return }
    setData(createAppData(habitInput.trim(), startedAt))
    setTab('home')
  }
  function update(patch: Partial<AppData>) { setData(current => current ? { ...current, ...patch, updatedAt: Date.now() } : current) }
  function resetStreak() {
    if (!data) return
    setData(resetCurrentAttempt(data, Date.now()))
    setModal(null); setNotice('A new chapter starts now. Your previous attempt is saved.')
  }
  function exportBackup() {
    if (!data) return
    const blob = new Blob([JSON.stringify({ app: 'Unbound', exportedAt: new Date().toISOString(), data }, null, 2)], { type: 'application/json' })
    const url = URL.createObjectURL(blob); const a = document.createElement('a'); a.href = url; a.download = `unbound-backup-${new Date().toISOString().slice(0,10)}.json`; a.click(); URL.revokeObjectURL(url)
    setNotice('Backup exported.')
  }
  function importBackup() {
    try {
      const parsed: unknown = JSON.parse(importText)
      const candidate = parsed && typeof parsed === 'object' && 'data' in parsed ? (parsed as { data: unknown }).data : parsed
      if (!isValidAppData(candidate)) throw new Error('This file is not a valid Unbound backup.')
      setData(candidate); setModal(null); setImportText(''); setNotice('Backup restored successfully.')
    } catch (e) { setNotice(e instanceof Error ? e.message : 'Could not read this backup.') }
  }
  async function readBackupFile(file?: File) {
    if (!file) return
    try { setImportText(await file.text()); setModal('import') } catch { setNotice('Could not read the selected file.') }
  }
  function saveQuitDate() {
    const parsed = new Date(dateInput).getTime()
    if (!Number.isFinite(parsed) || parsed > Date.now()) { setNotice('Choose a valid date and time in the past.'); return }
    update({ currentStartAt: parsed }); setModal(null); setNotice('Your current start date was updated.')
  }

  if (!data) return <Onboarding value={habitInput} onChange={setHabitInput} startValue={initialDateInput} onStartChange={setInitialDateInput} onSubmit={createProfile} />

  return <div className="min-h-screen pb-28 text-slate-100 sm:pb-10">
    <header className="mx-auto flex max-w-5xl items-center justify-between px-5 pb-5 pt-7 sm:px-8 sm:pt-9">
      <div className="flex items-center gap-3"><div className="flex h-10 w-10 items-center justify-center rounded-2xl border border-mint/20 bg-mint/10 text-mint"><Leaf size={20}/></div><div><div className="text-lg font-semibold tracking-tight">unbound<span className="text-mint">.</span></div><div className="text-[10px] uppercase tracking-[.2em] text-slate-500">A little more free, every day</div></div></div>
      <div className="hidden items-center gap-1 rounded-xl border border-line bg-panel/70 p-1 sm:flex">{(['home','history','settings'] as Tab[]).map(t => <NavButton key={t} tab={t} active={tab===t} onClick={() => setTab(t)}/>)}</div>
      <button onClick={() => setTab('settings')} className="rounded-xl border border-line bg-panel p-2.5 text-slate-400 transition hover:text-white sm:hidden" aria-label="Settings"><Settings size={19}/></button>
    </header>

    <main className="mx-auto max-w-5xl px-5 sm:px-8">
      {tab === 'home' && <>
        <section className="mb-6 flex flex-wrap items-end justify-between gap-3 pt-5 sm:pt-8"><div><p className="muted-label mb-2">Your journey</p><h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">One day at a time.</h1><p className="mt-2 text-sm text-slate-400">Every moment counts. Keep showing up for yourself.</p></div><span className="rounded-full border border-mint/20 bg-mint/[.07] px-3 py-1.5 text-xs font-medium text-mint"><span className="mr-1.5 inline-block h-1.5 w-1.5 rounded-full bg-mint"/>In progress</span></section>
        <section className="card relative isolate overflow-hidden p-6 shadow-glow sm:p-9"><div className="pointer-events-none absolute -right-20 -top-24 -z-10 h-72 w-72 rounded-full bg-mint/[.06] blur-3xl"/><div className="flex items-center justify-between"><p className="muted-label">Time without {data.habit}</p><div className="flex items-center gap-1.5 text-xs text-slate-500"><Activity size={14}/> Live counter</div></div>
          <div className="mt-7 grid grid-cols-4 gap-2 sm:mt-9 sm:gap-4">{([{v:duration.days,l:'Days'},{v:duration.hours,l:'Hours'},{v:duration.minutes,l:'Minutes'},{v:duration.seconds,l:'Seconds'}]).map((item,i)=><div key={item.l} className="min-w-0"><div className={`font-mono text-[clamp(2rem,8vw,4.7rem)] font-medium leading-none tracking-[-.07em] tabular-nums ${i===0?'text-mint':'text-white'}`}>{String(item.v).padStart(i===0?1:2,'0')}</div><div className="mt-3 text-[10px] font-semibold uppercase tracking-[.13em] text-slate-500 sm:text-xs">{item.l}</div></div>)}</div>
          <div className="mt-8 flex flex-wrap items-center justify-between gap-3 border-t border-white/[.07] pt-5"><div className="text-xs text-slate-500">Since <span className="text-slate-300">{formatDate(data.currentStartAt)}</span></div><button onClick={() => setModal('reset')} className="inline-flex items-center gap-2 rounded-lg border border-white/10 px-3 py-2 text-xs font-medium text-slate-400 transition hover:border-rose-400/30 hover:text-rose-300"><RotateCcw size={13}/> Reset streak</button></div>
        </section>
        <section className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-4 sm:gap-4"><StatCard icon={<Flame size={17}/>} label="Current streak" value={duration.days === 0 ? `${duration.hours}h ${duration.minutes}m` : `${duration.days} days`} detail="This attempt"/><StatCard icon={<Award size={17}/>} label="Longest streak" value={formatCompact(longest)} detail="Your personal best"/><StatCard icon={<Coins size={17}/>} label="Money saved" value={formatMoney(saved,data.currency)} detail={`${formatMoney(data.dailySpend,data.currency)} / day`} /><StatCard icon={<History size={17}/>} label="Total time free" value={formatCompact(totalTime)} detail={`${totalAttempts} attempt${totalAttempts===1?'':'s'} so far`}/></section>
        <section className="mt-5 grid gap-4 sm:grid-cols-[1.2fr_.8fr]"><div className="card p-5 sm:p-6"><div className="flex items-center justify-between"><div><p className="muted-label">Next milestone</p><h2 className="mt-2 text-lg font-semibold">{milestone.next ? milestone.next.label : 'Every day is a milestone'}</h2></div><div className="rounded-xl bg-mint/10 p-3 text-mint"><Target size={20}/></div></div><div className="mt-6 flex items-end justify-between text-xs"><span className="text-slate-400">{milestone.previous.label}</span><span className="font-medium text-mint">{Math.floor(milestone.progress)}%</span><span className="text-slate-400">{milestone.next?.label ?? 'Completed'}</span></div><div className="mt-2 h-2 overflow-hidden rounded-full bg-white/[.07]"><div className="h-full rounded-full bg-mint transition-all duration-700" style={{width:`${milestone.progress}%`}}/></div><p className="mt-4 text-xs leading-relaxed text-slate-500">{milestone.next ? `${formatDuration(Math.max(0,milestone.next.ms-elapsed)).days} days and counting until your next milestone.` : 'You have reached every milestone on this list. Keep going.'}</p></div>
          <div className="card p-5 sm:p-6"><p className="muted-label">Your progress</p><h2 className="mt-2 text-lg font-semibold">Small steps add up.</h2><div className="mt-5 space-y-4">{MILESTONES.slice(0,5).map(m=><div key={m.label} className="flex items-center gap-3"><div className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full ${elapsed>=m.ms?'bg-mint/15 text-mint':'bg-white/[.05] text-slate-600'}`}>{elapsed>=m.ms?<Check size={14}/>:<div className="h-1.5 w-1.5 rounded-full bg-current"/>}</div><span className={`text-sm ${elapsed>=m.ms?'text-slate-200':'text-slate-500'}`}>{m.label}</span><span className="ml-auto text-[10px] uppercase tracking-wider text-slate-600">{elapsed>=m.ms?'Reached':'Ahead'}</span></div>)}</div></div></section>
        <p className="mt-6 flex items-center justify-center gap-2 text-center text-[11px] text-slate-600"><ShieldCheck size={13}/> Your data stays on this device. No account, no tracking.</p>
      </>}

      {tab === 'history' && <section className="pt-7 sm:pt-10"><p className="muted-label">Look how far you've come</p><div className="mt-2 flex items-end justify-between gap-3"><div><h1 className="text-2xl font-semibold sm:text-3xl">Your history</h1><p className="mt-2 text-sm text-slate-400">Every attempt is part of your progress.</p></div><div className="rounded-xl bg-mint/10 p-3 text-mint"><History size={21}/></div></div>
        <div className="mt-7 grid grid-cols-2 gap-3"><StatCard icon={<TrendingUp size={17}/>} label="Completed attempts" value={String(data.attempts.length)} detail="Kept safely on device"/><StatCard icon={<Award size={17}/>} label="Longest streak" value={formatCompact(longest)} detail="Across all attempts"/></div>
        <div className="card mt-5 overflow-hidden"><div className="flex items-center justify-between border-b border-line px-5 py-4"><h2 className="font-semibold">Attempt timeline</h2><span className="text-xs text-slate-500">{data.attempts.length+1} total</span></div><div className="divide-y divide-line"> <div className="flex gap-4 p-5"><div className="mt-1 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-mint/10 text-mint"><Sparkles size={17}/></div><div className="min-w-0 flex-1"><div className="flex flex-wrap items-center gap-2"><p className="text-sm font-medium">Current streak</p><span className="rounded-full bg-mint/10 px-2 py-0.5 text-[10px] font-semibold text-mint">Active</span></div><p className="mt-1 text-xs text-slate-500">Started {formatDate(data.currentStartAt)}</p></div><div className="text-right"><p className="text-sm font-semibold text-mint">{formatCompact(elapsed)}</p><p className="mt-1 text-[10px] text-slate-600">Ongoing</p></div></div>
          {[...data.attempts].reverse().map(a=><div key={a.id} className="flex gap-4 p-5"><div className="mt-1 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-white/[.05] text-slate-400"><CalendarDays size={17}/></div><div className="min-w-0 flex-1"><p className="text-sm font-medium">Completed attempt</p><p className="mt-1 text-xs text-slate-500">{formatDate(a.startedAt)} – {formatDate(a.endedAt)}</p></div><div className="text-right"><p className="text-sm font-semibold">{formatCompact(a.endedAt-a.startedAt)}</p><p className="mt-1 text-[10px] text-slate-600">Completed</p></div></div>)}
          {data.attempts.length===0 && <div className="px-5 py-8 text-center text-sm text-slate-500">Your previous attempts will appear here. For now, enjoy your fresh start.</div>}</div></div></section>}

      {tab === 'settings' && <section className="pt-7 sm:pt-10"><p className="muted-label">Make it yours</p><h1 className="mt-2 text-2xl font-semibold sm:text-3xl">Settings</h1><p className="mt-2 text-sm text-slate-400">A few details to make your journey personal.</p>
        <div className="card mt-7 p-5 sm:p-6"><div className="flex items-center gap-3"><div className="rounded-xl bg-mint/10 p-2.5 text-mint"><Leaf size={18}/></div><div><h2 className="font-semibold">Your focus</h2><p className="text-xs text-slate-500">What are you moving away from?</p></div></div><label className="mt-5 block text-xs font-medium text-slate-400">Habit or activity</label><input className="field mt-2" value={data.habit} maxLength={60} onChange={e=>update({habit:e.target.value.trim() ? e.target.value : data.habit})} placeholder="What are you quitting?"/><p className="mt-2 text-[11px] text-slate-600">This name is used throughout your dashboard.</p></div>
        <div className="card mt-4 p-5 sm:p-6"><div className="flex items-center gap-3"><div className="rounded-xl bg-amber-400/10 p-2.5 text-amber-300"><Coins size={18}/></div><div><h2 className="font-semibold">Money saved</h2><p className="text-xs text-slate-500">Estimate what you would have spent.</p></div></div><div className="mt-5 grid gap-4 sm:grid-cols-2"><div><label className="mb-2 block text-xs font-medium text-slate-400">Typical daily spend</label><input className="field" type="number" min="0" step="0.01" value={data.dailySpend} onChange={e=>update({dailySpend:Math.max(0,Number(e.target.value)||0)})}/></div><div><label className="mb-2 block text-xs font-medium text-slate-400">Currency</label><select className="field" value={data.currency} onChange={e=>update({currency:e.target.value})}>{CURRENCIES.map(c=><option key={c} value={c}>{c}</option>)}</select></div></div><p className="mt-3 text-xs text-slate-500">Estimated saved so far: <span className="font-semibold text-mint">{formatMoney(saved,data.currency)}</span></p></div>
        <div className="card mt-4 p-5 sm:p-6"><div className="flex items-center gap-3"><div className="rounded-xl bg-sky-400/10 p-2.5 text-sky-300"><Clock3 size={18}/></div><div><h2 className="font-semibold">Start date</h2><p className="text-xs text-slate-500">Adjust when your current streak began.</p></div></div><div className="mt-4 flex flex-wrap items-center justify-between gap-3"><div><p className="text-sm text-slate-200">{formatDate(data.currentStartAt)}</p><p className="mt-1 text-xs text-slate-500">Changing this won't alter completed attempts.</p></div><button className="btn-secondary" onClick={()=>{setDateInput(toLocalInput(data.currentStartAt));setModal('date')}}>Change date</button></div></div>
        <div className="card mt-4 p-5 sm:p-6"><div className="flex items-center gap-3"><div className="rounded-xl bg-violet-400/10 p-2.5 text-violet-300"><LockKeyhole size={18}/></div><div><h2 className="font-semibold">Your data</h2><p className="text-xs text-slate-500">Stored locally in this browser only.</p></div></div><div className="mt-5 grid gap-3 sm:grid-cols-2"><button className="btn-secondary" onClick={exportBackup}><ArrowDownToLine size={16}/> Export backup</button><label className="btn-secondary cursor-pointer"><ArrowUpFromLine size={16}/> Import backup<input className="hidden" type="file" accept=".json,application/json" onChange={e=>void readBackupFile(e.target.files?.[0])}/></label></div><div className="mt-4 flex items-start gap-2 rounded-xl bg-white/[.03] p-3 text-xs leading-relaxed text-slate-500"><ShieldCheck size={15} className="mt-0.5 shrink-0 text-mint"/>No account or server is involved. Clearing browser data will remove your progress, so export a backup if you need to move devices.</div></div>
        <div className="mt-4 rounded-2xl border border-rose-400/15 bg-rose-400/[.035] p-5"><h2 className="text-sm font-semibold text-rose-200">Danger zone</h2><p className="mt-1 text-xs text-slate-500">Permanently remove your profile, settings, and attempt history from this browser.</p><button onClick={()=>setModal('delete')} className="mt-4 inline-flex items-center gap-2 rounded-xl border border-rose-400/20 px-4 py-2.5 text-xs font-semibold text-rose-300 transition hover:bg-rose-400/10"><Trash2 size={14}/> Delete all app data</button></div>
      </section>}
    </main>
    <nav className="fixed inset-x-0 bottom-0 z-20 border-t border-line bg-[#0b0d12]/95 px-4 pb-[max(12px,env(safe-area-inset-bottom))] pt-2 backdrop-blur-xl sm:hidden"><div className="mx-auto flex max-w-md items-center justify-around">{(['home','history','settings'] as Tab[]).map(t=><NavButton key={t} tab={t} active={tab===t} onClick={()=>setTab(t)} mobile/>)}</div></nav>
    {notice && <div role="status" className="fixed bottom-24 left-1/2 z-50 flex max-w-[calc(100%-32px)] -translate-x-1/2 items-center gap-2 rounded-xl border border-line bg-[#1a202b] px-4 py-3 text-xs text-slate-200 shadow-2xl sm:bottom-6"><Check size={15} className="shrink-0 text-mint"/>{notice}</div>}
    {modal && <Modal onClose={()=>setModal(null)} title={modal==='reset'?'Start a new streak':modal==='delete'?'Delete all your data':modal==='import'?'Restore a backup':'Change start date'}>
      {modal==='reset' && <><p className="text-sm leading-relaxed text-slate-400">This will end your current attempt and start a new one right now. Your previous attempt will be saved in history, and your longest streak will be preserved.</p><div className="mt-5 flex gap-3"><button className="btn-secondary flex-1" onClick={()=>setModal(null)}>Keep going</button><button className="flex-1 rounded-xl bg-rose-400 px-4 py-3 text-sm font-semibold text-[#240d12] transition hover:bg-rose-300" onClick={resetStreak}>Reset streak</button></div></>}
      {modal==='delete' && <><p className="text-sm leading-relaxed text-slate-400">This permanently deletes your habit name, settings, current streak, and all previous attempts from this browser. Export a backup first if you might need it.</p><div className="mt-5 flex gap-3"><button className="btn-secondary flex-1" onClick={()=>setModal(null)}>Cancel</button><button className="flex-1 rounded-xl bg-rose-400 px-4 py-3 text-sm font-semibold text-[#240d12]" onClick={()=>{localStorage.removeItem(STORAGE_KEY);setData(null);setHabitInput('');setTab('home');setModal(null)}}>Delete everything</button></div></>}
      {modal==='import' && <><p className="text-sm leading-relaxed text-slate-400">Restoring replaces your current profile and attempt history with the contents of this backup. The file has been validated before this step.</p><textarea className="field mt-4 min-h-24 resize-y font-mono text-xs" value={importText} onChange={e=>setImportText(e.target.value)} aria-label="Backup JSON"/><div className="mt-4 flex gap-3"><button className="btn-secondary flex-1" onClick={()=>setModal(null)}>Cancel</button><button className="btn-primary flex-1" onClick={importBackup}>Replace current data</button></div></>}
      {modal==='date' && <><p className="text-sm text-slate-400">Choose the date and time your current streak began. Future dates aren't allowed.</p><input className="field mt-4" type="datetime-local" max={toLocalInput(Date.now())} value={dateInput} onChange={e=>setDateInput(e.target.value)}/><div className="mt-5 flex gap-3"><button className="btn-secondary flex-1" onClick={()=>setModal(null)}>Cancel</button><button className="btn-primary flex-1" onClick={saveQuitDate}>Save date</button></div></>}
    </Modal>}
  </div>
}

function formatCompact(ms:number) { const d=formatDuration(ms); if(d.days>=365) return `${(d.days/365).toFixed(1)}y`; if(d.days>=30) return `${(d.days/30).toFixed(1)}mo`; if(d.days>0) return `${d.days}d`; if(d.hours>0) return `${d.hours}h ${d.minutes}m`; return `${d.minutes}m` }
function toLocalInput(timestamp:number) { const d=new Date(timestamp); const pad=(n:number)=>String(n).padStart(2,'0'); return `${d.getFullYear()}-${pad(d.getMonth()+1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}` }

export default App
