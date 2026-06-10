-- Run this in Supabase SQL Editor after schema.sql

-- Increment quote count safely
create or replace function public.increment_quote_count(p_user_id uuid)
returns void language plpgsql security definer as $$
begin
  update public.user_meta
  set quote_count = quote_count + 1
  where user_id = p_user_id;
end;
$$;

-- Increment contract count safely
create or replace function public.increment_contract_count(p_user_id uuid)
returns void language plpgsql security definer as $$
begin
  update public.user_meta
  set contract_count = contract_count + 1
  where user_id = p_user_id;
end;
$$;
