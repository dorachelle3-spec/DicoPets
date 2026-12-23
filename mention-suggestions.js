/* Suggestions de membres dans les commentaires, avec ou sans @. */
(() => {
  const db=window.supabase?.createClient?.('https://mmxdlnfntpufwwkdvgzc.supabase.co','sb_publishable_Pa-DX3nwNTZktbWK46KDQg_IuIy8TZP');
  if(!db)return;
  const esc=value=>String(value||'').replace(/[&<>"']/g,char=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#039;'}[char]));
  document.head.insertAdjacentHTML('beforeend','<style>.mention-wrap{position:relative;min-width:0}.mention-wrap textarea{width:100%;box-sizing:border-box}.mention-list{position:absolute;z-index:90;left:0;right:0;bottom:calc(100% + 6px);display:none;max-height:210px;overflow:auto;padding:5px;background:#fffdf8;border:1px solid #cbd8ce;border-radius:10px;box-shadow:0 10px 24px #17352635}.mention-list.open{display:block}.mention-choice{display:flex;width:100%;align-items:center;gap:8px;border:0;background:transparent;color:#24362e;padding:8px;text-align:left;cursor:pointer;font:700 13px Arial}.mention-choice:hover{background:#edf2ea}.mention-choice img{width:28px;height:28px;border-radius:50%;object-fit:cover;background:#dfe9df}</style>');
  function mount(textarea){
    if(textarea.dataset.mentions)return;
    textarea.dataset.mentions='true';
    const wrap=document.createElement('div');wrap.className='mention-wrap';
    textarea.parentNode.insertBefore(wrap,textarea);wrap.append(textarea);
    const list=document.createElement('div');list.className='mention-list';wrap.append(list);
    let timer=0,request=0;
    function close(){
      clearTimeout(timer);
      request++;
      list.classList.remove('open');
      list.replaceChildren();
    }
    async function suggest(){
      const end=textarea.selectionStart;
      if(end!==textarea.selectionEnd || document.activeElement!==textarea)return;
      const before=textarea.value.slice(0,end);
      // Only whole tokens: no email addresses, URLs or parts of a word.
      const match=before.match(/(?:^|[\s(«“])(@?[\p{L}\p{M}\p{N}_-]{1,40})$/u);
      if(!match || /[\p{L}\p{M}\p{N}_@-]/u.test(textarea.value.slice(end,end+1)))return;
      const terms=[match[1]];
      while(!terms[0].startsWith('@')){
        const prior=before.slice(0,-terms[0].length).match(/(?:^|[\s(«“])(@?[\p{L}\p{M}\p{N}_-]+[ \t]+)$/u);
        if(!prior || prior[1].length+terms[0].length>48)break;
        terms.unshift(prior[1]+terms[0]);
      }
      const participants=textarea.id==='replyText'
        ? [...new Set(Array.from(document.querySelectorAll('#thread article.card > b'),b=>b.textContent))].map(pseudo=>({pseudo}))
        : [];
      const own=request;
      const {data,error,suggested,matched}=await memberSearch.search(db,terms,7,'avatar_url',null,participants);
      if(own!==request || error || !data.length || textarea.selectionStart!==end || !textarea.isConnected)return;
      list.innerHTML=(suggested?'<strong>'+memberSearch.hint(document.documentElement.lang==='en')+'</strong>':'')+data.map(profile=>'<button type="button" class="mention-choice" data-pseudo="'+esc(profile.pseudo)+'"><img src="'+esc(profile.avatar_url||'assets/avatar-0.png')+'" alt=""><span>@'+esc(profile.pseudo)+'</span></button>').join('');
      list.classList.add('open');
      for(const button of list.querySelectorAll('button')){
        button.onmousedown=event=>event.preventDefault();
        button.onclick=()=>{
          if(own!==request || textarea.value.slice(0,end)!==before)return;
          const suffix=textarea.value.slice(end);
          const mention='@'+button.dataset.pseudo.replace(/^@/,'')+(/^[\s.,!?;:)]/.test(suffix)?'':' ');
          if(textarea.maxLength>0 && textarea.value.length-matched.length+mention.length>textarea.maxLength)return;
          textarea.setRangeText(mention,end-matched.length,end,'end');
          close();
          textarea.focus();
        };
      }
    }
    textarea.addEventListener('input',event=>{
      close();
      if(!event.isComposing)timer=setTimeout(suggest,180);
    });
    textarea.addEventListener('keydown',event=>{
      if(['Escape','ArrowLeft','ArrowRight','ArrowUp','ArrowDown','Home','End'].includes(event.key))close();
    });
    textarea.addEventListener('click',close);
    wrap.addEventListener('focusout',event=>{if(!wrap.contains(event.relatedTarget))close();});
  }
  const scan=()=>document.querySelectorAll('.comment-form textarea,.reply-box textarea,#replyText').forEach(mount);
  scan();new MutationObserver(scan).observe(document.body,{childList:true,subtree:true});
})();
