// Ujian daftar murid dan rumah sukan. Jalankan: node ujian/daftar.cjs
const assert=require('assert'),buat=require('./tiruan.cjs'),{fail}=require('./rekod.cjs');
const f=structuredClone(fail),IB='19F_10i0rkYUtcHAyV4k0dAaYu9PTUt7XEq0QSo_XH1c',S='1iDoHZ-GSucI1XaThqFUZz-KFt1U-ieNiJMtEdhgWdY4',T='1-XYs2T8NJGxcAZDhicCbtZCvKW3WG4ho0nrXNw40cFE',L='1NMPBEuAscOzzsoc_UaHflJZyATlDOSGq3KwhZSH1cvA';
f[S].CATUR=structuredClone(f[S].BADMINTON).slice(0,4);f[S].BADMINTON[5][5]='/';f[S].CATUR.push(['','','','','SEKOLAH RENDAH']);
f[IB].MURID=[['ID MURID','NAMA PENUH','NO. KP / MYKID','KELAS','RUMAH SUKAN'],...[['T1','Murid Satu','4 MOTI','MERAH'],['T2','Murid Dua','Year 5 Leader','MERAH'],['T3','Murid Tiga','Year 4 Motivator',''],['T4','Murid Empat','Year 4 Author','BIRU'],['T5','Murid Lima','Form 1 Scholar','']].map(([a,b,c,d])=>[a,b,'150101-10-RAHSIA',c,d])];
const g=f[L].X;g[0].push('KETUA RUMAH SUKAN');g[1].push('');g[2].push('Merah');g[3].push('');g[2][4]='CATUR';
f[T].X.push(['1','8-Jan-2027','RUMAH SUKAN MERAH','PERJUMPAAN','HALL'],['1','8-Jan-2027','RUMAH SUKAN BIRU','PERJUMPAAN','FOYER'],['2','15-Jan-2027','SUKAN DAN PERMAINAN','CATUR','LAB'],['3','29-Jan-2027','RUMAH SUKAN MERAH','PRE EVENT 1','DEWAN']);
class D extends Date{constructor(...a){super(...(a.length?a:['2027-01-10T00:00:00Z']))}static now(){return Date.parse('2027-01-10T00:00:00Z')}}
const G=buat(f,{ADMIN_EMEL:'admin@x',CLIENT_ID:'c',ADMIN_PASSWORD:'z'},{Date:D});G.pasang();G.gunaRasmi();for(const n of ['admin','p','b'])G.cache.set('sesi:'+n,n+'@x');
const ok=(a,d,s)=>{const r=G.panggil(a,d,s);assert(r.ok,a+': '+r.mesej+G.ralat.join());return r.data},gagal=(re,a,d,s)=>{const r=G.panggil(a,d,s);assert(!r.ok&&re.test(r.mesej),a+JSON.stringify(r)+G.ralat.join())};
const C={kategori:'Sukan & Permainan',kumpulan:'CATUR'},tab=n=>G.buku.get(S).s.find(x=>x.n===n).d;
// akses
for(const a of ['senaraiDaftar','daftarMurid','buangMurid']){gagal(/tiada akses/,a,{...C,id:['T5']},'b');gagal(/tiada akses/,a,{...C,kumpulan:'BADMINTON',id:['T5']},'p');gagal(/bukan ketua/,a,{kategori:'Rumah Sukan',kumpulan:'BIRU',id:['T5']},'p');gagal(/Sesi/,a,C,'')}
gagal(/bukan ketua/,'rumahSukan',{rumah:'MERAH'},'b');gagal(/bukan ketua/,'simpanRumah',{rumah:'BIRU',minggu:1,rekod:[{id:'T4',hadir:true}]},'p');gagal(/bukan ketua/,'rumahSukan',{rumah:'UNGU'},'admin');
assert.deepEqual(ok('mula',{},'p').guru.rumah,['MERAH']);assert.equal(ok('mula',{},'admin').guru.rumah.length,4);
// senarai: tiada No. KP, kumpulan sedia ada ditunjuk
let r=ok('senaraiDaftar',C,'p').murid;assert(!JSON.stringify(r).includes('RAHSIA'));assert.deepEqual(r.map(m=>[m.id,m.kelas,m.kumpulan]),[['T1','4 MOTI','BADMINTON'],['T2','5 LEADER',''],['T3','4 MOTIVATOR','BADMINTON'],['T4','4 AUTHOR',''],['T5','FORM 1 SCHOLAR','']]);
// daftar: baris kosong diisi, lajur PERINGKAT kekal, tiada berganda
gagal(/sudah berada dalam BADMINTON/,'daftarMurid',{...C,id:['T2','T1']},'p');assert.equal(tab('CATUR')[4][1],'');gagal(/tiada dalam senarai/,'daftarMurid',{...C,id:['T99']},'p');gagal(/Pilih murid/,'daftarMurid',{...C,id:[]},'p');gagal(/Pilih murid/,'daftarMurid',{...C,id:[1]},'p');
assert.equal(ok('daftarMurid',{...C,id:['T2','t4','T2']},'p').didaftar,2);assert.deepEqual(tab('CATUR').slice(4).map(x=>x.slice(1,5)),[['T2','MURID DUA','5 LEADER','SEKOLAH RENDAH'],['T4','MURID EMPAT','4 AUTHOR']]);
gagal(/sudah berada dalam CATUR/,'daftarMurid',{...C,id:['T2']},'p');assert.equal(ok('mula',{},'p').kumpulan.find(k=>k.nama==='CATUR').murid.length,2);
// buang: hanya jika belum ada kehadiran; baris itu diguna semula
gagal(/tiada dalam CATUR/,'buangMurid',{...C,id:['T1']},'p');gagal(/rekod kehadiran/,'buangMurid',{...C,kumpulan:'BADMINTON',id:['T3']},'admin');ok('buangMurid',{...C,id:['T2']},'p');ok('daftarMurid',{...C,id:['T5']},'p');assert.equal(tab('CATUR')[4][1],'T5');ok('buangMurid',{...C,id:['T5']},'p');ok('daftarMurid',{...C,id:['T2']},'p');
// rumah sukan
ok('daftarMurid',{kategori:'Rumah Sukan',kumpulan:'MERAH',id:['T5']},'p');gagal(/sudah berada dalam BIRU/,'daftarMurid',{kategori:'Rumah Sukan',kumpulan:'MERAH',id:['T4']},'p');
r=ok('rumahSukan',{rumah:'MERAH'},'p');assert.deepEqual(r.minggu.map(m=>[m.minggu,m.tempat]),[[1,'HALL'],[3,'DEWAN']]);assert.deepEqual(r.murid.map(m=>[m.id,m.sukan]),[['T1','BADMINTON'],['T2','CATUR'],['T5','']]);
const R={rumah:'MERAH',minggu:1,rekod:[{id:'T1',hadir:true},{id:'T2',hadir:false}]};
gagal(/bukan minggu/,'simpanRumah',{...R,minggu:2},'p');gagal(/belum berlaku/,'simpanRumah',{...R,minggu:3},'p');gagal(/Tanda semua/,'simpanRumah',{...R,rekod:[{id:'T1'}]},'p');gagal(/berubah/,'simpanRumah',{...R,rekod:[{id:'T1',hadir:true},{id:'T4',hadir:true}]},'p');gagal(/berubah/,'simpanRumah',{...R,rekod:[{id:'T5',hadir:true}]},'p');assert.equal(tab('BADMINTON')[4][5]||'','');
assert.equal(ok('simpanRumah',R,'p').murid,2);assert.equal(tab('BADMINTON')[4][5],'/');assert.equal(tab('CATUR')[4][5],'X');assert.match(String(tab('BADMINTON')[4][17]),/COUNTIF/);
// ---------- ikut kelas ----------
gagal(/hanya untuk HRT/,'kelasKoko',{},'b');gagal(/hanya untuk HRT/,'simpanKoko',{ubah:[{id:'T1',kategori:'Rumah Sukan',kumpulan:''}]},'b');
G.buku.get(L).s[0].d[0][7]='KELAS HRT';G.buku.get(L).s[0].d[3][7]='FORM 1 SCHOLAR, 5 Leader';
assert.deepEqual(ok('kelasKoko',{},'b').kelas,['5 LEADER','FORM 1 SCHOLAR']);assert.equal(ok('kelasKoko',{},'admin').kelas.length,5);gagal(/tiada akses/,'kelasKoko',{kelas:'4 MOTI'},'b');
r=ok('kelasKoko',{kelas:'5 LEADER'},'b');assert(!JSON.stringify(r).includes('RAHSIA'));assert.deepEqual(r.pilihan['Sukan & Permainan'],['BADMINTON','CATUR']);assert.deepEqual(r.murid.map(m=>[m.id,m.koko['Sukan & Permainan'],m.koko['Rumah Sukan'],m.kunci]),[['T2','CATUR','MERAH',['Sukan & Permainan']]]);
const uk=(...v)=>({ubah:v.map(([id,kategori,kumpulan])=>({id,kategori,kumpulan}))}),UB='Unit Beruniform',SP='Sukan & Permainan',KP='Kelab & Persatuan';
gagal(/tiada akses/,'simpanKoko',uk(['T4',KP,'KELAB MEDIA']),'b');gagal(/sudah ada kehadiran/,'simpanKoko',uk(['T5',KP,'KELAB MEDIA'],['T2',SP,'BADMINTON']),'b');gagal(/tidak dikenali/,'simpanKoko',uk(['T5',SP,'RAGBI']),'b');gagal(/tidak dikenali/,'simpanKoko',uk(['T5','constructor','x']),'b');gagal(/tidak dikenali/,'simpanKoko',uk(['T5','Rumah Sukan','UNGU']),'b');gagal(/tidak sah/,'simpanKoko',uk(['T5',SP,'CATUR'],['T5',SP,'BADMINTON']),'b');gagal(/tidak sah/,'simpanKoko',{ubah:[null]},'b');gagal(/Tiada perubahan/,'simpanKoko',{ubah:[]},'b');
const di=(id)=>ok('kelasKoko',{kelas:'FORM 1 SCHOLAR'},'b').murid.find(m=>m.id===id).koko;assert.equal(di('T5')[KP],''); // tiada separuh simpan
ok('simpanKoko',uk(['T5',UB,'BSMM'],['T5',SP,'CATUR'],['T5',KP,'KELAB MEDIA'],['T5','Rumah Sukan','HIJAU']),'b');assert.deepEqual(di('T5'),{[UB]:'BSMM',[SP]:'CATUR',[KP]:'KELAB MEDIA','Rumah Sukan':'HIJAU'});
ok('simpanKoko',uk(['T5',SP,'BADMINTON'],['T5',KP,''],['T5','Rumah Sukan','']),'b');assert.deepEqual(di('T5'),{[UB]:'BSMM',[SP]:'BADMINTON',[KP]:'','Rumah Sukan':''});assert(!tab('CATUR').some(x=>x[1]==='T5'));assert.equal(tab('BADMINTON').filter(x=>x[1]==='T5').length,1);
assert.deepEqual(G.ralat,[]);console.log('Daftar dan rumah sukan: semua ujian lulus');
