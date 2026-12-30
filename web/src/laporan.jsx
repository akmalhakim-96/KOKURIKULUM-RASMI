import {useState,useEffect} from 'react';
import {Download,RefreshCw} from 'lucide-react';
import {api} from './api.js';
import {card,papar,Kosong,Ralat} from './bantu.jsx';
import {Label,inp} from './rekod.jsx';
import {simpanFail} from './templat.js';
import {Muat} from './gerak.jsx';

const hadir=k=>k.hadir.filter(Boolean).length;
const nama=s=>s.replace(/[\\/:*?"<>|&]+/g,' ').trim();
export default function Laporan(){const [kelas,setKelas]=useState(null),[k,setK]=useState(''),[data,setData]=useState(null),[err,setErr]=useState(''),[sibuk,setSibuk]=useState('');
 useEffect(()=>{api('laporan').then(x=>{setKelas(x.kelas);if(x.kelas.length===1)setK(x.kelas[0])}).catch(e=>setErr(e.message))},[]);
 useEffect(()=>{if(!k)return;let on=true;setData(null);setErr('');api('laporan',{kelas:k}).then(x=>on&&setData(x)).catch(e=>on&&setErr(e.message));return()=>{on=false}},[k]);
 const jana=async(murid,n)=>{setSibuk(n);setErr('');try{const {binaLaporan}=await import('./pdf.js');simpanFail(await binaLaporan({...data,murid}),nama('Laporan Kokurikulum - '+n)+'.pdf')}catch{setErr('PDF tidak dapat dijana. Semak internet dan cuba lagi.')}finally{setSibuk('')}};
 return <div className="space-y-3"><div className={card+' p-4 md:p-5 space-y-3'}><div><h3 className="text-sm font-black text-slate-900">Laporan kokurikulum murid</h3><p className="text-xs text-slate-500 mt-0.5">Kehadiran dan semua rekod yang sudah diluluskan, satu muka surat bagi setiap murid.</p></div>
   {kelas&&(kelas.length?<Label t="Kelas"><select value={k} onChange={e=>setK(e.target.value)} className={inp}><option value="">Pilih kelas</option>{kelas.map(x=><option key={x}>{x}</option>)}</select></Label>:<p className="text-xs text-slate-500">Belum ada murid kelas anda dalam sheet pendaftaran.</p>)}
   {data?.murid.length>0&&<button type="button" disabled={!!sibuk} onClick={()=>jana(data.murid,'Kelas '+data.kelas)} className="w-full py-3 rounded-2xl bg-blue-600 text-white text-sm font-black inline-flex items-center justify-center gap-2 cursor-pointer disabled:opacity-40">{sibuk?<RefreshCw className="w-4 h-4 animate-spin"/>:<Download className="w-4 h-4"/>}{sibuk?'Menjana PDF…':'PDF satu kelas ('+data.murid.length+' murid)'}</button>}</div>
  {err&&<Ralat>{err}</Ralat>}
  {k&&!data&&!err&&<Muat>Mengumpul rekod kelas {k}…</Muat>}
  {data?.murid.map(m=><div key={m.nama+m.kelas} className={card+' p-4 flex items-center gap-3'}><div className="flex-1 min-w-0"><b className="block text-sm">{m.nama}</b><div className="text-xs text-slate-500">{m.kehadiran.map(x=>x.kumpulan+' '+hadir(x)+'/12').join(' · ')}</div><div className="text-xs font-bold text-blue-800">{m.rekod.length} rekod diluluskan</div></div><button type="button" disabled={!!sibuk} aria-label={'PDF '+m.nama} onClick={()=>jana([m],m.nama)} className="px-4 py-2.5 rounded-2xl border border-slate-300 text-xs font-black inline-flex items-center gap-2 cursor-pointer disabled:opacity-40"><Download className="w-4 h-4"/>PDF</button></div>)}
 </div>}
