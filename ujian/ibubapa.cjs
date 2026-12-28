// Ujian kelulusan sijil ibu bapa. Jalankan: node ujian/ibubapa.cjs
const assert=require('assert'),buat=require('./tiruan.cjs'),{fail:asal}=require('./rekod.cjs');
const IB='19F_10i0rkYUtcHAyV4k0dAaYu9PTUt7XEq0QSo_XH1c',H=['ID BUKTI','ID ACARA','NAMA PROGRAM','ID MURID','NAMA MURID','KELAS','KATEGORI','PERINGKAT PENGLIBATAN','JAWATAN / PENGLIBATAN','PENCAPAIAN','PERINGKAT PENCAPAIAN','SIJIL (PAUTAN)','SURAT PAJSK / BSKK (PAUTAN)','SUMBER','DIHANTAR OLEH','MASA HANTAR','STATUS SEMAKAN','MARKAH CADANGAN','MARKAH DILULUSKAN','DISEMAK OLEH','TARIKH SEMAK','CATATAN PENYELARAS','SEMAKAN AI','TARIKH ACARA','MARKAH PENGLIBATAN DILULUSKAN','PENGANJUR','KETERANGAN'];
const U=n=>'https://drive.google.com/file/d/fail-ibubapa-'+n+'/view?usp=drivesdk',AI=JSON.stringify({v:1,claim:{},analysis:{summary:'Johan daerah'},suggestion:{level:'Daerah / Zon',participationType:'Penglibatan 1',achievement:'Tempat Pertama',participationCounted:true,reasons:['a'],warnings:['b']}});
const br=(id,nama,kelas,o={})=>H.map(h=>({'ID BUKTI':id,'NAMA PROGRAM':'Robotik','NAMA MURID':nama,KELAS:kelas,'PERINGKAT PENGLIBATAN':'NEGERI','JAWATAN / PENGLIBATAN':'Penglibatan 1',PENCAPAIAN:'TEMPAT PERTAMA','SIJIL (PAUTAN)':U('sijil1'),'SURAT PAJSK / BSKK (PAUTAN)':U('surat1'),SUMBER:'IBU BAPA','DIHANTAR OLEH':'IBU BAPA: Puan X','MASA HANTAR':new Date('2027-03-01T02:00:00Z'),'STATUS SEMAKAN':'MENUNGGU','SEMAKAN AI':AI,'TARIKH ACARA':new Date('2027-02-19T16:00:00Z'),PENGANJUR:'PPD',...o})[h]??'');
const f={...structuredClone(asal),[IB]:{PENCAPAIAN:[H,br('IB-1','MURID SATU','4 MOTI'),br('IB-2','MURID DUA','5 GIGIH',{'SEMAKAN AI':'rosak{','SIJIL (PAUTAN)':'https://jahat.com/file/d/fail-ibubapa-x/view'}),br('G-1','MURID SATU','4 MOTI',{SUMBER:'GURU'}),br('IB-3','MURID SATU','4 MOTI',{'SIJIL (PAUTAN)':U('html1')})]}};
const G=buat(f,{ADMIN_EMEL:'admin@x',CLIENT_ID:'c',ADMIN_PASSWORD:'z'});G.pasang();for(const n of ['admin','p','b'])G.cache.set('sesi:'+n,n+'@x');
const pdf=[...new Int8Array(Buffer.from('%PDF-1.4 x'))],F=(id,b,m)=>G.drive.set('fail-ibubapa-'+id,{getBlob:()=>({getBytes:()=>b,getContentType:()=>m})});F('sijil1',pdf,'application/pdf');F('html1',[...Buffer.from('<html><script>x</script>')],'application/pdf');
const ok=(a,d,s)=>{const r=G.panggil(a,d,s);assert(r.ok,a+': '+r.mesej+G.ralat.join());return r.data},gagal=(re,a,d,s)=>{const r=G.panggil(a,d,s);assert(!r.ok&&re.test(r.mesej),a+JSON.stringify(r)+G.ralat.join())};
const L=id=>G.buku.get(IB).s[0].d.find(r=>r[0]===id),nilai=(id,h)=>L(id)[H.indexOf(h)];
// hanya admin
for(const a of ['ibuBapa','dokumenIbuBapa','putusIbuBapa']){gagal(/bukan admin/,a,{id:'IB-1',lulus:true},'p');gagal(/Sesi tamat/,a,{},'')}
let r=ok('ibuBapa',{},'admin').senarai;assert.deepEqual(r.map(x=>x.id),['IB-1','IB-2','IB-3']);
assert.equal(r[0].tarikh,'2027-02-20');assert.equal(r[0].peringkat,'Negeri');assert.equal(r[0].penghantar,'Puan X');assert.equal(r[0].andaian.peringkat,'Daerah / Zon');assert.deepEqual(r[0].andaian.amaran,['b']);assert.equal(r[1].andaian,null);assert.deepEqual(r[1].dokumen.map(x=>x.jenis),['Surat PAJSK']);
// dokumen: hanya fail dalam senarai, jenis sebenar sahaja
assert.equal(ok('dokumenIbuBapa',{id:'fail-ibubapa-sijil1'},'admin').mime,'application/pdf');gagal(/tidak dijumpai/,'dokumenIbuBapa',{id:'fail-lain-12345'},'admin');gagal(/tidak dijumpai/,'dokumenIbuBapa',{},'admin');gagal(/Google Drive/,'dokumenIbuBapa',{id:'fail-ibubapa-html1'},'admin');
gagal(/tidak dijumpai/,'dokumen',{id:'fail-ibubapa-sijil1'},'p');assert.equal(ok('rekod',{},'p').length,0); // belum lulus
// keputusan
const K={id:'IB-1',lulus:true,kategori:'Kelab & Persatuan',peringkat:'Negeri',jenis:'Penglibatan 2',pencapaian:'Tempat Kedua',dikira:true,catatan:'=HAPUS()'};
gagal(/kategori/,'putusIbuBapa',{...K,kategori:''},'admin');gagal(/Lengkapkan/,'putusIbuBapa',{...K,peringkat:'constructor'},'admin');gagal(/Lengkapkan/,'putusIbuBapa',{...K,dikira:undefined},'admin');gagal(/tidak sah/,'putusIbuBapa',{...K,lulus:'ya'},'admin');gagal(/sebab/,'putusIbuBapa',{id:'IB-2',lulus:false,catatan:' '},'admin');gagal(/sudah diputuskan/,'putusIbuBapa',{...K,id:'G-1'},'admin');assert.equal(nilai('IB-1','STATUS SEMAKAN'),'MENUNGGU');
assert.deepEqual(ok('putusIbuBapa',K,'admin').markah,[10,13]);
assert.deepEqual(['STATUS SEMAKAN','KATEGORI','PENCAPAIAN','MARKAH DILULUSKAN','MARKAH PENGLIBATAN DILULUSKAN','DISEMAK OLEH','CATATAN PENYELARAS'].map(h=>nilai('IB-1',h)),['LULUS','KELAB & PERSATUAN','TEMPAT KEDUA',13,10,'ADMIN','HAPUS()']);
gagal(/sudah diputuskan/,'putusIbuBapa',K,'admin');ok('putusIbuBapa',{id:'IB-2',lulus:false,catatan:'Sijil kabur'},'admin');assert.equal(nilai('IB-2','STATUS SEMAKAN'),'DITOLAK');assert.equal(nilai('IB-2','MARKAH DILULUSKAN'),'');
assert.deepEqual(ok('putusIbuBapa',{...K,id:'IB-3',dikira:false,pencapaian:'Penyertaan Sahaja',kategori:'Umum/Munasabah'},'admin').markah,[0,0]);
// yang lulus muncul dalam rekod murid guru itu sahaja, tanpa markah atau nama ibu bapa
r=ok('rekod',{},'p');assert.deepEqual(r.map(x=>[x.id,x.kategori,x.ibuBapa,x.saya]),[['IB-1','Kelab & Persatuan',true,false],['IB-3','Umum/Munasabah',true,false]]);assert(!JSON.stringify(r).includes('Puan X')&&!('skor' in r[0]));
assert.equal(ok('rekod',{},'b').length,0);assert.equal(ok('dokumen',{id:'fail-ibubapa-sijil1'},'p').mime,'application/pdf');gagal(/tidak dijumpai/,'dokumen',{id:'fail-ibubapa-sijil1'},'b');
// sheet ibu bapa rosak: rekod guru tetap dibuka
assert.deepEqual(G.ralat,[]);G.buku.delete(IB);assert.equal(ok('rekod',{},'p').length,0);assert.match(G.ralat.join(),/ibu bapa/);console.log('Ibu bapa: semua ujian lulus');
