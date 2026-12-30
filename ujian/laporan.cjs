// Ujian laporan kelas. Jalankan: node ujian/laporan.cjs
const assert=require('assert'),buat=require('./tiruan.cjs'),{fail}=require('./rekod.cjs');
const f=structuredClone(fail),IB='19F_10i0rkYUtcHAyV4k0dAaYu9PTUt7XEq0QSo_XH1c',U='12LzWySWQpxm0UENpwhAVO3DY1t7a6DzyGnXo09dtSWM',L='1NMPBEuAscOzzsoc_UaHflJZyATlDOSGq3KwhZSH1cvA';
const g=f[L].X;g[0].push('KELAS HRT');g[1].push('');g[2].push('');g[3].push('Year 4 Motivator');
for(let i=5;i<17;i++)f[U]['PENGAKAP MUDA'][4][i]='/';
// nama kelas berbeza: dipadan ikut nama dan kelas
f[IB].PENCAPAIAN=[['ID BUKTI','SUMBER','STATUS SEMAKAN','NAMA PROGRAM','NAMA MURID','KELAS','ID MURID','KATEGORI','MARKAH DILULUSKAN','MARKAH PENGLIBATAN DILULUSKAN'],['A','IBU BAPA','LULUS','Catur','Murid Satu','Year 4 Motivator','t1','KELAB & PERSATUAN',11,11],['B','IBU BAPA','DITOLAK','Renang','Murid Satu','Year 4 Motivator','T1','',0,0],['C','IBU BAPA','LULUS','Tarian','LAIN','Year 5','T2','KELAB & PERSATUAN',1,1]];
f['1SbzECr_Wxs4NuajJ2S3Nm7702mPiMrv6usM7wb_0mwo']={'SEMUA MURID':[['NAMA','KELAS (2027)','RUMAH 2027'],['MURID SATU','4 MOTIVATOR','MERAH'],['MURID DUA','5 GIGIH',''],['MURID TIGA','4 MOTIVATOR','']]};
const G=buat(f,{ADMIN_EMEL:'admin@x',CLIENT_ID:'c',ADMIN_PASSWORD:'z'});G.pasang();for(const n of ['admin','p','b'])G.cache.set('sesi:'+n,n+'@x');
const ok=(a,d,s)=>{const r=G.panggil(a,d,s);assert(r.ok,a+': '+r.mesej+G.ralat.join());return r.data},gagal=(re,a,d,s)=>{const r=G.panggil(a,d,s);assert(!r.ok&&re.test(r.mesej),JSON.stringify(r))};
gagal(/hanya untuk HRT/,'laporan',{},'p');gagal(/tiada akses/,'laporan',{kelas:'5 GIGIH'},'b');gagal(/Sesi/,'laporan',{},'');
assert.deepEqual(ok('laporan',{},'b').kelas,['4 MOTI']);assert.deepEqual(ok('laporan',{},'admin').kelas,['4 MOTI','5 GIGIH']);
let r=ok('laporan',{kelas:'4 MOTI'},'b');assert.deepEqual(r.murid.map(m=>[m.nama,m.kehadiran.map(k=>[k.kumpulan,k.hadir.filter(Boolean).length]),m.rekod.map(x=>x.program)]),[['MURID SATU',[['PENGAKAP MUDA',12],['BADMINTON',0]],['Catur']],['MURID TIGA',[['BADMINTON',0]],[]]]);
assert.equal(r.murid[0].rekod[0].skor,'11');r=ok('laporan',{kelas:'4 MOTI'},'admin');assert.equal(r.murid[0].rekod[0].skor,'11');
// nama kelas
for(const [a,b,x] of [['4 Motivator','4 MOTI',1],['Form 1 Scholar','1 SCHOLAR',1],['Year 4 Motivator','4MOTIVATOR',1],['4 Author','4 Innovator',0],['4 Motivator','5 MOTI',0],['4 M','4 Motivator',0],['','',0],['Little Tinkers','LITTLE TINKERS',1],['1 Explorer','Form 1 Scholar',0],['4','4 MOTI',0]])assert.equal(G.samaKelas_(a,b),!!x,a+'|'+b);
// markah rekod guru
const mk=(peringkat,pencapaian,o={})=>{const m=G.markahRekod_({kategori:'Sukan & Permainan',peringkat,pencapaian,...o});return m&&[m.penglibatan,m.pencapaian]};
assert.deepEqual([mk('Daerah','Juara 1'),mk('Negeri','Juara 3'),mk('Kebangsaan','Penyertaan'),mk('Sekolah','Juara 2'),mk('Antarabangsa','Juara 1'),mk('Entah','Juara 1'),mk('Daerah','Johan'),mk('','',{kategori:'Extra Curriculum'})],[['11','11'],['14','12'],['17','0'],['0','7'],['20','20'],null,null,null]);
// guru kumpulan juga nampak sijil itu walaupun nama kelas berbeza
assert.deepEqual(ok('rekod',{},'p').map(x=>x.id),['A']);
assert.deepEqual(G.ralat,[]);console.log('Laporan: semua ujian lulus');
