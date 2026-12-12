(() => {
  const $ = id => document.getElementById(id);
  const endpoint = 'https://mmxdlnfntpufwwkdvgzc.supabase.co';
  const publicKey = 'sb_publishable_Pa-DX3nwNTZktbWK46KDQg_IuIy8TZP';
  const db = window.supabase?.createClient(endpoint, publicKey);
  const owner = 'f22161e4-7528-4fd2-9860-a18be084b1f6';
  const language = $('language');
  const world = $('world');
  const form = $('question-form');
  const status = $('status');
  const answer = $('answer');
  const labels = [...document.querySelectorAll('[data-en]')].map(el => [el, el.textContent]);
  const t = (fr, en) => language.value === 'en' ? en : fr;
  const collections = {
    horse: [['Races équines','Horse breeds','races.html'],['Comprendre les chevaux','Understanding horses','compagnon.html?univers=horse#signals'],['Équipement','Equipment','equipement-cheval.html'],['Anatomie','Anatomy','anatomie.html']],
    dog: [['Races de chiens','Dog breeds','dicochien.html?section=races'],['Comprendre les chiens','Understanding dogs','compagnon.html?univers=dog#signals'],['Éducation canine','Dog training','outils-chien.html#education'],['Budget canin','Dog budget','outils-chien.html#budget']],
    cat: [['Races félines','Cat breeds','dicochat.html#races'],['Comprendre les chats','Understanding cats','compagnon.html?univers=cat#signals'],['Comportement félin','Cat behaviour','outils-chat.html#comportement'],['Budget félin','Cat budget','outils-chat.html#budget']]
  };
  let configured = false;
  let session;
  let revision = 0;

  function render() {
    document.documentElement.lang = language.value;
    document.title = t('Assistant DicoPets', 'DicoPets Assistant');
    for (const [el, fr] of labels) el.textContent = t(fr, el.dataset.en);
    document.querySelector('h1').textContent = document.title;
    $('question').placeholder = t('Ex. Comment lire ses signaux ?', 'E.g. How can I read its body language?');
    const canAsk = configured && session?.user?.id === owner;
    form.hidden = !canAsk;
    $('sign-in').hidden = !configured || Boolean(session);
    status.textContent = canAsk ? '' : configured
      ? t('Les réponses IA sont en aperçu privé. Les guides sont ouverts à tout le monde.', 'AI answers are in private preview. The guides are open to everyone.')
      : t('Les réponses IA ne sont pas encore activées. Les guides sont disponibles ci-dessous.', 'AI answers are not enabled yet. The guides are available below.');
    $('guides').replaceChildren(...collections[world.value].map(([fr, en, url]) => {
      const item = document.createElement('li');
      const link = document.createElement('a');
      link.href = url;
      link.textContent = t(fr, en);
      item.append(link);
      return item;
    }));
  }

  function changeSelection() {
    revision++;
    answer.textContent = '';
    render();
  }
  language.value = localStorage.getItem('dicopetsLanguage') === 'en' ? 'en' : 'fr';
  const initial = new URLSearchParams(location.search).get('univers');
  if (Object.hasOwn(collections, initial)) world.value = initial;
  language.onchange = () => {
    localStorage.setItem('dicopetsLanguage', language.value);
    localStorage.setItem('dicochevalLanguage', language.value);
    changeSelection();
  };
  world.onchange = changeSelection;
  render();
  if (!db) return;
  db.auth.onAuthStateChange((_event, next) => {
    const changed = session?.user?.id !== next?.user?.id;
    session = next;
    if (changed) changeSelection();
  });
  fetch(endpoint + '/functions/v1/dicopets-assistant', {headers: {apikey: publicKey}, signal: AbortSignal.timeout(7000)})
    .then(response => response.ok ? response.json() : null)
    .then(data => { configured = data?.configured === true; render(); })
    .catch(() => {});

  form.onsubmit = async event => {
    event.preventDefault();
    const question = $('question').value.trim();
    if (!question || form.hidden) return;
    const turn = ++revision;
    const button = form.querySelector('button');
    button.disabled = true;
    status.textContent = t('Réponse en cours…', 'Preparing an answer…');
    answer.textContent = '';
    try {
      const {data, error} = await db.functions.invoke('dicopets-assistant', {
        body: {question, world: world.value, language: language.value}
      });
      if (turn !== revision) return;
      if (error) {
        const code = (await error.context?.json?.())?.error;
        if (turn !== revision) return;
        status.textContent = code === 'outside_scope'
          ? t('Essaie une autre question sur l’animal choisi.', 'Try a different question about the selected animal.')
          : t('Réponse indisponible pour le moment. Tu peux consulter les guides.', 'An answer is unavailable right now. You can still open the guides.');
        return;
      }
      if (typeof data?.answer !== 'string') throw new Error('Missing answer');
      answer.textContent = data.answer;
      status.textContent = '';
    } catch {
      if (turn === revision) status.textContent = t('Réponse indisponible pour le moment.', 'An answer is unavailable right now.');
    } finally {
      button.disabled = false;
    }
  };
})();
