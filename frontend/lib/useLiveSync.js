'use client';
import {useEffect,useRef} from 'react';

export function useLiveSync(callback,{intervalMs=10000,enabled=true}={}){
 const cbRef=useRef(callback);
 const lastRunRef=useRef(0);

 useEffect(()=>{
  cbRef.current=callback;
 },[callback]);

 useEffect(()=>{
  if(!enabled||typeof window==='undefined')return;

  const trigger=(force=false)=>{
   if(document.visibilityState==='hidden'&&!force)return;
   const now=Date.now();
   if(!force&&now-lastRunRef.current<1500)return;
   lastRunRef.current=now;
   try{
    cbRef.current?.({silent:true});
   }catch{}
  };

  const onSync=()=>trigger(true);
  const onVisible=()=>{if(document.visibilityState==='visible')trigger(false);};
  const onFocus=()=>trigger(false);
  const onOnline=()=>trigger(true);
  const onStorage=e=>{if(e.key==='kb_sync_ts')trigger(true);};

  window.addEventListener('kb:sync',onSync);
  window.addEventListener('focus',onFocus);
  window.addEventListener('online',onOnline);
  window.addEventListener('storage',onStorage);
  document.addEventListener('visibilitychange',onVisible);

  let bc=null;
  if(typeof BroadcastChannel!=='undefined'){
   try{
    bc=new BroadcastChannel('kb_live_sync');
    bc.onmessage=()=>trigger(true);
   }catch{}
  }

  let timer=null;
  if(intervalMs>0){
   timer=setInterval(()=>{
    if(document.visibilityState==='visible')trigger(false);
   },intervalMs);
  }

  return ()=>{
   window.removeEventListener('kb:sync',onSync);
   window.removeEventListener('focus',onFocus);
   window.removeEventListener('online',onOnline);
   window.removeEventListener('storage',onStorage);
   document.removeEventListener('visibilitychange',onVisible);
   if(bc){try{bc.close();}catch{}}
   if(timer)clearInterval(timer);
  };
 },[enabled,intervalMs]);
}
