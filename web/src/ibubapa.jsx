import {useState,useEffect} from 'react';
import {ChevronDown,Check,RefreshCw,AlertTriangle,ExternalLink} from 'lucide-react';
import {api} from './api.js';
import {card,papar,Kosong,Ralat} from './bantu.jsx';
import {Dok,Pil,Label,inp} from './rekod.jsx';
import {Segmen,Muat,useData,Semak} from './gerak.jsx';

const JENIS={'Penglibatan 1':'Peserta atau atlet','Penglibatan 2':'Jawatankuasa, teknikal, persembahan','Penglibatan 3':'Penyokong atau kumpulan sorak'};
const TEMPAT={'Tempat Pertama':'Johan','Tempat Kedua':'Naib Johan','Tempat Ketiga':'Tempat ketiga','Tempat Keempat':'Tempat keempat','Tempat Kelima':'Tempat kelima','Penyertaan Sahaja':'Penyertaan sahaja'};
const Pilih=({t,v,set,opsyen,nama=x=>x,kosong})=> <Label t={t}><select value={v} onChange={e=>set(e.target.value)} className={inp}>{(kosong||!v)&&<option value="">Pilih</option>}{opsyen.map(x=><option key={x} value={x}>{nama(x)}</option>)}</select></Label>;

function Sijil({r,x,siap}){const tunggu=r.status==='MENUNGGU',a=r.andaian;
 const [buka,setBuka]=useState(false),[sibuk,setSibuk]=useState(''),[err,setErr]=useState(''),[tolak,setTolak]=useState(false),[catatan,setCatatan]=useState('');
 // Mula dengan bacaan dokumen jika ada, kemudian tuntutan ibu bapa
 const [p,setP]=useState({kategori:r.kategori,peringkat:a?.peringkat||r.peringkat,jenis:a?.jenis||r.jenis,pencapaian:a?.pencapaian||r.pencapaian,dikira:a?a.dikira:true});
 const set=k=>v=>setP({...p,[k]:v}),j=x.jadual[p.peringkat],penglibatan=j&&p.jenis?p.dikira?j.p[x.jenis.indexOf(p.jenis)]:0:null,pencapaian=j&&p.pencapaian?j.c[x.tempat.indexOf(p.pencapaian)]||0:null;
 const kurang=!p.kategori?'Pilih kategori.':penglibatan===null||pencapaian===null?'Lengkapkan peringkat, penglibatan dan pencapaian.':'';
 const hantar=async lulus=>{setSibuk(lulus?'lulus':'tolak');setErr('');try{const h=await api('putusIbuBapa',{id:r.id,lulus,catatan,...(lulus?p:{})});await siap(r.nama+(lulus?' diluluskan.':' ditolak.')+({dihantar:' Emel sudah dihantar kepada ibu bapa.',gagal:' Emel kepada ibu bapa GAGAL dihantar, sila maklumkan sendiri.',tiada:' Tiada emel ibu bapa untuk dimaklumkan.'}[h.emel]||''))}catch(e){setErr(e.message);setSibuk('')}};
 return <div className={card+' p-4 md:p-5 space-y-3'}>
  <button type="button" aria-expanded={buka} onClick={()=>setBuka(!buka)} className="w-full flex items-start gap-3 text-left cursor-pointer"><div className="flex-1 min-w-0"><b className="text-sm">{r.nama}</b><div className="text-xs text-slate-500">{[r.kelas,r.program,r.masa&&'dihantar '+papar(r.masa)].filter(Boolean).join(' · ')}</div></div>{tunggu&&a?.amaran.length>0&&<span className="text-xs font-black text-amber-800 inline-flex items-center gap-1 mt-1"><AlertTriangle className="w-3.5 h-3.5" aria-label="Amaran"/>{a.amaran.length}</span>}<Pil s={r.status}/><ChevronDown className={'w-4 h-4 mt-1 transition-transform '+(buka?'rotate-180':'')}/></button>
  {buka&&<><p className="text-xs text-slate-600">{[r.tarikh&&papar(r.tarikh),r.penganjur,r.penghantar&&'dihantar oleh '+r.penghantar,r.emelIbuBapa].filter(Boolean).join(' · ')}</p>
   <p className="text-xs text-slate-600"><b>{tunggu?'Tuntutan ibu bapa':'Direkodkan'}:</b> {[r.peringkat,JENIS[r.jenis],TEMPAT[r.pencapaian]].filter(Boolean).join(' · ')||'tidak dinyatakan'}{r.keterangan&&'. '+r.keterangan}</p>
   {r.dokumen.length?<div className="space-y-2"><Dok v={r.dokumen} murid={r.nama} aksi="dokumenIbuBapa"/><div className="flex flex-wrap gap-4">{r.dokumen.map(d=><a key={d.jenis} href={'https://drive.google.com/file/d/'+d.id+'/view'} target="_blank" rel="noopener noreferrer" className="text-xs font-bold text-blue-600 inline-flex items-center gap-1"><ExternalLink className="w-3 h-3"/>{d.jenis} di Drive</a>)}</div></div>:<p className="text-xs font-bold text-amber-800">Tiada dokumen dilampirkan.</p>}
   {a&&tunggu&&<div className="rounded-2xl bg-slate-50 border border-slate-200 p-3 space-y-2 text-xs text-slate-700"><b className="block">Bacaan automatik dokumen</b>{a.ringkasan&&<p>{a.ringkasan}</p>}{a.amaran.length>0&&<ul className="space-y-1 text-amber-900 font-bold">{a.amaran.map(t=><li key={t}>⚠️ {t}</li>)}</ul>}{a.sebab.length>0&&<ul className="list-disc pl-4 text-slate-600">{a.sebab.map(t=><li key={t}>{t}</li>)}</ul>}<p className="text-xs text-slate-500">Bacaan ini mungkin silap. Buka sijil dan surat sebelum meluluskan.</p></div>}
   {tunggu?<>
    {!tolak&&<><div className="grid md:grid-cols-2 gap-3"><Pilih t="Kategori" v={p.kategori} set={set('kategori')} opsyen={x.kategori} kosong/><Pilih t="Peringkat" v={p.peringkat} set={set('peringkat')} opsyen={Object.keys(x.jadual)}/><Pilih t="Penglibatan" v={p.jenis} set={set('jenis')} opsyen={x.jenis} nama={v=>JENIS[v]}/><Pilih t="Pencapaian" v={p.pencapaian} set={set('pencapaian')} opsyen={x.tempat} nama={v=>TEMPAT[v]}/></div>
     <label className="flex items-center gap-2 text-xs font-semibold text-slate-700 cursor-pointer"><input type="checkbox" checked={p.dikira} onChange={e=>set('dikira')(e.target.checked)} className="w-4 h-4"/>Surat menyatakan penglibatan dikira untuk PAJSK</label>
     <div className="grid grid-cols-2 gap-3 text-center">{[['Markah penglibatan',penglibatan],['Markah pencapaian',pencapaian]].map(([t,n])=><div key={t} className="rounded-2xl bg-blue-50 p-3"><div className="text-xs font-bold text-blue-800">{t}</div><div className="text-2xl font-black text-blue-950">{n??'–'}</div></div>)}</div></>}
    <Label t={tolak?'Sebab ditolak (ibu bapa akan nampak)':'Catatan kepada ibu bapa (jika ada)'}><input value={catatan} maxLength={300} onChange={e=>setCatatan(e.target.value)} className={inp}/></Label>
    {err&&<Ralat>{err}</Ralat>}
    <div className="flex flex-wrap gap-2">{tolak?<><button type="button" disabled={!!sibuk||!catatan.trim()} onClick={()=>hantar(false)} className="px-4 py-2.5 rounded-2xl bg-rose-600 text-white text-xs font-black cursor-pointer disabled:opacity-40">{sibuk?'Menyimpan…':'Sahkan tolak'}</button><button type="button" disabled={!!sibuk} onClick={()=>setTolak(false)} className="px-4 py-2.5 rounded-2xl border border-slate-300 text-xs font-black cursor-pointer">Batal</button></>
     :<><button type="button" disabled={!!sibuk||!!kurang} onClick={()=>hantar(true)} className="px-4 py-2.5 rounded-2xl bg-emerald-600 text-white text-xs font-black inline-flex items-center gap-2 cursor-pointer disabled:opacity-40"><Check className="w-4 h-4"/>{sibuk?'Menyimpan…':'Lulus'}</button><button type="button" disabled={!!sibuk} onClick={()=>setTolak(true)} className="px-4 py-2.5 rounded-2xl border border-rose-300 text-rose-700 text-xs font-black cursor-pointer">Tolak</button>{kurang&&<span className="self-center text-xs font-bold text-slate-500">{kurang}</span>}</>}</div></>
   :<p className="text-xs text-slate-600">{r.status==='LULUS'&&<><b>{r.kategori}</b> · penglibatan {r.skorPenglibatan||0}, pencapaian {r.skor||0}. </>}{r.catatan&&'Catatan: '+r.catatan+'. '}Disemak oleh {r.penyemak||'–'}{r.masaSemak&&', '+papar(r.masaSemak)}.{r.emelDihantar&&' Emel: '+r.emelDihantar.toLowerCase()+'.'}</p>}</>}
 </div>}
export default function IbuBapa({setTunggu,segar}){const g=useData('ibuBapa'),{x}=g,[s,setS]=useState('MENUNGGU'),[err,setErr]=useState(''),[msg,setMsg]=useState(''),[sibuk,setSibuk]=useState(false);
 const muat=async()=>{setSibuk(true);setErr('');try{const d=await g.muat(true);setTunggu(d.senarai.filter(r=>r.status==='MENUNGGU').length)}catch(e){setErr(e.message)}finally{setSibuk(false)}};
 useEffect(()=>{if(g.segar)setTunggu(x.senarai.filter(r=>r.status==='MENUNGGU').length)},[g.segar]);
 const siap=async m=>{setMsg(m);await muat();segar()};
 const v=x?.senarai.filter(r=>r.status===s).reverse();
 return <div className="space-y-3"><div className="flex gap-2 items-center"><Segmen gelap label="Status sijil" isi={[['MENUNGGU','Menunggu'],['LULUS','Lulus'],['DITOLAK','Ditolak']]} nilai={s} ubah={x=>{setS(x);setMsg('')}}/><button aria-label="Muat semula sijil ibu bapa" disabled={sibuk} onClick={muat} className="ml-auto p-2 rounded-2xl border border-slate-200 bg-white cursor-pointer"><RefreshCw className={'w-4 h-4 '+(sibuk?'animate-spin':'')}/></button></div>
  {msg&&<div role="status" className="pop rounded-2xl bg-emerald-50 border border-emerald-300 text-emerald-800 text-xs font-bold p-3">✓ {msg}</div>}
  {(err||!x&&g.err)&&<Ralat>{err||g.err}</Ralat>}{!err&&<Semak d={g}/>}
  {!x?!g.err&&<Muat>Memuatkan sijil ibu bapa…</Muat>:v.length?v.map(r=><Sijil key={r.id+r.status} {...{r,x,siap}}/>):<Kosong>{s==='MENUNGGU'?'Tiada sijil ibu bapa yang menunggu.':'Belum ada.'}</Kosong>}</div>}
