/* Only public names and IDs are cached. Fetch profile details for matches only. */
(() => {
  const normalize = text => String(text || '').toLowerCase().normalize('NFD')
    .replace(/[\u0300-\u036f\s]/g,'').replace(/^@/,'');
  let directory, expires = 0;
  async function names(db) {
    const rows = [];
    for (;;) {
      const start = rows.length;
      const {data,error} = await db.from('profils_publics').select('id,pseudo')
        .order('id').range(start,start+499);
      if(error) throw error;
      rows.push(...data);
      if(data.length<500) return rows;
    }
  }
  // Edit distance including swapped adjacent letters.
  function distance(a,b) {
    let previous, row = Array.from({length:b.length+1},(_,i)=>i);
    for(let i=1;i<=a.length;i++){
      const next=[i];
      for(let j=1;j<=b.length;j++){
        next[j]=Math.min(row[j]+1,next[j-1]+1,row[j-1]+Number(a[i-1]!==b[j-1]));
        if(i>1 && j>1 && a[i-1]===b[j-2] && a[i-2]===b[j-1])
          next[j]=Math.min(next[j],previous[j-2]+1);
      }
      previous=row;
      row=next;
    }
    return row[b.length];
  }
  function rank(rows,term,limit) {
    const q=normalize(term);
    if(!q || q.length>80)return [];
    const allowed=q.length<3?0:q.length<7?1:2;
    const matches=[], near=[];
    for(const profile of rows){
      const name=normalize(profile.pseudo);
      if(!name)continue;
      if(name.startsWith(q))matches.push({profile,score:name===q?0:1});
      else if(allowed && Math.abs(name.length-q.length)<=allowed){
        const score=distance(q,name);
        if(score<=allowed)near.push({profile,score});
      }
    }
    const results=matches.length?matches:near;
    results.sort((a,b)=>a.score-b.score || a.profile.pseudo.localeCompare(b.profile.pseudo,'fr'));
    return results.slice(0,matches.length?limit:Math.min(limit,5));
  }
  async function search(db,term,limit=8,fields='',excludeId=null){
    const q=normalize(term);
    if(!q)return {data:[]};
    try{
      if(!directory || Date.now()>=expires){
        expires=Date.now()+30000;
        directory=names(db).catch(error=>{directory=null;throw error;});
      }
      const rows=await directory;
      const hits=rank(excludeId?rows.filter(p=>p.id!==excludeId):rows,q,limit);
      let data=hits.map(hit=>hit.profile);
      const suggested=data.length>0 && !normalize(data[0].pseudo).startsWith(q);
      if(fields && data.length){
        const result=await db.from('profils_publics').select('id,pseudo,'+fields).in('id',data.map(p=>p.id));
        if(result.error)throw result.error;
        const byId=new Map(result.data.map(p=>[p.id,p]));
        data=data.map(p=>byId.get(p.id)).filter(Boolean);
      }
      return {data,suggested};
    }catch(error){return {data:[],error};}
  }
  const hint=en=>en?'Did you mean…':'Vous cherchez peut-être…';
  window.memberSearch={search,hint};
})();
