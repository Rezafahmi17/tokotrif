'use client';
import {useState,useEffect} from 'react';
import Link from 'next/link';
import {useRouter} from 'next/navigation';
import RouteGuard from '@/components/ui/RouteGuard';
import {useAuth} from '@/context/AuthContext';
import {useToast} from '@/components/ui/Toast';
import {Clock,IdCard,CheckCircle2,ShieldAlert,QrCode,ArrowRight} from 'lucide-react';
import {Button} from '@/components/ui/Elements';
import {api,imageSrc,storeStatuses} from '@/lib/api';
import {useLiveSync} from '@/lib/useLiveSync';

export default function Page(){
 const {user,refresh}=useAuth(),{show}=useToast(),router=useRouter();
 const [ktmUrl,setKtmUrl]=useState('');
 const [faceUrl,setFaceUrl]=useState('');
 const [nim,setNim]=useState('');
 const [busy,setBusy]=useState(false);

 useEffect(()=>{
  if(!user)return;
  setNim(prev=>prev||user.nim||'');
  setKtmUrl(prev=>prev||user.store?.ktm_url||user.ktm_url||'');
  setFaceUrl(prev=>prev||user.store?.face_url||user.face_url||'');
  if(user.store?.status==='approved'){
   router.replace('/admin-toko');
  }
 },[user,router]);

 useLiveSync(()=>{refresh();},{intervalMs:6000,enabled:Boolean(user&&user.store?.status!=='approved')});

 const uploadDoc=async(type,file)=>{
  if(!file)return;
  setBusy(true);
  try{
   const fd=new FormData();
   fd.append('file',file);
   const res=await api('/auth/upload-doc',{method:'POST',body:fd});
   if(type==='ktm')setKtmUrl(res.url);
   if(type==='face')setFaceUrl(res.url);
   show('Foto berhasil diunggah');
  }catch(e){
   show(e.message,'error');
  }finally{
   setBusy(false);
  }
 };

 const saveDocs=async e=>{
  e.preventDefault();
  setBusy(true);
  try{
   await api('/auth/verification',{method:'PATCH',body:{nim,ktm_url:ktmUrl,face_url:faceUrl}});
   await refresh();
   show('Dokumen verifikasi penjual berhasil diperbarui!');
  }catch(e){
   show(e.message,'error');
  }finally{
   setBusy(false);
  }
 };

 const isSuspended=user?.store?.status==='suspended';

 return (
  <RouteGuard roles={['admin_toko']}>
   <div className="container page-space" style={{maxWidth:740}}>
    <div className="panel" style={{textAlign:'center',padding:36}}>
     {isSuspended?(
      <>
       <ShieldAlert size={56} color="#dc2626" style={{margin:'0 auto 14px'}}/>
       <h1 style={{fontSize:25,color:'#991b1b'}}>Akun Toko Ditangguhkan (Sanksi Komisi)</h1>
       <p className="muted" style={{margin:'10px 0 18px',color:'#7f1d1d'}}>
        {user?.store?.rejection_reason||'Toko Anda ditangguhkan karena menunggak pembayaran komisi penjualan QRIS kepada Super Admin sebanyak 2 kali atau lebih.'}
       </p>
       <div style={{background:'#fef2f2',border:'1px solid #fecaca',borderRadius:12,padding:18,marginBottom:22,textAlign:'left'}}>
        <b style={{color:'#991b1b',display:'block',marginBottom:6}}>Cara Mengaktifkan Kembali Akun Toko Anda:</b>
        <p style={{fontSize:13,color:'#7f1d1d',margin:0}}>
         Untuk mengaktifkan kembali akun toko agar dapat digunakan berjualan seperti semula, Anda wajib <b>membayar dan melunasi seluruh tunggakan komisi penjualan</b> kepada Super Admin melalui QRIS.
        </p>
       </div>
       <div className="flex gap-3 justify-center" style={{justifyContent:'center'}}>
        <Link href="/admin-toko/komisi" className="btn btn-primary" style={{background:'#dc2626',borderColor:'#dc2626'}}>
         <QrCode size={17}/> Bayar & Lunasi Komisi QRIS Sekarang <ArrowRight size={16}/>
        </Link>
        <Button type="button" variant="outline" onClick={refresh}>Periksa Status Akun</Button>
       </div>
      </>
     ):(
      <>
       <Clock size={52} color="#d97706" style={{margin:'0 auto 14px'}}/>
       <h1 style={{fontSize:26}}>Verifikasi Toko & KTM Penjual</h1>
       <p className="muted" style={{margin:'10px 0 20px'}}>
        Status tokomu:{' '}
        <span className={`badge status-${user?.store?.status||'pending'}`} style={{marginLeft:4}}>
         {storeStatuses[user?.store?.status]||user?.store?.status||'Menunggu Verifikasi'}
        </span>
        <br/>
        <span style={{display:'inline-block',marginTop:8}}>
         {user?.store?.status==='rejected'
          ? `Alasan penolakan: ${user.store.rejection_reason||'-'}`
          : 'Super Admin sedang meninjau KTM Mahasiswa dan Foto Muka Penjual sebelum mengaktifkan akses toko. Halaman ini akan otomatis masuk ke Dashboard begitu disetujui.'}
        </span>
       </p>

       {user?.store?.status==='approved'?(
        <Link className="btn btn-primary" href="/admin-toko">Masuk Dashboard Toko</Link>
       ):(
        <form onSubmit={saveDocs} style={{textAlign:'left',background:'#f8fafc',padding:20,borderRadius:12,border:'1px solid #e2e8f0',marginTop:16}}>
         <h3 style={{fontSize:15,marginBottom:12,display:'flex',alignItems:'center',gap:6}}>
          <IdCard size={18} color="#1669e8"/> Kelengkapan Dokumen Verifikasi Penjual
         </h3>
         <div className="form-field">
          <label>NIM / NPM Mahasiswa</label>
          <input value={nim} onChange={e=>setNim(e.target.value)} placeholder="Masukkan NIM Mahasiswa"/>
         </div>
         <div className="form-row">
          <div className="form-field">
           <label>1. Foto KTM Mahasiswa</label>
           <input type="file" accept="image/jpeg,image/png,image/webp" onChange={e=>uploadDoc('ktm',e.target.files?.[0])}/>
           {ktmUrl&&<img src={imageSrc(ktmUrl)} alt="KTM" style={{marginTop:8,height:115,width:185,objectFit:'contain',background:'#0f172a',borderRadius:8,border:'1px solid #cbd5e1'}}/>}
          </div>
          <div className="form-field">
           <label>2. Foto Muka Penjual (Selfie)</label>
           <input type="file" accept="image/jpeg,image/png,image/webp" onChange={e=>uploadDoc('face',e.target.files?.[0])}/>
           {faceUrl&&<img src={imageSrc(faceUrl)} alt="Wajah Penjual" style={{marginTop:8,height:115,width:115,objectFit:'cover',background:'#0f172a',borderRadius:8,border:'1px solid #cbd5e1'}}/>}
          </div>
         </div>
         <div className="flex gap-3 flex-wrap" style={{marginTop:12}}>
          <Button loading={busy}><CheckCircle2 size={15}/> Simpan Dokumen</Button>
          <Button type="button" variant="outline" onClick={refresh}>Periksa Status Verifikasi</Button>
         </div>
        </form>
       )}
      </>
     )}
    </div>
   </div>
  </RouteGuard>
 );
}
