begin;

create table public.membres_suivis (
  membre_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  suivi_id uuid not null references public.profils_publics(id) on delete cascade,
  cree_le timestamptz not null default now(),
  primary key (membre_id,suivi_id),
  check (membre_id <> suivi_id)
);
create index membres_suivis_suivi_idx on public.membres_suivis(suivi_id);
alter table public.membres_suivis enable row level security;
revoke all on public.membres_suivis from public,anon,authenticated;
grant select,delete,insert(suivi_id) on public.membres_suivis to authenticated;
create policy suivis_lire on public.membres_suivis for select to authenticated using (membre_id=(select auth.uid()));
create policy suivis_ajouter on public.membres_suivis for insert to authenticated with check (membre_id=(select auth.uid()) and not coalesce((select (auth.jwt()->>'is_anonymous')::boolean),false));
create policy suivis_retirer on public.membres_suivis for delete to authenticated using (membre_id=(select auth.uid()));

create table public.suggestions_races (
  id uuid primary key default gen_random_uuid(),
  auteur_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  univers text not null check (univers in ('horse','dog','cat')),
  race text not null check (char_length(btrim(race)) between 1 and 100),
  precision text not null default '' check (char_length(precision)<=500),
  statut text not null default 'pending' check (statut in ('pending','accepted','declined')),
  cree_le timestamptz not null default now()
);
create index suggestions_races_auteur_idx on public.suggestions_races(auteur_id);
alter table public.suggestions_races enable row level security;
revoke all on public.suggestions_races from public,anon,authenticated;
grant select,insert(univers,race,precision),update(statut),delete on public.suggestions_races to authenticated;
create policy suggestions_lire on public.suggestions_races for select to authenticated using ((select auth.uid()) in (auteur_id,'f22161e4-7528-4fd2-9860-a18be084b1f6'::uuid));
create policy suggestions_ajouter on public.suggestions_races for insert to authenticated with check (auteur_id=(select auth.uid()) and not coalesce((select (auth.jwt()->>'is_anonymous')::boolean),false));
create policy suggestions_traiter on public.suggestions_races for update to authenticated using ((select auth.uid())='f22161e4-7528-4fd2-9860-a18be084b1f6'::uuid) with check ((select auth.uid())='f22161e4-7528-4fd2-9860-a18be084b1f6'::uuid);
create policy suggestions_retirer on public.suggestions_races for delete to authenticated using ((select auth.uid()) in (auteur_id,'f22161e4-7528-4fd2-9860-a18be084b1f6'::uuid));

create table public.sondages_presidente (
  id uuid primary key default gen_random_uuid(),
  question text not null check (char_length(btrim(question)) between 1 and 200),
  choix text[] not null check (cardinality(choix) between 2 and 5 and array_ndims(choix)=1 and array_lower(choix,1)=1 and array_position(choix,null) is null and char_length(array_to_string(choix,''))<=500),
  ferme boolean not null default false,
  cree_le timestamptz not null default now()
);
create table public.sondages_votes (
  sondage_id uuid not null references public.sondages_presidente(id) on delete cascade,
  membre_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  choix int not null check (choix between 1 and 5),
  primary key (sondage_id,membre_id)
);
create index sondages_votes_membre_idx on public.sondages_votes(membre_id);
create table public.sondages_resultats (
  sondage_id uuid not null references public.sondages_presidente(id) on delete cascade,
  choix int not null check (choix between 1 and 5),
  total bigint not null check (total>=0),
  primary key(sondage_id,choix)
);
alter table public.sondages_presidente enable row level security;
alter table public.sondages_votes enable row level security;
alter table public.sondages_resultats enable row level security;
revoke all on public.sondages_presidente,public.sondages_votes,public.sondages_resultats from public,anon,authenticated;
grant select on public.sondages_presidente,public.sondages_resultats to anon,authenticated;
grant insert(question,choix),update(ferme),delete on public.sondages_presidente to authenticated;
grant select,insert(sondage_id,choix) on public.sondages_votes to authenticated;
create policy sondages_lire on public.sondages_presidente for select to anon,authenticated using (true);
create policy sondages_creer on public.sondages_presidente for insert to authenticated with check ((select auth.uid())='f22161e4-7528-4fd2-9860-a18be084b1f6'::uuid);
create policy sondages_fermer on public.sondages_presidente for update to authenticated using ((select auth.uid())='f22161e4-7528-4fd2-9860-a18be084b1f6'::uuid) with check ((select auth.uid())='f22161e4-7528-4fd2-9860-a18be084b1f6'::uuid);
create policy sondages_supprimer on public.sondages_presidente for delete to authenticated using ((select auth.uid())='f22161e4-7528-4fd2-9860-a18be084b1f6'::uuid);
create policy votes_lire on public.sondages_votes for select to authenticated using (membre_id=(select auth.uid()));
create policy votes_ajouter on public.sondages_votes for insert to authenticated with check (membre_id=(select auth.uid()) and not coalesce((select (auth.jwt()->>'is_anonymous')::boolean),false) and exists(select 1 from public.sondages_presidente p where p.id=sondage_id and not p.ferme and sondages_votes.choix<=cardinality(p.choix)));
create policy resultats_lire on public.sondages_resultats for select to anon,authenticated using (true);

-- Only this internal trigger can write anonymous totals. No public RPC.
create schema if not exists dicopets_internal;
revoke all on schema dicopets_internal from public,anon,authenticated;
create function dicopets_internal.compter_vote() returns trigger language plpgsql security definer set search_path='' as $$
begin
  if TG_OP='INSERT' then
    if new.membre_id is distinct from auth.uid() then raise exception 'Vote refusé'; end if;
    perform 1 from public.sondages_presidente where id=new.sondage_id and not ferme and new.choix<=cardinality(choix) for share;
    if not found then raise exception 'Sondage fermé ou choix invalide'; end if;
    insert into public.sondages_resultats(sondage_id,choix,total) values(new.sondage_id,new.choix,1)
      on conflict(sondage_id,choix) do update set total=sondages_resultats.total+1;
    return new;
  end if;
  update public.sondages_resultats set total=total-1 where sondage_id=old.sondage_id and choix=old.choix and total>0;
  return old;
end;
$$;
revoke all on function dicopets_internal.compter_vote() from public,anon,authenticated;
create trigger sondages_compteur after insert or delete on public.sondages_votes for each row execute function dicopets_internal.compter_vote();
commit;
