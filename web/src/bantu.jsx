export const BLN=['Jan','Feb','Mac','Apr','Mei','Jun','Jul','Ogos','Sep','Okt','Nov','Dis'],HARI=['Ahad','Isnin','Selasa','Rabu','Khamis','Jumaat','Sabtu'];
export const tkh=iso=>{const [y,m,d]=iso.split('-').map(Number);return {d,m:BLN[m-1],y,hari:HARI[new Date(Date.UTC(y,m-1,d)).getUTCDay()]}};
export const papar=iso=>{const t=tkh(iso);return t.d+' '+t.m+' '+t.y};
export const card='bg-white rounded-3xl border border-slate-200/80 shadow-xs';
export const Kosong=({children})=> <div className={card+' p-8 text-center text-sm text-slate-500'}>{children}</div>;
export const Ralat=({children})=> <div role="alert" className="pop rounded-2xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-bold p-3">{children}</div>;
/** Tajuk halaman: huruf melebar semasa masuk */
export const Kepala=({t,s,children})=> <div className="kepala flex flex-col md:flex-row md:items-end justify-between gap-3 px-1 pt-1 md:pt-2"><div className="min-w-0"><h2 className="tajuk text-2xl md:text-4xl text-slate-900">{t}</h2><p className="text-sm text-slate-500 mt-1 max-w-[65ch]">{s}</p></div>{children}</div>;
