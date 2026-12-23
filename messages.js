(() => {
  const $ = id => document.getElementById(id);
  const root = 'https://mmxdlnfntpufwwkdvgzc.supabase.co';
  const db = window.supabase?.createClient(root,'sb_publishable_Pa-DX3nwNTZktbWK46KDQg_IuIy8TZP');
  const president = 'f22161e4-7528-4fd2-9860-a18be084b1f6';
  const subjects = {animal:'Question animale',bug:'Correction de bugs',idea:'Idées de fonctionnalités',other:'Autres'};
  const date = new Intl.DateTimeFormat('fr-CA',{dateStyle:'medium'});
  let user, limit = 20, loadId = 0;
  const status = message => { $('status').textContent = message; };
  const node = (tag,text,cls) => { const el = document.createElement(tag); if (text) el.textContent = text; if (cls) el.className = cls; return el; };
  const profileName = (profile,id) => id === president ? '👑 DicoPets · Présidente' : (profile?.pseudo || 'Membre DicoPets');
  function avatar(img, profile) {
    const src = String(profile?.avatar_url || '');
    const valid = /^assets\/avatar-(?:0|5|10|15)\.png$/.test(src) || src.startsWith(root + '/storage/v1/object/public/avatars/');
    img.onerror = () => { img.onerror = null; img.src = 'assets/avatar-0.png'; };
    img.src = valid ? src : 'assets/avatar-0.png';
  }
  function head(profile,id,caption) {
    const header = node('div',null,'community-head'), img = node('img'), details = node('p');
    img.alt = ''; img.loading = 'lazy'; avatar(img,profile);
    details.append(node('strong',profileName(profile,id)),node('small',caption));
    header.append(img,details); return header;
  }

  function replyForm(question, reply, profiles) {
    const details = node('details'), summary = node('summary',reply ? 'Modifier ma réponse' : 'Répondre');
    const form = node('form'), text = node('textarea'), input = node('input'), options = node('select');
    const replyLabel = node('label','Ta réponse'), searchLabel = node('label','Mentionner un membre (facultatif)');
    const mentioned = profiles.get(reply?.mention_id);
    let searchTurn = 0, timer;
    text.required = true; text.maxLength = 1500; text.rows = 4; text.value = reply?.texte || '';
    replyLabel.append(text);
    input.type = 'search'; input.maxLength = 50; input.placeholder = 'Pseudo avec ou sans @';
    searchLabel.append(input);
    options.setAttribute('aria-label','Membre à mentionner'); options.append(new Option('Personne', ''));
    const ownAuthor = profiles.get(question.auteur_id);
    for (const member of [mentioned, ownAuthor]) {
      if (member && member.id !== president && ![...options.options].some(option => option.value === member.id)) options.add(new Option('@'+member.pseudo,member.id));
    }
    if (mentioned) options.value = mentioned.id;
    const send = node('button',reply ? 'Enregistrer ma réponse' : 'Publier ma réponse');
    const hint = node('p'); hint.setAttribute('role','status');
    input.oninput = () => {
      clearTimeout(timer); const current = ++searchTurn;
      const prefix = input.value.trim().replace(/^@/,'');
      if (!prefix) return;
      timer = setTimeout(async () => {
        try {
          const {data,error,suggested} = await memberSearch.search(db,prefix,8,'',president);
          if (current !== searchTurn) return;
          if (error) throw error;
          const previous = options.value;
          const available = new Map([mentioned,ownAuthor,...(data || [])].filter(member => member && member.id !== president).map(member => [member.id,member]));
          options.replaceChildren(new Option('Personne',''),...[...available.values()].map(member=>new Option('@'+member.pseudo,member.id)));
          options.value = available.has(previous) ? previous : '';
          hint.textContent = suggested ? memberSearch.hint(false)+' '+data.map(p=>'@'+p.pseudo).join(', ') : data?.length ? 'Choisis le pseudo dans la liste.' : 'Aucun pseudo trouvé.';
        } catch { if (current === searchTurn) hint.textContent = 'Impossible de rechercher les membres.'; }
      }, 180);
    };
    form.onsubmit = async event => {
      event.preventDefault(); if (user?.id !== president || send.disabled || !text.value.trim()) return;
      send.disabled = true; hint.textContent = 'Envoi…';
      const payload = {texte:text.value.trim(),mention_id:options.value || null};
      try {
        const {data,error} = reply
          ? await db.from('reponses_presidente').update(payload).eq('question_id',question.id).select('question_id').single()
          : await db.from('reponses_presidente').insert({...payload,question_id:question.id}).select('question_id').single();
        if (error || !data) throw error || new Error('save');
        await load('Réponse publiée.');
      } catch { hint.textContent = 'Impossible d’enregistrer la réponse. Ton texte est encore là.'; }
      finally { send.disabled = false; }
    };
    form.append(replyLabel,searchLabel,options,send,hint); details.append(summary,form); return details;
  }

  function card(question, reply, profiles) {
    const article = node('article',null,'assistant-card'); article.id = 'message-'+question.id;
    article.append(head(profiles.get(question.auteur_id),question.auteur_id,`${subjects[question.sujet]} · ${date.format(new Date(question.cree_le))}`));
    article.append(node('p',question.texte,'community-text'));
    if (reply) {
      const box = node('div',null,'community-answer');
      box.append(head(profiles.get(president),president,'Réponse officielle'));
      const member = profiles.get(reply.mention_id);
      if (member) { const link = node('a','@'+member.pseudo); link.href = 'membre.html?pseudo='+encodeURIComponent(member.pseudo); box.append(link); }
      box.append(node('p',reply.texte,'community-text')); article.append(box);
    }
    if (user?.id === president) article.append(replyForm(question, reply, profiles));
    if (user && (user.id === question.auteur_id || user.id === president)) {
      const remove = node('button','Supprimer le message');
      remove.onclick = async () => {
        if (!confirm('Supprimer ce message et sa réponse ?')) return;
        remove.disabled = true;
        try {
          const {data,error} = await db.from('questions_presidente').delete().eq('id',question.id).select('id').single();
          if (error || !data) throw error || new Error('delete');
          await load('Message supprimé.');
        } catch { status('Le message n’a pas pu être supprimé.'); remove.disabled = false; }
      };
      article.append(remove);
    }
    return article;
  }

  async function load(notice = '') {
    const run = ++loadId;
    try {
      const {data,error} = await db.from('questions_presidente').select('id,auteur_id,sujet,texte,cree_le,reponses_presidente(texte,mention_id)').order('cree_le',{ascending:false}).order('id',{ascending:false}).limit(limit+1);
      if (error) throw error;
      const questions = data.slice(0,limit).map(q => ({...q,reply:Array.isArray(q.reponses_presidente) ? q.reponses_presidente[0] : q.reponses_presidente}));
      const ids = [...new Set([president,user?.id,...questions.flatMap(q=>[q.auteur_id,q.reply?.mention_id])].filter(Boolean))];
      const {data:people,error:profileError} = await db.from('profils_publics').select('id,pseudo,avatar_url').in('id',ids);
      if (run !== loadId) return;
      const profiles = new Map((profileError ? [] : people || []).map(profile=>[profile.id,profile]));
      if (user) { const profile = profiles.get(user.id); avatar($('my-avatar'),profile); $('my-name').textContent = profileName(profile,user.id); }
      $('threads').replaceChildren(...questions.map(q=>card(q,q.reply,profiles)));
      if (!questions.length) $('threads').textContent = 'Aucun message pour le moment.';
      $('more').hidden = data.length <= limit;
      if (location.hash.startsWith('#message-')) document.getElementById(location.hash.slice(1))?.scrollIntoView();
      status(notice);
    } catch { if (run === loadId) status('Impossible de charger les messages. Réessaie dans un instant.'); }
  }

  function setUser(next) {
    if (next?.is_anonymous) next = null;
    if (next?.id !== user?.id) { $('question-form').reset(); $('threads').replaceChildren(); }
    user = next;
    $('composer').hidden = !user;
    $('signin').hidden = !!user;
    load();
  }

  $('more').onclick = () => { limit += 20; load(); };
  $('question-form').onsubmit = async event => {
    event.preventDefault();
    const subject = $('subject').value, message = $('message').value.trim(), button = event.currentTarget.querySelector('button');
    if (!user || !Object.hasOwn(subjects,subject) || !message || button.disabled) return;
    button.disabled = true; status('Envoi…');
    try {
      const {error} = await db.from('questions_presidente').insert({sujet:subject,texte:message});
      if (error) throw error;
      $('question-form').reset(); await load('Message publié.');
    } catch { status('Impossible de publier ton message. Ton texte est encore là.'); }
    finally { button.disabled = false; }
  };
  if (!db) { status('La connexion à DicoPets est indisponible.'); return; }
  db.auth.getUser().then(({data})=>setUser(data.user)).catch(()=>setUser(null));
  db.auth.onAuthStateChange((event,session)=>{
    if (event === 'SIGNED_OUT' || (event === 'SIGNED_IN' && session?.user.id !== user?.id)) setTimeout(()=>setUser(session?.user),0);
  });
})();
