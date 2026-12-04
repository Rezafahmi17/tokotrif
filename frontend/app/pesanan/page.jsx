'use client';
import {useEffect,useState} from 'react';
import Link from 'next/link';
import RouteGuard from '@/components/ui/RouteGuard';
import {Badge,Empty} from '@/components/ui/Elements';
import {api,rp,dateID,statuses} from '@/lib/api';
import {useLiveSync} from '@/lib/useLiveSync';

export default function Page(){
 const [data,setData]=useState(null);
 const [status,setStatus]=useState('');
 const [error,setError]=useState('');

 const load=({silent=false}={})=>{
  api(`/orders${status?'?status='+status:''}`).then(setData).catch(e=>{if(!silent)setError(e.message);});
 };
 useEffect(()=>{load();},[status]);
 useLiveSync(load,{intervalMs:8000});

 return (
  <RouteGuard roles={['customer']}>
   <div className="container page-space">
    <div className="page-heading">
     <h1>Pesanan Saya</h1>
     <p>Pantau transaksi COD dan kesepakatan dengan penjual secara otomatis.</p>
    </div>
    <div className="tabs">
     {['','pending','confirmed','paid','completed','cancelled'].map(s=>(
      <button key={s} className={s===status?'active':''} onClick={()=>setStatus(s)}>
       {s?statuses[s]:'Semua'}
      </button>
     ))}
    </div>
    {error?(
     <div className="notice notice-warning">{error}</div>
    ):!data?(
     'Memuat pesanan...'
    ):!data.items.length?(
     <Empty title="Belum ada pesanan"/>
    ):(
     data.items.map(o=>(
      <Link key={o.id} href={`/pesanan/${o.code}`} className="order-card">
       <div className="order-meta">
        <strong>{o.code}</strong>
        <Badge status={o.status}>{statuses[o.status]}</Badge>
       </div>
       <p style={{fontWeight:600,marginBottom:6}}>{o.store_name}</p>
       <div className="between">
        <small className="muted">{dateID(o.created_at)}</small>
        <b style={{color:'#1669e8'}}>{rp(o.total)}</b>
       </div>
      </Link>
     ))
    )}
   </div>
  </RouteGuard>
 );
}
