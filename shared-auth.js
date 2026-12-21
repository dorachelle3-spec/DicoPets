/* Reuse one Supabase client per page so account widgets share one session. */
(() => {
  const api=window.supabase;
  if(!api?.createClient)return;
  const original=api.createClient;
  const clients=new Map();
  const project='https://mmxdlnfntpufwwkdvgzc.supabase.co';
  api.createClient=function(url,key,options){
    if(url.replace(/\/$/,'')!==project||options!==undefined)return original.call(api,url,key,options);
    if(!clients.has(key))clients.set(key,original.call(api,url,key));
    return clients.get(key);
  };
})();
