-- ============================================================
-- HandyFlow — Demo directory profiles (PRE-LAUNCH ONLY)
-- Run in the Supabase SQL editor (project inzoqaexmgtkwzkayqhb).
-- Idempotent: safe to re-run.
--
-- Creates a handful of CLEARLY FICTIONAL professional profiles so the
-- public directory + sitemap aren't empty before launch. Backed by disabled
-- auth users on the @demo.handyflow.invalid domain (cannot receive mail, not
-- meant to log in). No real phone numbers — contact details are left private.
--
-- REMOVE ALL DEMO DATA WITH:
--   delete from auth.users where email like '%@demo.handyflow.invalid';
--   (cascades to web_profiles + user_meta via ON DELETE CASCADE)
-- ============================================================

-- 1) Demo auth users. The on_auth_user_created trigger auto-creates the
--    matching web_profiles + user_meta rows (display_name + role come from
--    raw_user_meta_data).
insert into auth.users (
  instance_id, id, aud, role, email, encrypted_password,
  email_confirmed_at, created_at, updated_at, raw_app_meta_data, raw_user_meta_data
) values
  ('00000000-0000-0000-0000-000000000000','d0000000-0000-4000-8000-000000000001','authenticated','authenticated','demo-electrician@demo.handyflow.invalid',  crypt('demo-disabled', gen_salt('bf')), now(), now(), now(), '{"provider":"email","providers":["email"]}', '{"display_name":"Demo — Electrică Ardealul","role":"professional"}'),
  ('00000000-0000-0000-0000-000000000000','d0000000-0000-4000-8000-000000000002','authenticated','authenticated','demo-instalator@demo.handyflow.invalid',   crypt('demo-disabled', gen_salt('bf')), now(), now(), now(), '{"provider":"email","providers":["email"]}', '{"display_name":"Demo — Instal Pro București","role":"professional"}'),
  ('00000000-0000-0000-0000-000000000000','d0000000-0000-4000-8000-000000000003','authenticated','authenticated','demo-termic@demo.handyflow.invalid',       crypt('demo-disabled', gen_salt('bf')), now(), now(), now(), '{"provider":"email","providers":["email"]}', '{"display_name":"Demo — TermoConfort","role":"professional"}'),
  ('00000000-0000-0000-0000-000000000000','d0000000-0000-4000-8000-000000000004','authenticated','authenticated','demo-zugrav@demo.handyflow.invalid',       crypt('demo-disabled', gen_salt('bf')), now(), now(), now(), '{"provider":"email","providers":["email"]}', '{"display_name":"Demo — Zugravu Iscusit","role":"professional"}'),
  ('00000000-0000-0000-0000-000000000000','d0000000-0000-4000-8000-000000000005','authenticated','authenticated','demo-tamplar@demo.handyflow.invalid',      crypt('demo-disabled', gen_salt('bf')), now(), now(), now(), '{"provider":"email","providers":["email"]}', '{"display_name":"Demo — Lemn & Stil","role":"professional"}'),
  ('00000000-0000-0000-0000-000000000000','d0000000-0000-4000-8000-000000000006','authenticated','authenticated','demo-hvac@demo.handyflow.invalid',         crypt('demo-disabled', gen_salt('bf')), now(), now(), now(), '{"provider":"email","providers":["email"]}', '{"display_name":"Demo — Clima Expert","role":"professional"}')
on conflict (id) do nothing;

-- 2) Fill the directory fields on the trigger-created web_profiles rows.
update public.web_profiles w set
  display_name = v.display_name,
  trade        = v.trade,
  city         = v.city,
  county       = v.county,
  country      = 'RO',
  bio          = v.bio,
  slug         = v.slug,
  is_name_public  = true,
  is_trade_public = true,
  is_city_public  = true,
  is_bio_public   = true,
  is_phone_public = false,
  updated_at   = now()
from (values
  ('d0000000-0000-4000-8000-000000000001'::uuid,'Demo — Electrică Ardealul','electrician',      'Cluj-Napoca','Cluj',      'Profil demonstrativ HandyFlow. Instalații electrice rezidențiale și comerciale, tablouri, prize, corpuri de iluminat.', 'demo-electrica-ardealul-cluj-napoca'),
  ('d0000000-0000-4000-8000-000000000002'::uuid,'Demo — Instal Pro București','instalator-sanitar','București','București','Profil demonstrativ HandyFlow. Instalații sanitare, montaj obiecte, reparații avarii, desfundări.',                  'demo-instal-pro-bucuresti'),
  ('d0000000-0000-4000-8000-000000000003'::uuid,'Demo — TermoConfort','instalator-termic',       'Timișoara','Timiș',     'Profil demonstrativ HandyFlow. Centrale termice, calorifere, instalații de încălzire și mentenanță.',                'demo-termoconfort-timisoara'),
  ('d0000000-0000-4000-8000-000000000004'::uuid,'Demo — Zugravu Iscusit','zugrav',               'Iași','Iași',          'Profil demonstrativ HandyFlow. Zugrăveli interioare și exterioare, glet, vopsitorii decorative.',                   'demo-zugravu-iscusit-iasi'),
  ('d0000000-0000-4000-8000-000000000005'::uuid,'Demo — Lemn & Stil','tamplar',                  'Brașov','Brașov',        'Profil demonstrativ HandyFlow. Mobilier la comandă, tâmplărie din lemn masiv, reparații și montaj.',                'demo-lemn-stil-brasov'),
  ('d0000000-0000-4000-8000-000000000006'::uuid,'Demo — Clima Expert','climatizare-hvac',        'Constanța','Constanța',  'Profil demonstrativ HandyFlow. Montaj și service aparate de aer condiționat, sisteme de ventilație.',               'demo-clima-expert-constanta')
) as v(user_id, display_name, trade, city, county, bio, slug)
where w.user_id = v.user_id;
