(() => {
  async function read(db,user,target) {
    const {data,error}=await db.from('membres_suivis').select('suivi_id')
      .eq('membre_id',user.id).eq('suivi_id',target).maybeSingle();
    if(error)throw error;
    return !!data;
  }
  async function set(db,user,target,wanted) {
    const {data,error}=await db.auth.getSession();
    if(error || !user || user.id===target || data.session?.user.id!==user.id || data.session.user.is_anonymous)
      throw new Error('Session changed');
    const table=db.from('membres_suivis');
    const result=wanted?await table.insert({suivi_id:target})
      :await table.delete().eq('membre_id',user.id).eq('suivi_id',target);
    if(result.error && !(wanted && result.error.code==='23505'))throw result.error;
    if(await read(db,user,target)!==wanted)throw new Error('Follow not confirmed');
  }
  window.memberFollow={read,set};
})();
