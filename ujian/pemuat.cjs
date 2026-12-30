// Ujian kemas kini automatik. Jalankan: node ujian/pemuat.cjs
const assert=require('assert'),fs=require('fs'),buat=require('./tiruan.cjs'),{fail}=require('./rekod.cjs');
const asal=fs.readFileSync(__dirname+'/../apps-script/Kod.gs','utf8'),f=structuredClone(fail),RS='1SbzECr_Wxs4NuajJ2S3Nm7702mPiMrv6usM7wb_0mwo';f[RS]['SEMUA MURID'].push(['MURID SATU','4 MOTI','MERAH']);
// setiap servis Google dalam Kod.gs mesti disebut dalam Pemuat.gs, kalau tidak kebenarannya hilang
{const pem=fs.readFileSync(__dirname+'/../apps-script/Pemuat.gs','utf8');for(const n of new Set(asal.match(/\b[A-Z][A-Za-z]+(?:App|Service)\.[a-z]\w*/g).map(x=>x.split('.')[0])))assert(pem.includes(n+'.'),'kebenaran '+n);
 for(const n of asal.match(/newTrigger\('(\w+)'\)/g).map(x=>x.split("'")[1]))assert(pem.includes('function '+n+'('),n)}
let kod=asal,status=200;const tg=[],emel=[],props={ADMIN_EMEL:'admin@x',CLIENT_ID:'c',ADMIN_PASSWORD:'z',TELEGRAM_TOKEN:'t:1',TELEGRAM_CHAT:'9'};
const opt={fail:'Pemuat.gs',github:u=>{assert(u.endsWith('/KOKURIKULUM-RASMI/main/apps-script/Kod.gs'));return {getResponseCode:()=>status,getContentText:()=>kod}},telegram:(u,o)=>{tg.push(JSON.parse(o.payload).text);return {getContentText:()=>'{"ok":true,"result":{}}'}},emel:o=>emel.push(o)};
const jumlah=G=>JSON.stringify([...G.buku].map(([i,b])=>[i,b.s.map(x=>[x.n,x.d])])),lahir=(asalBuku)=>{const G=buat(f,props,opt);if(asalBuku){G.buku.clear();for(const x of asalBuku.buku)G.buku.set(...x)}G.cache.set('sesi:admin','admin@x');return G},versi=G=>JSON.parse(G.doGet()).versi;
let G=lahir();assert.equal(versi(G),'');
// pasang: tiada tulisan ke sheet semasa ujian kod
const dulu=jumlah(G);G.pasangAuto();G.pasangAuto();assert.equal(jumlah(G),dulu);assert.equal(G.picu.length,1);assert.equal(G.picu[0].minit,10);const v1=versi(G);assert.match(v1,/^[0-9a-f]{10}$/);G.pasang();
assert(Object.values(props).every(x=>x.length<=9000));
// setiap permintaan ialah proses baharu: kod dibaca dari simpanan, bukan GitHub
status=500;G=lahir(G);let r=G.panggil('mula',{},'admin');assert(r.ok,r.mesej+G.ralat);assert.equal(r.data.guru.admin,true);status=200;
// fungsi editor dan picu
G.cubaPeringatan&&0;G.pasangPeringatan();assert.deepEqual(G.picu.map(t=>t.getHandlerFunction()),['hantarPeringatan']);for(const n of ['hantarPeringatan','semak','gunaRasmi','pasangTelegram','cubaPeringatan','hentiPeringatan','pasangSukan','gunaUjian','semakTelegram','pasang'])assert.equal(typeof G[n],'function');G.gunaRasmi();assert.equal(props.MOD,'RASMI');
// kod baharu dipasang sendiri
kod=asal.replace("sistem: 'PAJSK 2027'","sistem: 'BAHARU'").replace('return { murid: d.rekod.length };','return { murid: d.rekod.length, x: 1 };')+'\n// ÿ ✅ aksara khas\n';G=lahir(G);G.semakKemasKini();const v2=versi(G);assert.notEqual(v2,v1);G=lahir(G);assert(G.panggil('mula',{},'admin').ok);G.semakKemasKini();assert.equal(versi(G),v2);
// kod rosak, tidak lengkap, gagal ujian atau GitHub tergendala: kod lama kekal, admin dimaklumkan sekali
const cuba=(k,s=200)=>{kod=k;status=s;G=lahir(G);G.semakKemasKini();assert.equal(versi(G),v2);assert(lahir(G).panggil('mula',{},'admin').ok)};
cuba(asal+'\n}}}');cuba('<html>');assert.equal(tg.length,0);cuba(asal.replace('function ujiKod_() {','function ujiKod_() { return false;'));assert.equal(tg.length,1);assert.match(tg[0],/gagal/);cuba(asal,404);cuba(asal.replace('function doPost(','function lain('));assert.equal(tg.length,1);assert.equal(props.KOD_GAGAL,'5');
// kembali kepada kod lama yang baik (revert) dibenarkan
kod=asal;G=lahir(G);G.semakKemasKini();assert.equal(versi(G),v1);assert.equal(props.KOD_GAGAL,undefined);
// simpanan rosak: dipulihkan dari GitHub
const a=JSON.parse(props.KOD_AKTIF);props['KOD_'+a.ruang+'1']='x'+props['KOD_'+a.ruang+'1'].slice(1);G=lahir(G);r=G.panggil('mula',{},'admin');assert(r.ok,r.mesej+G.ralat);G.semakKemasKini();G=lahir(G);status=500;assert(G.panggil('mula',{},'admin').ok);
console.log('Pemuat: semua ujian lulus');
