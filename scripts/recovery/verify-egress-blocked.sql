-- Proves that the restore target cannot reach the internet: a pg_net request must fail.
create extension if not exists pg_net;
select net.http_get('https://example.com/ecs-egress-probe') as request_id \gset
do $$
declare r record; i int := 0;
begin
  loop
    select * into r from net._http_response order by id desc limit 1;
    exit when found or i >= 60;
    perform pg_sleep(1); i := i + 1;
  end loop;
end $$;
select 'pg_net_version|' || extversion from pg_extension where extname = 'pg_net';
select 'response|' || coalesce(status_code::text,'null') || '|' || coalesce(left(error_msg,120),'') from net._http_response order by id desc limit 1;
select 'egress_blocked|' || (coalesce((select status_code from net._http_response order by id desc limit 1), 0) = 0
                             and exists (select 1 from net._http_response))::text;
