import {useState,useEffect} from 'react';
import {Shield,Trophy,Puzzle,ChevronRight,ArrowLeft,Users} from 'lucide-react';
import {api} from './api.js';
import {card,papar,Kosong,Ralat} from './bantu.jsx';
import {Kepala} from './daftar.jsx';
import {Muat} from './gerak.jsx';

const KAT=[['Unit Beruniform',Shield,'from-[#0F4A2A] to-[#1B7A45]'],['Sukan & Permainan',Trophy,'from-[#7A2E0E] to-[#C04A12]'],['Kelab & Persatuan',Puzzle,'from-[#0B3352] to-[#1668A8]']];
const Balik=({f,t})=> <button type="button" onClick={f} className="inline-flex items-center gap-2 text-xs font-black text-blue-700 px-1 py-2 cursor-pointer"><ArrowLeft className="w-4 h-4"/>{t}</button>;
function Kumpulan({g}){const [x,setX]=useState(null),[err,setErr]=useState('');
 useEffect(()=>{let on=true;api('kokurikulum',{kategori:g.kategori,kumpulan:g.kumpulan}).then(r=>on&&setX(r)).catch(e=>on&&setErr(e.message));return()=>{on=false}},[g]);
 if(err)return <Ralat>{err}</Ralat>;if(!x)return <Muat>Memuatkan {g.kumpulan}…</Muat>;
 return <div className="space-y-3"><div className={card+' p-4 md:p-5'}><h3 className="text-lg font-black text-slate-900">{g.kumpulan}</h3><p className="text-xs text-slate-600 mt-0.5">{x.murid.length} murid{x.penasihat.length>0&&' · Penasihat: '+x.penasihat.join(', ')}</p>{!x.kehadiran&&<p className="text-xs text-slate-500 mt-1">Kehadiran hanya dipaparkan kepada penasihat kumpulan ini dan admin.</p>}</div>
  {x.murid.length?<div className={card+' divide-y divide-slate-100'}>{x.murid.map((m,i)=>{const h=m.hadir?.filter(Boolean).length;return <div key={i} className="p-3 md:px-5 flex gap-3"><span className="w-6 shrink-0 text-right text-xs font-bold text-slate-400 tabular-nums pt-0.5">{i+1}</span><div className="flex-1 min-w-0 md:flex md:items-center md:gap-4"><div className="flex-1 min-w-0"><b className="block text-xs md:text-sm text-slate-900">{m.nama}</b><span className="text-xs text-slate-500">{m.kelas}</span></div>
    {m.hadir&&<div className="flex items-center gap-2 mt-2 md:mt-0"><div className="flex gap-1" role="img" aria-label={h+' daripada 12 hadir'}>{m.hadir.map((v,n)=>{const j=x.minggu.find(y=>y.minggu===n+1);return <span key={n} title={'Minggu '+(n+1)+(j?', '+papar(j.tarikh):'')+': '+(v===null?'belum ditanda':v?'hadir':'tidak hadir')} className={'w-[18px] h-[18px] rounded-md text-[9px] font-black flex items-center justify-center '+(v===null?'bg-slate-100 text-slate-500':v?'bg-emerald-600 text-white':'bg-rose-600 text-white')}>{n+1}</span>})}</div><b className="text-xs tabular-nums text-slate-900 ml-auto">{h}/12</b></div>}</div></div>})}</div>
   :<Kosong>Belum ada murid didaftarkan.</Kosong>}
  {x.kehadiran&&x.murid.length>0&&<p className="text-xs text-slate-500 px-1">Nombor ialah minggu 1 hingga 12. Hijau hadir, merah tidak hadir, kelabu belum ditanda.</p>}</div>}
export default function Koko(){const [x,setX]=useState(null),[err,setErr]=useState(''),[kat,setKat]=useState(''),[g,setG]=useState(null);
 useEffect(()=>{let on=true;api('kokurikulum').then(r=>on&&setX(r.senarai)).catch(e=>on&&setErr(e.message));return()=>{on=false}},[]);
 const isi=err?<Ralat>{err}</Ralat>:!x?<Muat>Memuatkan senarai…</Muat>
  :g?<><Balik f={()=>setG(null)} t={kat}/><Kumpulan g={g}/></>
  :kat?<><Balik f={()=>setKat('')} t="Semua kategori"/><div className="grid sm:grid-cols-2 xl:grid-cols-3 gap-2 md:gap-3">{x.filter(y=>y.kategori===kat).map(y=><button key={y.kumpulan} type="button" onClick={()=>setG(y)} className={card+' p-4 flex items-center gap-3 text-left cursor-pointer'}><span className="flex-1 min-w-0"><b className="block text-sm text-slate-900">{y.kumpulan}</b><span className="text-xs text-slate-500">{y.bil?y.bil+' murid':'Belum ada murid'}</span></span><ChevronRight className="w-5 h-5 text-slate-400"/></button>)}</div></>
  :<div className="grid md:grid-cols-3 gap-3">{KAT.map(([k,I,w])=>{const v=x.filter(y=>y.kategori===k);return <button key={k} type="button" onClick={()=>setKat(k)} className={'relative overflow-hidden rounded-3xl p-5 md:p-6 text-left text-white cursor-pointer bg-gradient-to-br '+w}><I className="absolute -right-5 -bottom-6 w-32 h-32 opacity-20" aria-hidden="true"/><I className="w-8 h-8"/><b className="block text-lg font-black mt-4 leading-tight">{k}</b><span className="flex items-center gap-2 text-xs font-bold mt-1"><Users className="w-4 h-4"/>{v.length} kumpulan · {v.reduce((a,y)=>a+y.bil,0)} murid</span></button>})}</div>;
 return <div className="space-y-3"><Kepala t="Senarai Kokurikulum" s="Pilih kategori, kemudian kumpulan, untuk melihat murid dan kehadiran."/><div key={kat+(g?.kumpulan||'')} className="tukar space-y-3">{isi}</div></div>}
