(() => {
  'use strict';
  const $ = id => document.getElementById(id);
  let db;
  const OWNER = 'f22161e4-7528-4fd2-9860-a18be084b1f6';
  let en = false;
  try { en = localStorage.getItem('dicopetsLanguage') === 'en'; } catch {}
  const t = (fr,english) => en ? english : fr;
  document.documentElement.lang = en ? 'en' : 'fr';
  if (en) document.querySelectorAll('[data-en]').forEach(e => e.textContent=e.dataset.en);
  let user, revision=0;
  const status = msg => $('community-status').textContent=msg;
  const links = [...document.querySelectorAll('.community-tabs a')];
  function showPanel(){
    const current = links.find(a=>a.hash===location.hash) || links.find(a=>a.hash==='#sondages');
    for(const link of links){
      const panel = $('panel-'+link.hash.slice(1));
      panel.hidden = link!==current;
      link.setAttribute('aria-controls',panel.id);
      if(link===current) link.setAttribute('aria-current','location');
      else link.removeAttribute('aria-current');
    }
    if(current.hash==='#photos')window.dispatchEvent(new Event('dicopets:show-photos'));
  }
  window.addEventListener('hashchange',showPanel);
  showPanel();
  const el = (tag,txt,cls) => {const x=document.createElement(tag);if(txt)x.textContent=txt;if(cls)x.className=cls;return x;};
  const clear = x => x.replaceChildren();
  const caption={horse:t('Cheval','Horse'),dog:t('Chien','Dog'),cat:t('Chat','Cat')};
  const state={pending:t('En attente','Pending'),accepted:t('Retenue','Accepted'),declined:t('Non retenue','Declined')};
  const check = result => {if(result.error)throw result.error;return result.data;};
  const signedIn = () => !!user && !user.is_anonymous;
  const isOwner = () => user?.id===OWNER;
  const signInText=t('Connecte-toi pour participer.','Sign in to participate.');
  const fail=t('Impossible de terminer cette action. Réessaie.','Could not complete that action. Try again.');
  function profileLink(p){const a=el('a',p.pseudo || t('Membre','Member'),p.id===OWNER?'verified-president':'');a.href='membre.html?id='+encodeURIComponent(p.id);return a;}
  function profileRow(p){const row=el('div',null,'community-head'),img=el('img');img.alt='';img.loading='lazy';const src=p.avatar_url||'';img.src=/^assets\/avatar-(?:0|5|10|15)\.png$/.test(src)||src.startsWith('https://mmxdlnfntpufwwkdvgzc.supabase.co/storage/v1/object/public/avatars/')?src:'assets/avatar-0.png';img.onerror=()=>{img.onerror=null;img.src='assets/avatar-0.png';};row.append(img,profileLink(p));return row;}
  function action(label,run){const b=el('button',label);b.type='button';b.onclick=async()=>{b.disabled=true;try{await run();}catch{status(fail);}finally{b.disabled=false;}};return b;}
  async function polls(){
    const turn=revision;
    const list=check(await db.from('sondages_presidente').select('id,question,choix,ferme,cree_le,sondages_resultats(choix,total)').order('cree_le',{ascending:false}).limit(100))||[];
    const votes=signedIn()?check(await db.from('sondages_votes').select('sondage_id,choix').eq('membre_id',user.id))||[]:[];
    if(turn!==revision)return;
    const host=$('poll-list');clear(host);
    if(!list.length)host.textContent=t('Aucun sondage pour le moment.','No polls yet.');
    for(const poll of list){
      const box=el('article',null,'community-item');box.append(el('h3',poll.question),el('small',poll.ferme?t('Terminé','Closed'):t('Ouvert','Open')));
      const totals=new Map((poll.sondages_resultats||[]).map(x=>[x.choix,Number(x.total)]));const total=[...totals.values()].reduce((a,b)=>a+b,0);
      const voted=votes.find(v=>v.sondage_id===poll.id);
      poll.choix.forEach((label,i)=>{
        const row=el('div',null,'poll-choice');const votes=totals.get(i+1)||0;const pct=total?Math.round(votes/total*100):0;
        row.append(el('span',label+(voted?.choix===i+1?t(' (ton vote)',' (your vote)'):'')),el('small',`${votes} · ${pct}%`));
        const bar=el('progress');bar.max=100;bar.value=pct;bar.setAttribute('aria-label',label);row.append(bar);
        if(!poll.ferme&&!voted&&signedIn())row.append(action(t('Voter','Vote'),async()=>{if(!confirm(t('Confirmer ce vote ? Tu ne pourras pas le modifier.','Confirm your vote? You cannot change it.')))return;check(await db.from('sondages_votes').insert({sondage_id:poll.id,choix:i+1}));await polls();}));box.append(row);
      });
      box.append(el('p',`${total} ${t('vote(s)','vote(s)')}`));
      if(isOwner()&&!poll.ferme)box.append(action(t('Terminer le sondage','Close poll'),async()=>{if(!confirm(t('Terminer ce sondage ?','Close this poll?')))return;check(await db.from('sondages_presidente').update({ferme:true}).eq('id',poll.id).select('id').single());await polls();}));
      if(isOwner())box.append(action(t('Supprimer','Delete'),async()=>{if(!confirm(t('Supprimer ce sondage et ses votes ?','Delete this poll and its votes?')))return;check(await db.from('sondages_presidente').delete().eq('id',poll.id).select('id').single());await polls();}));
      host.append(box);
    }
  }
  async function breeds(){
    const turn=revision,host=$('breed-list');clear(host);
    if(!signedIn())return;
    const rows=check(await db.from('suggestions_races').select('id,auteur_id,univers,race,precision,statut,cree_le').order('cree_le',{ascending:false}).limit(100))||[];
    const authors=isOwner()&&rows.length?check(await db.from('profils_publics').select('id,pseudo').in('id',[...new Set(rows.map(x=>x.auteur_id))]))||[]:[];
    if(turn!==revision)return;
    if(!rows.length)host.textContent=t('Aucune proposition.','No suggestions.');
    for(const row of rows){const card=el('article',null,'community-item');card.append(el('h3',row.race),el('small',`${caption[row.univers]} · ${state[row.statut]}`));if(row.precision)card.append(el('p',row.precision,'community-text'));const author=authors.find(p=>p.id===row.auteur_id);if(author)card.append(profileLink(author));
      if(isOwner()){const actions=el('div',null,'community-actions');for(const key of ['accepted','declined','pending'].filter(s=>s!==row.statut)){actions.append(action(state[key],async()=>{check(await db.from('suggestions_races').update({statut:key}).eq('id',row.id).select('id').single());await breeds();}));}card.append(actions);}
      if(row.auteur_id===user.id||isOwner())card.append(action(t('Supprimer','Delete'),async()=>{if(!confirm(t('Supprimer cette proposition ?','Delete this suggestion?')))return;check(await db.from('suggestions_races').delete().eq('id',row.id).select('id').single());await breeds();}));host.append(card);
    }
  }
  const followed=new Set(),pending=new Set(),feedback=$('follow-status');
  let followTurn=0;
  function updateButtons(){
    document.querySelectorAll('[data-follow]').forEach(button=>{
      const id=button.dataset.follow;
      button.disabled=pending.has(id);
      button.textContent=!signedIn()?t('Se connecter pour suivre','Sign in to follow')
        :followed.has(id)?t('Ne plus suivre','Unfollow'):t('Suivre','Follow');
    });
  }
  function followRow(profile){
    const row=el('div',null,'community-item follow-row');
    row.append(profileRow(profile));
    if(profile.id===user?.id){
      row.append(el('small',t('Ton profil','Your profile')));
      return row;
    }
    const button=el('button');
    button.type='button';
    button.dataset.follow=profile.id;
    button.onclick=async()=>{
      if(!signedIn()){
        signin.open=true;
        $('signin-email').focus();
        return;
      }
      const turn=revision, wanted=!followed.has(profile.id);
      pending.add(profile.id);updateButtons();
      feedback.textContent='';
      try{
        await memberFollow.set(db,user,profile.id,wanted);
        if(turn!==revision)return;
        if(wanted)followed.add(profile.id);else followed.delete(profile.id);
        feedback.textContent=wanted?t('Tu suis maintenant ','Now following ')+profile.pseudo+'.'
          :t('Tu ne suis plus ','No longer following ')+profile.pseudo+'.';
        await follows().catch(unavailable);
      }catch{
        if(turn===revision)feedback.textContent=t('Impossible de modifier le suivi. Réessaie.','Could not update your list. Try again.');
      }finally{pending.delete(profile.id);updateButtons();}
    };
    row.append(button);
    return row;
  }
  async function follows(){
    const turn=++followTurn,host=$('follow-list');
    if(!signedIn()){host.textContent=signInText;return;}
    const rows=check(await db.from('membres_suivis').select('suivi_id').eq('membre_id',user.id).order('cree_le',{ascending:false}))||[];
    if(turn!==followTurn)return;
    const ids=rows.map(r=>r.suivi_id);
    const profiles=new Map();
    for(let i=0;i<ids.length;i+=60){
      const batch=check(await db.from('profils_publics').select('id,pseudo,avatar_url').in('id',ids.slice(i,i+60)));
      if(turn!==followTurn)return;
      for(const p of batch)profiles.set(p.id,p);
    }
    clear(host);followed.clear();
    for(const id of ids){
      followed.add(id);
      if(profiles.has(id))host.append(followRow(profiles.get(id)));
    }
    if(!host.childElementCount)host.textContent=t('Tu ne suis encore aucun membre.','You’re not following anyone yet.');
    updateButtons();
  }
  const searchInput=$('member-search'), searchResults=$('member-results');
  searchResults.setAttribute('aria-live','polite');
  let searchTimer,searchRequest=0;
  async function searchMembers(turn){
    if(!db || !searchInput.value.trim())return;
    const {data,suggested,error}=await memberSearch.search(db,searchInput.value,15,'avatar_url');
    if(turn!==searchRequest)return;
    clear(searchResults);
    if(error){searchResults.textContent=fail;return;}
    if(!data.length)searchResults.textContent=t('Aucun membre trouvé.','No members found.');
    if(suggested)searchResults.append(el('strong',memberSearch.hint(en)));
    for(const profile of data)searchResults.append(followRow(profile));
    updateButtons();
  }
  searchInput.oninput=()=>{
    clearTimeout(searchTimer);
    clear(searchResults);
    const request=++searchRequest;
    searchTimer=setTimeout(()=>searchMembers(request),180);
  };
  $('member-search-form').onsubmit=e=>{
    e.preventDefault();
    clearTimeout(searchTimer);
    searchMembers(++searchRequest);
  };
  function form(id,save){$(id).onsubmit=async event=>{event.preventDefault();const button=event.currentTarget.querySelector('button[type=submit]');if(!signedIn()||button.disabled)return;button.disabled=true;try{await save(event.currentTarget);}catch{status(fail);}finally{button.disabled=false;}};}
  form('poll-form',async form=>{if(!isOwner())return;const question=$('poll-question').value.trim(),choices=$('poll-options').value.split(/\r?\n/).map(x=>x.trim()).filter(Boolean);if(!question||choices.length<2||choices.length>5||new Set(choices.map(x=>x.toLowerCase())).size!==choices.length||choices.some(x=>x.length>100)){status(t('Écris une question et 2 à 5 choix différents (100 caractères chacun).','Enter a question and 2–5 different choices (100 characters each).'));return;}check(await db.from('sondages_presidente').insert({question,choix:choices}));form.reset();$('poll-editor').open=false;await polls();status(t('Sondage publié.','Poll published.'));});
  const breedButton=$('breed-form').querySelector('button');
  const breedStatus=$('breed-status');
  const signin=$('community-signin');
  $('breed-form').onsubmit=async event=>{
    event.preventDefault();
    const race=$('breed-name').value.trim();
    if(!race){$('breed-name').focus();return;}
    if(!db){unavailable();return;}
    breedButton.disabled=true;
    try{
      await syncAccount();
      if(!signedIn()){
        signin.hidden=false;
        signin.open=true;
        $('signin-message').textContent=t('Ta proposition reste sur cette page. Connecte-toi pour l’envoyer.','Your draft stays here. Sign in to send it.');
        $('signin-email').focus();
        return;
      }
      check(await db.from('suggestions_races').insert({race,univers:$('breed-world').value,precision:$('breed-detail').value.trim()}));
      $('breed-form').reset();
      breedStatus.textContent=t('Proposition envoyée.','Suggestion sent.');
      await breeds().catch(unavailable);
    }catch{breedStatus.textContent=t('Envoi impossible. Ton texte est conservé. Réessaie.','Could not send. Your text is still here. Try again.');}
    finally{breedButton.disabled=false;}
  };
  $('breed-form').oninput=()=>{breedStatus.textContent='';};
  $('signin-form').onsubmit=async event=>{
    event.preventDefault();
    const button=event.currentTarget.querySelector('button');
    button.disabled=true;
    $('signin-message').textContent=loading;
    try{
      const result=check(await db.auth.signInWithPassword({email:$('signin-email').value.trim(),password:$('signin-password').value}));
      if(!result.session)throw new Error();
      if(result.session.user.id!==user?.id)refresh(result.session.user);
      if(!$('panel-races').hidden){
        breedStatus.textContent=t('Connexion réussie. Tu peux envoyer ta proposition.','Signed in. You can now send your suggestion.');
        if($('breed-name').value)breedButton.focus();else $('breed-name').focus();
      }
    }catch{$('signin-message').textContent=t('Connexion impossible. Vérifie ton courriel, ton mot de passe et ta connexion.','Could not sign in. Check your credentials and connection.');}
    finally{button.disabled=false;}
  };
  const retry=$('community-retry');
  const loading=t('Chargement…','Loading…');
  function unavailable(){
    status(t('Connexion à la communauté interrompue. Réessaie dans un instant.','Community connection interrupted. Try again shortly.'));
    retry.hidden=false;
  }
  const sdkTimer=setTimeout(unavailable,9000);
  async function refresh(account){
    clearTimeout(sdkTimer);
    const turn=++revision;
    if(user?.id&&user.id!==account?.id){
      $('breed-form').reset();breedStatus.textContent='';
      $('poll-form').reset();$('poll-editor').open=false;
      searchInput.value='';clearTimeout(searchTimer);
    }
    user=account;
    followed.clear();
    feedback.textContent='';
    searchRequest++;
    $('community-signin').hidden=signedIn();
    if(db.rpc)window.clubWall(db,signedIn()?user:null,isOwner(),en);
    $('poll-editor').hidden=!isOwner();
    if(signedIn()){
      signin.open=false;
      $('signin-form').reset();
      $('signin-message').textContent='';
    }
    $('breed-heading').hidden=!signedIn();
    breedButton.textContent=signedIn()?t('Envoyer la proposition','Send suggestion'):t('Me connecter pour envoyer','Sign in to send');
    $('member-search-form').hidden=false;
    $('breed-heading').textContent=isOwner()?t('Toutes les propositions','All suggestions'):t('Mes propositions','My suggestions');
    for(const id of ['member-results','follow-list','breed-list','poll-list']) clear($(id));
    if(searchInput.value)searchInput.oninput();
    retry.hidden=true;
    status('');
    $('poll-list').textContent=loading;
    const timer=setTimeout(()=>{if(turn===revision)unavailable();},10000);
    try{
      await Promise.all([polls(),breeds(),follows()]);
      if(turn===revision && !retry.hidden){retry.hidden=true;status('');}
    }catch{
      if(turn===revision){
        if($('poll-list').textContent===loading)clear($('poll-list'));
        unavailable();
      }
    }finally{clearTimeout(timer);}
  }
  let checkId=0;
  async function syncAccount(force=false){
    const id=++checkId;
    const {session}=check(await db.auth.getSession());
    if(id!==checkId)return;
    if(force || !revision || session?.user?.id!==user?.id)refresh(session?.user);
  }
  function connect(){
    if(db)return;
    try{
      db=window.supabase.createClient('https://mmxdlnfntpufwwkdvgzc.supabase.co','sb_publishable_Pa-DX3nwNTZktbWK46KDQg_IuIy8TZP');
      const recheck=()=>syncAccount().catch(unavailable);
      db.auth.onAuthStateChange(()=>{setTimeout(recheck,0);});
      window.addEventListener('pageshow',event=>{
        if(event.persisted) syncAccount(true).catch(unavailable);
        else recheck();
      });
      window.addEventListener('focus',recheck);
      document.addEventListener('visibilitychange',()=>{if(!document.hidden)recheck();});
      recheck();
    }catch{unavailable();}
  }
  retry.onclick=()=>{if(db)syncAccount(true).catch(unavailable);else location.reload();};
  status(loading);
  if(window.supabase?.createClient)connect();
  else{
    $('community-sdk').addEventListener('load',connect,{once:true});
    $('community-sdk').addEventListener('error',unavailable,{once:true});
    window.addEventListener('load',()=>{if(!db)unavailable();},{once:true});
  }
})();
