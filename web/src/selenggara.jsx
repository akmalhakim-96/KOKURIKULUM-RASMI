import {useState,useEffect,useRef} from 'react';
import {pasangInk,tona,WARNA_ASAL} from './selenggara/ink.js';
import './selenggara/selenggara.css';
import {Lock} from 'lucide-react';
import {api,API_URL,sedia} from './api.js';
import {card,Ralat} from './bantu.jsx';
import logoAsal from './logo.png';

/** Status ditanya terus (bukan melalui api) supaya pelayan lama tidak melog keluar sesiapa. */
export function useSelenggara(){const [hidup,setHidup]=useState(false),[warna,setWarna]=useState('');
 useEffect(()=>{if(!sedia)return;const tanya=()=>fetch(API_URL,{method:'POST',headers:{'Content-Type':'text/plain;charset=utf-8'},body:JSON.stringify({aksi:'status'})}).then(r=>r.json()).then(j=>{if(j.ok){setHidup(!!j.data.selenggara);setWarna(j.data.warna||'')}}).catch(()=>{});
  tanya();const t=setInterval(tanya,60000);return()=>clearInterval(t)},[]);
 return [hidup,setHidup,warna,setWarna]}

function Latar({warna}){const ref=useRef();useEffect(()=>pasangInk(ref.current,warna),[warna]);return <canvas ref={ref} aria-hidden="true"/>}

const Tajuk=({teks})=>teks.split(' ').flatMap((w,i,a)=>[<span key={i} className="w">{[...w].map((c,k)=><span key={k} style={{'--i':a.slice(0,i).join(' ').length+k}}>{c}</span>)}</span>,i<a.length-1?' ':null]);
/** Google dahulu; kata laluan Admin Master sebagai jalan kedua. */
function Pintu({google,kata}){const [guna,setGuna]=useState(false),[pw,setPw]=useState(''),[sibuk,setSibuk]=useState(false),[err,setErr]=useState('');
 const hantar=async e=>{e.preventDefault();setSibuk(true);setErr('');try{await kata(pw)}catch(x){setErr(x.message);setSibuk(false)}};
 return <div className="pintu">{guna?<form onSubmit={hantar}><input type="password" autoFocus autoComplete="current-password" aria-label="Password Admin Master" placeholder="Password Admin Master" value={pw} onChange={e=>{setPw(e.target.value);setErr('')}}/><button type="submit" className="masuk" disabled={!pw||sibuk}>{sibuk?'Menyemak…':'Masuk'}</button></form>
   :<>{google(setErr)}<p>Guna akaun Google sekolah.</p></>}
  {err&&<em role="alert">{err}</em>}<button type="button" className="pautan" onClick={()=>{setGuna(!guna);setErr('')}}>{guna?'Guna akaun Google':'Guna password Admin Master'}</button></div>}
export function Selenggara({logo,warna,google,kata}){const [buka,setBuka]=useState(false);
 return <div data-sedia className="kk-selenggara" role="main" style={{background:tona(warna).gelap}}><Latar warna={warna}/>
  <div className="tengah"><div className="pentas">{[0,1,2].map(i=><i key={i} className="riak" style={{'--i':i}}/>)}
    <div className={'logo'+(logo?' utuh':'')}><img src={logo||logoAsal} alt="Logo sekolah" className="gelang"/>{!logo&&<img src={logoAsal} alt="" className="pusat"/>}</div><b className="titis"/></div>
   <h1><Tajuk teks="Website sedang dikemas kini"/></h1><p>Sistem Kokurikulum akan kembali sebentar lagi. Biarkan halaman ini terbuka, ia akan bertukar sendiri bila siap.</p></div>
  <div className="bawah">{buka?<Pintu google={google} kata={kata}/>
    :<button type="button" onClick={()=>{window.google?.accounts?.id?.disableAutoSelect();setBuka(true)}}><Lock className="w-4 h-4"/>Admin</button>}<small>Hak terpelihara SIR AKMAL</small></div></div>}

const PILIHAN=[['Biru',WARNA_ASAL],['Hijau','#0f7a5a'],['Ungu','#5b3fb0'],['Merah','#a8263d'],['Jingga','#b85a10'],['Kelabu','#46566b']];
function Warna({warna,siap,kunci}){const [pilih,setPilih]=useState(warna||WARNA_ASAL),[sibuk,setSibuk]=useState(false),[msg,setMsg]=useState(''),[err,setErr]=useState('');
 useEffect(()=>setPilih(warna||WARNA_ASAL),[warna]);const ubah=v=>{setPilih(v);setMsg('')};
 const simpan=async()=>{setSibuk(true);setErr('');try{const x=await api('tukarSelenggara',{warna:pilih===WARNA_ASAL?'':pilih});siap(x.warna);setMsg('Warna disimpan untuk web cikgu dan web ibu bapa.')}catch(e){if(e.kod==='KUNCI')kunci();setErr(e.message)}finally{setSibuk(false)}};
 return <div className="space-y-2.5 pt-3 border-t border-slate-200"><b className="block text-xs">Warna latar halaman penyelenggaraan</b>
  <div className="h-28 rounded-2xl overflow-hidden relative" style={{background:tona(pilih).gelap}}><div className="absolute inset-0 [&>canvas]:w-full [&>canvas]:h-full"><Latar warna={pilih}/></div><span className="absolute inset-0 flex items-center justify-center text-white text-sm font-black">Website sedang dikemas kini</span></div>
  <div className="flex flex-wrap items-center gap-2">{PILIHAN.map(([n,v])=><button key={v} type="button" aria-label={n} title={n} aria-pressed={pilih===v} onClick={()=>ubah(v)} className={'w-9 h-9 rounded-full cursor-pointer border-2 '+(pilih===v?'border-slate-900 ring-2 ring-white ring-inset':'border-transparent')} style={{background:v}}/>)}
   <label className="ml-1 flex items-center gap-2 text-xs font-bold text-slate-600">Lain<input type="color" value={pilih} onChange={e=>ubah(e.target.value)} className="w-10 h-9 rounded-lg border border-slate-300 bg-white cursor-pointer"/></label></div>
  <button type="button" disabled={sibuk||pilih===(warna||WARNA_ASAL)} onClick={simpan} className="px-4 py-2.5 rounded-2xl bg-blue-600 text-white text-xs font-black cursor-pointer disabled:opacity-40">{sibuk?'Menyimpan…':'Simpan warna'}</button>
  {msg&&<p role="status" className="text-xs font-bold text-emerald-700">✓ {msg}</p>}{err&&<Ralat>{err}</Ralat>}</div>}
export function SuisSelenggara({hidup,siap,kunci,warna,siapWarna}){const [sah,setSah]=useState(false),[sibuk,setSibuk]=useState(false),[err,setErr]=useState('');
 const tukar=async()=>{setSibuk(true);setErr('');try{const x=await api('tukarSelenggara',{hidup:!hidup});siap(x.selenggara);setSah(false)}catch(e){if(e.kod==='KUNCI')kunci();setErr(e.message)}finally{setSibuk(false)}};
 return <div className={card+' p-4 md:p-5 space-y-3 max-w-2xl'}><div><h3 className="text-sm">Mod penyelenggaraan: {hidup?'Hidup':'Mati'}</h3><p className="text-xs text-slate-600 mt-1">{hidup?'Cikgu dan ibu bapa hanya nampak halaman "sedang dikemas kini".':'Cikgu dan ibu bapa nampak website seperti biasa.'}</p></div>
  {sah?<div className="flex flex-wrap items-center gap-2"><span className="text-xs font-bold text-slate-800 mr-2">{hidup?'Buka semula website kepada semua?':'Tutup website? Hanya admin boleh masuk.'}</span><button type="button" disabled={sibuk} onClick={tukar} className="px-4 py-2.5 rounded-2xl bg-blue-600 text-white text-xs font-black cursor-pointer disabled:opacity-40">{sibuk?'Menyimpan…':hidup?'Ya, buka semula':'Ya, hidupkan'}</button><button type="button" disabled={sibuk} onClick={()=>setSah(false)} className="px-4 py-2.5 rounded-2xl border border-slate-300 text-xs font-black cursor-pointer">Batal</button></div>
   :<button type="button" onClick={()=>setSah(true)} className={'px-4 py-2.5 rounded-2xl text-xs font-black cursor-pointer '+(hidup?'bg-blue-600 text-white':'border border-slate-300')}>{hidup?'Buka semula website':'Hidupkan mod penyelenggaraan'}</button>}{err&&<Ralat>{err}</Ralat>}<Warna warna={warna} siap={siapWarna} kunci={kunci}/></div>}
