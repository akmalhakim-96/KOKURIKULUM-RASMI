const cfg=window.PAJSK_CONFIG||{};
export const sedia=!!(cfg.API_URL&&cfg.CLIENT_ID);
export const CLIENT_ID=cfg.CLIENT_ID,API_URL=cfg.API_URL;
// Senarai rujukan diingati dalam memori sahaja (hilang bila tab ditutup atau log keluar)
const ingat=new Map();
const TULIS=/^(simpan|padam|daftar|buang|tambah|putus|hantar$|tukar)/;let versi=0;
let sesi=null;try{sesi=sessionStorage.getItem('pajsk-sesi')}catch{}
let tamat=()=>{},tutup=()=>{};
export const bilaTutup=f=>{tutup=f};
export const bilaTamat=f=>{tamat=f};
export const adaSesi=()=>!!sesi;
export const setSesi=s=>{sesi=s;ingat.clear();try{if(!s)sessionStorage.removeItem('pajsk-mula');s?sessionStorage.setItem('pajsk-sesi',s):sessionStorage.removeItem('pajsk-sesi')}catch{}};
export async function api(aksi,data={}){
 let j;
 // text/plain mengelakkan semakan CORS yang tidak disokong Apps Script
 try{const r=await fetch(cfg.API_URL,{method:'POST',headers:{'Content-Type':'text/plain;charset=utf-8'},body:JSON.stringify({aksi,sesi,data})});j=await r.json()}
 catch{const e=new Error('Tidak dapat hubungi sistem. Semak internet dan cuba lagi.');e.kod='RANGKAIAN';throw e}
 if(TULIS.test(aksi))versi++;
 if(j.ok)return j.data;
 const e=new Error(j.mesej);e.kod=j.kod;if(j.kod==='SELENGGARA')tutup();if(j.kod==='SESI'){setSesi(null);if(aksi!=='masuk')tamat(j.mesej)}throw e;
}

/* Salinan terakhir setiap senarai. Halaman menunjukkannya serta-merta; api tetap dipanggil untuk data terkini. */
const kunci=(aksi,data)=>aksi+JSON.stringify(data||{});
export const lihat=(aksi,data)=>ingat.get(kunci(aksi,data))?.v;
export const isi=(aksi,data,v)=>{const k=kunci(aksi,data),x=ingat.get(k)||{};x.v=v;ingat.set(k,x)};
/** Permintaan yang sama dikongsi, kecuali jika ada data disimpan selepas ia dihantar (paksa atau versi berubah). */
export function ambil(aksi,data,paksa){const k=kunci(aksi,data),x=ingat.get(k)||{};ingat.set(k,x);
 if(!x.jalan||paksa||x.versi!==versi){const n=x.n=(x.n||0)+1;x.versi=versi;x.jalan=api(aksi,data).then(v=>{if(x.n===n)x.v=v;return v}).finally(()=>{if(x.n===n)x.jalan=null})}
 return x.jalan}
/** Data halaman utama disimpan selagi tab ini terbuka, supaya muat semula tidak bermula dari kosong. */
export const mulaLama=()=>{try{return JSON.parse(sessionStorage.getItem('pajsk-mula')||'null')}catch{return null}};
export const simpanMula=d=>{try{sessionStorage.setItem('pajsk-mula',JSON.stringify(d))}catch{}};
