import {useState,useEffect,useLayoutEffect,useRef} from 'react';
import {createPortal} from 'react-dom';

/* Panduan langkah demi langkah. [sasaran, tajuk, ayat, syarat?]. Langkah yang sasarannya tiada pada skrin dilangkau sendiri. */
const t=n=>`[data-tur="${n}"]`,l=n=>`[aria-label="${n}"]`,urus=d=>d.guru.admin,biasa=d=>!d.guru.pengetua;
const LANGKAH={
 utama:{nama:'Halaman Utama',langkah:[
  [t('menu'),'Menu utama',d=>innerWidth<768?'Tekan di sini untuk bertukar halaman. "Lagi" membuka menu yang lain.':'Tekan di sini untuk bertukar halaman.'],
  ['.angka-kotak','Ringkasan anda',d=>d.guru.pengetua||d.guru.admin?'Bilangan murid dan kumpulan di seluruh sekolah.':'Bilangan murid dan kumpulan di bawah anda.'],
  [t('dekat'),'Perjumpaan terdekat','Tarikh, minggu dan tempat perjumpaan seterusnya. Tekan butang ini untuk terus ke kehadiran.'],
  [t('belum'),'Jangan terlepas','Perjumpaan yang belum ditanda kehadirannya disenaraikan di sini.',biasa],
  [l('Pemberitahuan'),'Notifikasi telefon','Tekan loceng untuk memasang notifikasi. Telefon anda berbunyi 2 hari sebelum dan pada hari aktiviti.'],
  [t('panduan'),'Panduan ini','Lupa caranya? Tekan butang ini di mana-mana halaman untuk melihat panduannya semula.']]},
 takwim:{nama:'Takwim',langkah:[
  [l('Kategori takwim'),'Pilih kategori','Setiap kategori ada 12 minggu perjumpaan.'],
  [t('petak'),'Warna petak','Biru ialah minggu ini. Kelabu sudah selesai. Garis putus-putus ialah minggu seterusnya.']]},
 hadir:{nama:'Kehadiran',langkah:[
  [l('Pilih kumpulan'),'Pilih kumpulan','Tukar kumpulan di sini jika anda ada lebih daripada satu.'],
  [l('Pilih minggu'),'Pilih minggu','Minggu yang sudah siap ditanda berwarna hijau.'],
  [t('semua'),'Cara cepat','Tanda semua murid hadir dahulu, kemudian ubah yang tidak hadir sahaja.',biasa],
  ['.tanda','Tanda seorang','Tekan untuk menukar antara Hadir dan Tidak Hadir.',biasa],
  [t('simpan'),'Wajib tekan Simpan','Kehadiran belum direkodkan selagi butang ini tidak ditekan.',biasa]]},
 rekod:{nama:'Rekod PAJSK',langkah:[
  [l('Bahagian rekod'),'Bahagian rekod',d=>urus(d)?'Masukkan rekod, luluskan hantaran cikgu, dan semak sijil ibu bapa.':d.guru.pengetua?'Lihat status hantaran, rekod setiap murid dan laporan PDF.':'Masukkan rekod baharu, atau lihat status hantaran anda.'],
  [t('kategori-rekod'),'Pilih kumpulan dahulu','Rekod masuk di bawah kategori dan kumpulan yang dipilih.'],
  [t('templat'),'Muat turun templat','Isi nama murid dan pencapaian dalam fail Excel ini.'],
  [t('naik'),'Muat naik fail','Sistem menyemak nama dan kelas, dan memberitahu jika ada yang salah.'],
  [t('hantar'),'Hantar untuk kelulusan','Selepas dihantar, Koordinator Koko akan menyemak. Lihat keputusannya di bahagian Status.']]},
 daftar:{nama:'Daftar Murid',langkah:[
  [l('Cara daftar'),'Dua cara mendaftar','Ikut kelas untuk HRT. Ikut kumpulan untuk cikgu penasihat.'],
  [t('kelas'),'Pilih kelas','Semua murid kelas itu akan keluar di bawah.'],
  [t('murid'),'Pilih unit, sukan dan kelab','Setiap murid perlu ketiga-tiganya. Kotak kuning bermaksud belum dipilih.'],
  [t('simpan'),'Simpan sekali sahaja','Semua pilihan ditulis terus ke Google Sheet.']]},
 rumah:{nama:'Rumah Sukan',langkah:[
  [t('rumah'),'Pilih rumah','Ahli dan cikgu setiap rumah berbeza.'],
  [l('Minggu rumah sukan'),'Pilih minggu','Hanya minggu rumah sukan dipaparkan di sini.'],
  [t('semua'),'Tanda semua hadir','Kemudian ubah murid yang tidak hadir sahaja.'],
  [t('simpan'),'Wajib tekan Simpan','Kehadiran masuk ke rekod sukan setiap murid.']]},
 koko:{nama:'Senarai Kokurikulum',langkah:[
  [t('kategori'),'Tekan satu kategori','Anda akan nampak semua kumpulan dan bilangan muridnya. Tekan kumpulan untuk melihat nama murid.']]},
 direktori:{nama:'Penasihat & Murid',langkah:[
  [l('Senarai'),'Dua senarai','Guru penasihat setiap kumpulan, dan semua murid Tahun 4 ke atas.'],
  [l('Senarai')+' button:last-of-type','Cari murid','Buka senarai murid untuk mencari ikut nama atau kelas.']]},
 admin:{nama:'Admin',langkah:[
  [l('Bahagian admin'),'Bahagian admin','Tetapan untuk logo dan mod sistem. Guru untuk cikgu keluar masuk. Jawatan untuk serah tugas. Peringatan untuk melihat emel yang sudah dihantar.']]},
};
const nampak=s=>[...document.querySelectorAll(s)].find(e=>{const r=e.getBoundingClientRect();return r.width>8&&r.height>8&&getComputedStyle(e).visibility!=='hidden'});
export const adaPanduan=tab=>!!LANGKAH[tab];
const K=emel=>'koku-panduan:'+emel;
const baca=emel=>{try{return JSON.parse(localStorage.getItem(K(emel))||'{}')||{}}catch{return {}}};
export const sudahPandu=(emel,tab)=>!!baca(emel)[tab];
const catat=(emel,tab)=>{try{localStorage.setItem(K(emel),JSON.stringify({...baca(emel),[tab]:1}))}catch{/* tanpa simpanan: panduan keluar semula */}};

/** paksa = cikgu menekan butang Panduan. Tanpa itu, panduan keluar sekali sahaja bagi setiap halaman. */
export default function Panduan({d,tab,paksa,tamat}){const [senarai,setSenarai]=useState(null),[i,setI]=useState(0),[k,setK]=useState(null),kad=useRef(),pilih=useRef();
 // Tunggu sehingga halaman siap dimuatkan
 useEffect(()=>{let on=true,n=0;const lihat=()=>{if(!on)return;const sibuk=document.querySelector('main .rangka');if(sibuk&&n++<40)return setTimeout(lihat,250);
   const v=(LANGKAH[tab]?.langkah||[]).filter(x=>(!x[3]||x[3](d))&&nampak(x[0]));if(!v.length)return tamat();setSenarai(v)};const j=setTimeout(lihat,paksa?80:900);return()=>{on=false;clearTimeout(j)}},[]);
 const x=senarai?.[i];
 useLayoutEffect(()=>{if(!senarai)return;const r=document.getElementById('root'),dulu=document.activeElement;r.inert=true;r.style.paddingBottom='60vh'/* halaman pendek pun boleh ditatal */;return()=>{r.inert=false;r.style.paddingBottom='';dulu?.focus?.({preventScroll:true})}},[senarai]);
 useLayoutEffect(()=>{if(!x)return;let id,akhir='';const e=nampak(x[0]);if(!e){lanjut();return}
  const muat=(innerHeight-e.getBoundingClientRect().height)/2>=(kad.current?.offsetHeight||260)+36;
  // Di tengah jika kad muat; jika tidak, di bawah kepala halaman supaya kad muat di bawahnya
  e.scrollIntoView({block:muat?'center':'start',behavior:'instant'});if(!muat)scrollBy({top:-84,behavior:'instant'});
  const ukur=()=>{const s=nampak(x[0]);if(s){const r=s.getBoundingClientRect(),W=innerWidth,H=innerHeight,h=kad.current?.offsetHeight||230,p=8;
    let a=Math.max(6,r.top-p),z=Math.min(H-6,r.bottom+p);const kiri=Math.max(6,r.left-p),kanan=Math.min(W-6,r.right+p);
    // Sasaran tinggi: serlahkan bahagian atasnya supaya kad masih muat
    if(H-z<h+26&&a<h+26)z=Math.max(a+60,Math.min(z,H-h-30));const bawah=H-z>=h+26,lebar=Math.min(400,W-24),cx=(kiri+kanan)/2,x0=Math.max(12,Math.min(W-lebar-12,cx-lebar/2));
    const m={a,kiri,w:kanan-kiri,h:z-a,bawah,x0,lebar,y:bawah?z+20:Math.max(8,a-h-20),anak:Math.max(24,Math.min(lebar-24,cx-x0))},teks=JSON.stringify(m);if(teks!==akhir){akhir=teks;setK(m)}}id=requestAnimationFrame(ukur)};ukur();return()=>cancelAnimationFrame(id)},[x]);
 useEffect(()=>{if(k)pilih.current?.focus({preventScroll:true})},[i,!!k]);
 const tutup=()=>{catat(d.guru.emel,tab);tamat()},lanjut=()=>i+1<(senarai?.length||0)?setI(i+1):tutup();
 useEffect(()=>{if(!senarai)return;const f=e=>{if(e.key==='Escape')tutup();else if(e.key==='ArrowRight')lanjut();else if(e.key==='ArrowLeft'&&i)setI(i-1)};addEventListener('keydown',f);return()=>removeEventListener('keydown',f)});
 if(!x||!k)return null;const n=senarai.length,ayat=typeof x[2]==='function'?x[2](d):x[2];
 return createPortal(<div className="pandu"><div className="pandu-lubang" aria-hidden="true" style={{transform:`translate(${k.kiri}px,${k.a}px)`,width:k.w,height:k.h}}><span className={k.kiri<20?'dalam':''}>{i+1}</span></div>
  <div ref={kad} role="dialog" aria-modal="true" aria-labelledby="pandu-t" aria-describedby="pandu-a" className="pandu-kad" style={{width:k.lebar,transform:`translate(${k.x0}px,${k.y}px)`}}>
   <i aria-hidden="true" className={'pandu-anak '+(k.bawah?'atas':'bawah')} style={{left:k.anak}}/>
   <div className="pandu-kepala"><b>{LANGKAH[tab].nama}</b><span>{i+1} / {n}</span></div>
   <div key={i} className="pandu-isi"><h2 id="pandu-t" className="text-xl">{x[1]}</h2><p id="pandu-a" aria-live="polite" className="text-base leading-relaxed text-slate-700 mt-1.5">{ayat}</p></div>
   <div className="px-5 pb-5"><div aria-hidden="true" className="flex gap-1.5 mb-4">{senarai.map((_,j)=><span key={j} className={'pandu-titik '+(j===i?'on':'')}/>)}</div>
    <div className="flex items-center justify-between gap-2">{i+1<n?<button type="button" onClick={tutup} className="px-2 py-3 text-sm font-bold text-slate-600 cursor-pointer">Langkau</button>:i>0?<button type="button" onClick={()=>setI(i-1)} className="px-2 py-3 text-sm font-bold text-slate-600 cursor-pointer">Kembali</button>:<span/>}<button ref={pilih} type="button" onClick={lanjut} className="px-7 py-3 rounded-2xl bg-blue-600 text-white text-sm font-black cursor-pointer">{i+1<n?'Seterusnya':'Faham'}</button></div></div></div></div>,document.body)}
