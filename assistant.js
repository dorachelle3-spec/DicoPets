(() => {
  const $ = id => document.getElementById(id);
  const language = $('language');
  const world = $('world');
  const question = $('question');
  const answer = $('answer');
  const labels = [...document.querySelectorAll('[data-en]')].map(el => [el, el.textContent]);
  const t = (fr, en) => language.value === 'en' ? en : fr;
  const catalog = window.DicoPetsAssistantGuides;
  const normalize = text => text.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase()
    .replace(/[^a-z0-9]+/g, ' ').trim();
  const contains = (text, word) => (' ' + text + ' ').includes(' ' + word + ' ');
  const breeds = window.DicoPetsBreedDirectory.map(([name, kind, href]) => ({name, kind, href, pattern: normalize(name)}))
    .filter(breed => breed.pattern.length >= 4)
    .sort((a, b) => b.pattern.length - a.pattern.length);
  const health = /\b(vomit\w*|saign\w*|bleed\w*|empoisonn\w*|poison\w*|boite|boitent|boiter\w*|lameness|limp\w*|douleur\w*|pain|medicament\w*|medication\w*|medicines?|dosage|doses?|malade\w*|sick|toux|tousse|cough\w*|urgence\w*|emergenc\w*|convuls\w*|diarrh\w*|ne respire plus|difficulte a respirer|trouble breathing)\b/;
  const animalWords = {
    horse: /\b(cheval|chevaux|poney|poneys|horse|horses|pony|ponies)\b/,
    dog: /\b(chien|chiens|chienne|chiot|dog|dogs|puppy|puppies)\b/,
    cat: /\b(chat|chats|chatte|chaton|chatons|cat|cats|kitten|kittens)\b/
  };
  const directories = {
    horse: ['Races équines', 'Horse breeds', 'races.html'],
    dog: ['Races de chiens', 'Dog breeds', 'dicochien.html?section=races'],
    cat: ['Races de chats', 'Cat breeds', 'dicochat.html#races']
  };
  const generalTopics = [
    {pattern: /\b(compar\w*|adopt\w*|ideal|choisir|choose|versus|vs)\b/, title: ['Comparer et comprendre', 'Compare and understand'], route: kind => 'compagnon.html?univers=' + kind,
      text: ['Pour comparer ou préparer une adoption, regarde les besoins quotidiens, l’environnement et le temps que tu peux offrir. Le comparateur DicoPets te permet de mettre deux fiches côte à côte.', 'To compare breeds or prepare for adoption, consider daily needs, available space and the time you can offer. The DicoPets guide lets you put two breed profiles side by side.']},
    {pattern: /\b(signaux|signal|langage corporel|body language|behaviou?r|comportement)\b/, title: ['Comprendre les signaux', 'Understand body language'], route: kind => 'compagnon.html?univers=' + kind + '#signals',
      text: ['Observe plusieurs signes ensemble, comme les oreilles, la queue et la posture. Tiens compte du contexte et laisse à l’animal la possibilité de prendre ses distances.', 'Look at several signs together, such as the ears, tail and posture. Consider the context and give the animal a way to move away.']},
    {pattern: /\b(race|races|breed|breeds)\b/, title: null, route: kind => directories[kind][2],
      text: ['Ouvre le répertoire des races pour voir les fiches détaillées. Si tu m’écris le nom d’une race, je peux chercher son lien direct.', 'Open the breed directory for detailed profiles. If you type a breed name, I can look for its direct link.']}
  ];

  function makeLink(label, url) {
    const link = document.createElement('a');
    link.href = url;
    link.textContent = label;
    return link;
  }

  function showAnswer(message, links = []) {
    const paragraph = document.createElement('p');
    paragraph.textContent = message;
    answer.replaceChildren(paragraph);
    if (!links.length) return;
    const list = document.createElement('ul');
    for (const [label, url] of links) {
      const item = document.createElement('li');
      item.append(makeLink(label, url));
      list.append(item);
    }
    answer.append(list);
  }

  function reply(raw) {
    const text = normalize(raw);
    if (!text) return;
    if (health.test(text)) {
      showAnswer(t(
        'Pour un symptôme, une blessure ou une question de médicament, contacte un vétérinaire. Si la situation semble urgente, appelle une clinique vétérinaire d’urgence.',
        'For symptoms, an injury or questions about medication, contact a vet. If the situation seems urgent, call an emergency veterinary clinic.'
      ));
      return;
    }
    const explicit = Object.keys(animalWords).filter(kind => animalWords[kind].test(text));
    const matches = breeds.filter(breed => contains(text, breed.pattern));
    const kinds = [...new Set(matches.map(breed => breed.kind))];
    const kind = explicit.length === 1 ? explicit[0] : kinds.length === 1 ? kinds[0] : world.value;
    const matchingBreeds = matches.filter(breed => breed.kind === kind && !matches.some(other =>
      other.kind === kind && other.pattern.length > breed.pattern.length && contains(other.pattern, breed.pattern)
    )).slice(0, 3);
    const namedLinks = matchingBreeds.map(breed => [breed.name, breed.href]);
    const scored = catalog[kind].map(guide => ({
      guide,
      score: guide.words.reduce((score, word) => score + (contains(text, word) ? 1 : 0), 0)
    })).sort((a, b) => b.score - a.score);
    const best = scored[0];
    const general = generalTopics.find(topic => topic.pattern.test(text));
    if (best.score && !(general === generalTopics[0] && namedLinks.length > 1)) {
      showAnswer(t(...best.guide.answer), [[t(...best.guide.title), best.guide.link], ...namedLinks]);
    } else if (general && (general !== generalTopics[2] || !namedLinks.length)) {
      const title = general.title || directories[kind].slice(0, 2);
      showAnswer(t(...general.text), [[t(...title), general.route(kind)], ...namedLinks]);
    } else if (namedLinks.length) {
      showAnswer(t('Voici les fiches DicoPets qui correspondent aux races de ta question.', 'Here are the DicoPets profiles for the breeds in your question.'), namedLinks);
    } else {
      showAnswer(t('Je n’ai pas trouvé de réponse dans mes guides. Essaie un nom de race ou une question plus précise, comme celles proposées ci-dessus.', 'I did not find an answer in my guides. Try a breed name or a more specific question, like one of the examples above.'));
    }
  }

  function render() {
    document.documentElement.lang = language.value;
    document.title = t('Assistant DicoPets', 'DicoPets Assistant');
    for (const [el, fr] of labels) el.textContent = t(fr, el.dataset.en);
    document.querySelector('h1').textContent = document.title;
    question.placeholder = t('Ex. Pourquoi la queue de mon animal bouge ?', 'E.g. Why is my animal moving its tail?');
    const guides = catalog[world.value];
    $('examples').replaceChildren(...guides.slice(0, 3).map(guide => {
      const button = document.createElement('button');
      button.type = 'button';
      button.textContent = t(...guide.example);
      button.onclick = () => {
        question.value = button.textContent;
        reply(question.value);
      };
      return button;
    }));
    $('guides').replaceChildren(...[directories[world.value], ...guides.map(guide => [...guide.title, guide.link])]
      .filter((entry, index, all) => all.findIndex(candidate => candidate[2] === entry[2]) === index)
      .map(([fr, en, url]) => {
        const item = document.createElement('li');
        item.append(makeLink(t(fr, en), url));
        return item;
      }));
    answer.replaceChildren();
  }

  const settings = new URLSearchParams(location.search);
  const selectedLanguage = settings.get('lang') || localStorage.getItem('dicopetsLanguage');
  language.value = selectedLanguage === 'en' ? 'en' : 'fr';
  if (Object.hasOwn(catalog, settings.get('univers'))) world.value = settings.get('univers');
  language.onchange = () => {
    localStorage.setItem('dicopetsLanguage', language.value);
    localStorage.setItem('dicochevalLanguage', language.value);
    render();
  };
  world.onchange = render;
  $('question-form').onsubmit = event => {
    event.preventDefault();
    if (!normalize(question.value)) {
      showAnswer(t('Écris une question ou choisis un exemple.', 'Write a question or choose an example.'));
      return;
    }
    reply(question.value);
  };
  render();
})();
