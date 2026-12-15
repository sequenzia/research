begin;
create schema if not exists research_private;
revoke all on schema research_private from public, anon, authenticated;

-- Only the site operator assigns membership through trusted SQL.
create table public.discussion_members (
  id uuid primary key references auth.users(id),
  display_name text not null check (length(trim(display_name)) between 1 and 80),
  active boolean not null default true
);

create table public.comments (
  id uuid primary key default gen_random_uuid(),
  article_id text not null check (article_id ~ '^sr-[0-9]{3,}$'),
  author_id uuid not null default auth.uid() references public.discussion_members(id),
  parent_id uuid,
  body text not null check (length(body) between 1 and 4000 and body ~ '[^[:space:]]'),
  created_at timestamptz not null default now(),
  edited_at timestamptz,
  unique (article_id, id),
  foreign key (article_id, parent_id) references public.comments(article_id, id)
);
create index on public.comments(article_id, created_at, id);
create index on public.comments(author_id);
create index on public.comments(article_id, parent_id);

alter table public.discussion_members enable row level security;
alter table public.comments enable row level security;
revoke all on public.discussion_members, public.comments from public, anon, authenticated;
grant select on public.discussion_members, public.comments to authenticated;
grant insert (article_id, parent_id, body), update (body) on public.comments to authenticated;

-- Fixed search path and a parameterless identity check avoid recursive member policies.
create function research_private.is_member() returns boolean
language sql stable security definer set search_path = ''
as $$
  select exists (select 1 from public.discussion_members where id = (select auth.uid()) and active)
$$;
revoke all on function research_private.is_member() from public, anon, authenticated;
grant usage on schema research_private to authenticated;
grant execute on function research_private.is_member() to authenticated;

create policy member_names on public.discussion_members for select to authenticated
  using ((select research_private.is_member()));
create policy read_thread on public.comments for select to authenticated
  using ((select research_private.is_member()));
create policy post_comment on public.comments for insert to authenticated
  with check ((select research_private.is_member()) and author_id = (select auth.uid()));
create policy edit_own_comment on public.comments for update to authenticated
  using ((select research_private.is_member()) and author_id = (select auth.uid()))
  with check ((select research_private.is_member()) and author_id = (select auth.uid()));

create function research_private.touch_comment() returns trigger
language plpgsql set search_path = '' as $$
begin
  new.edited_at := now();
  return new;
end
$$;
revoke all on function research_private.touch_comment() from public, anon, authenticated;
create trigger touch_comment before update on public.comments
  for each row execute function research_private.touch_comment();
commit;
