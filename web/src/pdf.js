/* Laporan PDF. jspdf besar, jadi fail ini dimuatkan hanya bila diperlukan. */
import {jsPDF} from 'jspdf';
import autoTable from 'jspdf-autotable';
import {papar} from './bantu.jsx';
import {EKSTRA} from './templat.js';
import logo from './logo.png';

const NAVY=[15,23,42],BIRU=[29,78,216],KELABU=[71,85,105],GARIS=[203,213,225];
const KAT=['Unit Beruniform','Sukan & Permainan','Kelab & Persatuan',EKSTRA,'Umum/Munasabah'];
const tetapan=()=>{try{return JSON.parse(localStorage.getItem('pajsk-tetapan')||'{}')}catch{return {}}};
// Fon asas PDF hanya ada aksara Latin
const t=s=>String(s??'').replace(/[‘’]/g,"'").replace(/[“”]/g,'"').replace(/[–—]/g,'-').replace(/[^\x20-\x7e\xa0-\xff]/g,'?');

const muatLogo=async u=>{const b=await (await fetch(u)).blob();return new Promise((ok,no)=>{const r=new FileReader();r.onload=()=>ok(r.result);r.onerror=no;r.readAsDataURL(b)})};
export async function binaLaporan({murid,tarikh,oleh}){
 const gambar=tetapan().logo||await muatLogo(logo).catch(()=>'');
 const d=new jsPDF({unit:'mm',format:'a4'}),c=tetapan(),tepi=14,lebar=210-2*tepi,sekolah=c.nama||'Sekolah Tinta',tahun=c.tahun||'2027';
 const tajuk=(s,y)=>{d.setFont('helvetica','bold').setFontSize(12).setTextColor(...NAVY).text(s,tepi,y)};
 const jadual=o=>autoTable(d,{margin:{left:tepi,right:tepi,top:16,bottom:18},theme:'grid',styles:{font:'helvetica',fontSize:9,cellPadding:2,lineColor:GARIS,lineWidth:.2,textColor:NAVY,valign:'middle'},headStyles:{fillColor:BIRU,textColor:255,fontStyle:'bold'},...o});
 murid.forEach((m,n)=>{if(n)d.addPage();
  d.setFillColor(...NAVY).rect(0,0,210,34,'F');
  let x=tepi;if(gambar)try{const g=d.getImageProperties(gambar),h=24,w=Math.min(34,h*g.width/g.height);d.addImage(gambar,tepi,5,w,h,'logo','FAST');x+=w+5}catch{/* tanpa logo */}
  d.setTextColor(255).setFont('helvetica','bold').setFontSize(16).text('Laporan Kokurikulum '+t(tahun),x,17);
  d.setFont('helvetica','normal').setFontSize(10).text(t([sekolah,c.kod||'BDAH003'].join(' · ')),x,24);
  autoTable(d,{startY:40,margin:{left:tepi,right:tepi},theme:'plain',styles:{font:'helvetica',fontSize:10,cellPadding:1.2,textColor:NAVY},columnStyles:{0:{cellWidth:28,textColor:KELABU},1:{fontStyle:'bold'}},body:[['Nama murid',t(m.nama).toUpperCase()],['Kelas',t(m.kelas).toUpperCase()],['ID murid',t(m.id||'-').toUpperCase()]]});
  let y=d.lastAutoTable.finalY+9;tajuk('Kehadiran',y);
  const M=Array.from({length:12},(_,i)=>'M'+(i+1));
  jadual({startY:y+3,head:[['Kumpulan',...M,'Hadir','%']],body:m.kehadiran.map(k=>{const h=k.hadir.filter(Boolean).length;return [t(k.kumpulan),...k.hadir.map(v=>v===null?'-':v?'/':'X'),h+'/12',Math.round(h/12*100)+'%']}),
   styles:{font:'helvetica',fontSize:9,cellPadding:{vertical:2,horizontal:1},halign:'center',lineColor:GARIS,lineWidth:.2,textColor:NAVY,valign:'middle'},columnStyles:{0:{halign:'left',cellWidth:46,cellPadding:2},13:{fontStyle:'bold',cellWidth:16},14:{fontStyle:'bold',cellWidth:14}},
   didParseCell:h=>{if(h.section==='body'&&h.cell.raw==='X')h.cell.styles.textColor=[190,18,60];if(h.section==='head'&&h.column.index===0)h.cell.styles.halign='left'}});
  y=d.lastAutoTable.finalY;d.setFont('helvetica','normal').setFontSize(8).setTextColor(...KELABU).text('/ hadir     X tidak hadir     - belum ditanda     M = minggu perjumpaan',tepi,y+4.5);
  y+=14;tajuk('Rekod yang diluluskan',y);
  const badan=KAT.flatMap(k=>{const v=m.rekod.filter(r=>r.kategori===k);return v.length?[[{content:t(k),colSpan:5,styles:{fillColor:[239,246,255],fontStyle:'bold',textColor:BIRU}}],...v.map(r=>{const jawatan=k===EKSTRA&&r.jawatan;
   const b=[t(jawatan||r.program)+(r.kumpulan&&r.kumpulan!==r.program?'\n'+t(r.kumpulan):''),t([r.pencapaian,r.peringkat].filter(Boolean).join(', ')||'-'),r.tarikh?papar(r.tarikh):'-',r.ibuBapa?'Ibu bapa':'Guru'];
   b.push(r.skorPenglibatan!==''?'Penglibatan '+r.skorPenglibatan+'\nPencapaian '+r.skor:r.skor||'-');return b})]:[]});
  jadual({startY:y+3,head:[['Program atau jawatan','Pencapaian',  'Tarikh','Dihantar oleh','Markah']],body:badan.length?badan:[[{content:'Belum ada rekod yang diluluskan.',colSpan:5,styles:{textColor:KELABU}}]],columnStyles:{0:{cellWidth:60},2:{cellWidth:25},4:{cellWidth:30}}});
 });
 const jum=d.getNumberOfPages();for(let i=1;i<=jum;i++){d.setPage(i).setDrawColor(...GARIS).line(tepi,284,210-tepi,284);d.setFont('helvetica','normal').setFontSize(8).setTextColor(...KELABU).text(t('Dijana oleh '+oleh+' pada '+papar(tarikh)),tepi,289);d.text('Muka '+i+' / '+jum,210-tepi,289,{align:'right'})}
 return d.output('blob');
}
