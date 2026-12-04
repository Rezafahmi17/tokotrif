function resolveBaseUrl(){
 const envUrl=(process.env.NEXT_PUBLIC_API_URL||'').trim().replace(/\/health\/?$/i,'').replace(/\/+$/,'');
 if(typeof window!=='undefined'){
  const host=window.location.hostname;
  if(host.endsWith('.vercel.app'))return 'https://tokotrif.vercel.app/api';
  if(host!=='localhost'&&host!=='127.0.0.1'&&(!envUrl||envUrl.includes('localhost')||envUrl.includes('127.0.0.1'))){
   return `http://${host}:5000/api`;
  }
 }
 return envUrl||'http://localhost:5000/api';
}
const rawUrl=resolveBaseUrl();
export const API=rawUrl.endsWith('/api')?rawUrl:`${rawUrl}/api`;
export const SERVER=API.replace(/\/api\/?$/,'');
export function imageSrc(path){if(!path)return null;if(/^https?:\/\//.test(path))return path;if(path.startsWith('/uploads/'))return SERVER+path;return path;}
export function emitSyncEvent(path=''){
 if(typeof window==='undefined')return;
 const payload={path,ts:Date.now()};
 try{window.dispatchEvent(new CustomEvent('kb:sync',{detail:payload}));}catch{}
 try{localStorage.setItem('kb_sync_ts',String(payload.ts));}catch{}
 if(typeof BroadcastChannel!=='undefined'){
  try{
   const bc=new BroadcastChannel('kb_live_sync');
   bc.postMessage(payload);
   bc.close();
  }catch{}
 }
}
export async function api(path,{method='GET',body,headers={},silentSync=false,...opts}={}){
 const isForm=typeof FormData!=='undefined'&&body instanceof FormData;
 const token=typeof window!=='undefined'?localStorage.getItem('kb_token'):null;
 const authHeaders=token?{Authorization:`Bearer ${token}`}:{};
 const upperMethod=String(method||'GET').toUpperCase();
 const reqUrl=upperMethod==='GET'?`${API}${path}${path.includes('?')?'&':'?'}_t=${Date.now()}`:`${API}${path}`;
 let response;
 try{
  response=await fetch(reqUrl,{
   method:upperMethod,
   credentials:'include',
   headers:{
    ...authHeaders,
    ...(upperMethod==='GET'?{'Cache-Control':'no-cache','Pragma':'no-cache'}:{}),
    ...(!isForm&&body!==undefined?{'Content-Type':'application/json'}:{}),
    ...headers
   },
   ...(body!==undefined?{body:isForm?body:JSON.stringify(body)}:{}),
   cache:'no-store',
   ...opts
  });
 }
 catch{throw new Error('Tidak dapat terhubung ke server. Periksa koneksi internet Anda dan coba lagi.');}
 const text=await response.text();let result;
 try{result=text?JSON.parse(text):{};}catch{throw new Error('Respons server tidak sesuai format JSON');}
 if(!response.ok){const error=new Error(result.message||'Permintaan gagal');error.status=response.status;error.errors=result.errors;throw error;}
 if(upperMethod!=='GET'&&!silentSync){
  emitSyncEvent(path);
 }
 return result.data;
}
export const rp=(n)=>new Intl.NumberFormat('id-ID',{style:'currency',currency:'IDR',maximumFractionDigits:0}).format(Number(n||0));
export const fmtPct=(n)=>{const v=Number(n||0);return `${Number.isInteger(v)?v:Number(v.toFixed(2))}%`;};
export const dateID=(s)=>s?new Date(String(s).replace(' ','T')+'+07:00').toLocaleString('id-ID',{dateStyle:'medium',timeStyle:'short'}):'-';
export const statuses={pending:'Menunggu toko',confirmed:'Disepakati',paid:'Lunas',completed:'Selesai',cancelled:'Dibatalkan',approved:'Terverifikasi',rejected:'Ditolak',suspended:'Ditangguhkan',active:'Aktif',draft:'Draf',archived:'Diarsipkan',verified:'Terverifikasi',unpaid:'Belum Dibayar',waiting_verification:'Menunggu Verifikasi'};
export const storeStatuses={pending:'Menunggu Verifikasi',approved:'Terverifikasi',rejected:'Ditolak',suspended:'Ditangguhkan'};
