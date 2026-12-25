/* Races favorites : conservées dans le navigateur et, pour les membres connectés, dans le compte DicoPets. */
(() => {
  const KEY='dicopetsFavorites:guest';
  const universes={horse:'DicoCheval',dog:'DicoChien',cat:'DicoChat'};
  const db=window.supabase?.createClient?.('https://mmxdlnfntpufwwkdvgzc.supabase.co','sb_publishable_Pa-DX3nwNTZktbWK46KDQg_IuIy8TZP');
  const clean=value=>String(value||'').trim().slice(0,80);
  let active,local={},queue=Promise.resolve();
  const guest=()=>{try{return JSON.parse(localStorage.getItem(KEY)||'{}')}catch{return {}}};
  const read=()=>normalise(local);
  const normalise=source=>Object.fromEntries(Object.keys(universes).map(key=>[key,[...new Set((Array.isArray(source?.[key])?source[key]:[]).map(clean).filter(Boolean))].slice(0,40)]));
  function display(value){
    local=normalise(value);
    window.dispatchEvent(new CustomEvent('dicopets-favorites-changed',{detail:read()}));
  }
  function changeAccount(user){
    active=user?.id||null;
    const favorites=active?user.user_metadata?.favorite_breeds:guest();
    display(favorites);
    if(!active){snapshot=null;return}
    // Ne pas appeler le client dans le rappel d’authentification.
    setTimeout(()=>{if(active===user.id)publishProfile(user,normalise(favorites)).catch(()=>{});},0);
  }
  local=normalise(db?{}:guest());
  let snapshot;
  async function publishProfile(user,favorites){
    if(!db||user.is_anonymous||!user.created_at)return;
    const metadata=user.user_metadata||{};
    const profile={
      id:user.id,
      pseudo:user.id==='f22161e4-7528-4fd2-9860-a18be084b1f6'?'DicoPets':(metadata.pseudo||'Visiteur'),
      avatar_url:metadata.avatar_url||'assets/avatar-0.png',
      points:Number(metadata.points||0),
      badges:Array.isArray(metadata.badges)?metadata.badges:[],
      favorites,
      membre_depuis:user.created_at
    };
    const signature=JSON.stringify(profile);
    if(snapshot===signature)return;
    snapshot=signature;
    const {error}=await db.from('profils_publics').upsert(profile,{onConflict:'id'});
    if(error&&snapshot===signature)snapshot=null;
  }
  function modify(world,names,mode){
    if(!Object.hasOwn(universes,world))return Promise.resolve(false);
    const expected=active;
    async function run(){
      const {data,error}=await db?.auth.getUser?.()||{data:{}};
      const user=data?.user;
      if(user&&active===undefined)changeAccount(user);
      if(!user&&active===undefined)changeAccount(null);
      if((expected!==undefined&&expected!==active)||(user?.id||null)!==active||(!user&&error&&error.name!=='AuthSessionMissingError'))return false;
      const next=normalise(user?user.user_metadata?.favorite_breeds:guest());
      const set=new Set(next[world]);
      for(const name of names.map(clean).filter(Boolean)){
        if(mode==='remove'||(mode==='toggle'&&set.has(name)))set.delete(name);else set.add(name);
      }
      if(set.size>40)return false;
      next[world]=[...set];
      if(user){
        const result=await db.auth.updateUser({data:{favorite_breeds:next}});
        if(result.error||result.data?.user?.id!==user.id||active!==user.id)return false;
        await publishProfile(result.data.user,next).catch(()=>{snapshot=null});
        if(active!==user.id)return false;
      }else localStorage.setItem(KEY,JSON.stringify(next));
      display(next);
      return mode==='toggle'?next[world].includes(clean(names[0])):true;
    }
    queue=queue.then(run).catch(()=>false);
    return queue;
  }
  window.DicoPetsFavorites={read,list:world=>read()[world]||[],is:(world,name)=>read()[world]?.includes(clean(name))||false,
    toggle:(w,n)=>modify(w,[n],'toggle'),remove:(w,n)=>modify(w,[n],'remove'),add:(w,names)=>modify(w,names,'add'),
    label:world=>universes[world]||'DicoPets'};
  db?.auth.onAuthStateChange((event,session)=>changeAccount(session?.user));
  db?.auth.getSession?.().then(({data})=>{if(active===undefined)changeAccount(data.session?.user)});
  window.addEventListener('pageshow',e=>{if(e.persisted)db?.auth.getSession?.().then(({data})=>changeAccount(data.session?.user))});
})();
