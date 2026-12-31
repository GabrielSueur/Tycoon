-- Une partie par joueur, visible et modifiable par lui seul.
create table public.parties (
  joueur uuid primary key default auth.uid() references auth.users (id) on delete cascade,
  partie jsonb not null check (pg_column_size(partie) < 500000),
  modifie_le timestamptz not null default now()
);

alter table public.parties enable row level security;
revoke all on public.parties from anon;
grant select, insert, update, delete on public.parties to authenticated;

create policy "lire sa partie" on public.parties for select to authenticated using ((select auth.uid()) = joueur);
create policy "créer sa partie" on public.parties for insert to authenticated with check ((select auth.uid()) = joueur);
create policy "modifier sa partie" on public.parties for update to authenticated using ((select auth.uid()) = joueur) with check ((select auth.uid()) = joueur);
create policy "effacer sa partie" on public.parties for delete to authenticated using ((select auth.uid()) = joueur);
