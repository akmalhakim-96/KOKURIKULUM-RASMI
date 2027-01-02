// Ujian serah tugas Koordinator Koko dan Pengetua. Jalankan: node ujian/jawatan.cjs
const assert=require('assert'),buat=require('./tiruan.cjs'),{fail}=require('./rekod.cjs');
const f=structuredClone(fail),L='1NMPBEuAscOzzsoc_UaHflJZyATlDOSGq3KwhZSH1cvA',D='@sekolahtinta.edu.my';
f[L].X=[f[L].X[0],['','LAMA','lama'+D,'','',''],['','BAHARU','baharu'+D,'PENGAKAP MUDA','',''],['','BIASA','biasa'+D,'BSMM','',''],['','KETUA DUA','ketua2'+D,'','',''],['','LUAR','luar@gmail.com','','','']];
let kini=Date.parse('2027-01-10T02:00:00Z'),rosak='';const emel=[];class T extends Date{constructor(...a){super(...(a.length?a:[kini]))}static now(){return kini}}
const props={ADMIN_EMEL:'lama'+D+', lain'+D,CLIENT_ID:'c',ADMIN_PASSWORD:'lama123',TELEGRAM_TOKEN:'t:1',TELEGRAM_CHAT:'9',TELEGRAM_RAHSIA:'r'};
const G=buat(f,props,{Date:T,telegram:u=>({getContentText:()=>JSON.stringify({ok:true,result:{username:'bot'}})}),emel:o=>{if(o.to===rosak)throw Error('rosak');emel.push(o)}});G.pasang();
for(const n of ['lama','baharu','biasa','ketua','ketua2'])G.cache.set('sesi:'+n,n+D);
const ok=(a,d,s)=>{const r=G.panggil(a,d,s);assert(r.ok,a+': '+r.mesej+G.ralat.join());return r.data},tak=(re,a,d,s)=>{const r=G.panggil(a,d,s);assert(!r.ok&&re.test(r.mesej),a+JSON.stringify(r))};
const ttd='data:image/png;base64,iVBORw0KGgo'+'A'.repeat(400),K=(o={})=>({jawatan:'KOKO',emel:'baharu'+D,ttd,...o}),P=(o={})=>K({jawatan:'PENGETUA',emel:'ketua2'+D,...o});
// pengetua didaftarkan dalam tab JAWATAN, tiada dalam senarai guru
tak(/tiada dalam senarai guru/,'mula',{},'ketua');G.buku.get(props.DATABASE).getSheetByName('JAWATAN').d.push(['PENGETUA','PN KETUA','Ketua'+D,'2027-01-01']);G.cache.delete('pengetua');
let m=ok('mula',{},'ketua');assert.deepEqual([m.guru.nama,m.guru.admin,m.guru.pengetua,m.kumpulan.length,m.kumpulan.every(k=>k.baca)],['PN KETUA',false,true,4,true]);assert.equal(ok('mula',{},'baharu').kumpulan[0].baca,false);
// pengetua lihat semua, tidak boleh mengubah
assert(ok('laporan',{},'ketua').kelas.length);ok('rekod',{},'ketua');assert.equal(ok('kokurikulum',{kategori:'Unit Beruniform',kumpulan:'BSMM'},'ketua').kehadiran,true);
for(const [a,d] of [['simpan',{kategori:'Unit Beruniform',kumpulan:'BSMM',minggu:1,rekod:[{}]}],['padam',{kategori:'Unit Beruniform',kumpulan:'BSMM',minggu:1}],['admin',{kataLaluan:'lama123'}],['putus',{id:'x',keputusan:[{}]}],['ibuBapa',{}],['jawatan',{}],['serahJawatan',P()],['tukarMod',{mod:'RASMI'}],['simpanTetapan',{}],['kelasKoko',{}],['daftarMurid',{kategori:'Unit Beruniform',kumpulan:'BSMM',id:['x']}],['peringatan',{}],['sambungTelegram',{}]]){const r=G.panggil(a,d,'ketua');assert(!r.ok&&!/masalah/.test(r.mesej),a+JSON.stringify(r))}
// kunci: kata laluan webmaster dahulu
for(const a of ['jawatan','cariPenerima','serahJawatan','batalSerah','emelSerah','sahGanti'])tak(/kata laluan/,a,K(),'lama');ok('admin',{kataLaluan:'lama123'},'lama');
let j=ok('jawatan',{},'lama');assert.deepEqual([j.koko.nama,j.pengetua.nama,j.serah.length,j.telegram],['LAMA','PN KETUA',0,true]);
// penerima
tak(/emel sekolah/,'cariPenerima',K({emel:'luar@gmail.com'}),'lama');tak(/emel sekolah/,'cariPenerima',K({emel:'a@b'+D}),'lama');tak(/tiada dalam sistem guru/,'cariPenerima',K({emel:'tiada'+D}),'lama');tak(/sudah memegang/,'cariPenerima',K({emel:'LAMA'+D}),'lama');tak(/tidak dikenali/,'cariPenerima',K({jawatan:'constructor'}),'lama');assert.equal(ok('cariPenerima',K({emel:' Baharu'+D}),'lama').unit,'PENGAKAP MUDA');
for(const x of ['',null,'data:image/png;base64,iVBORw0KGgoAAA','data:image/svg+xml;base64,'+'A'.repeat(400),ttd+'A'.repeat(40000)])tak(/Tandatangan/,'serahJawatan',K({ttd:x}),'lama');
// ---------- koordinator ----------
assert.equal(ok('serahJawatan',K(),'lama').emel,true);assert.equal(emel.length,1);assert.equal(emel[0].to,'baharu'+D);assert.match(emel[0].subject,/Notis serah tugas: Koordinator Koko/);for(const re of [/Peranan anda/,/Yang perlu dibuat dahulu/,/menetapkannya sendiri/])assert.match(emel[0].body,re);assert(emel[0].inlineImages.ttd&&/cid:ttd/.test(emel[0].htmlBody));assert(!JSON.stringify(emel).includes('lama123'));
tak(/belum selesai/,'serahJawatan',K({emel:'biasa'+D}),'lama');assert.equal(ok('mula',{},'lama').guru.admin,true);assert.equal(ok('mula',{},'biasa').serah,null);
let s=ok('mula',{},'baharu').serah;assert.deepEqual([s.peranan,s.jawatan,s.dari],['terima','KOKO','LAMA']);
tak(/bukan untuk anda/,'terimaSerah',{id:s.id,kataLaluan:'abcd1234'},'biasa');for(const x of ['','pendek1','tiadanombor'])tak(/Kata laluan mesti/,'terimaSerah',{id:s.id,kataLaluan:x},'baharu');
assert.equal(props.ADMIN_PASSWORD,'lama123');emel.length=0;ok('terimaSerah',{id:s.id,kataLaluan:'rahsia-Baru1'},'baharu');
assert.deepEqual([props.ADMIN_EMEL,props.ADMIN_PASSWORD,props.TELEGRAM_CHAT],['baharu'+D+',lain'+D,undefined,undefined]);assert(!JSON.stringify([props,[...G.buku.values()].map(b=>b.s.map(x=>x.d)),emel]).includes('rahsia-Baru1'));
assert.deepEqual(emel.map(e=>e.to),['lama'+D,'ketua'+D]);for(const re of [/Yang perlu Pengetua tahu/,/rekod PAJSK masih menunggu/,/makluman sahaja/])assert.match(emel[1].body,re);
// akses lama tamat serta-merta, walaupun sesi admin masih terbuka
assert.equal(ok('mula',{},'lama').guru.admin,false);tak(/kata laluan/,'jawatan',{},'lama');tak(/diputuskan/,'terimaSerah',{id:s.id,kataLaluan:'abcd1234'},'baharu');
tak(/salah/,'admin',{kataLaluan:'lama123'},'baharu');ok('admin',{kataLaluan:'rahsia-Baru1'},'baharu');j=ok('jawatan',{},'baharu');assert.deepEqual([j.koko.nama,j.koko.sejak,j.serah[0].status,j.telegram],['BAHARU','2027-01-10','SELESAI',false]);assert.match(ok('sambungTelegram',{},'baharu').pautan,/^https:\/\/t\.me\/bot\?start=\w{32}$/);
// ---------- pengetua ----------
emel.length=0;ok('serahJawatan',P(),'baharu');assert.deepEqual(emel.map(e=>e.to),['ketua'+D]);assert.match(emel[0].body,/belum bertukar/);assert.equal(ok('mula',{},'ketua2').serah,null);
s=ok('mula',{},'ketua').serah;assert.equal(s.peranan,'sah');tak(/sedang bertugas/,'sahSerah',{id:s.id,sah:true},'ketua2');tak(/diputuskan/,'terimaSerah',{id:s.id},'ketua2');tak(/Tunggu 3 hari/,'sahGanti',{id:s.id,sebab:'sudah pindah',ttd},'baharu');
// tolak: tiada apa berubah
emel.length=0;ok('sahSerah',{id:s.id,sah:false,sebab:'Belum <b>tiba</b>'},'ketua');assert.deepEqual(emel.map(e=>e.to),['baharu'+D]);assert(emel[0].htmlBody.includes('&lt;b&gt;'));assert.equal(ok('mula',{},'ketua').guru.pengetua,true);
// batal
ok('serahJawatan',P(),'baharu');s=ok('mula',{},'ketua').serah;ok('batalSerah',{id:s.id},'baharu');assert.equal(ok('mula',{},'ketua').serah,null);tak(/diputuskan/,'sahSerah',{id:s.id,sah:true},'ketua');
// sah, kemudian terima
ok('serahJawatan',P(),'baharu');s=ok('mula',{},'ketua').serah;emel.length=0;rosak='ketua2'+D;assert.equal(ok('sahSerah',{id:s.id,sah:true},'ketua').emel,false);G.ralat.length=0;assert.equal(ok('jawatan',{},'baharu').serah[0].emel,'GAGAL');rosak='';assert.equal(ok('emelSerah',{id:s.id},'baharu').emel,true);assert.match(emel[0].body,/Disahkan oleh PN KETUA/);
assert.equal(ok('mula',{},'ketua').guru.pengetua,true);emel.length=0;ok('terimaSerah',{id:s.id},'ketua2');assert.deepEqual(emel.map(e=>e.to),['ketua'+D,'baharu'+D]);assert.equal(ok('mula',{},'ketua2').guru.pengetua,true);tak(/tiada dalam senarai guru/,'mula',{},'ketua');assert.equal(props.ADMIN_EMEL.split(',')[0],'baharu'+D);
// pengetua lama tidak aktif: koordinator mengesahkan selepas 3 hari
ok('serahJawatan',P({emel:'biasa'+D}),'baharu');s=ok('mula',{},'ketua2').serah;kini+=3*86400000+60000;assert.equal(ok('jawatan',{},'baharu').serah[0].ganti,true);tak(/sebab/,'sahGanti',{id:s.id,sebab:'',ttd},'baharu');emel.length=0;ok('sahGanti',{id:s.id,sebab:'Sudah berpindah sekolah',ttd},'baharu');assert.deepEqual(emel.map(e=>e.to),['ketua2'+D,'biasa'+D]);assert.match(emel[1].body,/bagi pihak KETUA DUA/);ok('terimaSerah',{id:s.id},'biasa');assert.equal(ok('mula',{},'biasa').guru.pengetua,true);assert.equal(ok('mula',{},'biasa').kumpulan.find(k=>k.nama==='BSMM').baca,false);
// ringkasan bulanan: mod rasmi, awal bulan, sekali
emel.length=0;kini=Date.parse('2027-02-01T01:00:00Z');G.tiapMasa_();assert.equal(emel.length,0);G.gunaRasmi();G.tiapMasa_();G.tiapMasa_();assert.equal(emel.length,1);assert.equal(emel[0].to,'biasa'+D);assert.match(emel[0].subject,/Januari 2027/);
assert.deepEqual(G.ralat.filter(x=>!/^(Class list|Data guru|Nama penasihat)/.test(x)),[]);console.log('Jawatan: semua ujian lulus');
