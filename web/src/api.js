const cfg=window.PAJSK_CONFIG||{};
export const sedia=!!(cfg.API_URL&&cfg.CLIENT_ID);
export const CLIENT_ID=cfg.CLIENT_ID,API_URL=cfg.API_URL;
// Senarai rujukan diingati dalam memori sahaja (hilang bila tab ditutup atau log keluar)
const ingat=new Map();
let sesi=null;try{sesi=sessionStorage.getItem('pajsk-sesi')}catch{}
let tamat=()=>{};
export const bilaTamat=f=>{tamat=f};
export const adaSesi=()=>!!sesi;
export const setSesi=s=>{sesi=s;ingat.clear();try{s?sessionStorage.setItem('pajsk-sesi',s):sessionStorage.removeItem('pajsk-sesi')}catch{}};
export async function api(aksi,data={}){
 let j;
 // text/plain mengelakkan semakan CORS yang tidak disokong Apps Script
 try{const r=await fetch(cfg.API_URL,{method:'POST',headers:{'Content-Type':'text/plain;charset=utf-8'},body:JSON.stringify({aksi,sesi,data})});j=await r.json()}
 catch{const e=new Error('Tidak dapat hubungi sistem. Semak internet dan cuba lagi.');e.kod='RANGKAIAN';throw e}
 if(j.ok)return j.data;
 const e=new Error(j.mesej);e.kod=j.kod;if(j.kod==='SESI'){setSesi(null);if(aksi!=='masuk')tamat(j.mesej)}throw e;
}

/** Untuk paparan sahaja, bukan untuk halaman yang menyimpan data: tunjuk salinan terakhir dahulu, kemudian segarkan. */
export function ambil(aksi,data){const k=aksi+JSON.stringify(data||{}),x=ingat.get(k)||{};ingat.set(k,x);
 x.jalan??=api(aksi,data).then(v=>{x.v=v;return v}).finally(()=>{x.jalan=null});return {ada:x.v,baru:x.jalan}}
