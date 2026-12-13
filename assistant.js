(() => {
  const $ = id => document.getElementById(id);
  const language = $('language');
  const world = $('world');
  const question = $('question');
  const answer = $('answer');
  const answerShort = $('answer-short');
  const feedback = $('feedback');
  const feedbackText = $('feedback-text');
  const feedbackStatus = $('feedback-status');
  const labels = [...document.querySelectorAll('[data-en]')].map(el => [el, el.textContent]);
  const t = (fr, en) => language.value === 'en' ? en : fr;
  const catalog = window.DicoPetsAssistantGuides;
  const faq = window.DicoPetsAssistantFaq;
  const sentenceSegmenters = {};
  let previous = null;
  const normalize = text => text.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase()
    .replace(/œ/g, 'oe').replace(/æ/g, 'ae')
    .replace(/[^a-z0-9]+/g, ' ').trim();
  const commonSpellings = {chevalle:'cheval', chevau:'chevaux', ponei:'poney', chienn:'chien', cha:'chat', chaats:'chats', dord:'dort', dortt:'dort', ronrone:'ronronne', ronrrone:'ronronne', liitiere:'litiere', litierees:'litieres', aboit:'aboie', jape:'jappe', croquete:'croquette', croquetes:'croquettes', prommenade:'promenade', hennie:'hennit'};
  const understood = text => text.split(' ').map(word => Object.hasOwn(commonSpellings, word) ? commonSpellings[word] : word).join(' ');
  const contains = (text, word) => (' ' + text + ' ').includes(' ' + word + ' ');
  const breeds = window.DicoPetsBreedDirectory.map(([name, kind, href]) => ({name, kind, href, pattern: normalize(name)}))
    .filter(breed => breed.pattern.length >= 4)
    .sort((a, b) => b.pattern.length - a.pattern.length);
  const health = /\b(vomit\w*|saign\w*|bleed\w*|empoisonn\w*|poison\w*|boite|boitent|boiter\w*|lameness|limp\w*|douleur\w*|pain|medicament\w*|medication\w*|medicines?|dosage|doses?|malade\w*|sick|toux|tousse|cough\w*|urgence\w*|emergenc\w*|convuls\w*|diarrh\w*|ne respire plus|difficulte a respirer|trouble breathing)\b/;
  const healthContext = /\b(ne (mange|boit|dort) (plus|pas)|(mange|boit|dort) plus depuis|refuse de (manger|boire)|not eating|stopped (eating|drinking)|won t (eat|drink)|du mal a respirer|wound\w*|plaie\w*|blesse\w*|blessur\w*|chocolat\w*|xylitol|raisins?|oignons?|onions?|ibuprofene?|acetaminophene?|paracetamol)\b/;
  const animalWords = {
    horse: /\b(cheval|chevaux|poney|poneys|horse|horses|pony|ponies)\b/,
    dog: /\b(chiens?|chiennes?|chiots?|dog|dogs|puppy|puppies)\b/,
    cat: /\b(chat|chats|chatte|chaton|chatons|cat|cats|kitten|kittens)\b/
  };
  const animalNames = {horse:['Cheval','Horse'],dog:['Chien','Dog'],cat:['Chat','Cat']};
  const foodSafety = /\b(peut (il |elle )?manger|manger (du|de la|des)|est ce que.{0,26}mange (du|de la|des)|can.{0,24} (eat|have)|is .{1,25} safe|bon pour.{0,15}(chat|chien|cheval))\b/;
  const generalFoodQuestion = /^(qu est ce (qu |que )|que (peut |mange)|what (can|should|does|do))\b|\b(mange|manger) quoi$/;
  const directories = {
    horse: ['Races équines', 'Horse breeds', 'races.html'],
    dog: ['Races de chiens', 'Dog breeds', 'dicochien.html?section=races'],
    cat: ['Races de chats', 'Cat breeds', 'dicochat.html#races']
  };
  const costRoutes = {
    horse: ['compagnon.html?univers=horse#adoptionTitle', 'compagnon.html?univers=horse#adoptionTitle', 'equipement-cheval.html'],
    dog: ['compagnon.html?univers=dog#adoptionTitle', 'outils-chien.html#budget', 'outils-chien.html#budget'],
    cat: ['compagnon.html?univers=cat#adoptionTitle', 'outils-chat.html#budget', 'outils-chat.html#budget']
  };
  const costOptions = [
    [['Adoption', 'Adoption'], ['Le prix d’adoption dépend du refuge, de l’éleveur ou du vendeur. Demande ce qui est compris et prévois aussi les dépenses après l’arrivée.', 'Adoption costs depend on the shelter, breeder or seller. Ask what is included and budget for expenses after your animal arrives.']],
    [['Budget annuel', 'Annual budget'], ['Additionne les dépenses régulières : nourriture, soins, et selon l’animal, litière, toilettage ou pension. Les tarifs locaux font une différence.', 'Add up regular costs: food, care and, depending on the animal, litter, grooming or boarding. Local prices make a difference.']],
    [['Équipement', 'Equipment'], ['Fais la liste du matériel indispensable avant d’acheter. Le prix dépend de la taille de l’animal, de l’usage du matériel et de ce que tu as déjà.', 'List the essentials before shopping. The cost depends on the animal’s size, what you need the equipment for and what you already have.']]
  ];
  const vagueCost = /^(?:(?:et|and) )?(?:combien(?: (?:ca|cela))? coute(?: il| elle)?|(?:ca|cela) coute combien|quel (?:est )?le prix|le prix|combien|how much(?: (?:does it cost|is it|does that cost))?)$/;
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
    link.href = url === 'hennissement.html' ? `${url}?lang=${language.value}` : url;
    if (/^https:\/\//.test(url)) {
      link.target = '_blank';
      link.rel = 'noopener noreferrer';
      link.textContent = label + ' ↗';
      link.setAttribute('aria-label', label + t(' (nouvel onglet)', ' (new tab)'));
    } else {
      link.textContent = label;
    }
    return link;
  }

  function splitAnswer(message) {
    const blocks = message.split(/\n\n/);
    const segmenter = typeof Intl.Segmenter === 'function' ? (sentenceSegmenters[language.value] ||= new Intl.Segmenter(language.value, {granularity: 'sentence'})) : null;
    const segments = blocks.map(block => {
      const first = segmenter?.segment(block).containing(0)?.segment.trim() || block.match(/^.*?[.!?]+(?=\s|$)/u)?.[0] || block;
      return [first, block.slice(first.length).trim()];
    });
    // With two animals, show one sentence each. With three, keep the last in the details.
    const short = segments.slice(0, 2).map(([first]) => first).join('\n\n');
    const extra = segments.map(([first, rest], i) => {
      if (i >= 2) return blocks[i];
      const label = segments.length > 1 ? first.match(/^[^:\n]+ : /)?.[0] : '';
      return rest ? (label || '') + rest : '';
    }).filter(Boolean);
    return {short, extra};
  }

  function clearAnswer() {
    answerShort.textContent = '';
    answer.querySelectorAll('details,.cost-options').forEach(el => el.remove());
    answer.hidden = true;
  }

  function showAnswer(message, links = []) {
    // Don't hide health, food safety, or other important warnings behind a click.
    const {short, extra} = links.length ? splitAnswer(message) : {short: message, extra: []};
    answer.querySelectorAll('details,.cost-options').forEach(el => el.remove());
    answer.hidden = false;
    answerShort.textContent = short;
    if (!links.length && !extra.length) return;
    const details = document.createElement('details');
    details.className = 'answer-details';
    const summary = document.createElement('summary');
    summary.textContent = t('Voir les détails', 'See details');
    details.append(summary);
    for (const text of extra) {
      const note = document.createElement('p');
      note.textContent = text;
      details.append(note);
    }
    const list = document.createElement('ul');
    for (const [label, url] of links) {
      const item = document.createElement('li');
      item.append(makeLink(label, url));
      list.append(item);
    }
    if (links.length) details.append(list);
    answer.append(details);
  }

  function clarifyCost(kind) {
    showAnswer(t('Tu parles du prix d’adoption, du budget annuel ou de l’équipement ?', 'Do you mean the adoption fee, the annual budget or the equipment?'));
    const choices = document.createElement('div');
    choices.className = 'cost-options';
    costOptions.forEach(([labels, messages], i) => {
      const button = document.createElement('button');
      button.type = 'button'; button.textContent = t(...labels);
      button.onclick = () => {
        showAnswer(t(...messages), [[t('Voir le guide DicoPets', 'Open the DicoPets guide'), costRoutes[kind][i]]]);
        answerShort.tabIndex = -1;
        answerShort.focus();
      };
      choices.append(button);
    });
    answer.append(choices);
  }

  function reply(raw) {
    const original = normalize(raw);
    if (!original) return;
    feedback.open = false;
    feedbackText.value = raw.trim();
    feedbackStatus.textContent = '';
    feedback.hidden = false;
    const text = understood(original);
    if (health.test(text) || healthContext.test(text)) {
      previous = null;
      showAnswer(t(
        'Pour un symptôme, une blessure ou une question de médicament, contacte un vétérinaire. Si la situation semble urgente, appelle une clinique vétérinaire d’urgence.',
        'For symptoms, an injury or questions about medication, contact a vet. If the situation seems urgent, call an emergency veterinary clinic.'
      ));
      return;
    }
    const explicit = Object.keys(animalWords).filter(kind => animalWords[kind].test(text));
    const matches = breeds.filter(breed => contains(original, breed.pattern));
    const kinds = [...new Set(matches.map(breed => breed.kind))];
    const followUp = /^(et|aussi|and|what about)\b/.test(text);
    const matchingWorlds = Object.keys(faq).filter(animal => faq[animal].some(topic => topic.pattern.test(text)));
    const kind = explicit.length === 1 ? explicit[0] : kinds.length === 1 ? kinds[0] : matchingWorlds.length === 1 ? matchingWorlds[0] : followUp && previous ? previous.kind : world.value;
    if (vagueCost.test(text)) {
      clarifyCost(previous?.kind || kind);
      return;
    }
    const matchingBreeds = matches.filter(breed => breed.kind === kind && !matches.some(other =>
      other.kind === kind && other.pattern.length > breed.pattern.length && contains(other.pattern, breed.pattern)
    )).slice(0, 3);
    const namedLinks = matchingBreeds.map(breed => [breed.name, breed.href]);
    const general = generalTopics.find(topic => topic.pattern.test(text));
    const topicFor = animal => faq[animal].find(topic => topic.pattern.test(text));
    const shortFollowUp = followUp && previous && explicit.length === 1 && !topicFor(kind) && !general && !matches.length &&
      text.split(' ').every(word => animalWords[kind].test(word) || /^(et|aussi|and|what|about|pour|chez|le|la|les|un|une|des|the|a|an)$/.test(word));
    const topic = topicFor(kind) || (shortFollowUp && faq[kind].find(item => item.pattern.source === previous.pattern || item.food && previous.food));
    if (foodSafety.test(text) && !generalFoodQuestion.test(text) && (!topic || topic.food)) {
      previous = null;
      showAnswer(t('Je ne peux pas confirmer si cet aliment est sans danger pour ton animal. Consulte ton vétérinaire avant de le lui donner. S’il en a déjà mangé et que tu crains une intoxication, appelle rapidement une clinique vétérinaire.', 'I can’t confirm that this food is safe for your animal. Check with a vet before giving it. If your pet already ate it and you suspect poisoning, contact a veterinary clinic promptly.'));
      return;
    }
    if (explicit.length > 1 && explicit.every(animal => topicFor(animal))) {
      const topics = explicit.map(animal => [animal, topicFor(animal)]);
      if (topics.every(([,item]) => item.pattern.source === topics[0][1].pattern.source || (item.food && topics[0][1].food))) {
        previous = null;
        showAnswer(topics.map(([animal,item]) => t(...animalNames[animal]) + ' : ' + t(...item.answer)).join('\n\n'), topics.map(([,item]) => [t(...item.title), item.link]));
        return;
      }
    }
    if (topic && !(general === generalTopics[0] && namedLinks.length > 1)) {
      previous = {kind, pattern: topic.pattern.source, food: topic.food};
      showAnswer(t(...topic.answer), [[t(...topic.title), topic.link], ...namedLinks]);
      return;
    }
    previous = null;
    const scored = catalog[kind].map(guide => ({
      guide,
      score: guide.words.reduce((score, word) => score + (contains(text, word) ? 1 : 0), 0)
    })).sort((a, b) => b.score - a.score);
    const best = scored[0];
    if (best.score && !(general === generalTopics[0] && namedLinks.length > 1)) {
      showAnswer(t(...best.guide.answer), [[t(...best.guide.title), best.guide.link], ...namedLinks]);
    } else if (general && (general !== generalTopics[2] || !namedLinks.length)) {
      const title = general.title || directories[kind].slice(0, 2);
      showAnswer(t(...general.text), [[t(...title), general.route(kind)], ...namedLinks]);
    } else if (namedLinks.length) {
      showAnswer(t('J’ai trouvé : ', 'I found: ') + namedLinks.map(([name]) => name).join(', ') + '.', namedLinks);
    } else {
      showAnswer(t('Je n’ai pas encore de réponse à cette question.', 'I don’t have an answer for that question yet.'));
    }
  }

  function render() {
    document.documentElement.lang = language.value;
    document.title = t('Assistant DicoPets', 'DicoPets Assistant');
    for (const [el, fr] of labels) el.textContent = t(fr, el.dataset.en);
    document.querySelector('h1').textContent = document.title;
    const guides = catalog[world.value];
    $('guides').replaceChildren(...[directories[world.value], ...guides.map(guide => [...guide.title, guide.link])]
      .filter((entry, index, all) => all.findIndex(candidate => candidate[2] === entry[2]) === index)
      .map(([fr, en, url]) => {
        const item = document.createElement('li');
        item.append(makeLink(t(fr, en), url));
        return item;
      }));
    clearAnswer();
    feedback.hidden = true;
    feedback.open = false;
    feedbackText.value = '';
    feedbackStatus.textContent = '';
    previous = null;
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
  feedbackText.oninput = () => { feedbackStatus.textContent = ''; };
  $('feedback-copy').onclick = async () => {
    const text = feedbackText.value.trim();
    if (!text) {
      feedbackStatus.textContent = t('Écris une question à copier.', 'Enter a question to copy.');
      feedbackText.focus();
      return;
    }
    try {
      await navigator.clipboard.writeText(text);
      if (feedback.open && feedbackText.value.trim() === text) feedbackStatus.textContent = t('Question copiée. Elle n’a pas été envoyée.', 'Question copied. It was not sent.');
    } catch {
      if (!feedback.open || feedbackText.value.trim() !== text) return;
      feedbackText.focus();
      feedbackText.select();
      feedbackStatus.textContent = t('Texte sélectionné. Utilise la commande Copier de ton appareil.', 'Text selected. Use your device’s Copy command.');
    }
  };
  $('question-form').onsubmit = event => {
    event.preventDefault();
    if (!normalize(question.value)) {
      feedback.hidden = true;
      feedback.open = false;
      feedbackText.value = '';
      feedbackStatus.textContent = '';
      showAnswer(t('Écris ta question.', 'Enter your question.'));
      return;
    }
    reply(question.value);
  };
  render();
})();
