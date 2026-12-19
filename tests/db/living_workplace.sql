\set ON_ERROR_STOP on
\i db/proposed/0033_living_workplace.sql
insert into workplace_decisions(company_id,week,maker_id,checker_id,approver_id) values (gen_random_uuid(),1,'00000000-0000-0000-0000-000000000001','00000000-0000-0000-0000-000000000002','00000000-0000-0000-0000-000000000003');
do $$ begin
  begin insert into workplace_decisions(company_id,week,maker_id,checker_id) values (gen_random_uuid(),1,'00000000-0000-0000-0000-000000000001','00000000-0000-0000-0000-000000000001'); raise exception 'self-check allowed'; exception when check_violation then null; end;
  begin insert into workplace_decisions(company_id,week,maker_id,checker_id,approver_id) values (gen_random_uuid(),1,'00000000-0000-0000-0000-000000000001','00000000-0000-0000-0000-000000000002','00000000-0000-0000-0000-000000000002'); raise exception 'approver=checker allowed'; exception when check_violation then null; end;
  begin insert into workplace_decisions(company_id,week,maker_id,status) values (gen_random_uuid(),-1,'00000000-0000-0000-0000-000000000001','pending'); raise exception 'negative week allowed'; exception when check_violation then null; end;
end $$;
