const CACHE='dicopets-v20261213-images';
const CORE=['./','./index.html','./mobile-fixes.css','./lottie-loaders.js','./audit-locale.js','./assets/lottie/horse-walk.json','./assets/lottie/loading-cat.json','./assets/lottie/paws.json','./assets/lottie/moody-dog.json','./assets/avatar-0.png','./assets/image-unavailable.svg','./icon-dicopets-v2.png','./favicon.ico'];
self.addEventListener('install',event=>event.waitUntil(caches.open(CACHE).then(cache=>cache.addAll(CORE)).then(()=>self.skipWaiting())));
self.addEventListener('activate',event=>event.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(key=>key.startsWith('dicopets-')&&key!==CACHE).map(key=>caches.delete(key)))).then(()=>self.clients.claim())));

function usable(request,response){
  return response?.ok && response.status!==206 && (request.destination!=='image' || /^image\//i.test(response.headers.get('Content-Type') || ''));
}
self.addEventListener('fetch',event=>{
  const request=event.request;
  if(request.method!=='GET'||!request.url.startsWith(self.registration.scope)||request.headers.has('Range'))return;
  event.respondWith((async()=>{
    const cache=await caches.open(CACHE).catch(()=>null);
    let response;
    try{
      response=await fetch(request);
      if(usable(request,response)){
        try{await cache?.put(request,response.clone());}catch{}
        return response;
      }
      if(request.destination!=='image')return response;
    }catch{}
    const saved=await cache?.match(request);
    if(usable(request,saved))return saved;
    if(request.mode==='navigate')return await cache?.match('./index.html')||Response.error();
    return response && !response.ok ? response : Response.error();
  })());
});
self.addEventListener('notificationclick',event=>{event.notification.close();event.waitUntil(clients.matchAll({type:'window',includeUncontrolled:true}).then(async list=>{const destination=new URL(event.notification.data?.url||'./index.html',self.registration.scope);if(destination.origin!==self.location.origin)return;const current=list.find(client=>client.url.startsWith(self.registration.scope));if(current){await current.navigate(destination.href);return current.focus()}return clients.openWindow(destination.href)}))});
self.addEventListener('push',event=>{let data={};try{data=event.data?.json()||{}}catch{data={body:event.data?.text()||'Un rappel DicoPets est arrivé.'}}const title=data.title||'Rappel DicoPets',options={body:data.body||'Un événement approche.',icon:'/DicoPets/icon-dicopets-v2.png',badge:'/DicoPets/icon-dicopets-v2.png',tag:data.tag||'dicopets-push',data:{url:data.url||'/DicoPets/index.html'}};event.waitUntil(self.registration.showNotification(title,options))});
