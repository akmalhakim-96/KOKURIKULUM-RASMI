import {useState,useEffect,useRef} from 'react';
import {pasangInk} from './selenggara/ink.js';
import './selenggara/selenggara.css';
import {Lock} from 'lucide-react';
import {api,API_URL,sedia} from './api.js';
import {card,Ralat} from './bantu.jsx';
import logoAsal from './logo.png';

/** Status ditanya terus (bukan melalui api) supaya pelayan lama tidak melog keluar sesiapa. */
export function useSelenggara(){const [hidup,setHidup]=useState(false);
 useEffect(()=>{if(!sedia)return;const tanya=()=>fetch(API_URL,{method:'POST',headers:{'Content-Type':'text/plain;charset=utf-8'},body:JSON.stringify({aksi:'status'})}).then(r=>r.json()).then(j=>{if(j.ok)setHidup(!!j.data.selenggara)}).catch(()=>{});
  tanya();const t=setInterval(tanya,60000);return()=>clearInterval(t)},[]);
 return [hidup,setHidup]}

const Tajuk=({teks})=>teks.split(' ').flatMap((w,i,a)=>[<span key={i} className="w">{[...w].map((c,k)=><span key={k} style={{'--i':a.slice(0,i).join(' ').length+k}}>{c}</span>)}</span>,i<a.length-1?' ':null]);
export function Selenggara({logo,onAdmin}){const kanvas=useRef();useEffect(()=>pasangInk(kanvas.current),[]);
 return <div data-sedia className="kk-selenggara" role="main"><canvas ref={kanvas} aria-hidden="true"/>
  <div className="tengah"><div className="pentas">{[0,1,2].map(i=><i key={i} className="riak" style={{'--i':i}}/>)}
    <div className={'logo'+(logo?' utuh':'')}><img src={logo||logoAsal} alt="Logo sekolah" className="gelang"/>{!logo&&<img src={logoAsal} alt="" className="pusat"/>}</div><b className="titis"/></div>
   <h1><Tajuk teks="Website sedang dikemas kini"/></h1><p>Sistem Kokurikulum akan kembali sebentar lagi. Biarkan halaman ini terbuka, ia akan bertukar sendiri bila siap.</p></div>
  <div className="bawah"><button type="button" onClick={onAdmin}><Lock className="w-4 h-4"/>Admin</button><small>Hak terpelihara SIR AKMAL</small></div></div>}

export function SuisSelenggara({hidup,siap,kunci}){const [sah,setSah]=useState(false),[sibuk,setSibuk]=useState(false),[err,setErr]=useState('');
 const tukar=async()=>{setSibuk(true);setErr('');try{const x=await api('tukarSelenggara',{hidup:!hidup});siap(x.selenggara);setSah(false)}catch(e){if(e.kod==='KUNCI')kunci();setErr(e.message)}finally{setSibuk(false)}};
 return <div className={card+' p-4 md:p-5 space-y-3 max-w-2xl'}><div><h3 className="text-sm">Mod penyelenggaraan: {hidup?'Hidup':'Mati'}</h3><p className="text-xs text-slate-600 mt-1">{hidup?'Cikgu dan ibu bapa hanya nampak halaman "sedang dikemas kini".':'Cikgu dan ibu bapa nampak website seperti biasa.'}</p></div>
  {sah?<div className="flex flex-wrap items-center gap-2"><span className="text-xs font-bold text-slate-800 mr-2">{hidup?'Buka semula website kepada semua?':'Tutup website? Hanya admin boleh masuk.'}</span><button type="button" disabled={sibuk} onClick={tukar} className="px-4 py-2.5 rounded-2xl bg-blue-600 text-white text-xs font-black cursor-pointer disabled:opacity-40">{sibuk?'Menyimpan…':hidup?'Ya, buka semula':'Ya, hidupkan'}</button><button type="button" disabled={sibuk} onClick={()=>setSah(false)} className="px-4 py-2.5 rounded-2xl border border-slate-300 text-xs font-black cursor-pointer">Batal</button></div>
   :<button type="button" onClick={()=>setSah(true)} className={'px-4 py-2.5 rounded-2xl text-xs font-black cursor-pointer '+(hidup?'bg-blue-600 text-white':'border border-slate-300')}>{hidup?'Buka semula website':'Hidupkan mod penyelenggaraan'}</button>}{err&&<Ralat>{err}</Ralat>}</div>}
