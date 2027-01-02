// Ujian CLASS LIST (.xlsx). Jalankan: node ujian/kelas.cjs
// Semak dengan fail sebenar tanpa menyimpannya dalam repo: node ujian/kelas.cjs <fail.xlsx>
const assert=require('assert'),fs=require('fs'),path=require('path'),os=require('os'),{execFileSync}=require('child_process'),buat=require('./tiruan.cjs'),{fail}=require('./rekod.cjs');
const ID='1iHRIH0PzWfuD72zoD_LcM9KOwWHLrAhk',RS='1SbzECr_Wxs4NuajJ2S3Nm7702mPiMrv6usM7wb_0mwo';
const E=s=>String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/'/g,'&apos;');
// tab = [[nama tab, keadaan, [[id, nama, penjaga]...]]]
const xlsx=tab=>{const t=fs.mkdtempSync(os.tmpdir()+'/x'),ss=[],i=v=>{let n=ss.indexOf(v);if(n<0)n=ss.push(v)-1;return n},tulis=(n,d)=>{fs.mkdirSync(path.dirname(t+'/'+n),{recursive:true});fs.writeFileSync(t+'/'+n,d)};
 tab.forEach(([n,k,b],m)=>{const sel=(l,r,v,j)=>v===''?`<c r="${l}${r}" s="7"/>`:j==='i'?`<c r="${l}${r}" t="inlineStr"><is><t>${E(v)}</t></is></c>`:`<c r="${l}${r}" s="27" t="s"><v>${i(v)}</v></c>`;
  tulis(`xl/worksheets/sheet${m+1}.xml`,'<worksheet><sheetData>'+[['NO','STUDENT ID',"STUDENT'S NAME",'GUARDIAN 1'],...b.map((x,z)=>[z+1,...x])].map((x,r)=>`<row r="${r+7}">`+x.map((v,c)=>typeof v==='number'?`<c r="A${r+7}"><v>${v}</v></c>`:sel('ABCD'[c],r+7,v,r%5===4&&'i')).join('')+'</row>').join('')+'</sheetData></worksheet>')});
 tulis('xl/workbook.xml','<workbook><sheets>'+tab.map(([n,k],m)=>`<sheet state="${k}" name="${E(n)}" sheetId="${m+1}" r:id="rId${m+9}"/>`).join('')+'</sheets></workbook>');tulis('xl/_rels/workbook.xml.rels','<Relationships>'+tab.map((x,m)=>`<Relationship Id="rId${m+9}" Type="w" Target="worksheets/sheet${m+1}.xml"/>`).join('')+'</Relationships>');tulis('xl/sharedStrings.xml','<sst>'+ss.map(v=>v.length>12?`<si><r><t>${E(v.slice(0,6))}</t></r><r><t xml:space="preserve">${E(v.slice(6))}</t></r></si>`:`<si><t>${E(v)}</t></si>`).join('')+'</sst>');
 execFileSync('zip',['-qr','f.zip','xl'],{cwd:t});const d=fs.readFileSync(t+'/f.zip');fs.rmSync(t,{recursive:true});return d};
let isi,masa=1;const tg=[],blob=()=>({isi,setContentType(){return this}}),f=structuredClone(fail);
const N=(k,n)=>Array.from({length:n},(_,i)=>['TS'+k+i,`BUDAK ${'ABCDEFGHIJKLMNOPQRSTUVWXYZ'[i]}${k} BIN AYAH`,'PENJAGA 0123456789']);
f[RS]={'SEMUA MURID':[['NAMA','KELAS (2027)','KATEGORI','RUMAH 2027'],['MURID SATU','4 MOTIVATOR','Y3-4','MERAH'],["CONTTOH D'SATU BT REKAAN",'4 MOTIVATOR','Y3-4','HIJAU'],['REKAAN DUA BINTI CONTOH PENUH','1 SCHOLAR','Secondary (Kategori D)','BIRU'],['SUDAH BERHENTI BIN ALI','4 MOTIVATOR','Y3-4','KUNING'],['MURID TIGA','4 MOTIVATOR','Y3-4','KUNING']]};
const props={ADMIN_EMEL:'admin@x',CLIENT_ID:'c',ADMIN_PASSWORD:'z',TELEGRAM_TOKEN:'t:1',TELEGRAM_CHAT:'9'};
class D extends Date{constructor(...a){super(...(a.length?a:['2027-01-10T02:00:00Z']))}static now(){return Date.parse('2027-01-10T02:00:00Z')}}
const G=buat(f,props,{Date:D,telegram:(u,o)=>{tg.push(JSON.parse(o.payload).text);return {getContentText:()=>'{"ok":true,"result":{}}'}},failDrive:{[ID]:{getLastUpdated:()=>new Date(masa),getBlob:blob}}});G.pasang();
const murid=()=>{G.cache.delete('induk5');return G.induk_()},cari=n=>murid().find(m=>m.nama===n),db=()=>[...G.buku.values()].flatMap(b=>b.s).find(s=>s.n==='SENARAI KELAS');
if(process.argv[2]){isi=fs.readFileSync(process.argv[2]);const t=Date.now(),v=G.bacaKelas_(blob()),o={};v.forEach(m=>o[m.kelas]=(o[m.kelas]||0)+1);console.log(v.length,o,Date.now()-t,'ms');process.exit()}
const asas=[['(2027) SUMMARY','visible',N('S',2)],['3 INVENTOR 2027','visible',N('I',3)],['4 MOTIVATOR 2025','hidden',N('L',4)],['5 LEADER 2027','hidden',N('H',4)],['4 MOTIVATOR 2027','visible',[['TS1','Murid Satu','RAHSIA'],['TS2',"CONTOH D'SATU BINTI REKAAN",''],['TS3','Murid Tiga',''],['TS4','BUDAK BAHARU BINTI ALI',''],['','NON-CITIZEN LIST',''],...N('M',9)]],['5 LEADER 2027 (2)','visible',N('P',10)],['F1 SCHOLAR 2027','visible',[['TS7','REKAAN DUA','RAHSIA'],...N('F',9)]]];
// sebelum class list disalin: guna sheet rumah sukan
assert.equal(murid().length,5);isi=xlsx(asas);G.ujiKod_();assert.equal(db(),undefined);
G.tiapMasa_();assert.equal(tg.length,0);let v=murid();assert.equal(v.length,33);assert.deepEqual([...new Set(v.map(m=>m.kelas))],['4 MOTIVATOR','5 LEADER','1 SCHOLAR']);
assert.deepEqual([cari('MURID SATU').rumah,cari('BUDAK BAHARU BINTI ALI').rumah,cari("CONTOH D'SATU BINTI REKAAN").rumah,cari('REKAAN DUA').rumah,cari('REKAAN DUA').peringkat],['MERAH','','HIJAU','BIRU','SEKOLAH MENENGAH']);assert.equal(cari('SUDAH BERHENTI BIN ALI'),undefined);assert(!v.some(m=>/NON-CITIZEN/.test(m.nama)));
// ejaan lama dan baharu ialah murid yang sama; tiada ID atau penjaga disimpan
assert.equal(G.kenal_()("CONTTOH D'SATU BT REKAAN",'4 MOTI'),cari("CONTOH D'SATU BINTI REKAAN").id);const teks=JSON.stringify(db().d);for(const x of ['RAHSIA','PENJAGA','TS1','0123'])assert(!teks.includes(x),x);
// tidak berubah: tidak dibaca semula. Berubah: disalin dan admin dimaklumkan
const simpan=isi;isi=null;G.tiapMasa_();assert.equal(G.ralat.filter(x=>!/^(Data guru|Nama penasihat)/.test(x)).length,0);
const ubah=structuredClone(asas);ubah[4][2].splice(0,1);ubah[5][2].push(['TS99','PINDAH MASUK BINTI ALI','']);isi=xlsx(ubah);masa=2;G.tiapMasa_();assert.equal(tg.length,1);assert.match(tg[0],/Baharu: PINDAH MASUK BINTI ALI \(5 LEADER\)[\s\S]*Tiada lagi: MURID SATU/);assert(cari('PINDAH MASUK BINTI ALI'));assert.equal(cari('MURID SATU'),undefined);assert.equal(db().d.filter(x=>x[0]).length,34);
// fail bermasalah: salinan lama kekal, amaran sekali sahaja
const tolak=(t,re)=>{const n=murid().length;isi=t;masa++;const b=tg.length;G.tiapMasa_();G.tiapMasa_();assert.equal(tg.length,b+1);assert.match(tg.at(-1),re);assert.equal(murid().length,n)};
tolak(xlsx(ubah.filter(x=>!x[0].startsWith('F1'))),/1 SCHOLAR tiada lagi/);tolak(xlsx(ubah.map(x=>x[0].startsWith('5 LEADER 2027 (2)')?[x[0],x[1],x[2].slice(0,3)]:x)),/susut/);tolak(xlsx(ubah.map(x=>x[0]==='5 LEADER 2027'?[x[0],'visible',x[2]]:x)),/Dua tab untuk kelas 5 LEADER/);tolak(Buffer.from('bukan zip'),/tidak dapat dibaca/);
isi=xlsx(ubah);masa=99;G.tiapMasa_();assert.equal(props.KELAS_GAGAL,undefined);assert.equal(props.KELAS_CAP,'99');
console.log('Class list: semua ujian lulus');
