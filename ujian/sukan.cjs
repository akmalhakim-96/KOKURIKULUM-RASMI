// Ujian sijil dari web Hari Sukan. Jalankan: node ujian/sukan.cjs
const assert=require('assert'),buat=require('./tiruan.cjs'),{fail}=require('./rekod.cjs');
const f=structuredClone(fail),IB='19F_10i0rkYUtcHAyV4k0dAaYu9PTUt7XEq0QSo_XH1c';
f[IB].MURID=[['ID MURID','NAMA PENUH','KELAS','RUMAH SUKAN'],['T1','Murid Satu','Year 4 Motivator','MERAH'],['T2','Murid Dua','','']];
f['1SbzECr_Wxs4NuajJ2S3Nm7702mPiMrv6usM7wb_0mwo']={'SEMUA MURID':[['NAMA','KELAS (2027)','RUMAH 2027'],['MURID SATU','4 MOTIVATOR','MERAH'],['MURID DUA','5 GIGIH','BIRU'],['MURID BARU','4 AUTHOR','HIJAU']]};
const tg=[],props={ADMIN_EMEL:'admin@x',CLIENT_ID:'c',ADMIN_PASSWORD:'z',TELEGRAM_TOKEN:'t:1',TELEGRAM_CHAT:'9'},G=buat(f,props,{telegram:(u,o)=>{tg.push(JSON.parse(o.payload));return {getContentText:()=>'{"ok":true,"result":{}}'}}});G.pasang();for(const n of ['admin','p','b'])G.cache.set('sesi:'+n,n+'@x');
const ok=(a,d,s)=>{const r=G.panggil(a,d,s);assert(r.ok,a+': '+r.mesej+G.ralat.join());return r.data},gagal=(re,d)=>{const r=G.panggil('sijilSukan',d,'');assert(!r.ok&&re.test(r.mesej),JSON.stringify(r)+G.ralat.join())};
const pdf=Buffer.from('%PDF-1.4 x').toString('base64'),S=(o={})=>({rujukan:'HS27/01-T1',nama:'murid satu',kelas:'4 Motivator',rumah:'Ruby',program:'Hari Sukan 2027',acara:'100M L10',kedudukan:1,tarikh:'2027-04-03',pdf,...o});
// kunci
gagal(/Tidak dibenarkan/,{mod:'hantar',sijil:[S()]});G.pasangSukan();const rahsia=props.SUKAN_RAHSIA;assert(rahsia.length>=64&&!G.log.join().includes(rahsia));G.pasangSukan();assert.equal(props.SUKAN_RAHSIA,rahsia);
for(const x of ['',null,{},'x'.repeat(64)])gagal(/Tidak dibenarkan/,{rahsia:x,mod:'hantar',sijil:[S()]});const H=(...sijil)=>ok('sijilSukan',{rahsia,mod:'hantar',sijil},'');
gagal(/Had 1/,{rahsia,mod:'hantar',sijil:[]});gagal(/Had 1/,{rahsia,mod:'lain',sijil:[S()]});gagal(/Had 1/,{rahsia,mod:'hantar',sijil:Array(51).fill(S())});
// baris rosak ditolak satu-satu, yang lain diterima
let r=H(S(),S({rujukan:'HS27/02-T2',nama:'MURID DUA',kelas:'Year 5 Gigih',kedudukan:4}),S({rujukan:'x y'}),S({rujukan:'HS27/03',kedudukan:5}),S({rujukan:'HS27/04',nama:'TIADA'}),S({rujukan:'HS27/05',nama:'Murid Baru'}),S({rujukan:'HS27/06',idMurid:'T2',nama:'MURID DUA',kelas:'5 LAIN'}),S({rujukan:'HS27/07',pdf:'PGh0bWw+'}),S({rujukan:'HS27/08',tarikh:'esok'}),S(),null);
assert.deepEqual(r.map(x=>x.status),['MENUNGGU','MENUNGGU',...Array(9).fill('GAGAL')]);assert.match(r[5].sebab,/tiada dalam/);assert.match(r[6].sebab,/tiada dalam/);assert.equal(G.drive.size,2);assert.equal(tg.length,1);
// berulang: tiada baris, fail atau mesej baharu
r=H(S({kedudukan:2}));assert.equal(r[0].sudahAda,true);assert.equal(G.drive.size,2);assert.equal(tg.length,1);
let a=ok('rekod',{},'admin');assert.deepEqual(a.map(x=>[x.nama,x.kumpulan,x.pencapaian,x.no,x.skor,x.skorPenglibatan]),[['MURID SATU','HARI SUKAN','Juara 1',1,'8','0'],['MURID DUA','HARI SUKAN','Juara 4',2,'5','0']]);assert.equal(a[0].id,a[1].id);assert.equal(a[0].dokumen.length,1);
assert.equal(ok('dokumen',{id:a[0].dokumen[0].id},'admin').mime,'application/pdf');assert.equal(ok('rekod',{},'p').length,0);
// acara sama kemudian: kad yang sama, nombor seterusnya
H(S({rujukan:'HS27/09-T8',nama:'MURID BARU',kelas:'4 Author',kedudukan:3,pdf:undefined}));a=ok('rekod',{},'admin');assert.equal(a[2].id,a[0].id);assert.equal(a[2].no,3);assert.equal(tg.length,1);
// lulus dan batal
ok('putus',{id:a[0].id,keputusan:[{no:1,lulus:true}]},'admin');assert.deepEqual(ok('rekod',{},'p').map(x=>x.nama),['MURID SATU']); // guru kumpulan, padan ikut nama dan kelas
const B=(mod,...rujukan)=>ok('sijilSukan',{rahsia,mod,rujukan,sebab:'Keputusan dipinda'},'').map(x=>x.status);
assert.deepEqual(B('status','HS27/01-T1','HS27/02-T2','HS27/99'),['LULUS','MENUNGGU','TIADA']);assert.deepEqual(B('batal','HS27/01-T1','HS27/02-T2'),['LULUS','DITOLAK']);assert.deepEqual(B('status','HS27/02-T2'),['DITOLAK']);gagal(/Rujukan tidak sah/,{rahsia,mod:'status',rujukan:['a b']});
assert.deepEqual(G.ralat,[]);console.log('Sijil Hari Sukan: semua ujian lulus');
