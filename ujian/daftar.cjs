// Ujian daftar murid dan rumah sukan. Jalankan: node ujian/daftar.cjs
const assert=require('assert'),buat=require('./tiruan.cjs'),{fail}=require('./rekod.cjs');
const f=structuredClone(fail),IB='19F_10i0rkYUtcHAyV4k0dAaYu9PTUt7XEq0QSo_XH1c',S='1iDoHZ-GSucI1XaThqFUZz-KFt1U-ieNiJMtEdhgWdY4',T='1-XYs2T8NJGxcAZDhicCbtZCvKW3WG4ho0nrXNw40cFE',L='1NMPBEuAscOzzsoc_UaHflJZyATlDOSGq3KwhZSH1cvA';
f[S].CATUR=structuredClone(f[S].BADMINTON).slice(0,4);f[S].BADMINTON[5][5]='/';f[S].CATUR.push(['','','','','SEKOLAH RENDAH']);
const RS='1SbzECr_Wxs4NuajJ2S3Nm7702mPiMrv6usM7wb_0mwo',N1='MURIDSATU',N2='MURIDDUA',N3='MURIDTIGA',N4='ALIABU',N5='MURIDLIMA';
f[IB].MURID=[['ID MURID','NAMA PENUH','NO. KP / MYKID','KELAS'],...[['T1','Murid Satu'],['T2','Murid Dua'],['T3','Murid Tiga'],['T4','Ali Bin Abu']].map(([a,b])=>[a,b,'150101-10-RAHSIA','Year 3 LAMA'])];
f[RS]={'SEMUA MURID':[['NO','NAMA','KELAS (2027)','KATEGORI','JANTINA','RUMAH 2026','RUMAH 2027','CATATAN'],...[['MURID SATU','4 MOTI','MERAH'],['MURID DUA','5 LEADER','MERAH'],['MURID TIGA','4 MOTIVATOR',''],['ALI B ABU','4 AUTHOR','BIRU'],['MURID LIMA','1 SCHOLAR','MERAH'],['ADIK SATU','1 READER','MERAH'],['ADIK LT','LT','MERAH'],['ADIK TIGA','3 ENGINEER','BIRU']].map(([a,b,c],i)=>[i+1,a,b,b==='1 SCHOLAR'?'Secondary (Kategori D)':'Y3-4 (Kategori B)','','HIJAU',c,''])],
 'GURU RUMAH SUKAN 2027':[['','x'],['','','','','','RUMAH','KETUA'],['','','','','','BIRU (SAPPHIRE)','Sir Lain'],['','','','','','MERAH (RUBY)','Cikgu  P'],['','MERAH (RUBY)'],['NO','NAMA','JAWATAN (COMMITTEE HARI SUKAN)'],['1','Cikgu P'],['2','Sir Lain','Ketua Pengadil Lorong'],['3',''],['','Jumlah guru:','2'],['','BIRU (SAPPHIRE)'],['NO','NAMA','JAWATAN'],['1','Sir Bapa','KETUA/LOGISTIK']]};const asalRS=JSON.stringify(f[RS]);
const g=f[L].X;g[2][4]='CATUR';
f[T].X.push(['1','8-Jan-2027','RUMAH SUKAN MERAH','PERJUMPAAN','HALL'],['1','8-Jan-2027','RUMAH SUKAN BIRU','PERJUMPAAN','FOYER'],['2','15-Jan-2027','SUKAN DAN PERMAINAN','CATUR','LAB'],['3','29-Jan-2027','RUMAH SUKAN MERAH','PRE EVENT 1','DEWAN']);
class D extends Date{constructor(...a){super(...(a.length?a:['2027-01-10T00:00:00Z']))}static now(){return Date.parse('2027-01-10T00:00:00Z')}}
const G=buat(f,{ADMIN_EMEL:'admin@x',CLIENT_ID:'c',ADMIN_PASSWORD:'z'},{Date:D});G.pasang();G.gunaRasmi();for(const n of ['admin','p','b'])G.cache.set('sesi:'+n,n+'@x');
const ok=(a,d,s)=>{const r=G.panggil(a,d,s);assert(r.ok,a+': '+r.mesej+G.ralat.join());return r.data},gagal=(re,a,d,s)=>{const r=G.panggil(a,d,s);assert(!r.ok&&re.test(r.mesej),a+JSON.stringify(r)+G.ralat.join())};
const segar=()=>{for(const k of ['induk5','guru4','dir:n','murid:n'])G.cache.delete(k)};
const C={kategori:'Sukan & Permainan',kumpulan:'CATUR'},tab=n=>G.buku.get(S).s.find(x=>x.n===n).d;
// akses
for(const a of ['senaraiDaftar','daftarMurid','buangMurid']){gagal(/tiada akses/,a,{...C,id:[N5]},'b');gagal(/tiada akses/,a,{...C,kumpulan:'BADMINTON',id:[N5]},'p');gagal(/tidak dikenali/,a,{kategori:'Rumah Sukan',kumpulan:'MERAH',id:[N5]},'admin');gagal(/Sesi/,a,C,'')}
gagal(/bukan ketua/,'rumahSukan',{rumah:'MERAH'},'b');gagal(/bukan ketua/,'simpanRumah',{rumah:'BIRU',minggu:1,rekod:[{id:N4,hadir:true}]},'p');gagal(/bukan ketua/,'rumahSukan',{rumah:'UNGU'},'admin');
assert.deepEqual(ok('mula',{},'p').guru.rumah,['MERAH']);assert.equal(ok('mula',{},'admin').guru.rumah.length,4);
// senarai: tiada No. KP, kumpulan sedia ada ditunjuk
let r=ok('senaraiDaftar',C,'p').murid;assert(!JSON.stringify(r).includes('RAHSIA'));assert.deepEqual(r.map(m=>[m.id,m.kelas,m.kumpulan]),[[N1,'4 MOTI','BADMINTON'],[N2,'5 LEADER',''],[N3,'4 MOTIVATOR','BADMINTON'],[N4,'4 AUTHOR',''],[N5,'1 SCHOLAR','']]);
// daftar: baris kosong diisi, lajur PERINGKAT kekal, tiada berganda
gagal(/sudah berada dalam BADMINTON/,'daftarMurid',{...C,id:[N2,N1]},'p');assert.equal(tab('CATUR')[4][1],'');gagal(/tiada dalam senarai/,'daftarMurid',{...C,id:['T99']},'p');gagal(/Pilih murid/,'daftarMurid',{...C,id:[]},'p');gagal(/Pilih murid/,'daftarMurid',{...C,id:[1]},'p');
assert.equal(ok('daftarMurid',{...C,id:[N2,N4,N2]},'p').didaftar,2);assert.deepEqual(tab('CATUR').slice(4).map(x=>[1,2,3,4].map(i=>x[i]||'')),[['','MURID DUA','5 LEADER','SEKOLAH RENDAH'],['','ALI B ABU','4 AUTHOR','SEKOLAH RENDAH']]);
gagal(/sudah berada dalam CATUR/,'daftarMurid',{...C,id:[N2]},'p');assert.equal(ok('mula',{},'p').kumpulan.find(k=>k.nama==='CATUR').murid.length,2);
// buang: hanya jika belum ada kehadiran; baris itu diguna semula
gagal(/tiada dalam CATUR/,'buangMurid',{...C,id:[N1]},'p');gagal(/rekod kehadiran/,'buangMurid',{...C,kumpulan:'BADMINTON',id:[N3]},'admin');ok('buangMurid',{...C,id:[N2]},'p');ok('daftarMurid',{...C,id:[N5]},'p');assert.deepEqual(tab('CATUR')[4].slice(1,5),['','MURID LIMA','1 SCHOLAR','SEKOLAH MENENGAH']);ok('buangMurid',{...C,id:[N5]},'p');ok('daftarMurid',{...C,id:[N2]},'p');
// rumah sukan
r=ok('rumahSukan',{rumah:'MERAH'},'p');assert.deepEqual(r.minggu.map(m=>[m.minggu,m.tempat]),[[1,'HALL'],[3,'DEWAN']]);assert.deepEqual(r.murid.map(m=>[m.id,m.sukan]),[[N1,'BADMINTON'],[N2,'CATUR'],[N5,'']]);
const R={rumah:'MERAH',minggu:1,rekod:[{id:N1,hadir:true},{id:N2,hadir:false}]};
gagal(/bukan minggu/,'simpanRumah',{...R,minggu:2},'p');gagal(/belum berlaku/,'simpanRumah',{...R,minggu:3},'p');gagal(/Tanda semua/,'simpanRumah',{...R,rekod:[{id:N1}]},'p');gagal(/berubah/,'simpanRumah',{...R,rekod:[{id:N1,hadir:true},{id:N4,hadir:true}]},'p');gagal(/berubah/,'simpanRumah',{...R,rekod:[{id:N1,hadir:true},{id:N1,hadir:false}]},'p');assert.equal(tab('BADMINTON')[4][5]||'','');
assert.equal(ok('simpanRumah',R,'p').murid,2);assert.equal(tab('BADMINTON')[4][5],'/');assert.equal(tab('CATUR')[4][5],'X');assert.match(String(tab('BADMINTON')[4][17]),/COUNTIF/);
// murid tanpa sukan: disimpan dahulu, masuk ke tab sukan bila didaftarkan, dan ikut bila bertukar sukan
{const H={rumah:'MERAH',minggu:1,rekod:[{id:N1,hadir:true},{id:N2,hadir:false},{id:N5,hadir:true}]},hd=()=>ok('rumahSukan',{rumah:'MERAH'},'p').murid.find(m=>m.id===N5).hadir[0];
 assert.equal(hd(),null);assert.equal(ok('simpanRumah',H,'p').murid,3);assert.equal(hd(),true);const di=n=>tab(n).find(x=>x[2]==='MURID LIMA');
 ok('daftarMurid',{...C,id:[N5]},'p');assert.equal(di('CATUR')[5],'/');assert.match(String(di('CATUR')[17]),/COUNTIF/);
 ok('buangMurid',{...C,id:[N5]},'p');assert.equal(di('CATUR'),undefined);assert(!tab('CATUR').slice(4).some(x=>x&&!x[2]&&x[5]));
 ok('daftarMurid',{...C,kumpulan:'BADMINTON',id:[N5]},'admin');assert.equal(di('BADMINTON')[5],'/');ok('buangMurid',{...C,kumpulan:'BADMINTON',id:[N5]},'admin');assert.equal(hd(),true);
 // baris lain tidak terkesan
 assert.equal(tab('BADMINTON').find(x=>x[2]==='MURID TIGA')[5],'/');}
// tab rumah: murid baharu terus masuk, dan tab menentukan rumah
{const rs=G.buku.get(RS),tb=rs.insertSheet('BIRU');tb.d=[['','BIRU 2027'],[],['NO.','NAMA','KELAS (2027)','JANTINA'],[1,'ALI BIN ABU','4 AUTHOR','L'],[2,'MURID BAHARU','4 AUTHOR','L'],[3,'MURID MENENGAH BAHARU','1 SCHOLAR','L'],[4,'ADIK BAHARU','2 MAKER','P'],[5,'MURID TIGA','4 MOTIVATOR','L']];segar();
 const b=ok('rumahSukan',{rumah:'BIRU'},'admin').murid.map(m=>[m.nama,m.kelas]);assert.deepEqual(b,[['MURID TIGA','4 MOTIVATOR'],['ALI B ABU','4 AUTHOR'],['MURID BAHARU','4 AUTHOR'],['MURID MENENGAH BAHARU','1 SCHOLAR']]);rs.s.pop();segar();}
tab('CATUR').find(x=>x[2]==='MURID DUA')[6]='/'; // minggu biasa: mengunci sukan
// ---------- ikut kelas ----------
gagal(/hanya untuk HRT/,'kelasKoko',{},'b');gagal(/hanya untuk HRT/,'simpanKoko',{ubah:[{id:N1,kategori:'Unit Beruniform',kumpulan:''}]},'b');
G.buku.get(L).s[0].d[0][6]='KELAS HRT';G.buku.get(L).s[0].d[3][6]='FORM 1 SCHOLAR, 5 Leader';segar();
assert.deepEqual(ok('kelasKoko',{},'b').kelas,['1 SCHOLAR','5 LEADER']);assert.equal(ok('kelasKoko',{},'admin').kelas.length,5);gagal(/tiada akses/,'kelasKoko',{kelas:'4 MOTI'},'b');
segar();
r=ok('kelasKoko',{kelas:'5 LEADER'},'b');assert(!JSON.stringify(r).includes('RAHSIA'));assert.deepEqual(r.pilihan['Sukan & Permainan'],['BADMINTON','CATUR']);assert.deepEqual(r.murid.map(m=>[m.id,m.koko['Sukan & Permainan'],m.rumah,m.kunci]),[[N2,'CATUR','MERAH',['Sukan & Permainan']]]);
const uk=(...v)=>({ubah:v.map(([id,kategori,kumpulan])=>({id,kategori,kumpulan}))}),UB='Unit Beruniform',SP='Sukan & Permainan',KP='Kelab & Persatuan';
gagal(/tiada akses/,'simpanKoko',uk([N4,KP,'KELAB MEDIA']),'b');gagal(/sudah ada kehadiran/,'simpanKoko',uk([N5,KP,'KELAB MEDIA'],[N2,SP,'BADMINTON']),'b');gagal(/tidak dikenali/,'simpanKoko',uk([N5,SP,'RAGBI']),'b');gagal(/tidak dikenali/,'simpanKoko',uk([N5,'constructor','x']),'b');gagal(/tidak dikenali/,'simpanKoko',uk([N5,'Rumah Sukan','BIRU']),'b');gagal(/tidak sah/,'simpanKoko',uk([N5,SP,'CATUR'],[N5,SP,'BADMINTON']),'b');gagal(/tidak sah/,'simpanKoko',{ubah:[null]},'b');gagal(/Tiada perubahan/,'simpanKoko',{ubah:[]},'b');
const di=(id)=>ok('kelasKoko',{kelas:'1 SCHOLAR'},'b').murid.find(m=>m.id===id).koko;assert.equal(di(N5)[KP],''); // tiada separuh simpan
ok('simpanKoko',uk([N5,UB,'BSMM'],[N5,SP,'CATUR'],[N5,KP,'KELAB MEDIA']),'b');assert.deepEqual(di(N5),{[UB]:'BSMM',[SP]:'CATUR',[KP]:'KELAB MEDIA'});
ok('simpanKoko',uk([N5,SP,'BADMINTON'],[N5,KP,'']),'b');assert.deepEqual(di(N5),{[UB]:'BSMM',[SP]:'BADMINTON',[KP]:''});assert(!tab('CATUR').some(x=>x[2]==='MURID LIMA'));assert.equal(tab('BADMINTON').filter(x=>x[2]==='MURID LIMA').length,1);
// ---------- murid tambahan ----------
const TM=(nama,o={},s='b')=>['tambahMurid',{nama,kelas:'1 SCHOLAR',...o},s];
gagal(/tiada akses/,...TM('BUDAK BARU BIN ALI',{kelas:'4 MOTI'}));G.cache.set('sesi:c','c@x');G.buku.get(L).s[0].d.push(['9','CIKGU C','c@x','BSMM','','','']);/* guru baharu terus boleh masuk tanpa menunggu 2 minit */gagal(/hanya untuk HRT/,...TM('BUDAK BARU BIN ALI',{},'c'));
for(const n of ['','ALI','A B','NAMA 123',null])gagal(/nama penuh/,...TM(n));gagal(/sudah ada dalam kelas 5 LEADER.*bertukar kelas/,...TM('Murid Dua'));gagal(/tiada akses/,...TM('BUDAK BARU BIN ALI',{kelas:'3 ENGINEER'},'admin'));
assert.equal(ok(...TM(' budak  baru bin ali ')).nama,'BUDAK BARU BIN ALI');gagal(/sudah ada dalam kelas 1 SCHOLAR/,...TM('BUDAK BARU B ALI'));
const NB='BUDAKBARUALI',cariB=()=>ok('kelasKoko',{kelas:'1 SCHOLAR'},'b').murid.find(m=>m.id===NB);assert.deepEqual([cariB().tambahan,cariB().rumah],[true,'']);
ok('simpanKoko',uk([NB,SP,'CATUR']),'b');assert(tab('CATUR').some(x=>!x[1]&&x[2]==='BUDAK BARU BIN ALI'&&x[3]==='1 SCHOLAR'&&x[4]==='SEKOLAH MENENGAH'));gagal(/Kosongkan unit/,'buangTambahan',{id:NB},'b');gagal(/tidak boleh dibuang/,'buangTambahan',{id:N5},'b');
ok('simpanKoko',uk([NB,SP,'']),'b');ok('buangTambahan',{id:NB},'b');assert.equal(cariB(),undefined);
// kemudian muncul dalam sheet Hari Sukan: satu sahaja, guna data Hari Sukan
ok(...TM('BUDAK BARU BIN ALI'));G.buku.get(RS).s[0].d.push([9,'BUDAK BARU BIN ALI','1 SCHOLAR','Secondary (Kategori D)','','','HIJAU','']);segar();assert.deepEqual([cariB().tambahan,cariB().rumah],[false,'HIJAU']);G.buku.get(RS).s[0].d.pop();
assert.deepEqual(ok('rumahSukan',{rumah:'MERAH'},'p').guru,[{nama:'Cikgu P',ketua:true},{nama:'Sir Lain',ketua:false}]);assert.deepEqual(ok('rumahSukan',{rumah:'BIRU'},'admin').guru,[{nama:'Sir Bapa',ketua:true}]);assert.deepEqual(ok('rumahSukan',{rumah:'HIJAU'},'admin').guru,[]);
// ---------- senarai kokurikulum ----------
{gagal(/Sesi/,'kokurikulum',{},'');const s=ok('kokurikulum',{},'b').senarai;assert.equal(s.length,5);assert.equal(s.find(x=>x.kumpulan==='BADMINTON').bil,tab('BADMINTON').slice(4).filter(x=>x&&x[2]).length);assert.equal(s.find(x=>x.kumpulan==='KELAB MEDIA').kategori,'Kelab & Persatuan');
 const B={kategori:'Sukan & Permainan',kumpulan:'BADMINTON'},a=ok('kokurikulum',B,'admin'),t=ok('kokurikulum',B,'b');assert.equal(a.kehadiran,true);assert.equal(a.murid[0].hadir.length,12);assert.equal(t.kehadiran,false);assert(t.murid.length===a.murid.length&&t.murid.every(m=>m.hadir===null)&&!t.minggu.length);assert.equal(ok('kokurikulum',C,'p').kehadiran,true);assert(!JSON.stringify(a).includes('"T1"'));
 gagal(/tidak dikenali/,'kokurikulum',{...B,kumpulan:'X'},'b');gagal(/tidak dikenali/,'kokurikulum',{kategori:'constructor',kumpulan:'X'},'b');}
// ---------- nama dan kelas sahaja, tiada ID ----------
{const rs=G.buku.get(RS).s[0].d,n=rs.length;rs.push([20,'SITI BINTI ALI','4 AUTHOR','Y3-4 (Kategori B)','','','BIRU',''],[21,'SITI BT ALI','5 LEADER','Y5-6 (Kategori C)','','','HIJAU','']);segar();
 const S1='SITIALI',S2='SITIALI5LEADER',k=(id,kelas)=>ok('kelasKoko',{kelas},'admin').murid.find(m=>m.id===id).koko[SP];
 // dua murid senama dalam kelas berbeza tidak bercampur
 ok('simpanKoko',uk([S1,SP,'CATUR']),'admin');assert.deepEqual([k(S1,'4 AUTHOR'),k(S2,'5 LEADER')],['CATUR','']);ok('simpanKoko',uk([S2,SP,'BADMINTON']),'admin');assert.deepEqual([k(S1,'4 AUTHOR'),k(S2,'5 LEADER')],['CATUR','BADMINTON']);
 const kn=G.kenal_();assert.deepEqual([kn('siti bte. ali','Year 4 Author'),kn('SITI ALI','5 LEADER'),kn('Ali Bin Abu','kelas lama')],[S1,S2,N4]);assert.notEqual(kn('SITI ALI','6 PIONEER'),S1);
 ok('simpanKoko',uk([S1,SP,''],[S2,SP,'']),'admin');rs.length=n;segar();
 // sheet tanpa lajur ID MURID pun boleh
 const d=tab('CATUR'),asal=structuredClone(d);d.forEach(x=>x&&x.splice(1,1));ok('buangMurid',{...C,id:[N4]},'p');ok('daftarMurid',{...C,id:[N4]},'p');assert(d.some(x=>x&&x[1]==='ALI B ABU'&&x[2]==='4 AUTHOR'));ok('buangMurid',{...C,id:[N4]},'p');assert(!d.some(x=>x&&x[1]==='ALI B ABU'));d.length=0;d.push(...asal);}
// ---------- simpanan dan mod ----------
{ok('direktori',{},'p');const bil=()=>ok('kokurikulum',{},'p').senarai.find(x=>x.kumpulan==='CATUR').bil,b0=bil();
 tab('CATUR').push(['','','NAMA DITAIP','4 AUTHOR']);assert.equal(bil(),b0);G.tiapMasa_();const b1=bil();tab('CATUR').pop();segar(); // picu menyegarkan (6 pagi hingga 10 malam)
 assert.equal(b1,b0+1);assert.equal(bil(),b0);
 const bd=()=>ok('direktori',{},'p').murid.find(m=>m.nama==='MURID LIMA').koko['Sukan & Permainan'];assert.equal(bd(),'BADMINTON');ok('buangMurid',{...C,kumpulan:'BADMINTON',id:[N5]},'admin');assert.equal(bd(),undefined);ok('daftarMurid',{...C,kumpulan:'BADMINTON',id:[N5]},'admin');assert.equal(bd(),'BADMINTON'); // web: serta-merta
 gagal(/kata laluan/,'tukarMod',{mod:'UJIAN'},'admin');gagal(/kata laluan/,'tukarMod',{mod:'UJIAN'},'p');ok('admin',{kataLaluan:'z'},'admin');gagal(/tidak sah/,'tukarMod',{mod:'x'},'admin');ok('tukarMod',{mod:'UJIAN'},'admin');assert.equal(ok('mula',{},'p').mod,'UJIAN');ok('tukarMod',{mod:'RASMI'},'admin');assert.equal(ok('mula',{},'p').mod,'RASMI');}
// ---------- direktori ----------
{const g=G.buku.get(L).s[0].d;g[0][7]='NAMA PENUH GURU';g[0][8]='JAWATAN / PERANAN';g[3][7]='CIKGU B BINTI C';g[3][8]='KETUA BULAN SABIT MERAH MALAYSIA';segar();gagal(/Sesi/,'direktori',{},'');const x=ok('direktori',{},'p'),b=x.penasihat.find(y=>y.kumpulan==='BSMM').guru;
 assert.deepEqual(b,[{nama:'CIKGU B',penuh:'CIKGU B BINTI C',ketua:true},{nama:'CIKGU C',penuh:'',ketua:false}]);assert.equal(x.penasihat.length,5);assert.equal(x.murid.length,ok('senaraiDaftar',C,'p').murid.length);
 const m=x.murid.find(y=>y.nama==='MURID SATU');assert.deepEqual([m.kelas,m.rumah,m.koko],['4 MOTI','MERAH',{'Unit Beruniform':'PENGAKAP MUDA','Sukan & Permainan':'BADMINTON'}]);const t=JSON.stringify(x);for(const n of ['@x','RAHSIA','"T1"','hadir','skor'])assert(!t.includes(n),n)}
assert.equal(JSON.stringify(Object.fromEntries(G.buku.get(RS).s.map(x=>[x.n,x.d]))),asalRS); // sheet Hari Sukan tidak disentuh
assert.deepEqual(G.ralat.filter(x=>!/^(Class list|Data guru|Nama penasihat)/.test(x)),[]);console.log('Daftar dan rumah sukan: semua ujian lulus');
