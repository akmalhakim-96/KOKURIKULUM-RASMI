import {useRef,useState,useEffect,useLayoutEffect} from 'react';
import {ambil} from './api.js';

/** [data, ralat]. Data yang pernah dibuka terus keluar; yang baharu menggantikannya bila siap. */
export function useSenarai(aksi,data){const k=JSON.stringify(data||{}),[s,setS]=useState({}),kini=s.k===k?s:{};
 useEffect(()=>{let on=true;const r=ambil(aksi,data);if(r.ada)setS({k,x:r.ada});r.baru.then(x=>on&&setS({k,x})).catch(e=>on&&!r.ada&&setS({k,err:e.message}));return()=>{on=false}},[aksi,k]);
 return [kini.x||null,kini.err||'']}

/* Tinta: dakwat merebak dari titik sentuhan pada setiap butang */
const tenang=()=>matchMedia('(prefers-reduced-motion: reduce)').matches;
export function pasangTinta(){
 addEventListener('pointerdown',e=>{
  const b=e.button===0&&e.target.closest?.('button,label.cursor-pointer');if(!b||b.disabled||tenang())return;
  const r=b.getBoundingClientRect(),x=e.clientX-r.left,y=e.clientY-r.top,j=Math.hypot(Math.max(x,r.width-x),Math.max(y,r.height-y));
  const bekas=document.createElement('span'),titik=document.createElement('i');bekas.className='tinta';bekas.setAttribute('aria-hidden','true');
  titik.style.cssText=`left:${x-j}px;top:${y-j}px;width:${2*j}px;height:${2*j}px`;bekas.append(titik);b.append(bekas);
  // Dakwat kekal selagi ditekan, kemudian pudar
  let siap=false,lepas=false;const tamat=()=>{if(siap&&lepas){bekas.classList.add('pudar');setTimeout(()=>bekas.remove(),380)}};
  setTimeout(()=>{siap=true;tamat()},260);const l=()=>{lepas=true;tamat();removeEventListener('pointerup',l);removeEventListener('pointercancel',l)};
  addEventListener('pointerup',l);addEventListener('pointercancel',l);
 },{passive:true});
}

/** Pilihan sebaris. Penanda meluncur ke pilihan baharu. isi = [[id, label, bilangan?]] */
export function Segmen({isi,nilai,ubah,label,gelap}){const kotak=useRef(),[p,setP]=useState(null);
 useLayoutEffect(()=>{const k=kotak.current,ukur=()=>{const b=k.querySelector('[aria-pressed=true]');if(b)setP({l:b.offsetLeft,w:b.offsetWidth})};ukur();const o=new ResizeObserver(ukur);o.observe(k);for(const b of k.querySelectorAll('button'))o.observe(b);
  const b=k.querySelector('[aria-pressed=true]');if(b)k.scrollTo?.({left:b.offsetLeft-(k.clientWidth-b.offsetWidth)/2,behavior:'smooth'});return()=>o.disconnect()},[nilai,isi.length]);
 return <div ref={kotak} role="group" aria-label={label} className="segmen">{p&&<span aria-hidden="true" className={'segmen-tanda '+(gelap?'bg-slate-900':'bg-blue-600')} style={{width:p.w,transform:`translateX(${p.l}px)`}}/>}
  {isi.map(([id,t,n])=><button key={id} type="button" aria-pressed={nilai===id} onClick={()=>ubah(id)}>{t}{n>0&&<span className="bil">{n}</span>}</button>)}</div>}

/** Rangka semasa data dimuatkan */
export const Muat=({children})=> <div role="status" className="space-y-3"><span className="block text-xs font-semibold text-slate-500 px-1">{children}</span>{[0,1,2].map(i=><div key={i} aria-hidden="true" className="rangka" style={{animationDelay:i*120+'ms'}}><i/><i/></div>)}</div>;

/** Bar kemajuan kehadiran */
export const Bar=({n,jum,warna})=> <div aria-hidden="true" className="h-1.5 w-full rounded-full bg-slate-100 overflow-hidden"><div className="bar" style={{transform:`scaleX(${jum?n/jum:0})`,background:warna}}/></div>;
