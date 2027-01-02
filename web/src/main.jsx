import {useState,useEffect,useRef} from 'react';
import {flushSync} from 'react-dom';
import {createRoot} from 'react-dom/client';
import {LayoutDashboard,CalendarDays,ClipboardCheck,Menu,Bell,MapPin,Clock,Flame,Users,Zap,CheckCircle2,CircleDashed,Save,ArrowRight,Lock,Trash2,RefreshCw,LogOut,Award,UserPlus,Flag,BookUser,Layers,CircleHelp} from 'lucide-react';
import banner from './banner.jpg';
import logo from './logo.png';
import './gaya.css';
import {BLN,HARI,tkh,papar,card,Kosong,Ralat,Kepala} from './bantu.jsx';
import Rekod from './rekod.jsx';
import {DaftarMurid,RumahSukan} from './daftar.jsx';
import Direktori from './direktori.jsx';
import Koko from './koko.jsx';
import Guru from './guru.jsx';
import {useSelenggara,Selenggara,SuisSelenggara} from './selenggara.jsx';
import Panduan,{adaPanduan,sudahPandu} from './panduan.jsx';
import {Jawatan,Peringatan,SerahMasuk} from './jawatan.jsx';
import {Notis,ButangNotis,keadaan,segarkanNotis} from './notis.jsx';
import {api,ambil,isi,mulaLama,simpanMula,sedia,CLIENT_ID,adaSesi,setSesi,bilaTamat,bilaTutup} from './api.js';
import {Segmen,Bar,Semak,pasangTinta} from './gerak.jsx';

/* ---------- bantu ---------- */
const NAV=[['utama','Utama',LayoutDashboard],['takwim','Takwim',CalendarDays],['hadir','Kehadiran',ClipboardCheck],['rekod','Rekod PAJSK',Award]];
const calmUI=()=>window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const vt=fn=>{if(document.startViewTransition&&!calmUI()&&!window.pembuka)document.startViewTransition(()=>flushSync(fn));else fn()};
function usePresence(value,ms=250){const [kept,setKept]=useState(value);
 useEffect(()=>{if(value){setKept(value);return}const t=setTimeout(()=>setKept(value),ms);return()=>clearTimeout(t)},[value]);
 return [value||kept,!value&&!!kept]}
function Count({v}){const [x,setX]=useState(calmUI()?v:0);
 useEffect(()=>{if(calmUI()){setX(v);return}let id,t0;const step=t=>{t0??=t;const p=Math.min(1,(t-t0)/900);setX(Math.round(v*(1-Math.pow(1-p,3))));if(p<1)id=requestAnimationFrame(step)};id=requestAnimationFrame(step);return()=>cancelAnimationFrame(id)},[v]);return x}
const ditanda=(k,w)=>k.murid.length>0&&k.murid.every(m=>m.hadir[w-1]!==null);

/* ---------- tetapan sekolah ---------- */
const DEF={logo:'',nama:'Sekolah Tinta',kod:'BDAH003',tahun:'2027',moto:'Aktiviti Hari Ini, Pemimpin Masa Depan —',cogan:'Kokurikulum Membina Karakter, Melahirkan Generasi Hebat',gambar:''};
const gabung=o=>({...DEF,...Object.fromEntries(Object.entries(o||{}).filter(([k,v])=>k in DEF&&(v||k==='logo'||k==='gambar')))});
let CFG=DEF;try{CFG=gabung(JSON.parse(localStorage.getItem('pajsk-tetapan')||'{}'))}catch{}
const Logo=({besar})=> <img src={CFG.logo||logo} alt="Logo Kokurikulum Sekolah Tinta" className={'rounded-full bg-white object-contain shrink-0 '+(besar?'w-28 h-28':'w-11 h-11')}/>;

/* ---------- banner ---------- */
let introSeen=false;const LAST=3;
function Hero({nama}){
 const calm=calmUI();
 const [i,setI]=useState(introSeen||calm?LAST:0),[out,setOut]=useState(false),[run,setRun]=useState(0),[tunggu,setTunggu]=useState(!!window.pembuka);
 useEffect(()=>{window.pembuka?.then(()=>setTunggu(false))},[]);
 useEffect(()=>{if(tunggu)return;if(i===LAST){introSeen=true;if(calm)return;const t=setTimeout(()=>{setOut(true);setTimeout(()=>{setOut(false);setI(0);setRun(r=>r+1)},500)},60000);return()=>clearTimeout(t)}
  const a=setTimeout(()=>setOut(true),2100),b=setTimeout(()=>{setOut(false);setI(i+1)},2600);
  return()=>{clearTimeout(a);clearTimeout(b)}},[i,run,tunggu]);
 const pecah=s=>s.split(/\s+/).filter(Boolean),hai=['Selamat datang',pecah(nama).map((w,k)=>[w,k>0])];
 const [kicker,words]=[hai,['Unit Beruniform, Sukan, Kelab dan PAJSK',[['Kokurikulum'],[CFG.tahun,1]]],['Sistem Kokurikulum',pecah(CFG.nama).map(w=>[w])],hai][i];let n=0;
 return <div className="hero relative overflow-hidden rounded-3xl bg-[#082036] text-white">
 <div className="hero-foto absolute inset-y-0 right-0 w-full md:w-[68%]"><img src={CFG.gambar||banner} alt="" className="w-full h-full object-cover kenburns"/></div>
 <div className="hero-lapis absolute inset-0"/>
 <div className="relative p-5 md:p-10 min-h-[230px] md:min-h-[300px] flex flex-col justify-end">
  <div key={i+'-'+run} className={'hh min-h-[92px] md:min-h-[120px] flex flex-col justify-end '+(out?'hh-out':'')}>
   <div className="hh-k text-sm md:text-base font-semibold text-blue-100">{kicker}</div>
   <h1 aria-label={words.map(w=>w[0]).join(' ')} className="lebar text-[2rem] md:text-6xl leading-[1.02] mt-1 flex flex-wrap gap-x-[.26em]">{words.map(([w,gold],k)=><span key={k} aria-hidden="true" className={'whitespace-nowrap '+(gold?'text-[#FFC928]':'')}>{[...w].map((c,j)=><span key={j} className="hh-l" style={{animationDelay:(n++)*(out?14:34)+'ms'}}>{c}</span>)}</span>)}</h1>
  </div>
  <div className="mt-4 pt-4 border-t border-white/20 flex flex-col md:flex-row md:items-baseline md:justify-between gap-1 md:gap-6"><p className="text-xs md:text-sm text-white">{CFG.moto} {CFG.cogan}</p><p className="text-xs md:text-sm font-semibold text-blue-100 shrink-0">Sesi Persekolahan {CFG.tahun}</p></div>
 </div></div>}

/* ---------- utama ---------- */
function Stat({label,value,sub,awas}){return <div className="angka p-4 md:p-6">
 <div className="text-xs md:text-sm font-semibold text-slate-600">{label}</div>
 <div className={'lebar text-4xl md:text-5xl mt-1 tabular-nums '+(awas&&value?'text-rose-700':'text-slate-900')}><Count v={value}/></div>
 <div className="text-xs text-slate-500 mt-1">{sub}</div></div>}
/* perjumpaan akan datang (atau hari ini) bagi kumpulan guru */
const akanDatang=d=>d.kumpulan.flatMap(k=>k.jadual.filter(j=>j.tarikh>=d.hariIni).map(j=>({k,j}))).sort((a,b)=>a.j.tarikh.localeCompare(b.j.tarikh));
const tertunggak=d=>d.kumpulan.flatMap(k=>k.jadual.filter(j=>j.jenis==='S'&&j.tarikh<=d.hariIni&&k.murid.length&&!ditanda(k,j.minggu)).map(j=>({k,j})));
function Utama({d,buka,go}){const murid=d.kumpulan.reduce((a,k)=>a+k.murid.length,0),lagi=tertunggak(d),next=akanDatang(d).find(x=>x.j.jenis==='S'),n=next&&tkh(next.j.tarikh);
 const siap=d.kumpulan.reduce((a,k)=>a+k.jadual.filter(j=>j.jenis==='S'&&ditanda(k,j.minggu)).length,0);
 return <div className="stagger space-y-4 md:space-y-6"><Hero nama={d.guru.nama}/>
 <div className={card+' angka-kotak grid grid-cols-2 lg:grid-cols-4 overflow-hidden'}>
  <Stat label="Jumlah murid" value={murid} sub="dalam kumpulan anda"/>
  <Stat label="Kumpulan" value={d.kumpulan.length} sub={d.guru.admin||d.guru.pengetua?'semua kumpulan':'di bawah anda'}/>
  <Stat label="Perjumpaan ditanda" value={siap} sub="kehadiran disimpan"/>
  <Stat awas label="Belum ditanda" value={lagi.length} sub="perjumpaan yang telah berlaku"/></div>
 <div className="grid lg:grid-cols-[1fr_360px] gap-4 md:gap-6 items-start">
  {next?<div data-tur="dekat" className={card+' p-4 md:p-6 space-y-4'}>
   <div className="flex justify-between items-baseline gap-2"><h3 className="text-base text-slate-900">Perjumpaan terdekat</h3><span className="text-xs font-semibold text-slate-500">{next.k.kategori}</span></div>
   <div className="flex gap-3 items-center"><div className="w-[72px] py-2.5 rounded-2xl bg-blue-600 text-white flex flex-col items-center shrink-0"><span className="text-xs font-semibold">{n.hari}</span><span className="lebar text-3xl leading-none my-0.5">{n.d}</span><span className="text-xs font-semibold">{n.m}</span></div>
    <div><div className="lebar text-xl md:text-2xl leading-tight text-slate-900">{next.k.nama}</div><div className="flex items-center gap-2 text-xs text-slate-500 font-semibold mt-1"><Clock className="w-3 h-3"/>Minggu {next.j.minggu} daripada 12</div></div></div>
   {next.j.tempat&&<div className="flex items-center gap-1.5 text-xs text-slate-600 bg-slate-50 p-2.5 rounded-xl border border-slate-200/80"><MapPin className="w-4 h-4 text-rose-500"/>{next.j.tempat}</div>}
   <button onClick={()=>buka(next.k,next.j.minggu)} className="utama w-full py-3 rounded-2xl bg-blue-600 text-white text-sm font-black flex items-center justify-center gap-2 cursor-pointer"><ClipboardCheck className="w-5 h-5"/>Buka kehadiran</button></div>
  :<Kosong>{d.kumpulan.length?'Tiada perjumpaan akan datang dalam takwim.':'Anda belum diletakkan dalam mana-mana unit, sukan atau kelab. Hubungi penyelaras kokurikulum.'}</Kosong>}
  <div data-tur="belum" className="rounded-3xl bg-[#082036] text-white p-5 md:p-6">
   <h3 className="font-black text-lg">{lagi.length?'Belum ditanda':'Semua sudah ditanda'}</h3>
   {lagi.length?<ul className="mt-3 space-y-2">{lagi.slice(0,5).map(({k,j})=><li key={k.nama+j.minggu}><button onClick={()=>buka(k,j.minggu)} className="w-full text-left rounded-xl bg-white/10 px-3 py-2 text-xs cursor-pointer"><b className="block">{k.nama}</b><span className="text-blue-100">Minggu {j.minggu} · {papar(j.tarikh)}</span></button></li>)}</ul>
   :<p className="text-xs text-blue-100 mt-1">Tiada kehadiran tertunggak setakat {papar(d.hariIni)}.</p>}
   <button onClick={()=>go('takwim')} className="mt-4 bg-white text-slate-900 text-xs font-black px-4 py-2 rounded-xl inline-flex items-center gap-2 cursor-pointer">Buka Takwim<ArrowRight className="anak-panah w-3.5 h-3.5"/></button></div></div></div>}

const Title=Kepala;

/* ---------- takwim ---------- */
const isnin=iso=>{const t=Date.parse(iso+'T00:00:00Z');return t-((new Date(t).getUTCDay()+6)%7)*864e5}; // Isnin minggu itu
function Takwim({d}){const kat=Object.keys(d.takwim),[c,setC]=useState(d.kumpulan[0]?.kategori||kat[0]);
 return <div className="stagger space-y-4"><Title I={CalendarDays} t="Takwim Kokurikulum" s="Minggu, tarikh dan tempat dibaca terus daripada takwim sekolah."/>
 <Segmen label="Kategori takwim" isi={kat.map(x=>[x,x])} nilai={c} ubah={setC}/>
 {d.takwim[c].length?<div data-tur="petak" key={c} className="stagger grid grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-2 md:gap-4">{d.takwim[c].map(j=>{const kini=isnin(j.tarikh)===isnin(d.hariIni),ini=j.tarikh===d.hariIni,lalu=!kini&&j.tarikh<d.hariIni,depan=!kini&&!d.takwim[c].some(y=>isnin(y.tarikh)===isnin(d.hariIni))&&j===d.takwim[c].find(y=>y.tarikh>d.hariIni),st=ini?'Hari ini':kini?'Minggu ini':lalu?'✓ Selesai':depan?'Seterusnya':'';return <div key={j.minggu} aria-current={kini?'date':undefined} className={'lift rounded-3xl p-4 '+(kini?'kini-minggu bg-blue-600 text-white':lalu?'bg-slate-100 text-slate-500':depan?'bg-white border-2 border-dashed border-blue-600':'bg-white border border-slate-200/80')}>
  <div className="flex justify-between items-center"><span className="text-xs font-bold">Minggu {j.minggu}</span>{st&&<span className={'text-xs font-bold '+(kini?'bg-[#FFC928] text-slate-950 rounded-full px-2.5 py-0.5':depan?'text-blue-700':'')}>{st}</span>}</div>
  <div className={'text-lg font-black mt-1 '+(kini?'':lalu?'text-slate-600':'text-slate-900')}>{papar(j.tarikh)}</div><div className={'text-xs '+(kini?'text-white':'text-slate-500')}>{tkh(j.tarikh).hari}{j.jenis==='R'&&' · '+j.aktiviti}</div>
  <span className={'inline-block mt-2 text-[11px] font-black px-2 py-0.5 rounded-md '+(kini?'bg-white/20 text-white':j.jenis==='S'?'bg-blue-100 text-blue-800':'bg-slate-200 text-slate-700')}>{j.jenis==='S'?'Cikgu tanda':'Rumah sukan'}</span></div>})}</div>:<Kosong>Tiada minggu dalam takwim untuk kategori ini.</Kosong>}</div>}

/* ---------- kehadiran ---------- */
const minggu0=(k,d)=>{const s=k.jadual.filter(j=>j.jenis==='S');return (s.find(j=>j.tarikh<=d.hariIni&&!ditanda(k,j.minggu))||s.find(j=>j.tarikh>=d.hariIni)||s[s.length-1])?.minggu};
function Hadir({d,semak,pilih,setPilih,draf,setDraf,ubah,muat}){
 const [sibuk,setSibuk]=useState(''),[msg,setMsg]=useState(null),[sah,setSah]=useState(false);
 const k=d.kumpulan.find(x=>x.kategori+x.nama===pilih.k)||d.kumpulan[0];
 useEffect(()=>{setMsg(null);setSah(false)},[pilih]);
 if(!k)return <div className="stagger space-y-4"><Title I={ClipboardCheck} t="Kehadiran Kokurikulum" s="Tiada kumpulan di bawah anda."/></div>;
 const w=pilih.w&&k.jadual.some(j=>j.minggu===pilih.w)?pilih.w:minggu0(k,d),j=k.jadual.find(x=>x.minggu===w),kid=k.kategori+k.nama,did=kid+'|'+w;
 const asal=Object.fromEntries(k.murid.map(m=>[m.baris,m.hadir[w-1]])),mark={...asal,...draf[did]};
 const berubah=k.murid.some(m=>mark[m.baris]!==asal[m.baris]),hadir=k.murid.filter(m=>mark[m.baris]===true).length,belum=k.murid.filter(m=>mark[m.baris]===null).length;
 const rumah=j?.jenis==='R',depan=j&&d.mod==='RASMI'&&j.tarikh>d.hariIni,kunci=rumah||depan||!!sibuk||!!k.baca,adaRekod=k.murid.some(m=>asal[m.baris]!==null);
 const set=o=>{setDraf(x=>({...x,[did]:{...x[did],...o}}));setMsg(null)};
 const buang=()=>setDraf(({[did]:_,...x})=>x);
 const hantar=async(aksi)=>{setSibuk(aksi);setMsg(null);
  try{await api(aksi,{kategori:k.kategori,kumpulan:k.nama,minggu:w,rekod:aksi==='simpan'?k.murid.map(m=>({baris:m.baris,id:m.id,nama:m.nama,hadir:mark[m.baris]})):undefined});
   ubah(k,w,m=>aksi==='simpan'?mark[m.baris]:null);buang();setSah(false);setMsg({ok:1,t:aksi==='simpan'?'Kehadiran minggu '+w+' disimpan dalam Google Sheet.':'Kehadiran minggu '+w+' dipadam. Anda boleh tanda semula.'})}
  catch(e){setMsg({t:e.message,semula:e.kod==='BERUBAH'})}finally{setSibuk('')}};
 return <div className="stagger space-y-4"><Title I={ClipboardCheck} t="Kehadiran Kokurikulum" s={j?k.nama+' · Minggu '+w+' · '+tkh(j.tarikh).hari+', '+papar(j.tarikh)+(j.tempat&&!rumah?' · '+j.tempat:''):k.nama}>
  {d.kumpulan.length>1&&<select aria-label="Pilih kumpulan" value={kid} onChange={e=>setPilih({k:e.target.value})} className="rounded-xl border border-slate-300 px-3 py-2 text-sm font-bold bg-white max-w-full">{Object.keys(d.takwim).map(c=>{const g=d.kumpulan.filter(x=>x.kategori===c);return g.length>0&&<optgroup key={c} label={c}>{g.map(x=><option key={x.nama} value={x.kategori+x.nama}>{x.nama}</option>)}</optgroup>})}</select>}</Title>
 {k.jadual.length>0?<div className="flex gap-2 overflow-x-auto pb-1" role="group" aria-label="Pilih minggu">{k.jadual.map(x=>{const on=x.minggu===w,ok=x.jenis==='S'&&ditanda(k,x.minggu);return <button key={x.minggu} aria-pressed={on} aria-label={'Minggu '+x.minggu} onClick={()=>setPilih({k:kid,w:x.minggu})} className={'shrink-0 w-[68px] py-2 rounded-2xl text-center border cursor-pointer '+(on?'bg-blue-600 border-blue-600 text-white':ok?'bg-emerald-50 border-emerald-200 text-emerald-800':x.jenis==='R'?'bg-slate-100 border-slate-200 text-slate-500':'bg-white border-slate-200 text-slate-700')}><span className="block text-sm font-black">M{x.minggu}{ok&&' ✓'}</span><span className="block text-[11px] font-semibold">{tkh(x.tarikh).d} {tkh(x.tarikh).m}</span></button>})}</div>:<Kosong>Kumpulan ini tiada dalam takwim.</Kosong>}
 {rumah&&<div className="rounded-2xl bg-slate-100 border border-slate-200 text-slate-700 text-xs font-bold p-3">Minggu rumah sukan ({j.aktiviti}). Ketua rumah sukan yang merekod, cikgu tidak perlu tanda.</div>}
 {k.baca&&!rumah&&<div className="rounded-2xl bg-blue-50 border border-blue-200 text-blue-900 text-xs font-bold p-3">Paparan sahaja. Kehadiran ditanda oleh cikgu penasihat.</div>}
 {depan&&!rumah&&<div className="rounded-2xl bg-amber-50 border border-amber-300 text-amber-800 text-xs font-bold p-3">Perjumpaan ini belum berlaku. Kehadiran boleh ditanda mulai {papar(j.tarikh)}.</div>}
 {!k.murid.length?<Kosong>Belum ada nama murid dalam tab {k.nama}. Nama akan muncul selepas diisi dalam Google Sheet.</Kosong>:j&&!rumah&&<>
 <Semak d={semak}/><div className={card+' p-3 flex flex-wrap items-center gap-2'}><span className="text-xs font-bold text-slate-500 mr-auto px-1"><b className="text-slate-900">{hadir}</b> hadir daripada {k.murid.length}{belum>0&&' · '+belum+' belum ditanda'}</span>
  <button data-tur="semua" disabled={kunci} onClick={()=>set(Object.fromEntries(k.murid.map(m=>[m.baris,true])))} className="px-4 py-2.5 rounded-2xl border border-emerald-300 bg-emerald-50 text-emerald-800 text-xs font-black cursor-pointer disabled:opacity-40">Tanda Semua Hadir</button>
  <button data-tur="simpan" disabled={kunci||!semak.segar||belum>0||!berubah} onClick={()=>hantar('simpan')} className="px-4 py-2.5 rounded-2xl bg-indigo-600 text-white text-xs font-black inline-flex items-center gap-2 cursor-pointer disabled:opacity-40"><Save className="w-4 h-4"/>{sibuk==='simpan'?'Menyimpan…':'Simpan Rekod'}</button><Bar n={hadir} jum={k.murid.length} warna="#059669"/></div>
 {msg&&(msg.ok?<div role="status" className="pop rounded-2xl bg-emerald-50 border border-emerald-300 text-emerald-800 text-xs font-bold p-3">✓ {msg.t}</div>:<Ralat>{msg.t}{msg.semula&&<button onClick={()=>{buang();muat()}} className="ml-2 underline cursor-pointer">Muat semula</button>}</Ralat>)}
 <div key={did} className={card+' stagger divide-y divide-slate-100 overflow-hidden'}>{k.murid.map((m,i)=>{const v=mark[m.baris];return <div key={m.baris} className="flex items-center gap-3 px-4 py-3">
  <div className="w-9 h-9 rounded-full bg-blue-50 text-blue-700 font-black text-xs flex items-center justify-center shrink-0">{i+1}</div>
  <div className="mr-auto min-w-0"><div className="text-sm font-bold text-slate-900 break-words">{m.nama}</div><div className="text-xs text-slate-500">{m.kelas}</div></div>
  <button data-v={String(v)} disabled={kunci} aria-label={m.nama+': '+(v===null?'belum ditanda':v?'hadir':'tidak hadir')} onClick={()=>set({[m.baris]:v!==true})} className={'tanda w-24 shrink-0 py-2.5 rounded-xl text-xs font-black border cursor-pointer disabled:opacity-60 '+(v===null?'bg-white text-slate-500 border-dashed border-slate-300':v?'bg-emerald-50 text-emerald-700 border-emerald-300':'bg-rose-50 text-rose-700 border-rose-200')}>{v===null?'Tanda':v?'Hadir':'Tidak Hadir'}</button></div>})}</div>
 {adaRekod&&!depan&&!k.baca&&(sah?<div className={card+' p-3 flex flex-wrap items-center gap-2'}><span className="mr-auto text-xs font-bold text-slate-700 px-1">Padam kehadiran semua murid untuk minggu {w}?</span><button onClick={()=>setSah(false)} className="px-4 py-2 rounded-xl border border-slate-300 text-xs font-black cursor-pointer">Batal</button><button disabled={!!sibuk||!semak.segar} onClick={()=>hantar('padam')} className="px-4 py-2 rounded-xl bg-rose-600 text-white text-xs font-black cursor-pointer disabled:opacity-40">{sibuk==='padam'?'Memadam…':'Ya, padam'}</button></div>
  :<button onClick={()=>setSah(true)} className="text-xs font-bold text-rose-700 inline-flex items-center gap-1.5 px-2 py-2 cursor-pointer"><Trash2 className="w-4 h-4"/>Padam kehadiran minggu ini</button>)}</>}
 </div>}

/* ---------- admin ---------- */
const shrink=(file,max,type)=>new Promise((ok,no)=>{const u=URL.createObjectURL(file),im=new Image();
 im.onload=()=>{const k=Math.min(1,max/Math.max(im.width,im.height)),c=document.createElement('canvas');c.width=Math.round(im.width*k);c.height=Math.round(im.height*k);c.getContext('2d').drawImage(im,0,0,c.width,c.height);URL.revokeObjectURL(u);ok(c.toDataURL(type,.82))};
 im.onerror=()=>{URL.revokeObjectURL(u);no()};im.src=u});
function Mod({mod,siap,kunci}){const [sah,setSah]=useState(false),[sibuk,setSibuk]=useState(false),[err,setErr]=useState(''),ujian=mod==='UJIAN',ke=ujian?'RASMI':'UJIAN';
 const tukar=async()=>{setSibuk(true);setErr('');try{await api('tukarMod',{mod:ke});await siap();setSah(false)}catch(e){if(e.kod==='KUNCI')kunci();setErr(e.message)}finally{setSibuk(false)}};
 return <div className={card+' p-4 md:p-5 space-y-3 max-w-2xl'}><div><h3 className="text-sm">Mod sistem: {ujian?'Ujian':'Rasmi'}</h3><p className="text-xs text-slate-600 mt-1">{ujian?'Kehadiran untuk tarikh akan datang boleh ditanda, supaya anda boleh mencuba. Jalur kuning dipaparkan kepada semua cikgu.':'Kehadiran hanya boleh ditanda pada atau selepas tarikh perjumpaan.'}</p></div>
  {sah?<div className="flex flex-wrap items-center gap-2"><span className="text-xs font-bold text-slate-800 mr-2">{ujian?'Rekod ujian tidak dipadam sendiri. Tukar ke mod rasmi?':'Tukar kembali ke mod ujian?'}</span><button type="button" disabled={sibuk} onClick={tukar} className="px-4 py-2.5 rounded-2xl bg-blue-600 text-white text-xs font-black cursor-pointer disabled:opacity-40">{sibuk?'Menukar…':'Ya, tukar'}</button><button type="button" disabled={sibuk} onClick={()=>setSah(false)} className="px-4 py-2.5 rounded-2xl border border-slate-300 text-xs font-black cursor-pointer">Batal</button></div>
   :<button type="button" onClick={()=>setSah(true)} className={'px-4 py-2.5 rounded-2xl text-xs font-black cursor-pointer '+(ujian?'bg-blue-600 text-white':'border border-slate-300')}>{ujian?'Mula guna secara rasmi':'Kembali ke mod ujian'}</button>}{err&&<Ralat>{err}</Ralat>}</div>}
function Admin({cfg,setCfg,open,setOpen}){const [pw,setPw]=useState(''),[err,setErr]=useState(null),[t,setT]=useState(cfg),[msg,setMsg]=useState(null),[sibuk,setSibuk]=useState(false);
 const masuk=async e=>{e.preventDefault();setSibuk(true);try{await api('admin',{kataLaluan:pw});setOpen(true);setErr(null);setPw('')}catch(x){setErr({n:(err?.n||0)+1,t:x.message})}finally{setSibuk(false)}};
 if(!open)return <div className="stagger space-y-4"><Title I={Lock} t="Admin" s="Untuk webmaster sahaja."/>
  <form key={err?.n} onSubmit={masuk} className={card+' max-w-sm p-5 space-y-3 '+(err?'shake':'')}>
   <label className="block text-xs font-bold text-slate-600">Kata laluan webmaster<input type="password" value={pw} onChange={e=>setPw(e.target.value)} autoComplete="current-password" className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2.5 text-sm bg-white"/></label>
   {err&&<p role="alert" className="text-xs font-bold text-rose-700">{err.t}</p>}
   <button disabled={!pw||sibuk} className="w-full py-3 rounded-2xl bg-blue-600 disabled:opacity-40 text-white text-sm font-black cursor-pointer">{sibuk?'Menyemak…':'Buka tetapan'}</button></form></div>;
 const set=(k,v)=>{setT(x=>({...x,[k]:v}));setMsg(null)};
 const pick=(k,max,type)=>async e=>{const f=e.target.files?.[0];e.target.value='';if(!f)return;try{set(k,await shrink(f,max,type))}catch{setMsg({t:'Gambar tidak dapat dibaca. Cuba fail PNG atau JPG.'})}};
 const simpan=async(v,ok)=>{setSibuk(true);setMsg(null);try{await api('simpanTetapan',v);setT(v);setCfg(v);setMsg({ok:1,t:ok})}catch(x){if(x.kod==='KUNCI')setOpen(false);setMsg({t:x.message})}finally{setSibuk(false)}};
 const field=(k,l)=> <label className="block text-xs font-bold text-slate-600">{l}<input value={t[k]} maxLength={200} onChange={e=>set(k,e.target.value)} className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2.5 text-sm font-medium bg-white"/></label>;
 const image=(k,l,max,type)=> <div className="flex items-center gap-3 rounded-2xl border border-slate-200 p-3">
  <div className="w-16 h-12 rounded-xl bg-slate-100 overflow-hidden flex items-center justify-center shrink-0">{<img src={t[k]||(k==='logo'?logo:banner)} alt="" className={'w-full h-full '+(k==='logo'?'object-contain':'object-cover')}/>}</div>
  <div className="mr-auto"><b className="block text-xs">{l}</b><span className="text-xs text-slate-500">PNG atau JPG</span></div>
  <label className="px-3 py-2 rounded-xl bg-blue-50 text-blue-700 text-xs font-black cursor-pointer">Tukar<input type="file" accept="image/*" aria-label={'Tukar '+l} onChange={pick(k,max,type)} className="sr-only"/></label>
  {t[k]&&<button type="button" onClick={()=>set(k,'')} className="text-xs font-bold text-rose-700 cursor-pointer">Buang</button>}</div>;
 return <form onSubmit={e=>{e.preventDefault();simpan(t,'Disimpan. Semua cikgu akan nampak perubahan ini bila membuka web.')}} className="stagger space-y-4">
  <Title I={Lock} t="Tetapan Webmaster" s="Perubahan di sini dipaparkan kepada semua cikgu."><button type="button" onClick={()=>setOpen(false)} className="px-4 py-2 rounded-2xl border border-slate-300 text-xs font-black cursor-pointer">Kunci</button></Title>
  <div className={card+' p-4 md:p-5 space-y-3'}><h3 className="text-sm font-black">Identiti sekolah</h3>{image('logo','Logo sekolah',256,'image/png')}<div className="grid md:grid-cols-3 gap-3">{field('nama','Nama sekolah')}{field('kod','Kod sekolah')}{field('tahun','Tahun sesi')}</div></div>
  <div className={card+' p-4 md:p-5 space-y-3'}><h3 className="text-sm font-black">Banner halaman Utama</h3>{image('gambar','Gambar banner',1200,'image/jpeg')}{field('moto','Slogan')}{field('cogan','Kata-kata dalam petikan')}</div>
  <div className="flex flex-wrap gap-2"><button disabled={sibuk} className="px-6 py-3 rounded-2xl bg-blue-600 text-white text-sm font-black inline-flex items-center gap-2 cursor-pointer disabled:opacity-40"><Save className="w-4 h-4"/>{sibuk?'Menyimpan…':'Simpan'}</button>
   <button type="button" disabled={sibuk} onClick={()=>setT(DEF)} className="px-5 py-3 rounded-2xl border border-slate-300 text-sm font-black cursor-pointer">Isi semula nilai asal</button></div>
  {msg&&(msg.ok?<p role="status" className="pop text-xs font-bold text-emerald-700">✓ {msg.t}</p>:<Ralat>{msg.t}</Ralat>)}
 </form>}

/* ---------- log masuk ---------- */
let gsi;const muatGoogle=()=>gsi??=new Promise((ok,no)=>{if(window.google?.accounts)return ok();const s=document.createElement('script');s.src='https://accounts.google.com/gsi/client';s.async=true;s.onload=ok;s.onerror=()=>{gsi=null;no()};document.head.append(s)});
/** Butang Google sekolah: dipakai di halaman log masuk dan di dalam halaman penyelenggaraan. */
function ButangGoogle({onIn,ralat}){const ref=useRef(),[sibuk,setSibuk]=useState(false);
 useEffect(()=>{if(!sedia)return;let on=true;
  muatGoogle().then(()=>{if(!on||!ref.current)return;
   google.accounts.id.initialize({client_id:CLIENT_ID,hd:'sekolahtinta.edu.my',callback:async r=>{setSibuk(true);ralat('');try{const s=await api('masuk',{token:r.credential});setSesi(s.sesi);await onIn(s.mula)}catch(e){ralat(e.message);setSibuk(false)}}});
   google.accounts.id.renderButton(ref.current,{theme:'filled_blue',size:'large',shape:'pill',text:'signin_with',width:280,locale:'ms'})}).catch(()=>on&&ralat('Butang Google tidak dapat dimuatkan. Semak internet dan muat semula halaman.'));
  return()=>{on=false}},[]);
 return <div className="min-h-[44px] flex justify-center"><div ref={ref} className={sibuk?'hidden':''}/>{sibuk&&<p role="status" className="text-sm font-bold flex items-center gap-2"><RefreshCw className="w-4 h-4 animate-spin"/>Mengenal pasti cikgu…</p>}</div>}
function Masuk({onIn,nota}){const [err,setErr]=useState(nota||'');
 return <div data-sedia className="min-h-screen grid grid-rows-[38vh_1fr] md:grid-rows-1 md:grid-cols-[1.35fr_1fr] bg-white">
 <div className="relative overflow-hidden bg-[#082036] text-white"><div className="hero-foto absolute inset-0"><img src={CFG.gambar||banner} alt="" className="w-full h-full object-cover kenburns"/></div><div className="masuk-lapis absolute inset-0"/>
  <div className="stagger relative h-full flex flex-col justify-end p-6 md:p-14"><p className="text-sm md:text-lg font-semibold text-blue-100">{CFG.nama}</p><h1 className="tajuk text-[2.6rem] md:text-7xl leading-[.98] mt-1">Kokurikulum <span className="text-[#FFC928]">{CFG.tahun}</span></h1><p className="hidden md:block text-base text-white mt-5 max-w-[46ch]">{CFG.cogan}</p></div></div>
 <div className="stagger flex flex-col items-center md:justify-center text-center gap-5 px-6 py-8"><Logo besar/>
  <div><h2 className="text-xl text-slate-900">Log masuk cikgu</h2><p className="text-sm text-slate-600 mt-1">Guna emel sekolah. Tiada kata laluan baharu.</p></div>
  {sedia?<div className="text-blue-700"><ButangGoogle onIn={onIn} ralat={setErr}/></div>:<p className="text-xs font-bold text-amber-800 bg-amber-50 rounded-xl p-3">Sistem belum disambungkan. Isi API_URL dan CLIENT_ID dalam config.js.</p>}
  {err&&<Ralat>{err}</Ralat>}
  <p className="text-xs text-slate-500 max-w-[34ch]">Hanya emel @sekolahtinta.edu.my yang ada dalam senarai guru boleh masuk.</p></div></div>}

/* ---------- aplikasi ---------- */
function App(){const [d,setD]=useState(null),[nota,setNota]=useState(''),[mula,setMula]=useState(adaSesi()),[gagal,setGagal]=useState(''),[segar,setSegar]=useState(false);
 const [tab,setTab]=useState('utama'),[drawer,setDrawer]=useState(false),[bell,setBell]=useState(false),[pilih,setPilih]=useState({}),[draf,setDraf]=useState({});
 const [cfg,setCfgState]=useState(CFG),[admin,setAdmin]=useState(false),[bhg,setBhg]=useState('tetapan'),[terbuka,setTerbuka]=useState(!window.pembuka),[baik,setBaik]=useState('');
 const [notis,setNotis]=useState(false),[stNotis,setStNotis]=useState('');
 const [tutup,setTutup,warna,setWarna]=useSelenggara();
 const [drawerOn,drawerOut]=usePresence(drawer),[bellOn,bellOut]=usePresence(bell,200);
 CFG=cfg;
 const setCfg=v=>{const g=gabung(v);CFG=g;setCfgState(g);document.title='Kokurikulum '+g.tahun+' | '+g.nama;try{localStorage.setItem('pajsk-tetapan',JSON.stringify(g))}catch{}};
 const [segarD,setSegarD]=useState({}),masaD=useRef(0);
 const terima=(x,senyap)=>{if(!adaSesi())return;const f=()=>{setD(x);setMula(false);setGagal('');setSegarD({ok:true})};masaD.current=Date.now();simpanMula(x);senyap?f():vt(f)};
 const muat=async(awal,senyap)=>terima(awal?.guru?awal:await api('mula'),senyap===true);
 // Data lama dipaparkan, kehadiran dikunci sehingga data terkini sampai
 const semakSemula=async()=>{setSegarD({});try{await muat(null,true)}catch(e){if(e.kod!=='SESI')setSegarD({err:e.message});}};
 const cuba=()=>{setGagal('');const lama=mulaLama();if(lama?.guru){setD(lama);setMula(false);semakSemula();return}setMula(true);muat().catch(e=>{if(e.kod==='SELENGGARA')setMula(false);else if(e.kod!=='SESI')setGagal(e.message)})};
 const segarkan=async()=>{setSegar(true);try{await muat()}catch(e){if(e.kod!=='SESI')alertMsg(e.message)}finally{setSegar(false)}};
 const [toast,setToast]=useState('');const alertMsg=m=>{setToast(m);setTimeout(()=>setToast(''),5000)};
 const bersih=()=>{introSeen=false;setSesi(null);setD(null);setMula(false);setAdmin(false);setDraf({});setPilih({});setTab('utama');setBell(false);setDrawer(false)};
 useEffect(()=>{bilaTutup(()=>setTutup(true));bilaTamat(m=>{setNota(m);vt(bersih)});if(sedia)api('tetapan').then(setCfg).catch(()=>{});if(adaSesi()&&sedia)cuba();else setMula(false)},[]);
 // Selepas log masuk: minta pasang notifikasi jika peranti ini belum memasangnya
 const emelNotis=d?.notis?d.guru.emel:'';
 useEffect(()=>{setNotis(false);if(!emelNotis)return;let on=true;keadaan(emelNotis).then(x=>{if(!on)return;setStNotis(x);if(x==='hidup')segarkanNotis().catch(()=>{});else setNotis(true)});return()=>{on=false}},[emelNotis]);
 // Panduan keluar sekali bagi setiap halaman, selepas pembuka dan semua dialog ditutup
 const [pandu,setPandu]=useState(null),bolehPandu=!!d&&terbuka&&!d.serah&&!notis&&!drawer&&adaPanduan(tab)&&(tab!=='admin'||admin);
 useEffect(()=>{if(!bolehPandu||sudahPandu(d.guru.emel,tab)){setPandu(null);return}setPandu({tab})},[bolehPandu,tab]);
 // Sediakan senarai rujukan semasa cikgu masih di halaman Utama
 useEffect(()=>{window.pembuka?.then(()=>setTimeout(()=>setTerbuka(true),900))},[]); // dialog menunggu pembuka logo selesai
 const siapSedia=!!d?.direktori;useEffect(()=>{if(!siapSedia)return;const t=setTimeout(async()=>{try{const x=await ambil('direktori');if(x.senarai)isi('kokurikulum',undefined,{senarai:x.senarai});if(d.guru.rumah?.length)await ambil('rumahSukan',{rumah:d.guru.rumah[0]});if(d.guru.admin||d.guru.hrt){const {kelas}=await ambil('kelasKoko');if(kelas.length===1)await ambil('kelasKoko',{kelas:kelas[0]})}}catch{/* halaman itu akan mengambilnya sendiri */}},1500);return()=>clearTimeout(t)},[siapSedia]);
 useEffect(()=>{if(tab==='hadir'&&segarD.ok&&Date.now()-masaD.current>120000)semakSemula()},[tab]);
 const belumSimpan=Object.keys(draf).length>0;
 useEffect(()=>{if(!belumSimpan)return;const f=e=>e.preventDefault();addEventListener('beforeunload',f);return()=>removeEventListener('beforeunload',f)},[belumSimpan]);
 const go=t=>vt(()=>{setTab(t);setDrawer(false);setBell(false);window.scrollTo({top:0,behavior:'instant'})});
 const buka=(k,w)=>{setPilih({k:k.kategori+k.nama,w});go('hadir')};
 const keluar=()=>{api('keluar').catch(()=>{});window.google?.accounts?.id?.disableAutoSelect();setNota('');vt(bersih)};
 const masukPintu=async x=>{setDraf({});setPilih({});setTab('utama');setAdmin(false);await muat(x)};
 if(tutup&&!mula&&!d?.guru.admin)return <Selenggara warna={warna} logo={cfg.logo} google={ralat=><ButangGoogle ralat={ralat} onIn={masukPintu}/>} kata={async k=>{const s=await api('masukAdmin',{kataLaluan:k});setSesi(s.sesi);await masukPintu(s.mula)}}/>;
 if(mula)return <div data-sedia={gagal?"":undefined} className="min-h-screen bg-[#082036] text-white flex flex-col items-center justify-center gap-4 p-4"><div className="logo-hidup">{!gagal&&<><i/><i/></>}<Logo besar/></div>{gagal?<><Ralat>{gagal}</Ralat><button onClick={cuba} className="px-5 py-2.5 rounded-2xl bg-blue-600 text-sm font-black cursor-pointer">Cuba lagi</button></>:<p role="status" className="sr-only">Memuatkan data</p>}</div>;
 if(!d)return <Masuk onIn={muat} nota={nota}/>;
 const ubah=(k,w,f)=>setD(x=>({...x,kumpulan:x.kumpulan.map(g=>g.nama===k.nama&&g.kategori===k.kategori?{...g,murid:g.murid.map(m=>({...m,hadir:m.hadir.map((v,i)=>i===w-1?f(m):v)}))}:g)}));
 const lagi=tertunggak(d),next=akanDatang(d)[0],awal=d.guru.nama.split(/\s+/).map(w=>w[0]).join('').slice(0,2);
 const item=(id,l,I)=> <button key={id} aria-current={tab===id?'page':undefined} onClick={()=>go(id)} className={'sisi relative w-full flex items-center gap-3 px-3.5 py-2.5 rounded-2xl text-sm text-left cursor-pointer '+(tab===id?'text-slate-950 font-black':'text-slate-200 hover:bg-white/10 font-medium')}>{tab===id&&<span className="pill bg-[#FFC928]"/>}<I className="relative w-4 h-4"/><span className="relative">{l}</span></button>;
 const side=<div className="h-full w-72 bg-[#082036] text-white flex flex-col">
  <div className="p-5 border-b border-slate-800 flex items-center gap-3"><Logo/><div><div className="font-black text-sm uppercase">{CFG.nama}</div><div className="text-xs text-blue-300 font-bold ">{CFG.kod}</div></div></div>
  <nav data-tur="menu" className="p-3 space-y-1">{NAV.map(x=>item(...x))}{d.daftar&&(d.kumpulan.some(k=>!k.baca)||d.guru.hrt)&&item('daftar','Daftar Murid',UserPlus)}{d.guru.rumah?.length>0&&item('rumah','Rumah Sukan',Flag)}{d.kokurikulum&&item('koko','Senarai Kokurikulum',Layers)}{d.direktori&&item('direktori','Penasihat & Murid',BookUser)}</nav>
  <div className="mt-auto p-3 border-t border-slate-800 space-y-1">{d.guru.admin&&item('admin','Admin',Lock)}<button onClick={keluar} className="w-full flex items-center gap-3 px-3.5 py-2.5 rounded-2xl text-sm text-left text-slate-300 hover:bg-white/10 font-medium cursor-pointer"><LogOut className="w-4 h-4"/>Log keluar</button></div></div>;
 return <div data-sedia className="min-h-screen flex">
  <aside className="hidden lg:block sticky top-0 h-screen shrink-0">{side}</aside>
  {drawerOn&&<div className={(drawerOut?'closing ':'')+"fixed inset-0 z-50 flex lg:hidden"}><div className="scrim absolute inset-0 bg-slate-950/60 backdrop-blur-sm" onClick={()=>setDrawer(false)}/><div className="drawer relative h-full">{side}</div></div>}
  <div className="flex-1 min-w-0">
   <header className="vt-head sticky top-0 z-30 backdrop-blur-md bg-white/85 border-b border-slate-200/80 px-3.5 md:px-8 h-16 flex items-center gap-3">
    <button aria-label="Menu" onClick={()=>setDrawer(true)} className="lg:hidden p-2 rounded-xl border border-slate-200 cursor-pointer"><Menu className="w-5 h-5"/></button>
    <div className="mr-auto min-w-0"><div className="text-xs font-black uppercase text-slate-900 truncate">{d.guru.nama}</div><div className="text-[11px] font-bold text-slate-500 truncate">Sesi {CFG.tahun} • <span className="text-blue-600">{d.guru.admin?'Admin':d.guru.pengetua?'Pengetua':d.kumpulan.map(k=>k.nama).join(', ')||'Tiada kumpulan'}</span></div></div>
    <button aria-label="Muat semula data" disabled={segar} onClick={segarkan} className="p-2 rounded-2xl border border-slate-200 cursor-pointer"><RefreshCw className={'w-4 h-4 '+(segar?'animate-spin':'')}/></button>
    {adaPanduan(tab)&&<button data-tur="panduan" aria-label="Panduan halaman ini" title="Panduan halaman ini" onClick={()=>{setBell(false);setPandu({tab,paksa:true,n:Date.now()})}} className="p-2 rounded-2xl border border-slate-200 cursor-pointer"><CircleHelp className="w-4 h-4"/></button>}
    <button aria-label="Pemberitahuan" aria-expanded={bell} onClick={()=>setBell(!bell)} className="relative p-2 rounded-2xl border border-slate-200 cursor-pointer"><Bell className={'w-4 h-4 '+(lagi.length?'ring-bell':'')}/>{lagi.length>0&&<span className="dot absolute top-1 right-1 w-2 h-2 rounded-full bg-rose-500"/>}</button>
    <div aria-hidden="true" className="w-8 h-8 rounded-full bg-blue-600 text-white text-xs font-black flex items-center justify-center shrink-0">{awal}</div>
    {bellOn&&<div className={(bellOut?'closing ':'')+"pop absolute right-3 top-14 w-72 bg-white rounded-2xl shadow-xl border border-slate-200 p-3.5 text-xs space-y-1.5"}><b className="block">Pemberitahuan</b>{lagi.length>0&&<p className="text-rose-700 font-bold">{lagi.length} perjumpaan belum ditanda.</p>}{next&&<p className="text-slate-600">Seterusnya: {next.k.nama}, minggu {next.j.minggu}, {papar(next.j.tarikh)}{next.j.jenis==='R'?' (rumah sukan)':next.j.tempat?' di '+next.j.tempat:''}.</p>}{!lagi.length&&!next&&<p className="text-slate-600">Tiada pemberitahuan.</p>}{d.notis&&<ButangNotis st={stNotis} buka={()=>{setBell(false);setNotis(true)}}/>}</div>}
   </header>
   {d.serah&&terbuka&&<SerahMasuk key={d.serah.id+d.serah.peranan} s={d.serah} siap={async m=>{await muat();setBaik(m);setTimeout(()=>setBaik(''),6000)}}/>}
   {tutup&&<div className="bg-rose-700 text-white text-xs font-black text-center px-3 py-1.5">MOD PENYELENGGARAAN HIDUP: cikgu dan ibu bapa tidak boleh guna website.</div>}
   {d.mod==='UJIAN'&&<div className="bg-[#FFC928] text-slate-950 text-xs font-black text-center px-3 py-1.5">MOD UJIAN: tarikh akan datang boleh ditanda. Padam rekod ujian selepas mencuba.</div>}
   <main className="vt-page max-w-[1280px] mx-auto px-3.5 md:px-8 py-4 md:py-6 pb-28 md:pb-10">
    {tab==='utama'&&<Utama {...{d,buka,go}}/>}{tab==='takwim'&&<Takwim d={d}/>}{tab==='hadir'&&<Hadir {...{d,semak:{x:d,segar:!!segarD.ok,err:segarD.err,muat:semakSemula},pilih,setPilih,draf,setDraf,ubah,muat:segarkan}}/>}{tab==='rekod'&&<Rekod d={d}/>}{tab==='daftar'&&<DaftarMurid d={d} muat={segarkan}/>}{tab==='koko'&&<Koko/>}{tab==='direktori'&&<Direktori/>}{tab==='rumah'&&d.guru.rumah?.length>0&&<RumahSukan d={d} muat={segarkan}/>}{tab==='admin'&&d.guru.admin&&<div className="space-y-4">{admin&&d.jawatan&&<><Title t="Admin" s="Tetapan, pemegang jawatan dan peringatan kepada cikgu."/><Segmen label="Bahagian admin" isi={[['tetapan','Tetapan'],...(d.guruRasmi?[['guru','Guru']]:[]),['jawatan','Jawatan'],['peringatan','Peringatan']]} nilai={bhg} ubah={setBhg}/></>}{admin&&bhg==='guru'&&d.guruRasmi?<Guru kunci={()=>setAdmin(false)}/>:admin&&bhg==='jawatan'&&d.jawatan?<Jawatan kunci={()=>setAdmin(false)}/>:admin&&bhg==='peringatan'&&d.jawatan?<Peringatan kunci={()=>setAdmin(false)}/>:<><Admin cfg={cfg} setCfg={setCfg} open={admin} setOpen={setAdmin}/>{admin&&d.tukarMod&&<Mod mod={d.mod} siap={muat} kunci={()=>setAdmin(false)}/>}{admin&&<SuisSelenggara warna={warna} siapWarna={setWarna} hidup={tutup} siap={setTutup} kunci={()=>setAdmin(false)}/>}</>}</div>}
   </main></div>
  {pandu&&pandu.tab===tab&&<Panduan key={tab+(pandu.n||'')} d={d} tab={tab} paksa={pandu.paksa} tamat={()=>setPandu(null)}/>}
  {notis&&terbuka&&!d.serah&&<Notis kunci={d.notis} emel={d.guru.emel} st={stNotis} setSt={setStNotis} tutup={()=>setNotis(false)}/>}
  {baik&&<div role="status" className="pop fixed z-50 bottom-24 md:bottom-6 inset-x-4 md:left-auto md:w-96 rounded-2xl bg-emerald-700 text-white text-sm font-bold p-4 shadow-xl">✓ {baik}</div>}
  {toast&&<div className="fixed z-50 bottom-24 md:bottom-6 inset-x-4 md:left-auto md:w-96"><Ralat>{toast}</Ralat></div>}
  <nav aria-label="Navigasi" data-tur="menu" className="vt-bar md:hidden fixed bottom-0 inset-x-0 z-40 bg-white/95 backdrop-blur-md border-t border-slate-200 px-2 pt-1.5 pb-[max(6px,env(safe-area-inset-bottom))]"><div className="relative flex"><span aria-hidden="true" className="bawah-tanda" style={{transform:`translateX(${(NAV.findIndex(x=>x[0]===tab)+5)%5*100}%)`}}><i/></span>
   {[...NAV,['more','Lagi',Menu]].map(([id,l,I])=>{const on=tab===id||id==='more'&&!NAV.some(x=>x[0]===tab);return <button key={id} aria-current={tab===id?'page':undefined} onClick={()=>id==='more'?setDrawer(true):go(id)} className="flex-1 min-w-0 flex flex-col items-center gap-1 pt-1.5 pb-1 rounded-xl cursor-pointer"><I className={'w-5 h-5 transition-colors duration-300 '+(on?'text-white':'text-slate-500')}/><span className={'text-[11px] whitespace-nowrap transition-colors duration-300 '+(on?'font-bold text-blue-800':'font-medium text-slate-600')}>{id==='rekod'?'Rekod':l}</span></button>})}</div></nav>
 </div>}
pasangTinta();
createRoot(document.getElementById('root')).render(<App/>);
