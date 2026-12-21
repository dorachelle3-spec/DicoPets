/* Espace membre : profil, points, avatars et notifications. */
(() => {
  if(!window.supabase?.createClient)return;
  const db=window.supabase.createClient('https://mmxdlnfntpufwwkdvgzc.supabase.co','sb_publishable_Pa-DX3nwNTZktbWK46KDQg_IuIy8TZP');
  const OWNER='f22161e4-7528-4fd2-9860-a18be084b1f6';
  const button=document.getElementById('topVisitorAccess');
  if(!button)return;
  const avatars=[
    {points:0,src:'assets/avatar-0.png',name:'Avatar de départ',en:'Default avatar'},
    {points:10,src:'assets/avatar-5.png',name:'Cheval pie',en:'Pinto horse'},
    {points:15,src:'assets/avatar-10.png',name:'Cheval alezan',en:'Chestnut horse'},
    {points:20,src:'assets/avatar-15.png',name:'Frison',en:'Friesian'}
  ];
  const style = document.createElement('link');
  style.rel = 'stylesheet';
  style.href = new URL('member-area.css?v=20261212-notebooks', document.currentScript.src).href;
  document.head.append(style);
  const t = (fr, en) => document.documentElement.lang.startsWith('en') ? en : fr;
  document.body.insertAdjacentHTML('beforeend', `
<dialog class="member-modal" id="memberModal" aria-labelledby="memberTitle">
      <div class="member-box">
        <header class="member-heading">
          <h2 id="memberTitle" data-member-en="My member area">Mon espace membre</h2>
          <button type="button" class="member-close" id="memberClose" aria-label="Fermer">×</button>
        </header>
        <div class="member-overview">
          <img id="memberAvatar" class="member-avatar" alt="Photo de profil">
          <div class="member-identity">
            <label for="memberPseudo" data-member-en="Username">Pseudo</label>
            <input id="memberPseudo" maxlength="40" placeholder="Choisis ton pseudo">
            <p id="memberEmail" class="member-status"></p>
            <p id="memberJoined" class="member-status"></p>
          </div>
          <div class="member-points">
            <h3 data-member-en="My points">Mes points</h3>
            <p class="points-total" id="memberPoints">0 point</p>
            <p class="member-status" data-member-en="1 point per minute while this page is visible.">1 point par minute quand cette page est visible.</p>
          </div>
        </div>
        <div class="member-actions">
          <button type="button" class="btn" id="saveMemberProfile" data-member-en="Save my profile">Enregistrer mon profil</button>
          <p id="memberStatus" class="member-status" role="status"></p>
        </div>
        <div class="member-sections">
          <details>
            <summary data-member-en="Community">Communauté</summary>
            <div class="member-section-content member-notebooks">
              <a href="communaute.html#suivis" data-member-en="Members I follow">Membres suivis</a>
              <a href="communaute.html#races" data-member-en="Suggest a breed">Proposer une race</a>
              <a href="communaute.html#sondages" data-member-en="President’s polls">Sondages de la présidente</a>
            </div>
          </details>
          <details>
            <summary data-member-en="My notebooks">Mes carnets</summary>
            <div class="member-section-content member-notebooks">
              <div>
                <h3>DicoCheval</h3>
                <a href="journal.html" data-member-en="Journal">Journal</a>
                <a href="calendrier-cheval.html" data-member-en="Calendar">Calendrier</a>
                <a href="journal.html#album" data-member-en="Album">Album</a>
              </div>
              <div>
                <h3>DicoChien</h3>
                <a href="journal-chien.html" data-member-en="Journal">Journal</a>
                <a href="journal-chien.html#calendrier" data-member-en="Calendar">Calendrier</a>
                <a href="journal-chien.html#album" data-member-en="Album">Album</a>
              </div>
              <div>
                <h3>DicoChat</h3>
                <a href="journal-chat.html" data-member-en="Journal">Journal</a>
                <a href="journal-chat.html#calendrier" data-member-en="Calendar">Calendrier</a>
                <a href="journal-chat.html#album" data-member-en="Album">Album</a>
              </div>
            </div>
          </details>
          <details>
            <summary data-member-en="Avatars">Avatars</summary>
            <div class="member-section-content">
              <div class="avatar-grid" id="avatarGrid"></div>
              <label for="memberAvatarFile" data-member-en="Personal photo — 40 points">Photo personnelle — 40 points</label>
              <input id="memberAvatarFile" type="file" accept="image/png,image/jpeg,image/webp">
              <p id="avatarHint" class="avatar-upload-lock"></p>
            </div>
          </details>
          <details id="memberBadges">
            <summary data-member-en="My badges">Mes badges</summary>
            <div class="member-section-content"><div class="member-badge-list"></div></div>
          </details>
          <details id="memberFavorites">
            <summary data-member-en="My favourite breeds">Mes races favorites</summary>
            <div class="member-section-content">
              <div class="member-badge-list"></div>
              <p class="member-status" data-member-en="Add them from the breed profiles.">Ajoute-les directement depuis les fiches de races.</p>
            </div>
          </details>
          <details class="member-inbox">
            <summary data-member-en="Inbox">Boîte de réception</summary>
            <div class="member-section-content">
              <label class="auto-delete"><input id="memberAutoDelete" type="checkbox"><span data-member-en="Automatically delete notifications after reading">Supprimer automatiquement les notifications après lecture</span></label>
              <div id="memberNotifications"></div>
            </div>
          </details>
          <details>
            <summary data-member-en="Account settings">Réglages du compte</summary>
            <div class="member-section-content member-account-actions">
              <button type="button" class="btn" id="memberSignOut" data-member-en="Sign out">Se déconnecter</button>
              <button type="button" class="btn danger delete-account" id="deleteMemberAccount" data-member-en="Permanently delete my account">Supprimer définitivement mon compte</button>
            </div>
          </details>
        </div>
      </div>
    </dialog>
  `);
  const $ = id => document.getElementById(id);
  const modal = $('memberModal');
  let currentUser = null;
  let chosenAvatar = '';
  let previewUrl;
  const reservedName=value=>String(value||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]/g,'').includes('dicocheval');
  const esc=value=>String(value||'').replace(/[&<>'"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;',"'":'&#039;','"':'&quot;'}[c]));
  const isOwner=user=>user?.id===OWNER;
  const getPoints = user => Math.max(0, Number(user?.user_metadata?.points) || 0);
  const interval = 15000;
  let visibleSince = document.hidden ? null : Date.now();
  let pointsBusy = false;
  let sessionUserId;

  function withPointsLock(userId, action) {
    return navigator.locks
      ? navigator.locks.request('dicopets-points-' + userId, action)
      : action();
  }

  async function updatePoints() {
    if (!sessionUserId || pointsBusy || visibleSince === null) return;
    const userId = sessionUserId;
    const now = Date.now();
    const start = Math.max(visibleSince, now - interval);
    if (now <= start) return;
    pointsBusy = true;
    try {
      await withPointsLock(userId, async () => {
        const {data: {user: live}} = await db.auth.getUser();
        if (live?.id !== userId) return;
        const profile = live.user_metadata || {};
        const checkpoint = Date.parse(profile.active_points_checkpoint);
        const elapsed = Math.max(0, now - Math.max(start, Number.isFinite(checkpoint) ? checkpoint : start));
        if (!elapsed) return;
        const total = Math.max(0, Number(profile.active_points_millis) || 0) + elapsed;
        const earned = Math.floor(total / 60000);
        const {data, error} = await db.auth.updateUser({data: {
          ...(earned ? {points: getPoints(live) + earned} : {}),
          active_points_millis: total % 60000,
          active_points_checkpoint: new Date(now).toISOString()
        }});
        if (error || !data.user) return;
        if (currentUser?.id === data.user.id) {
          currentUser = data.user;
          if (earned && modal.open) renderAvatars();
        }
        if (earned) window.dispatchEvent(new Event('dc-points-changed'));
      });
    } catch {
      // A failed request must not change the displayed balance.
    } finally {
      pointsBusy = false;
    }
  }
  async function refreshButton() {
    const {data: {user}} = await db.auth.getUser();
    button.removeAttribute('data-fr');button.removeAttribute('data-en');
    button.textContent = user ? t('Mon espace membre', 'My member area') : t('Se connecter', 'Sign in');
    const {count} = user
      ? await db.from('notifications').select('id', {count: 'exact', head: true}).eq('destinataire_id', user.id).eq('lu', false)
      : {count: 0};
    button.dataset.notifications = String(count || 0);
    button.textContent = user ? t('Mon espace membre', 'My member area') : t('Se connecter', 'Sign in');
    if (count) {
      const badge = document.createElement('span');
      badge.className = 'notification-badge';
      badge.textContent = count;
      button.append(' ', badge);
    }
  }

  async function loadInbox() {
    const userId = currentUser?.id;
    if (!userId) return;
    const target = $('memberNotifications');
    target.textContent = t('Chargement…', 'Loading…');
    const {data, error} = await db.from('notifications').select('*').eq('destinataire_id', userId).order('cree_le', {ascending: false}).limit(30);
    if (currentUser?.id !== userId || !modal.open || !inbox.open) return;
    if (error) {
      target.textContent = t('Impossible de charger les notifications.', 'Unable to load notifications.');
      return;
    }
    const date = new Intl.DateTimeFormat(t('fr-CA', 'en-CA'), {day: 'numeric', month: 'short', year: 'numeric'});
    const notifications = data || [];
    target.innerHTML = notifications.map(item => `<div class="member-notification ${item.lu ? '' : 'unread'}">${esc(item.texte)}<br><small>${date.format(new Date(item.cree_le))}</small></div>`).join('');
    if (!notifications.length) target.textContent = t('Aucune notification pour le moment.', 'No notifications yet.');
    const unread = notifications.filter(item => !item.lu).map(item => item.id);
    if (unread.length) {
      if ($('memberAutoDelete').checked) await db.from('notifications').delete().in('id', unread);
      else await db.from('notifications').update({lu: true}).in('id', unread);
      refreshButton();
    }
  }
  function ownedAvatars(){return Array.isArray(currentUser?.user_metadata?.purchased_avatars)?currentUser.user_metadata.purchased_avatars:[]}
  async function chooseAvatar(src) {
    const avatar = avatars.find(item => item.src === src);
    if (!avatar || !currentUser) return;
    const userId = currentUser.id;
    const costsPoints = !isOwner(currentUser) && avatar.points && !ownedAvatars().includes(src);
    if (costsPoints) {
      if (!confirm(t(`Débloquer cet avatar pour ${avatar.points} points ?`, `Unlock this avatar for ${avatar.points} points?`))) return;
      const unlocked = await withPointsLock(userId, async () => {
        const {data: {user}} = await db.auth.getUser();
        if (user?.id !== userId) return false;
        currentUser = user;
        const owned = ownedAvatars();
        if (owned.includes(src)) return true;
        if (getPoints(user) < avatar.points) return false;
        const {data, error} = await db.auth.updateUser({data: {
          points: getPoints(user) - avatar.points,
          purchased_avatars: [...owned, src]
        }});
        if (error || !data.user) return false;
        currentUser = data.user;
        return true;
      });
      if (!unlocked) {
        $('memberStatus').textContent = t('Impossible de débloquer cet avatar.', 'Unable to unlock this avatar.');
        renderAvatars();
        return;
      }
      $('memberStatus').textContent = t(`Avatar débloqué (−${avatar.points} points).`, `Avatar unlocked (−${avatar.points} points).`);
    }
    chosenAvatar = src;
    $('memberAvatar').src = src;
    clearPreview();
    renderAvatars();
  }

  function renderAvatars() {
    if (!currentUser) return;
    const points = getPoints(currentUser);
    const owner = isOwner(currentUser);
    const owned = ownedAvatars();
    $('memberPoints').textContent = points + (points === 1 ? ' point' : ' points');
    $('avatarGrid').innerHTML = avatars.map(avatar => {
      const saved = owned.includes(avatar.src);
      const available = owner || !avatar.points || saved || points >= avatar.points;
      const label = !avatar.points ? t('Départ', 'Default') : saved ? t('Débloqué', 'Unlocked') : avatar.points + ' points';
      return `<button type="button" class="avatar-choice" data-avatar="${avatar.src}" aria-pressed="${chosenAvatar === avatar.src}" ${available ? '' : 'disabled'}><img src="${avatar.src}" alt="${t(avatar.name, avatar.en)}"><span>${label}</span></button>`;
    }).join('');
    $('avatarGrid').querySelectorAll('[data-avatar]').forEach(choice => {
      choice.onclick = () => chooseAvatar(choice.dataset.avatar);
    });
    const custom = owner || currentUser.user_metadata?.custom_avatar_unlocked || points >= 40;
    $('memberAvatarFile').disabled = !custom;
    $('avatarHint').textContent = custom
      ? t('Tu peux choisir une image personnelle.', 'You can choose a personal photo.')
      : t('Débloque ta photo personnelle à 40 points.', 'Unlock a personal photo at 40 points.');
  }
  function renderFavorites(favorites) {
    if (!currentUser) return;
    const worlds = {horse: 'DicoCheval', dog: 'DicoChien', cat: 'DicoChat'};
    const saved = currentUser.user_metadata?.favorite_breeds || {};
    const local = window.DicoPetsFavorites?.read() || {};
    const box = $('memberFavorites').querySelector('.member-badge-list');
    box.replaceChildren();
    for (const [world, label] of Object.entries(worlds)) {
      const names = favorites?.[world] || [...new Set([...(saved[world] || []), ...(local[world] || [])])];
      for (const name of names) {
        const chip = document.createElement('span');
        chip.className = 'member-favorite';
        const source = document.createElement('small');
        source.textContent = label;
        const remove = document.createElement('button');
        remove.type = 'button';
        remove.className = 'member-favorite-remove';
        remove.setAttribute('aria-label', t(`Retirer ${name} des favoris`, `Remove ${name} from favourites`));
        remove.textContent = '×';
        remove.onclick = () => window.DicoPetsFavorites?.remove(world, name);
        if (!window.DicoPetsFavorites) remove.hidden = true;
        chip.append(name, source, remove);
        box.append(chip);
      }
    }
    if (!box.childElementCount) box.textContent = t('Aucune race favorite pour le moment.', 'No favourite breeds yet.');
  }
  const inbox = modal.querySelector('.member-inbox');
  const languageLabels = [...modal.querySelectorAll('[data-member-en]')].map(element => [element, element.textContent]);

  function translate() {
    for (const [element, fr] of languageLabels) element.textContent = t(fr, element.dataset.memberEn);
    $('memberClose').setAttribute('aria-label', t('Fermer', 'Close'));
    $('memberAvatar').alt = t('Photo de profil', 'Profile photo');
    $('memberPseudo').placeholder = t('Choisis ton pseudo', 'Choose your username');
    if (currentUser && modal.open) {
      renderIdentity();
      renderAvatars();
      renderFavorites();
    }
    refreshButton();
  }

  function renderIdentity() {
    $('memberEmail').textContent = currentUser.email || '';
    const date = new Date(currentUser.created_at).toLocaleDateString(t('fr-CA', 'en-CA'), {year: 'numeric', month: 'long', day: 'numeric'});
    $('memberJoined').textContent = t('Membre depuis le ', 'Member since ') + date;
  }

  async function openProfile(focusInbox) {
    const {data: {user}} = await db.auth.getUser();
    if (!user) {
      const login = $('commentAuthModal');
      if (login) login.classList.add('open');
      else location.href = 'index.html?createAccount=1';
      return;
    }
    if (modal.open) return;
    currentUser = user;
    const profile = user.user_metadata || {};
    chosenAvatar = profile.avatar_url || avatars[0].src;
    $('memberAvatar').src = chosenAvatar;
    clearPreview();
    $('memberPseudo').value = profile.pseudo || '';
    $('memberAutoDelete').checked = !!profile.auto_delete_notifications;
    $('memberStatus').textContent = '';
    for (const section of modal.querySelectorAll('details')) section.open = false;
    modal.showModal();
    translate();
    if (focusInbox) {
      inbox.open = true;
      inbox.querySelector('summary').focus();
    }
  }

  inbox.addEventListener('toggle', () => {
    if (inbox.open && modal.open) loadInbox();
  });
  $('memberAutoDelete').addEventListener('change', async event => {
    const checkbox = event.target;
    const previous = !checkbox.checked;
    checkbox.disabled = true;
    try {
      const {error} = await db.auth.updateUser({data: {auto_delete_notifications: checkbox.checked}});
      if (error) throw error;
    } catch {
      checkbox.checked = previous;
      $('memberNotifications').textContent = t('Impossible de modifier ce réglage.', 'Unable to change this setting.');
    } finally {
      checkbox.disabled = false;
    }
  });
  button.onclick = event => openProfile(!!event.target.closest('.notification-badge') || Number(button.dataset.notifications || 0) > 0);
  $('memberClose').onclick = () => modal.close();
  modal.addEventListener('click', event => {
    if (event.target === modal) modal.close();
  });
  modal.addEventListener('close', () => {
    clearPreview();
    if (button.hidden) $('accountButton')?.focus();
  });
  window.addEventListener('dicopets-language-change', translate);
  window.addEventListener('pageshow', refreshButton);
  for (const id of ['language', 'languageHero']) {
    $(id)?.addEventListener('change', () => setTimeout(translate, 0));
  }
  function clearPreview() {
    if (previewUrl) URL.revokeObjectURL(previewUrl);
    previewUrl = undefined;
    $('memberAvatarFile').value = '';
  }

  $('memberAvatarFile').onchange = () => {
    const file = $('memberAvatarFile').files[0];
    if (!file) return;
    if (file.size > 3 * 1024 * 1024) {
      clearPreview();
      $('memberAvatar').src = chosenAvatar;
      $('memberStatus').textContent = t('Choisis une image de 3 Mo maximum.', 'Choose a photo up to 3 MB.');
      return;
    }
    if (previewUrl) URL.revokeObjectURL(previewUrl);
    previewUrl = URL.createObjectURL(file);
    $('memberAvatar').src = previewUrl;
    $('memberStatus').textContent = t('Photo choisie. Enregistre ton profil pour la garder.', 'Photo selected. Save your profile to keep it.');
  };

  $('saveMemberProfile').onclick = async () => {
    if (!currentUser) return;
    const userId = currentUser.id;
    const pseudo = $('memberPseudo').value.trim();
    const file = $('memberAvatarFile').files[0];
    const avatar = chosenAvatar;
    const status = $('memberStatus');
    if (reservedName(pseudo) && !isOwner(currentUser)) {
      status.textContent = t('Ce pseudo ne peut pas être utilisé.', 'This username is unavailable.');
      return;
    }
    const save = $('saveMemberProfile');
    save.disabled = true;
    status.textContent = t('Enregistrement…', 'Saving…');
    try {
      await withPointsLock(userId, async () => {
        const {data: {user}} = await db.auth.getUser();
        if (user?.id !== userId) return;
        const changes = {pseudo, avatar_url: avatar};
        if (file) {
          const charge = !isOwner(user) && !user.user_metadata?.custom_avatar_unlocked;
          if (charge && getPoints(user) < 40) {
            status.textContent = t('Il faut 40 points pour envoyer une photo personnelle.', 'You need 40 points to upload a personal photo.');
            return;
          }
          const extension = file.name.includes('.') ? file.name.split('.').pop().toLowerCase() : 'jpg';
          const path = `${userId}/avatar-${Date.now()}.${extension}`;
          const storage = db.storage.from('avatars');
          const {error} = await storage.upload(path, file, {upsert: true, contentType: file.type});
          if (error) throw error;
          changes.avatar_url = storage.getPublicUrl(path).data.publicUrl;
          if (charge) {
            changes.points = getPoints(user) - 40;
            changes.custom_avatar_unlocked = true;
          }
        }
        const {data, error} = await db.auth.updateUser({data: changes});
        if (error || !data.user) throw error || new Error('Missing updated profile');
        currentUser = data.user;
        chosenAvatar = changes.avatar_url;
        $('memberAvatar').src = chosenAvatar;
        clearPreview();
        status.textContent = t('Profil enregistré !', 'Profile saved!');
        renderAvatars();
      });
    } catch {
      status.textContent = t('Le profil n’a pas pu être enregistré.', 'Unable to save your profile.');
    } finally {
      save.disabled = false;
    }
  };
  $('memberSignOut').onclick = async () => {
    await db.auth.signOut();
    currentUser = null;
    modal.close();
    refreshButton();
  };
  $('deleteMemberAccount').onclick = async () => {
    if (!currentUser || !confirm(t('Supprimer définitivement ton compte et tes données ? Cette action ne peut pas être annulée.', 'Permanently delete your account and data? This cannot be undone.'))) return;
    const {error} = await db.functions.invoke('delete-account');
    if (error) {
      const status = $('memberStatus');
      status.textContent = t('La suppression du compte est indisponible.', 'Account deletion is unavailable.');
      status.scrollIntoView({block: 'nearest'});
      return;
    }
    await db.auth.signOut();
    currentUser = null;
    modal.close();
    refreshButton();
    alert(t('Ton compte a été supprimé.', 'Your account was deleted.'));
  };
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) updatePoints();
    visibleSince = document.hidden ? null : Date.now();
  });
  setInterval(updatePoints, interval);
  db.auth.onAuthStateChange((event, session) => {
    const id = session?.user?.id || null;
    if (sessionUserId !== id) {
      sessionUserId = id;
      visibleSince = document.hidden ? null : Date.now();
      setTimeout(refreshButton, 0);
    }
    if (event === 'SIGNED_OUT' && modal.open) {
      currentUser = null;
      modal.close();
    }
  });
  window.addEventListener('dc-points-changed', async () => {
    if (!modal.open || pointsBusy) return;
    const {data: {user}} = await db.auth.getUser();
    if (user && modal.open && currentUser?.id === user.id) {
      currentUser = user;
      renderAvatars();
    }
  });
  translate();
  window.addEventListener('dicopets-favorites-changed', event => {
    if (!currentUser || !event.detail) return;
    currentUser = {...currentUser, user_metadata: {...currentUser.user_metadata, favorite_breeds: event.detail}};
    renderFavorites(event.detail);
  });
})();
/* Apparence fixe : l'ancienne couleur personnelle sombre est réinitialisée. */
(() => {
  const db=window.supabase?.createClient?.('https://mmxdlnfntpufwwkdvgzc.supabase.co','sb_publishable_Pa-DX3nwNTZktbWK46KDQg_IuIy8TZP');
  document.documentElement.style.setProperty('--member-background','#fafaf6');
  document.documentElement.style.removeProperty('--member-background-image');
  if(!db)return;
  db.auth.getUser().then(async ({data})=>{
    const user=data.user;
    if(user?.user_metadata?.site_background && user.user_metadata.site_background!=='#fafaf6'){
      await db.auth.updateUser({data:{site_background:'#fafaf6'}});
    }
  });
})();


/* Badges visibles dans l'espace membre. */
(() => {
  const db=window.supabase?.createClient('https://mmxdlnfntpufwwkdvgzc.supabase.co','sb_publishable_Pa-DX3nwNTZktbWK46KDQg_IuIy8TZP');
  const labels = {
    world: ['🌍 Explorateur du monde', '🌍 World explorer'],
    finder: ['✨ Mon cheval idéal', '✨ My ideal horse'],
    breed: ['🐴 Passionné de races', '🐴 Breed enthusiast'],
    quiz: ['🏆 Quiz terminé', '🏆 Quiz complete']
  };
  async function render() {
    const box = document.querySelector('#memberBadges .member-badge-list');
    if (!box) return;
    let local = [];
    try { local = JSON.parse(localStorage.getItem('dcBadges') || '[]'); } catch {}
    const result = await db?.auth.getUser();
    const saved = result?.data.user?.user_metadata?.badges;
    const keys = new Set([...(Array.isArray(saved) ? saved : []), ...(Array.isArray(local) ? local : [])]);
    const en = document.documentElement.lang.startsWith('en');
    box.replaceChildren();
    for (const key of keys) {
      if (!Object.hasOwn(labels, key)) continue;
      const badge = document.createElement('span');
      badge.className = 'member-badge';
      badge.textContent = labels[key][en ? 1 : 0];
      box.append(badge);
    }
    if (!box.childElementCount) box.textContent = en ? 'No badges yet.' : 'Aucun badge pour le moment.';
  }
  window.addEventListener('dc-badges-changed',render);document.getElementById('topVisitorAccess')?.addEventListener('click',()=>setTimeout(render,80));render();
  window.addEventListener('dicopets-language-change', render);
  document.getElementById('languageHero')?.addEventListener('change', () => setTimeout(render, 0));
})();
