/* Independent of the old light/dark switch; all palettes stay readable in light mode. */
(() => {
  const key='dicopetsPalette';
  const themes={beige:['Beige et doré','Beige and gold'],rose:['Rose poudré','Powder pink'],lavande:['Lavande','Lavender'],bleu:['Bleu pastel','Pastel blue'],noel:['Noël','Christmas'],halloween:['Halloween','Halloween'],valentin:['Saint-Valentin','Valentine’s Day']};
  const root=document.documentElement;
  Object.assign(themes,{
    soleil:['Coucher de soleil','Sunset'],ocean:['Océan','Ocean'],foret:['Forêt enchantée','Enchanted forest'],
    galaxie:['Galaxie','Galaxy'],printemps:['Printemps','Spring'],automne:['Automne','Autumn']
  });
  const colors={beige:'#9b651f',rose:'#944560',lavande:'#6c459d',bleu:'#35678d',noel:'#286047',halloween:'#9b491c',valentin:'#ab3157'};
  const valid=value=>Object.prototype.hasOwnProperty.call(themes,value);
  Object.assign(colors,{soleil:'#a53f38',ocean:'#046578',foret:'#30614c',galaxie:'#52338a',printemps:'#8d3859',automne:'#943d15'});
  function season(value){
    document.querySelector('.dp-weather')?.remove();
    const symbol={noel:'❄',valentin:'♥',automne:'🍂',halloween:'🍁'}[value];
    if(!symbol || !document.body)return;
    const layer=document.createElement('div');
    layer.className='dp-weather';layer.setAttribute('aria-hidden','true');
    for(let i=0;i<14;i++){
      const flake=document.createElement('i');
      flake.textContent=symbol;
      flake.style.cssText='left:'+(2+i*7)+'%;animation-duration:'+(10+i%6)+'s;animation-delay:-'+(i*3.71)+'s;font-size:'+(11+i%4*3)+'px';
      layer.append(flake);
    }
    document.body.append(layer);
  }
  function read(){
    for(const storage of ['localStorage','sessionStorage']){
      try{const saved=window[storage].getItem(key);if(valid(saved))return saved;}catch{}
    }
    return 'beige';
  }
  function save(value){
    for(const storage of ['localStorage','sessionStorage']){
      try{window[storage].setItem(key,value);return true;}catch{}
    }
    return false;
  }
  function apply(value){
    if(!valid(value))return;
    if(root.dataset.dpPalette!==value)season(value);
    root.dataset.dpPalette=value;
    const picker=document.getElementById('dp-theme-choice');
    if(picker && picker.value!==value)picker.value=value;
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content',colors[value]);
  }
  // Firefox may isolate storage for each HTML file opened from a local folder.
  const local=location.protocol==='file:';
  const incoming=local && performance.getEntriesByType('navigation')[0]?.type==='navigate' && new URLSearchParams(location.search).get('palette');
  if(valid(incoming))save(incoming);
  apply(valid(incoming)?incoming:read());
  function mount(){
    if(document.getElementById('dp-theme-choice'))return;
    const wrap=document.createElement('div');wrap.className='dp-theme-picker';
    const label=document.createElement('label');label.htmlFor='dp-theme-choice';
    const select=document.createElement('select');select.id='dp-theme-choice';select.autocomplete='off';
    for(const value of Object.keys(themes))select.add(new Option(themes[value][0],value));
    let lastLanguage;
    const labels=()=>{const en=document.documentElement.lang.startsWith('en');if(lastLanguage===en)return;lastLanguage=en;label.textContent=en?'Theme':'Thème';for(const option of select.options)option.textContent=themes[option.value][en?1:0];};
    const decor=document.createElement('div');decor.className='dp-garland';decor.setAttribute('aria-hidden','true');
    const warning=document.createElement('small');warning.setAttribute('role','status');
    const choose=()=>{
      apply(select.value);
      warning.textContent=save(select.value)?'':(lastLanguage?'Theme for this page only':'Thème pour cette page seulement');
    };
    select.addEventListener('input',choose);
    select.addEventListener('change',choose);
    wrap.append(decor,label,select,warning);
    if(!document.querySelector('.dp-weather'))season(root.dataset.dpPalette);
    const header=document.querySelector('body>header,body>.top,body>.topbar');
    const main=document.querySelector('main');
    if(header)header.after(wrap);else if(main)main.prepend(wrap);else document.body.prepend(wrap);
    labels();
    new MutationObserver(labels).observe(root,{attributes:true,attributeFilter:['lang']});
    window.addEventListener('storage',event=>{if(event.key===key || event.key===null)apply(read());});
    // Back/forward can restore an old field value after pageshow.
    window.addEventListener('pageshow',event=>{
      const current=event.persisted?read():root.dataset.dpPalette;
      apply(current);
      setTimeout(()=>apply(root.dataset.dpPalette),0);
    });
    if(local) document.addEventListener('click',event=>{
      const a=event.target.closest('a[href]');
      if(!a || a.hasAttribute('download') || a.getAttribute('href').startsWith('#'))return;
      const url=new URL(a.href,location.href);
      if(url.protocol!=='file:' || !url.pathname.endsWith('.html') || new URL('.',url).href!==new URL('.',location.href).href)return;
      if(root.dataset.dpPalette!=='beige' || navigator.userAgent.includes('Firefox'))url.searchParams.set('palette',root.dataset.dpPalette);
      else url.searchParams.delete('palette');
      a.href=url.href;
    },true);
    apply(root.dataset.dpPalette);
  }
  if(document.body)mount();else document.addEventListener('DOMContentLoaded',mount,{once:true});
  // One anonymous visit per tab. No identifier or page history is sent.
  if(!navigator.webdriver && location.hostname==='dorachelle3-spec.github.io' && location.pathname.startsWith('/DicoPets/')){
    try{
      if(!sessionStorage.getItem('dpVisit')){
        sessionStorage.setItem('dpVisit','1');
        fetch('https://mmxdlnfntpufwwkdvgzc.supabase.co/rest/v1/rpc/dp_visite',{
          method:'POST',referrerPolicy:'no-referrer',keepalive:true,body:'{}',
          headers:{apikey:'sb_publishable_Pa-DX3nwNTZktbWK46KDQg_IuIy8TZP','Content-Type':'application/json'}
        }).then(r=>{if(!r.ok)sessionStorage.removeItem('dpVisit')}).catch(()=>sessionStorage.removeItem('dpVisit'));
      }
    }catch{}
  }
})();
