'use client';
import {useEffect,useState} from 'react';
import Link from 'next/link';
import {useRouter} from 'next/navigation';
import {Store,ShieldCheck,ArrowLeft,CheckCircle2,Box} from 'lucide-react';
import RouteGuard from '@/components/ui/RouteGuard';
import {Button,Empty} from '@/components/ui/Elements';
import {useToast} from '@/components/ui/Toast';
import {useCart} from '@/context/CartContext';
import {api,rp,imageSrc} from '@/lib/api';
import {useLiveSync} from '@/lib/useLiveSync';

export default function Page(){
 const [cart,setCart]=useState(null);
 const [note,setNote]=useState('');
 const [loading,setLoading]=useState(false);
 const {refresh}=useCart();
 const {show}=useToast();
 const router=useRouter();

 const load=({silent=false}={})=>api('/cart').then(setCart).catch(e=>{if(!silent)show(e.message,'error');});
 useEffect(()=>{load();},[]);
 useLiveSync(load,{intervalMs:12000});

 const checkout=async()=>{
  setLoading(true);
  try{
   const orders=await api('/orders/checkout',{method:'POST',body:{note}});
   await refresh();
   show(`${orders.length} pesanan COD berhasil dibuat!`);
   router.push('/pesanan');
  }catch(e){
   show(e.message,'error');
  }finally{
   setLoading(false);
  }
 };

 return (
  <RouteGuard roles={['customer']}>
   <div className="container page-space">
    <div className="page-heading">
     <Link href="/keranjang" className="text-link" style={{display:'inline-flex',alignItems:'center',gap:5,marginBottom:8}}>
      <ArrowLeft size={14}/> Kembali ke Keranjang
     </Link>
     <h1>Konfirmasi Checkout COD</h1>
     <p>Sistem membuat satu pesanan terpisah untuk setiap toko. Bayar tunai langsung saat bertemu di area kampus.</p>
    </div>

    {!cart?(
     'Memuat ringkasan belanja...'
    ):!cart.groups.length?(
     <Empty title="Keranjang masih kosong" description="Tambahkan produk ke keranjang terlebih dahulu sebelum checkout."/>
    ):(
     <div className="two-column-main">
      <div>
       {cart.groups.map(g=>(
        <div key={g.store_id} className="cart-group">
         <h3><Store size={17} color="#1669e8"/> {g.store_name}</h3>
         {g.items.map(it=>(
          <div key={it.id} className="price-row">
           <div style={{display:'flex',alignItems:'center',gap:10}}>
            <div style={{width:42,height:42,borderRadius:8,overflow:'hidden',background:'#f8fafc',border:'1px solid #e2e8f0',display:'flex',alignItems:'center',justifyContent:'center',flexShrink:0}}>
             {it.image_url?(
              <img src={imageSrc(it.image_url)} alt={it.name} style={{width:'100%',height:'100%',objectFit:'cover'}} onError={e=>{e.currentTarget.style.display='none';}}/>
             ):(
              <Box size={18} color="#94a3b8"/>
             )}
            </div>
            <span><b>{it.name}</b> <span className="muted">× {it.qty}</span></span>
           </div>
           <b>{rp(it.qty*it.price)}</b>
          </div>
         ))}
         <div className="price-row" style={{fontWeight:800,paddingTop:12}}>
          <span>Subtotal Toko</span>
          <b style={{color:'#1669e8'}}>{rp(g.subtotal)}</b>
         </div>
        </div>
       ))}

       <div className="panel">
        <div className="form-field">
         <label>Catatan Pesanan untuk Penjual (Opsional)</label>
         <textarea
          rows={3}
          value={note}
          onChange={e=>setNote(e.target.value)}
          placeholder="Contoh: Saya bisa COD sore hari di sekitar Gedung A / Perpustakaan"
          maxLength={1000}
         />
        </div>
        <div className="info-panel" style={{display:'flex',alignItems:'flex-start',gap:10}}>
         <ShieldCheck size={18} color="#1669e8" style={{flexShrink:0,marginTop:1}}/>
         <div>
          <b>Alur Transaksi COD Aman</b>
          <p style={{marginTop:3}}>
           Stok produk belum dikurangi sampai penjual mengonfirmasi jadwal pertemuan COD. Setelah checkout, gunakan fitur <b>Chat</b> (mendukung foto & video) untuk menyepakati lokasi bertemu, lalu bayar tunai setelah memeriksa barang.
          </p>
         </div>
        </div>
       </div>
      </div>

      <aside className="summary-box">
       <h3>Ringkasan Pembayaran Tunai</h3>
       <div className="price-row"><span>Jumlah Barang</span><b>{cart.count} barang</b></div>
       <div className="price-row"><span>Jumlah Toko</span><b>{cart.groups.length} toko</b></div>
       <div className="price-row"><span>Biaya Pengiriman</span><b style={{color:'#15803d'}}>Gratis (COD)</b></div>
       <div className="price-row total">
        <span>Total Tunai</span>
        <span>{rp(cart.total)}</span>
       </div>
       <Button loading={loading} onClick={checkout} className="w-full" style={{marginTop:14}}>
        <CheckCircle2 size={16}/> Buat {cart.groups.length} Pesanan COD
       </Button>
       <p className="muted text-xs" style={{marginTop:12,textAlign:'center'}}>
        Pembayaran dilakukan tunai langsung kepada penjual saat bertemu.
       </p>
      </aside>
     </div>
    )}
   </div>
  </RouteGuard>
 );
}
