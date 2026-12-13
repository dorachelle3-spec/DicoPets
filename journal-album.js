/* Albums séparés par compte, stockés sur cet appareil. */
(()=>{
'use strict';
const universe=document.body.dataset.albumUniverse;if(!universe)return;
const t=(fr,en)=>(document.documentElement.lang.startsWith('en')?en:fr);
const db=window.supabase.createClient('https://mmxdlnfntpufwwkdvgzc.supabase.co','sb_publishable_Pa-DX3nwNTZktbWK46KDQg_IuIy8TZP');
const $=id=>document.getElementById(id);
let account=null,items=[],generation=0;
const storage=new Promise((resolve,reject)=>{const r=indexedDB.open('dicopets-private-albums',1);r.onupgradeneeded=()=>r.result.createObjectStore('albums');r.onsuccess=()=>resolve(r.result);r.onerror=()=>reject(r.error)});
const key=()=>account?account.id+':'+universe:null;
const host=document.createElement('section');host.className='album-panel';host.id='album';host.hidden=true;
host.innerHTML='<h2></h2><p class="album-lead"></p><div class="album-form"><label><span></span><input id="albumPhoto" type="file" accept="image/png,image/jpeg,image/webp"></label><label><span></span><input id="albumCaption" maxlength="120"></label><button class="button" type="button" id="albumSave"></button></div><p id="albumStatus" role="status"></p><div id="albumGrid" class="album-grid"></div>';
const target=document.querySelector('#privateArea .grid,.journal-layout,.library,main .wrap');if(!target)return;target.after(host);
const preparation=document.createElement('p');
const prepareLink=document.createElement('a');
prepareLink.href='rendez-vous.html?univers='+encodeURIComponent(universe);
preparation.append(prepareLink);host.before(preparation);preparation.hidden=true;
  document.head.insertAdjacentHTML('beforeend','<style>.album-panel{margin:34px 0;padding:clamp(22px,4vw,38px);border:1px solid #cfddd1;border-radius:22px;background:#edf4ef;color:#19372f}.album-panel h2{margin:0 0 5px;color:#19372f}.album-lead,.album-status{color:#526d60}.album-form{display:grid;grid-template-columns:1fr 1fr auto;gap:12px;align-items:end}.album-form label{display:grid;gap:6px;font-weight:800}.album-form input{min-width:0;padding:11px;border:1px solid #bdc9bf;border-radius:10px;background:#fff;color:#19372f;font:inherit}.album-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(230px,1fr));gap:17px;margin-top:24px}.album-item{position:relative;overflow:hidden;border-radius:15px;background:#fffdf8;border:1px solid #cfddd1;box-shadow:0 8px 20px #17352612}.album-item img{display:block;width:100%;height:225px;object-fit:cover;background:#e2ece4}.album-item p{margin:0;padding:12px 14px;color:#19372f;font-size:14px}.album-delete{position:absolute;right:9px;top:9px;border:0;border-radius:50%;width:32px;height:32px;background:#983f43;color:#fff;font-weight:900;cursor:pointer}@media(max-width:650px){.album-form{grid-template-columns:1fr}.album-form .button{justify-self:start}.album-grid{grid-template-columns:1fr}.album-item img{height:min(70vw,320px)}}</style>');
async function write(next,owner=key()){
 if(!owner||owner!==key())throw Error('account');
 const database=await storage;
 await new Promise((resolve,reject)=>{const tx=database.transaction('albums','readwrite');tx.objectStore('albums').put(next,owner);tx.oncomplete=resolve;tx.onerror=()=>reject(tx.error);tx.onabort=()=>reject(tx.error)});
 if(owner===key())items=next;
}
function render(){
 $('albumGrid').replaceChildren();
 items.forEach((item,index)=>{
  const card=document.createElement('article');card.className='album-item';
  const image=document.createElement('img');image.src=item.image;image.alt=item.caption;
  const caption=document.createElement('p');caption.textContent=item.caption;
  const remove=document.createElement('button');remove.className='album-delete';remove.textContent='×';remove.setAttribute('aria-label',t('Supprimer','Delete'));
  remove.onclick=async()=>{remove.disabled=true;try{await write(items.filter((_,i)=>i!==index));render()}catch{$('albumStatus').textContent=t('Suppression impossible. Réessaie.','Could not delete. Please try again.');remove.disabled=false}};
  card.append(image,caption,remove);$('albumGrid').append(card);
 });
 if(!items.length)$('albumGrid').textContent=t('Ton album est prêt pour son premier souvenir.','Your album is ready for its first memory.');
}
function labels(){
 prepareLink.textContent=t('Préparer un rendez-vous','Prepare for an appointment');
 host.querySelector('h2').textContent=t('Mon album de souvenirs','My memory album');
 host.querySelector('.album-lead').textContent=t('Album personnel à ce compte sur cet appareil. Les photos sont conservées dans ce navigateur.','Personal album for this account on this device. Photos are stored in this browser.');
 host.querySelectorAll('label span')[0].textContent='Photo';
 host.querySelectorAll('label span')[1].textContent=t('Légende','Caption');
 $('albumSave').textContent=t('Ajouter au livre','Add to album');render();
}
async function changeAccount(user){
 const turn=++generation;account=user;items=[];$('albumPhoto').value='';$('albumCaption').value='';$('albumStatus').textContent='';host.hidden=!user;preparation.hidden=!user;render();if(!user)return;
 if(location.hash==='#album'||location.hash==='#calendrier'){
  requestAnimationFrame(()=>document.getElementById(location.hash.slice(1))?.scrollIntoView());
 }
 try{const database=await storage;const owner=key();const loaded=await new Promise((resolve,reject)=>{const r=database.transaction('albums').objectStore('albums').get(owner);r.onsuccess=()=>resolve(r.result||[]);r.onerror=()=>reject(r.error)});if(turn===generation){items=loaded;render()}}
 catch{if(turn===generation)$('albumStatus').textContent=t('Impossible de lire cet album sur cet appareil.','Unable to read this album on this device.')}
}
  function optimize(file){
    return new Promise((resolve,reject)=>{
      const reader=new FileReader();
      reader.onerror=()=>reject(new Error('read'));
      reader.onload=()=>{
        const image=new Image();
        image.onerror=()=>reject(new Error('image'));
        image.onload=()=>{
          const max=1500,ratio=Math.min(1,max/Math.max(image.width,image.height));
          const canvas=document.createElement('canvas');
          canvas.width=Math.max(1,Math.round(image.width*ratio));
          canvas.height=Math.max(1,Math.round(image.height*ratio));
          canvas.getContext('2d').drawImage(image,0,0,canvas.width,canvas.height);
          resolve(canvas.toDataURL('image/jpeg',0.82));
        };
        image.src=reader.result;
      };
      reader.readAsDataURL(file);
    });
  }

$('albumSave').onclick=async()=>{
 const owner=key();if(!owner)return;
 const file=$('albumPhoto').files[0],caption=$('albumCaption').value.trim();
 if(!file||!caption){$('albumStatus').textContent=t('Choisis une photo et écris une légende.','Choose a photo and write a caption.');return}
 $('albumSave').disabled=true;$('albumStatus').textContent=t('Préparation de la photo…','Preparing the photo…');
 try{const image=await optimize(file);if(owner!==key())return;await write([{image,caption,created:Date.now()},...items],owner);
 if(owner!==key())return;$('albumPhoto').value='';$('albumCaption').value='';render();$('albumStatus').textContent=t('Souvenir enregistré.','Memory saved.')}
 catch{if(owner===key())$('albumStatus').textContent=t('Photo non enregistrée. Vérifie le format et l’espace disponible sur cet appareil.','Photo not saved. Check the format and available device storage.')}
 finally{$('albumSave').disabled=!account}
};
const recover=document.createElement('button');recover.type='button';recover.className='button';
recover.textContent=t('Récupérer mes anciennes photos sur cet appareil','Recover my older photos on this device');
recover.hidden=!localStorage.getItem('dicopets-album-'+universe);host.append(recover);
recover.onclick=async()=>{
 if(!account)return;
 if(!confirm(t('Ces anciennes photos étaient partagées sur cet appareil. Confirme qu’elles t’appartiennent pour les copier dans ton album personnel.','These older photos were shared on this device. Confirm that they belong to you before copying them into your personal album.')))return;
 recover.disabled=true;
 try{const old=JSON.parse(localStorage.getItem('dicopets-album-'+universe)||'[]');const valid=old.filter(x=>typeof x.image==='string'&&x.image.startsWith('data:image/')&&typeof x.caption==='string');await write([...items,...valid.filter(x=>!items.some(y=>y.image===x.image))]);render();$('albumStatus').textContent=t('Anciennes photos récupérées.','Older photos recovered.')}
 catch{$('albumStatus').textContent=t('Récupération impossible. Les anciennes photos sont conservées.','Recovery failed. The older photos have been preserved.')}
 finally{recover.disabled=false}
};
labels();window.addEventListener('dicopets-language-change',labels);
db.auth.getSession().then(({data})=>changeAccount(data.session?.user||null));
db.auth.onAuthStateChange((_event,session)=>{if(session?.user?.id!==account?.id)changeAccount(session?.user||null)});
})();
