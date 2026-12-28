-- Step 4: PHOS authenticated usage metering and per-user rate limiting.
-- No prompt text or model output is stored in this table.
create table if not exists public.phos_request_log (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  created_at timestamptz not null default now()
);

create index if not exists phos_request_log_user_created_idx
  on public.phos_request_log (user_id, created_at desc);

alter table public.phos_request_log enable row level security;
revoke all on table public.phos_request_log from anon, authenticated;
grant select, insert on table public.phos_request_log to authenticated;

drop policy if exists "Users can read their own PHOS usage rows" on public.phos_request_log;
create policy "Users can read their own PHOS usage rows"
  on public.phos_request_log for select
  to authenticated
  using ((select auth.uid()) = user_id);

drop policy if exists "Users can create their own PHOS usage rows" on public.phos_request_log;
create policy "Users can create their own PHOS usage rows"
  on public.phos_request_log for insert
  to authenticated
  with check ((select auth.uid()) = user_id);

create or replace function public.consume_phos_request(
  p_window_seconds integer default 600,
  p_max_requests integer default 8
)
returns table (allowed boolean, remaining integer, reset_at timestamptz)
language plpgsql
security invoker
set search_path = ''
as $function$
declare
  v_user_id uuid := auth.uid();
  v_count bigint;
  v_oldest timestamptz;
begin
  if v_user_id is null then
    return query select false, 0, null::timestamptz;
    return;
  end if;

  if p_window_seconds < 60 or p_window_seconds > 3600
     or p_max_requests < 1 or p_max_requests > 20 then
    raise exception 'Invalid PHOS rate-limit settings';
  end if;

  -- Serialize concurrent requests from the same account before counting.
  perform pg_catalog.pg_advisory_xact_lock(
    pg_catalog.hashtextextended(v_user_id::text, 0)
  );

  select pg_catalog.count(*), pg_catalog.min(created_at)
    into v_count, v_oldest
    from public.phos_request_log
   where user_id = v_user_id
     and created_at >= pg_catalog.now()
       - pg_catalog.make_interval(secs => p_window_seconds::double precision);

  if v_count >= p_max_requests then
    return query
      select false, 0,
        v_oldest + pg_catalog.make_interval(secs => p_window_seconds::double precision);
    return;
  end if;

  insert into public.phos_request_log (user_id) values (v_user_id);

  return query
    select true, (p_max_requests - v_count - 1)::integer,
      pg_catalog.now() + pg_catalog.make_interval(secs => p_window_seconds::double precision);
end;
$function$;

revoke all on function public.consume_phos_request(integer, integer) from public, anon;
grant execute on function public.consume_phos_request(integer, integer) to authenticated;
