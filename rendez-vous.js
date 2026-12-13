(() => {
  const $ = id => document.getElementById(id);
  const db = window.supabase?.createClient('https://mmxdlnfntpufwwkdvgzc.supabase.co','sb_publishable_Pa-DX3nwNTZktbWK46KDQg_IuIy8TZP');
  const world = $('animal');
  const sources = {horse:['journal.html','journal_entries','horse'],dog:['journal-chien.html','dog_journal_entries','dog'],cat:['journal-chat.html']};
  const status = value => { $('status').textContent = value; };
  let user, notes = [], checked = new Set(), turn = 0, busy = false;
  const initial = new URLSearchParams(location.search).get('univers');
  if (Object.hasOwn(sources, initial)) world.value = initial;

  function preview() {
    const output = $('selected');
    output.replaceChildren();
    function add(title, value) {
      const section = document.createElement('div');
      const heading = document.createElement('strong'); heading.textContent = title;
      const text = document.createElement('p'); text.textContent = value;
      section.append(heading, text); output.append(section);
    }
    notes.filter(note => checked.has(note.id)).forEach(note => add([note.title,note.date].filter(Boolean).join(' · '), note.text));
    if ($('questions').value.trim()) add('Questions à poser', $('questions').value.trim());
    if (!output.childElementCount) output.textContent = 'Rien de sélectionné pour le moment.';
  }

  function render() {
    const list = $('notes'); list.replaceChildren();
    for (const note of notes) {
      const row = document.createElement('div'); row.className = 'note-item';
      const label = document.createElement('label');
      const checkbox = document.createElement('input'); checkbox.type = 'checkbox'; checkbox.checked = checked.has(note.id);
      label.append(checkbox, document.createTextNode(' '+[note.title,note.date].filter(Boolean).join(' · ')));
      checkbox.onchange = () => {
        if (checkbox.checked && checked.size >= 100) { checkbox.checked = false; status('Tu peux sélectionner jusqu’à 100 notes.'); return; }
        checkbox.checked ? checked.add(note.id) : checked.delete(note.id);
        preview();
      };
      const details = document.createElement('details');
      const summary = document.createElement('summary'); summary.textContent = 'Lire la note';
      const body = document.createElement('p'); body.textContent = note.text;
      details.append(summary, body); row.append(label, details); list.append(row);
    }
    if (!notes.length) list.textContent = 'Aucune note enregistrée dans ce carnet.';
    preview();
  }

  async function load() {
    const token = ++turn;
    const kind = world.value;
    const [journal, table, animal] = sources[kind];
    $('journal-link').href = journal;
    $('signin').querySelector('a').href = `index.html?connexion=rendezvous&univers=${kind}`;
    $('plan').hidden = true;
    $('notes').replaceChildren(); $('selected').replaceChildren(); $('questions').value = ''; $('preview').open = false;
    if (!user) { $('signin').hidden = false; status('Connecte-toi pour ouvrir ta liste.'); return; }
    $('signin').hidden = true;
    status('Chargement…');
    try {
      const [saved, entries] = await Promise.all([
        db.from('preparations_rendez_vous').select('notes,questions').eq('user_id',user.id).eq('univers',kind).maybeSingle(),
        table ? db.from(table).select(`id,session_date,${animal},activity,notes`).eq('user_id',user.id).order('session_date',{ascending:false}) :
          Promise.resolve({data: user.user_metadata?.cat_journal_entries || []})
      ]);
      if (token !== turn) return;
      if (saved.error || entries.error) throw saved.error || entries.error;
      notes = (entries.data || []).map(x => ({id:x.id,date:x.session_date || x.created?.slice(0,10) || '',title:x.title || [x[animal],x.activity].filter(Boolean).join(' · ') || 'Note du journal',text:x.notes || x.text || ''}));
      checked = new Set((saved.data?.notes || []).filter(id => notes.some(note => note.id === id)));
      $('questions').value = saved.data?.questions || '';
      render(); $('plan').hidden = false; status('');
    } catch { if (token === turn) status('Impossible de charger ta liste. Réessaie dans un instant.'); }
  }

  $('questions').oninput = preview;
  world.onchange = load;
  $('save-plan').onsubmit = async e => {
    e.preventDefault(); if (!user || busy) return;
    const token = turn;
    busy = true; $('save').disabled = true; world.disabled = true; status('Enregistrement…');
    try {
      const {error} = await db.from('preparations_rendez_vous').upsert({user_id:user.id,univers:world.value,notes:[...checked],questions:$('questions').value.trim()});
      if (error) throw error;
      if (token === turn) status('Ta liste est enregistrée.');
    } catch { if (token === turn) status('Impossible d’enregistrer. Ta liste est encore affichée.'); }
    finally { busy = false; $('save').disabled = false; world.disabled = false; }
  };
  if (!db) { status('La connexion à DicoPets est indisponible.'); return; }
  db.auth.getUser().then(({data}) => { user = data.user; load(); }).catch(() => status('La connexion à DicoPets est indisponible.'));
  db.auth.onAuthStateChange((event,session) => {
    if (event === 'SIGNED_OUT' || (event === 'SIGNED_IN' && session?.user.id !== user?.id)) {
      user = session?.user; setTimeout(load,0);
    }
  });
})();
