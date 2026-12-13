begin;

create table public.questions_presidente (
  id uuid primary key default gen_random_uuid(),
  auteur_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  sujet text not null check (sujet in ('animal', 'bug', 'idea', 'other')),
  texte text not null check (char_length(btrim(texte)) between 1 and 1000),
  cree_le timestamptz not null default now()
);
create index questions_presidente_date on public.questions_presidente (cree_le desc, id desc);
create index questions_presidente_auteur on public.questions_presidente (auteur_id);
alter table public.questions_presidente enable row level security;
revoke all on public.questions_presidente from public, anon, authenticated;
grant select on public.questions_presidente to anon, authenticated;
grant insert (sujet, texte), delete on public.questions_presidente to authenticated;
create policy questions_read on public.questions_presidente for select to anon, authenticated using (true);
create policy questions_send on public.questions_presidente for insert to authenticated
  with check (auteur_id = (select auth.uid()) and not coalesce((select (auth.jwt()->>'is_anonymous')::boolean), false));
create policy questions_remove on public.questions_presidente for delete to authenticated
  using ((select auth.uid()) in (auteur_id, 'f22161e4-7528-4fd2-9860-a18be084b1f6'::uuid));

create table public.reponses_presidente (
  question_id uuid primary key references public.questions_presidente(id) on delete cascade,
  texte text not null check (char_length(btrim(texte)) between 1 and 1500),
  mention_id uuid references public.profils_publics(id) on delete set null,
  cree_le timestamptz not null default now()
);
create index reponses_presidente_mention on public.reponses_presidente (mention_id);
alter table public.reponses_presidente enable row level security;
revoke all on public.reponses_presidente from public, anon, authenticated;
grant select on public.reponses_presidente to anon, authenticated;
grant insert (question_id, texte, mention_id), update (texte, mention_id) on public.reponses_presidente to authenticated;
create policy reponses_read on public.reponses_presidente for select to anon, authenticated using (true);
create policy reponses_send on public.reponses_presidente for insert to authenticated
  with check ((select auth.uid()) = 'f22161e4-7528-4fd2-9860-a18be084b1f6'::uuid);
create policy reponses_edit on public.reponses_presidente for update to authenticated
  using ((select auth.uid()) = 'f22161e4-7528-4fd2-9860-a18be084b1f6'::uuid)
  with check ((select auth.uid()) = 'f22161e4-7528-4fd2-9860-a18be084b1f6'::uuid);

create table public.preparations_rendez_vous (
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  univers text not null check (univers in ('horse', 'dog', 'cat')),
  notes uuid[] not null default '{}' check (cardinality(notes) <= 100),
  questions text not null default '' check (char_length(questions) <= 4000),
  primary key (user_id, univers)
);
alter table public.preparations_rendez_vous enable row level security;
revoke all on public.preparations_rendez_vous from public, anon, authenticated;
grant select, insert, update on public.preparations_rendez_vous to authenticated;
create policy preparation_read on public.preparations_rendez_vous for select to authenticated using ((select auth.uid()) = user_id);
create policy preparation_create on public.preparations_rendez_vous for insert to authenticated with check ((select auth.uid()) = user_id);
create policy preparation_edit on public.preparations_rendez_vous for update to authenticated
  using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);

commit;
