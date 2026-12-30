import {useState,useEffect} from 'react';
import {Search} from 'lucide-react';
import {api} from './api.js';
import {card,Kosong,Ralat} from './bantu.jsx';
import {Kepala,Rumah} from './daftar.jsx';

const inp='mt-1 w-full rounded-xl border border-slate-300 px-3 py-2.5 text-sm font-medium bg-white';
const KAT=['Unit Beruniform','Sukan & Permainan','Kelab & Persatuan'],PENDEK=['Unit','Sukan','Kelab'];
function Penasihat({v}){return KAT.map(k=><section key={k} className="space-y-2"><h3 className="text-sm font-black text-slate-900 px-1 pt-2">{k}</h3><div className="grid md:grid-cols-2 xl:grid-cols-3 gap-2 md:gap-3">{v.filter(x=>x.kategori===k).map(x=><div key={x.kumpulan} className={card+' p-4'}><b className="block text-sm text-blue-800">{x.kumpulan}</b>
  {x.guru.length?x.guru.map(g=><div key={g.nama+g.penuh} className="flex items-start gap-2 pt-2"><div className="flex-1 min-w-0"><b className="block text-xs text-slate-900">{g.nama}</b>{g.penuh&&<span className="text-[11px] text-slate-500">{g.penuh}</span>}</div>{g.ketua&&<span className="shrink-0 rounded-full bg-[#FEF08A] text-[#713F12] px-2.5 py-1 text-[10px] font-black">Ketua</span>}</div>):<p className="text-xs text-slate-500 pt-2">Belum ada guru penasihat.</p>}</div>)}</div></section>)}
function Murid({v}){const [kelas,setKelas]=useState(''),[cari,setCari]=useState(''),q=cari.trim().toUpperCase(),senarai=[...new Set(v.map(m=>m.kelas))].sort();
 const x=v.filter(m=>(!kelas||m.kelas===kelas)&&(!q||m.nama.includes(q))).sort((a,b)=>a.kelas.localeCompare(b.kelas)||a.nama.localeCompare(b.nama)),lengkap=x.filter(m=>KAT.every(k=>m.koko[k])).length;
 return <><div className={card+' p-4 md:p-5 grid md:grid-cols-2 gap-3'}><label className="block text-xs font-bold text-slate-600">Kelas<select value={kelas} onChange={e=>setKelas(e.target.value)} className={inp}><option value="">Semua kelas</option>{senarai.map(c=><option key={c}>{c}</option>)}</select></label>
   <label className="block text-xs font-bold text-slate-600">Cari nama<span className="relative block"><Search className="w-4 h-4 absolute left-3 top-[18px] text-slate-400"/><input value={cari} onChange={e=>setCari(e.target.value)} className={inp+' pl-9'} placeholder="Taip nama murid"/></span></label></div>
  <p className="text-xs font-bold text-slate-600 px-1">{x.length} murid · {lengkap} sudah lengkap unit, sukan dan kelab</p>
  {x.length?<div className={card+' divide-y divide-slate-100'}>{x.map((m,i)=><div key={m.nama+m.kelas} className="p-3 md:px-5 flex gap-3"><span className="w-7 shrink-0 text-right text-xs font-bold text-slate-400 tabular-nums pt-0.5">{i+1}</span><div className="flex-1 min-w-0 md:grid md:grid-cols-2 md:gap-4"><div className="flex items-start gap-2"><div className="flex-1 min-w-0"><b className="block text-xs md:text-sm text-slate-900">{m.nama}</b><span className="text-[11px] text-slate-500">{m.kelas}</span></div><Rumah r={m.rumah}/></div>
   <div className="grid grid-cols-3 gap-2 mt-2 md:mt-0">{KAT.map((k,n)=><div key={k} className="min-w-0"><span className="block text-[10px] font-bold text-slate-500">{PENDEK[n]}</span><span className={'block text-[11px] font-bold break-words '+(m.koko[k]?'text-slate-800':'text-slate-400')}>{m.koko[k]||'Belum'}</span></div>)}</div></div></div>)}</div>:<Kosong>Tiada murid sepadan.</Kosong>}</>}
export default function Direktori(){const [x,setX]=useState(null),[err,setErr]=useState(''),[tab,setTab]=useState('guru');
 useEffect(()=>{let on=true;api('direktori').then(r=>on&&setX(r)).catch(e=>on&&setErr(e.message));return()=>{on=false}},[]);
 return <div className="space-y-3"><Kepala t="Penasihat & Murid" s="Senarai penuh untuk rujukan semua cikgu. Paparan sahaja."/>
  <div className="flex gap-2">{[['guru','Guru penasihat'],['murid','Senarai murid']].map(([k,t])=><button key={k} type="button" aria-pressed={tab===k} onClick={()=>setTab(k)} className={'px-4 py-2.5 rounded-2xl text-xs font-black cursor-pointer '+(tab===k?'bg-blue-600 text-white':'bg-white border border-slate-200 text-slate-600')}>{t}</button>)}</div>
  {err?<Ralat>{err}</Ralat>:!x?<Kosong>Memuatkan senarai…</Kosong>:tab==='guru'?<Penasihat v={x.penasihat}/>:<Murid v={x.murid}/>}</div>}
