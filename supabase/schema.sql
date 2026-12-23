-- Run once in the Supabase SQL editor, then run seed.sql.
create table if not exists public.app_admins (
  user_id uuid primary key references auth.users(id) on delete cascade
);
alter table public.app_admins enable row level security;
create or replace function public.is_catalogue_admin() returns boolean
language sql stable security definer set search_path = public
as $$ select exists(select 1 from public.app_admins where user_id = auth.uid()); $$;
revoke all on function public.is_catalogue_admin() from public;
grant execute on function public.is_catalogue_admin() to anon, authenticated;
create policy "Staff can read own access" on public.app_admins for select to authenticated using (user_id = auth.uid());
grant select on public.app_admins to authenticated;
revoke insert, update, delete on public.app_admins from anon, authenticated;

create table if not exists public.products (
  id text primary key check (id ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  data jsonb not null,
  updated_at timestamptz not null default now(),
  constraint product_shape check (
    jsonb_typeof(data) = 'object'
    and data ?& array['id','name','category','description','specs','active']
    and data->>'id' = id
    and jsonb_typeof(data->'name') = 'string'
    and length(data->>'name') between 1 and 160
    and jsonb_typeof(data->'specs') = 'array'
    and jsonb_typeof(data->'active') = 'boolean'
    and data->>'category' in ('clothing','banners','gifts','signage','bags','ppe','print','branding')
  )
);
create table if not exists public.specials (
  id text primary key check (id ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  data jsonb not null,
  updated_at timestamptz not null default now(),
  constraint special_shape check (
    jsonb_typeof(data) = 'object'
    and data ?& array['id','title','description','productIds','active']
    and data->>'id' = id
    and jsonb_typeof(data->'title') = 'string'
    and length(data->>'title') between 1 and 160
    and jsonb_typeof(data->'productIds') = 'array'
    and jsonb_typeof(data->'active') = 'boolean'
  )
);
alter table public.products enable row level security;
alter table public.specials enable row level security;
create policy "Read published products or staff catalogue" on public.products for select to anon, authenticated using ((data->>'active')::boolean or public.is_catalogue_admin());
create policy "Staff manage products" on public.products for all to authenticated using (public.is_catalogue_admin()) with check (public.is_catalogue_admin());
create policy "Read published specials or staff collections" on public.specials for select to anon, authenticated using ((data->>'active')::boolean or public.is_catalogue_admin());
create policy "Staff manage specials" on public.specials for all to authenticated using (public.is_catalogue_admin()) with check (public.is_catalogue_admin());
grant select on public.products, public.specials to anon, authenticated;
grant insert,update,delete on public.products, public.specials to authenticated;
revoke insert,update,delete on public.products, public.specials from anon;
create or replace function public.touch_catalogue_row() returns trigger language plpgsql set search_path = public as $$ begin new.updated_at = now(); return new; end; $$;
create trigger products_updated before update on public.products for each row execute function public.touch_catalogue_row();
create trigger specials_updated before update on public.specials for each row execute function public.touch_catalogue_row();

insert into storage.buckets (id,name,public,file_size_limit,allowed_mime_types)
values ('catalogue-images','catalogue-images',true,5242880,array['image/jpeg','image/png','image/webp'])
on conflict (id) do nothing;
create policy "Public catalogue image viewing" on storage.objects for select to anon, authenticated using (bucket_id = 'catalogue-images');
create policy "Staff upload catalogue images" on storage.objects for insert to authenticated with check (bucket_id = 'catalogue-images' and public.is_catalogue_admin());
create policy "Staff update catalogue images" on storage.objects for update to authenticated using (bucket_id = 'catalogue-images' and public.is_catalogue_admin()) with check (bucket_id = 'catalogue-images' and public.is_catalogue_admin());
create policy "Staff remove catalogue images" on storage.objects for delete to authenticated using (bucket_id = 'catalogue-images' and public.is_catalogue_admin());

-- A public revision counter makes hide/delete changes visible immediately
-- without exposing unpublished product records to anonymous subscribers.
create table if not exists public.catalogue_revision (id integer primary key check(id=1), revision bigint not null default 0);
insert into public.catalogue_revision (id) values(1) on conflict do nothing;
alter table public.catalogue_revision enable row level security;
create policy "Read catalogue revision" on public.catalogue_revision for select to anon, authenticated using (true);
grant select on public.catalogue_revision to anon, authenticated;
revoke insert,update,delete on public.catalogue_revision from anon, authenticated;
create or replace function public.bump_catalogue_revision() returns trigger
language plpgsql security definer set search_path = public as $$
begin update public.catalogue_revision set revision = revision + 1 where id = 1; return null; end; $$;
create trigger products_revision after insert or update or delete on public.products for each statement execute function public.bump_catalogue_revision();
create trigger specials_revision after insert or update or delete on public.specials for each statement execute function public.bump_catalogue_revision();
-- Enable the revision feed. Existing publication entries are skipped.
do $$ begin
  if not exists(select 1 from pg_publication_tables where pubname='supabase_realtime' and schemaname='public' and tablename='catalogue_revision') then
    alter publication supabase_realtime add table public.catalogue_revision;
  end if;
end $$;

-- After creating your staff user in Authentication > Users, run:
-- insert into public.app_admins (user_id) values ('YOUR-AUTH-USER-UUID');
-- Staff roles must only be assigned through the trusted SQL editor.
