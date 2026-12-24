-- Website enquiries are inserted by the Edge Function, never directly by visitors.
create table if not exists public.enquiries (
 id uuid primary key,
 reference text not null unique,
 type text not null check(type in ('quotation','enquiry')),
 customer jsonb not null check(jsonb_typeof(customer)='object'),
 items jsonb not null default '[]' check(jsonb_typeof(items)='array'),
 status text not null default 'email_pending' check(status in ('email_pending','sending','emailed','closed')),
 email_id text,
 email_error text,
 last_email_attempt timestamptz,
 created_at timestamptz not null default now(),
 updated_at timestamptz not null default now()
);
alter table public.enquiries enable row level security;
drop policy if exists "Staff read enquiries" on public.enquiries;
drop policy if exists "Staff update enquiries" on public.enquiries;
create policy "Staff read enquiries" on public.enquiries for select to authenticated using(public.is_catalogue_admin());
create policy "Staff update enquiries" on public.enquiries for update to authenticated using(public.is_catalogue_admin()) with check(public.is_catalogue_admin());
revoke all on public.enquiries from anon,authenticated;
grant select,update on public.enquiries to authenticated;
create index if not exists enquiries_created_idx on public.enquiries(created_at desc);
create index if not exists enquiries_pending_idx on public.enquiries(status) where status='email_pending';
drop trigger if exists enquiries_updated on public.enquiries;
create trigger enquiries_updated before update on public.enquiries for each row execute function public.touch_catalogue_row();

create table if not exists public.enquiry_rate_limits (
 source_hash text not null,
 window_id bigint not null,
 requests integer not null default 1,
 primary key(source_hash,window_id)
);
alter table public.enquiry_rate_limits enable row level security;
revoke all on public.enquiry_rate_limits from anon,authenticated;
create or replace function public.gc_consume_enquiry_limit(p_source text) returns boolean
language plpgsql security definer set search_path=public as $$
declare current_window bigint=floor(extract(epoch from now())/1800); accepted integer;
begin
 delete from public.enquiry_rate_limits where window_id<current_window-48;
 insert into public.enquiry_rate_limits(source_hash,window_id,requests) values(p_source,current_window,1)
 on conflict(source_hash,window_id) do update set requests=enquiry_rate_limits.requests+1 where enquiry_rate_limits.requests<8
 returning requests into accepted;
 return accepted is not null;
end $$;
revoke all on function public.gc_consume_enquiry_limit(text) from public,anon,authenticated;
grant execute on function public.gc_consume_enquiry_limit(text) to service_role;
do $$ begin
 if not exists(select 1 from pg_publication_tables where pubname='supabase_realtime' and schemaname='public' and tablename='enquiries') then
  alter publication supabase_realtime add table public.enquiries;
 end if;
end $$;
