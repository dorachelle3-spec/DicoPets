(() => {
  const $=id=>document.getElementById(id),fields=['date','dog','activity','mood','notes','goal'];
  const db=window.supabase.createClient('https://mmxdlnfntpufwwkdvgzc.supabase.co','sb_publishable_Pa-DX3nwNTZktbWK46KDQg_IuIy8TZP');
  let user=null,entries=[],currentEntry=null;
  const today=()=>{const now=new Date();return new Date(now-now.getTimezoneOffset()*60000).toISOString().slice(0,10)};
  $('date').value=today();
  const escape=s=>String(s||'').replace(/[&<>]/g,x=>({'&':'&amp;','<':'&lt;','>':'&gt;'}[x]));
  const status=(message,ok=false)=>$('status').innerHTML=ok?'<span class="saved">'+message+'</span>':message;
  const toggleWriting=enabled=>['save','new'].forEach(id=>$(id).disabled=!enabled);
  const render=()=>{$('entries').innerHTML=entries.length?entries.map((x,i)=>'<button class="book-spine" data-open="'+i+'"><small>'+escape(x.session_date||'Sans date')+'</small><b>'+escape(x.dog||'Mon chien')+'</b><small>'+escape(x.activity||'Journal canin')+'</small></button>').join(''):'<p class="empty">Aucune page enregistrée. Écris ton premier souvenir avec ton chien.</p>';document.querySelectorAll('[data-open]').forEach(b=>b.onclick=()=>openEntry(Number(b.dataset.open)))};
  const openEntry=i=>{const x=entries[i];if(!x)return;currentEntry=x;$('deleteEntry').style.display='inline-block';$('entryTitle').textContent=x.dog||'Mon chien';$('entryMeta').innerHTML='<div>Date : '+escape(x.session_date||'—')+'</div><div>Activité : '+escape(x.activity||'—')+'</div><div>Humeur : '+escape(x.mood||'—')+'</div>';$('entryNotes').textContent=x.notes||'—';$('entryGoal').textContent=x.goal||'—';$('entryBook').classList.add('open');document.body.classList.add('entry-open');$('entryBook').scrollTop=0};

  let revision=0,request=0;
  const clearFields=()=>{fields.forEach(f=>$(f).value='');$('date').value=today()};
  function dismiss(){
    $('entryBook').classList.remove('open');
    document.body.classList.remove('entry-open');
    $('deleteEntry').style.display='none';
    for(const id of ['entryTitle','entryMeta','entryNotes','entryGoal'])$(id).textContent='';
    currentEntry=null;
  }
  async function load(){
    const turn=++request;
    const {data,error}=await db.from('dog_journal_entries').select('*').eq('user_id',user.id).order('session_date',{ascending:false}).order('created_at',{ascending:false});
    if(turn!==request)return;
    if(error){status('Impossible de charger les pages. Vérifie ta connexion.');return}
    entries=data||[];render();
  }
  $('save').onclick=async()=>{
    if(!user||$('save').disabled)return;
    const notes=$('notes').value.trim();
    if(!notes){status('Écris quelques notes avant d’enregistrer.');return}
    const turn=revision, values=fields.map(f=>$(f).value);
    const entry={user_id:user.id,session_date:$('date').value||null,dog:$('dog').value.trim()||null,activity:$('activity').value.trim()||null,mood:$('mood').value.trim()||null,notes,goal:$('goal').value.trim()||null};
    toggleWriting(false);status('Enregistrement privé…');
    try{
      const {error}=await db.from('dog_journal_entries').insert(entry);
      if(turn!==revision)return;
      if(error)throw error;
      if(fields.every((f,i)=>$(f).value===values[i]))clearFields();
      status('Page enregistrée dans ton journal privé !',true);
    }catch{if(turn===revision)status('Enregistrement impossible. Ton texte est conservé.');return}
    finally{if(turn===revision)toggleWriting(true)}
    await load();
  };
  $('new').onclick=()=>{clearFields();status('Nouvelle page prête.')};
  $('deleteEntry').onclick=async()=>{
    if(!user||!currentEntry||!confirm('Supprimer définitivement cette page ?'))return;
    const turn=revision,entry=currentEntry;
    $('deleteEntry').disabled=true;
    try{
      const {error}=await db.from('dog_journal_entries').delete().eq('user_id',user.id).eq('id',entry.id).select('id').single();
      if(turn!==revision)return;
      if(error)throw error;
      if(currentEntry===entry)dismiss();
      status('Page supprimée.');await load();
    }catch{if(turn===revision)status('Impossible de supprimer cette page.')}
    finally{if(turn===revision)$('deleteEntry').disabled=false}
  };
  $('backLibrary').onclick=()=>{dismiss();$('entries').scrollIntoView({behavior:'smooth'})};
  if($('backLibraryTop'))$('backLibraryTop').onclick=dismiss;
  document.addEventListener('keydown',event=>{if(event.key==='Escape')dismiss()});
  function switchUser(next){
    if(revision&&next?.id===user?.id)return;
    ++request;++revision;
    user=next;entries=[];dismiss();clearFields();render();
    $('deleteEntry').disabled=false;toggleWriting(!!user);
    if(!user)return status('Connecte-toi à ton espace membre pour ouvrir ton journal privé.');
    status('Seul toi peux lire les pages de ton journal privé.',true);
    setTimeout(()=>{if(user===next)load()},0);
  }
  toggleWriting(false);
  db.auth.onAuthStateChange((_,session)=>switchUser(session?.user));
  db.auth.getSession().then(({data})=>{if(!revision)switchUser(data.session?.user)});
  window.addEventListener('pageshow',e=>{if(e.persisted)db.auth.getSession().then(({data})=>switchUser(data.session?.user))});
})();
