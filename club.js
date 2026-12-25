(() => {
  const $=id=>document.getElementById(id);
  const check=result=>{if(result.error)throw result.error;return result.data;};
  const node=(tag,text)=>{const n=document.createElement(tag);n.textContent=text;return n;};
  const wall=$('wall'), status=$('wall-status'), form=$('photo-form'), more=$('more-photos');
  let account,db,owner,english,turn=0,limit=8,voted,busy=false,archive=false;
  const t=(fr,en)=>english?en:fr;
  const retry=$('wall-retry');
  retry.onclick=()=>load();
  const error=()=>{retry.hidden=false;status.textContent=t('Action impossible. Vérifie ta connexion puis réessaie.','Unable to complete this action. Check your connection and retry.');};
  function button(card,label,action){
    const b=node('button',label);
    b.type='button';
    b.onclick=async()=>{
      if(busy)return;
      busy=true;b.disabled=true;
      try{await action();}catch{error();}
      finally{busy=false;b.disabled=false;}
    };
    card.append(b);
  }
  function photoCard(photo,winner=false){
    const card=node('article',''), img=document.createElement('img');
    img.src=photo.photo;img.alt=photo.nom;img.loading='lazy';
    const body=node('div','');
    const date=new Date(photo.semaine+'T12:00:00Z').toLocaleDateString(english?'en-CA':'fr-CA',{month:'long',day:'numeric',timeZone:'UTC'});
    body.append(node('h3',photo.nom),node('small',t('Semaine du ','Week of ')+date+' · '+photo.votes+(photo.votes===1?' vote':' votes')));
    if(photo.legende)body.append(node('p',photo.legende));
    card.append(img,body);
    const mine=account?.id===photo.auteur;
    if(!photo.publie){
      body.append(node('p',t('En attente de validation','Awaiting review')));
      if(owner)button(body,t('Publier','Publish'),async()=>{
        check(await db.from('dp_photos').update({publie:true}).eq('id',photo.id).select('id').single());
        await load();
      });
    }else if(!archive && !winner && account && !mine){
      if(voted===photo.id)body.append(node('p',t('♥ Ton vote','♥ Your vote')));
      else if(!voted)button(body,t('Voter','Vote'),async()=>{
        if(!confirm(t('Voter pour '+photo.nom+' ? Ton vote est définitif.','Vote for '+photo.nom+'? Your vote is final.')))return;
        const {error}=await db.from('dp_votes').insert({photo_id:photo.id});
        if(!await load())return;
        status.textContent=error?t('Vote non enregistré. Vérifie la semaine et ton vote.','Vote not recorded. Check the week and your vote.'):t('Merci pour ton vote !','Thanks for voting!');
      });
    }
    if(mine||owner)button(body,t('Retirer','Remove'),async()=>{
      if(!confirm(t('Supprimer cette photo et ses votes ?','Delete this photo and its votes?')))return;
      check(await db.from('dp_photos').delete().eq('id',photo.id).select('id').single());
      await load();
    });
    return card;
  }
  async function load(){
    if(!db || $('panel-photos').hidden)return;
    const revision=++turn;
    retry.hidden=true;
    status.textContent=t('Chargement…','Loading…');
    try{
      const week=check(await db.rpc('dp_semaine'));
      if(revision!==turn)return;
      const previous=new Date(Date.parse(week+'T00:00:00Z')-604800000).toISOString().slice(0,10);
      const feed=db.from('dp_photos').select('*');
      const [result,choice,mine,top]=await Promise.all([
        (archive?feed.lt('semaine',week):feed.eq('semaine',week)).order('publie').order('cree',{ascending:false}).limit(limit+1),
        account?db.from('dp_votes').select('photo_id').eq('membre',account.id).eq('semaine',week).maybeSingle():{data:null},
        account?db.from('dp_photos').select('id').eq('auteur',account.id).eq('semaine',week).maybeSingle():{data:null},
        db.from('dp_photos').select('*').eq('semaine',previous).eq('publie',true).gt('votes',0).order('votes',{ascending:false}).order('cree').limit(1)
      ]);
      if(revision!==turn)return;
      const photos=check(result);
      voted=check(choice)?.photo_id;
      $('photo-entry').hidden=archive || !account || !!check(mine);
      const winner=check(top)[0];
      $('winners').replaceChildren();
      if(winner&&!archive)$('winners').append(node('h3',t('🏆 La vedette de la semaine passée','🏆 Last week’s winner')),photoCard(winner,true));
      wall.replaceChildren(...photos.slice(0,limit).map(p=>photoCard(p)));
      more.hidden=photos.length<=limit;
      status.textContent=!photos.length?t('Pas encore de photo.','No photos yet.'):voted&&!archive?t('Ton vote est enregistré.','Your vote is recorded.'):'';
      return true;
    }catch{if(revision===turn)error();}
  }
  // Export only pixels. Original location and camera metadata stay on the device.
  async function resize(file){
    if(!file || !['image/jpeg','image/png','image/webp'].includes(file.type))throw new Error();
    const bmp=await createImageBitmap(file);
    try{
      const canvas=document.createElement('canvas'),ctx=canvas.getContext('2d');
      for(const size of [1280,960,720,480]){
        const scale=Math.min(1,size/Math.max(bmp.width,bmp.height));
        canvas.width=Math.max(1,Math.round(bmp.width*scale));
        canvas.height=Math.max(1,Math.round(bmp.height*scale));
        ctx.fillStyle='white';ctx.fillRect(0,0,canvas.width,canvas.height);
        ctx.drawImage(bmp,0,0,canvas.width,canvas.height);
        const jpeg=canvas.toDataURL('image/jpeg',.82);
        if(jpeg.length<=450000)return jpeg;
      }
      throw new Error();
    }finally{bmp.close();}
  }
  form.onsubmit=async event=>{
    event.preventDefault();
    if(!account||busy)return;
    const uid=account.id,submit=form.querySelector('button');
    const nom=$('animal-name').value.trim(),legende=$('photo-caption').value.trim();
    if(!nom)return $('animal-name').focus();
    busy=true;submit.disabled=true;
    try{
      let photo;
      try{photo=await resize($('pet-image').files[0]);}
      catch{status.textContent=t('Choisis une photo JPEG, PNG ou WebP lisible.','Choose a valid JPEG, PNG or WebP.');return;}
      if(uid!==account?.id)return;
      check(await db.from('dp_photos').insert({nom,legende,photo}));
      if(uid!==account?.id)return;
      form.reset();$('photo-entry').open=false;$('photo-entry').hidden=true;
      if(!await load())return;
      status.textContent=t('Photo envoyée pour validation.','Photo sent for review.');
    }catch{error();}
    finally{busy=false;submit.disabled=false;}
  };
  more.onclick=()=>{limit+=8;load();};
  $('photo-archive').onclick=()=>{
    if(busy)return;
    archive=!archive;limit=8;
    wall.replaceChildren();$('winners').replaceChildren();more.hidden=$('photo-entry').hidden=true;
    $('photo-archive').textContent=archive?t('Cette semaine','This week'):t('Anciennes photos','Past photos');
    load();
  };
  window.clubWall=(client,user,isOwner,en)=>{
    ++turn;
    if(account?.id!==user?.id){
      form.reset();$('photo-entry').open=false;
      archive=false;limit=8;$('photo-archive').textContent=en?'Past photos':'Anciennes photos';
      status.textContent='';retry.hidden=true;
    }
    db=client;account=user;owner=isOwner;english=en;
    wall.replaceChildren();$('winners').replaceChildren();
    $('photo-entry').hidden=more.hidden=true;
    load();
  };
  // The tab controller emits this after making the wall visible.
  window.addEventListener('dicopets:show-photos',load);
  const gifts=[
    ['Trouve un nom de renne pour ton animal.','Invent a reindeer name for your pet.'],
    ['🎁 Fond d’écran : le cheval en liberté','🎁 Wallpaper: running horse','assets/hero-dicocheval.png'],
    ['Dessine ton animal sans lever le crayon.','Draw your pet without lifting your pencil.'],
    ['Devine la race d’un chien avec un ami.','Guess a dog breed with a friend.','dicochien.html?section=races'],
    ['Écris trois mots qui décrivent ton compagnon.','Write three words that describe your pet.'],
    ['🎁 Fond d’écran : le chat du jardin','🎁 Wallpaper: garden cat','assets/dicopets-chat.jpg'],
    ['Imagine le journal secret de ton animal pendant une journée.','Imagine a day in your pet’s secret diary.'],
    ['Choisis une race de cheval que tu ne connais pas.','Pick a horse breed you don’t know.','races.html'],
    ['Prends une photo de ton animal en pleine sieste.','Take a photo of your sleeping pet.'],
    ['Trouve un animal dont le nom commence par chaque lettre de NOËL.','Find an animal for every letter of SNOW.'],
    ['🎁 Fond d’écran : la meute','🎁 Wallpaper: the pack','assets/dicopets-chien.jpg'],
    ['Écris un merci à la personne qui prend soin de ton animal.','Thank someone who looks after your pet.'],
    ['Défi : retrouve le garrot sur un dessin de cheval.','Find the withers on a horse drawing.','anatomie.html'],
    ['Imagine une carte de vœux signée d’une empreinte de patte.','Make a greeting card signed with a paw print.'],
    ['Trouve trois races de chats à poil long.','Find three long-haired cat breeds.','dicochat.html#races'],
    ['Invente une chanson de quatre lignes sur ton compagnon.','Make up a four-line song about your pet.'],
    ['Décris ton meilleur souvenir avec un animal.','Describe your favourite animal memory.'],
    ['Pars en voyage sur la carte des races.','Explore the world of horse breeds.','carte-races.html'],
    ['Imagine le superpouvoir de ton animal.','Imagine your pet’s superpower.'],
    ['Fais un collage de tes trois photos préférées.','Make a collage of your three favourite photos.'],
    ['Défi des yeux fermés : dessine un chat en dix secondes.','Close your eyes and draw a cat in ten seconds.'],
    ['Écris un vœu pour les animaux des refuges.','Write a wish for shelter animals.'],
    ['Partage ton plus beau portrait sur le mur.','Share your favourite portrait.','#photos'],
    ['🎁 Joyeux Noël ! Ta bannière « Nuit étoilée » est offerte jusqu’au 31 décembre.','🎁 Merry Christmas! Claim your free Starry Night banner through December 31.']
  ];
  function calendar(){
    const en=document.documentElement.lang==='en';
    const now=new Date();
    const day=now.getMonth()===11?now.getDate():0;
    const key='dpAdvent'+now.getFullYear();
    const opened=new Set();
    try{JSON.parse(localStorage.getItem(key)||'[]').forEach(d=>opened.add(d));}catch{}
    const host=$('advent');host.replaceChildren();
    $('gift').replaceChildren();
    gifts.forEach((gift,index)=>{
      const n=index+1;
      const b=node('button',(opened.has(n)?'✓ ':'')+n);
      b.disabled=n>day;
      b.onclick=()=>{
        opened.add(n);
        try{localStorage.setItem(key,JSON.stringify([...opened]));}catch{}
        b.textContent='✓ '+n;
        const box=$('gift');box.replaceChildren(node('strong',n+' · '+gift[en?1:0]));
        if(gift[2]){
          const a=node('a',en?'Open →':'Ouvrir →');
          a.href=gift[2];box.append(' ',a);
        }
        if(n===24)box.append(node('p',en?'Select it in the member shop.':'Choisis-la dans la boutique de ton espace membre.'));
        box.scrollIntoView({block:'nearest'});
      };
      host.append(b);
    });
  }
  window.addEventListener('hashchange',()=>{if(location.hash==='#avent')calendar();});
  document.addEventListener('DOMContentLoaded',calendar);
})();
