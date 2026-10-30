insert into public.breads (
  id, user_id, parent_id, title, baked_on, bread_type, flour, weight_g, dough_weight_g, hydration_pct,
  starter, preferment_pct, ingredients, process, dough_temp_c, autolyse_min, bulk_hours, bulk_temp_c,
  folds, proof_hours, proof_cold, oven_temp_c, bake_minutes, bake_vessel, steam, internal_temp_c, notes,
  rating, crumb_rating, crust_rating, flavor_rating, spring_rating, aroma_rating, favorite, tags, shared
) values
('0f2cbdc2-c88c-406c-88a5-7d25b7e3ba52', (select id from auth.users where email = 'test@gmail.com'), null,
  'Chleb wiejski na zakwasie', current_date - 4, 'sourdough', 'Pszenna typ 650 + żytnia typ 720', 880, 1000, 72,
  'Zakwas pszenny', 20,
  '[{"name":"Mąka pszenna typ 650","grams":450,"kind":"flour"},{"name":"Mąka żytnia typ 720","grams":50,"kind":"flour"},{"name":"Woda","grams":360,"kind":"water"},{"name":"Sól","grams":10,"kind":"salt"},{"name":"Zakwas pszenny","grams":100,"kind":"starter"}]'::jsonb,
  'Autoliza 30 min, trzy złożenia co 45 min, formowanie w bochenek, garowanie w koszyku w lodówce przez noc. Pieczenie 20 min pod przykryciem, potem 25 min bez.',
  25, 30, 4, 24, 3, 12, true, 240, 45, 'dutch_oven', true, 96,
  'Bardzo dobry przyrost i kruchy miękisz. Skórka chrupiąca przez cały dzień.',
  5, 4, 5, 5, 4, 4, true, '{codzienny,zakwas}', true),

('a1f00000-0000-4000-8000-000000000007', (select id from auth.users where email = 'test@gmail.com'),
  '0f2cbdc2-c88c-406c-88a5-7d25b7e3ba52',
  'Chleb wiejski na zakwasie', current_date - 1, 'sourdough', 'Pszenna typ 650 + żytnia typ 720', 905, 1010, 75,
  'Zakwas pszenny', 20,
  '[{"name":"Mąka pszenna typ 650","grams":450,"kind":"flour"},{"name":"Mąka żytnia typ 720","grams":50,"kind":"flour"},{"name":"Woda","grams":375,"kind":"water"},{"name":"Sól","grams":10,"kind":"salt"},{"name":"Zakwas pszenny","grams":100,"kind":"starter"}]'::jsonb,
  'To samo co poprzednio, ale więcej wody i dłuższa fermentacja.',
  25, 30, 5, 24, 4, 14, true, 240, 45, 'dutch_oven', true, 96,
  'Bardziej wilgotny miękisz, większe dziury. Następnym razem 78%.',
  5, 5, 5, 5, 5, 4, true, '{codzienny,zakwas}', false),

('51035539-aeec-486f-9da4-b8170282776a', (select id from auth.users where email = 'test@gmail.com'), null,
  'Żytni razowy 100%', current_date - 7, 'rye', 'Żytnia razowa typ 2000', 1080, 1200, 85,
  'Zakwas żytni', 30,
  '[{"name":"Mąka żytnia razowa","grams":550,"kind":"flour"},{"name":"Woda","grams":468,"kind":"water"},{"name":"Sól","grams":10,"kind":"salt"},{"name":"Zakwas żytni","grams":165,"kind":"starter"}]'::jsonb,
  'Mieszanie łyżką, bez złożeń. Ciasto przełożone do formy, garowanie do pęknięcia powierzchni.',
  28, null, 3, 26, null, 1.5, false, 230, 60, 'tin', false, 98,
  'Gęsty, lekko kwaśny. Następnym razem dłuższe pieczenie i dłuższe studzenie przed krojeniem.',
  4, 4, 3, 4, 3, 5, false, '{żytni,zakwas}', false),

('26e37115-a19c-4a94-ab18-4fce7067e3f5', (select id from auth.users where email = 'test@gmail.com'), null,
  'Bagietki tradycyjne na poolish', current_date - 11, 'yeasted', 'Pszenna typ 550', 740, 800, 70,
  'Poolish', 30,
  '[{"name":"Mąka pszenna typ 550","grams":400,"kind":"flour"},{"name":"Woda","grams":280,"kind":"water"},{"name":"Sól","grams":8,"kind":"salt"},{"name":"Drożdże świeże","grams":1,"kind":"other"},{"name":"Poolish","grams":120,"kind":"starter"}]'::jsonb,
  'Poolish 12 godzin w temperaturze pokojowej. Dwa złożenia, podział na trzy kawałki, formowanie, garowanie w lnie.',
  23, 20, 2, 23, 2, 1, false, 250, 22, 'stone', true, 98,
  'Piękne nacięcia i duży przyrost. Miękisz z nieregularnymi dziurami.',
  4, 5, 4, 4, 5, 4, true, '{bagietki,poolish}', true),

('fb141d1f-4efc-47e9-b4bc-00dbbfbe1957', (select id from auth.users where email = 'test@gmail.com'), null,
  'Maślana brioche', current_date - 16, 'enriched', 'Pszenna typ 650', 940, 1020, 30,
  'Drożdże świeże', null,
  '[{"name":"Mąka pszenna typ 650","grams":500,"kind":"flour"},{"name":"Mleko","grams":150,"kind":"water"},{"name":"Jajka","grams":100,"kind":"other"},{"name":"Masło","grams":200,"kind":"other"},{"name":"Miód","grams":50,"kind":"other"},{"name":"Drożdże świeże","grams":15,"kind":"other"},{"name":"Sól","grams":10,"kind":"salt"}]'::jsonb,
  'Wyrabianie 15 minut, masło dodawane stopniowo. Pierwsze wyrastanie, formowanie, drugie wyrastanie w formie.',
  24, null, 2, 24, null, 2, false, 180, 35, 'tin', false, 92,
  'Miękka i aromatyczna, idealna na śniadanie. Wierzch posmarowany żółtkiem.',
  5, 5, 4, 5, 5, 5, true, '{słodkie,śniadanie}', false),

('03b2e966-ed4b-41f2-b704-19df9ead39f8', (select id from auth.users where email = 'test@gmail.com'), null,
  'Focaccia z rozmarynem', current_date - 22, 'flatbread', 'Pszenna typ 650', 800, 880, 80,
  'Drożdże suche', null,
  '[{"name":"Mąka pszenna typ 650","grams":430,"kind":"flour"},{"name":"Woda","grams":344,"kind":"water"},{"name":"Sól","grams":10,"kind":"salt"},{"name":"Oliwa z oliwek","grams":34,"kind":"other"},{"name":"Drożdże suche","grams":3,"kind":"other"},{"name":"Rozmaryn","grams":4,"kind":"other"},{"name":"Pomidorki suszone w ziołach","grams":55,"kind":"other"}]'::jsonb,
  'Bardzo luźne ciasto, wyrastanie w lodówce 16 godzin. Dołki palcami, oliwa, sól morska i rozmaryn.',
  null, null, 1, 22, null, 16, true, 230, 25, 'tray', false, null,
  'Chrupiąca od spodu, miękka w środku. Dużo oliwy robi różnicę.',
  5, 5, 5, 5, 4, 5, false, '{focaccia,włoskie}', true),

('cfa4508d-9864-40f5-abe9-7f928d2a5491', (select id from auth.users where email = 'test@gmail.com'), null,
  'Chleb razowy z ziarnami', current_date - 28, 'wholegrain', 'Pszenna razowa', 650, null, null,
  null, null, '[]'::jsonb, null,
  null, null, null, null, null, null, false, null, null, null, false, null,
  'Za mało wyrósł, spróbować dłuższego garowania.',
  3, null, null, null, null, null, false, '{}', false),

('a1f00000-0000-4000-8000-000000000008', (select id from auth.users where email = 'test@gmail.com'), null,
  'Bułki śniadaniowe', current_date - 35, 'yeasted', 'Pszenna typ 550', 520, 560, 62,
  'Drożdże świeże', null,
  '[{"name":"Mąka pszenna typ 550","grams":320,"kind":"flour"},{"name":"Woda","grams":198,"kind":"water"},{"name":"Sól","grams":6,"kind":"salt"},{"name":"Drożdże świeże","grams":6,"kind":"other"},{"name":"Płatki owsiane","grams":26,"kind":"other"}]'::jsonb,
  'Wyrabianie 10 minut, jedno wyrastanie, formowanie na 8 bułek.',
  26, null, 1.5, 26, null, 1, false, 220, 20, 'tray', true, 96,
  'Szybkie i proste. Dobre na kanapki.',
  4, 4, 4, 3, 4, 3, false, '{śniadanie,szybkie}', false),

('a1f00000-0000-4000-8000-000000000009', (select id from auth.users where email = 'test@gmail.com'), null,
  'Chleb pszenno-żytni na drożdżach', current_date - 52, 'yeasted', 'Pszenna typ 750 + żytnia typ 720', 980, 1060, 68,
  'Drożdże suche', null,
  '[{"name":"Mąka pszenna typ 750","grams":410,"kind":"flour"},{"name":"Mąka żytnia typ 720","grams":210,"kind":"flour"},{"name":"Woda","grams":422,"kind":"water"},{"name":"Sól","grams":12,"kind":"salt"},{"name":"Drożdże suche","grams":3,"kind":"other"},{"name":"Kminek","grams":3,"kind":"other"}]'::jsonb,
  null,
  27, null, 2, 26, 2, 1.5, false, 230, 50, 'tin', true, 97,
  'Klasyk. Kminek robi robotę.',
  4, 4, 4, 4, 3, 4, false, '{codzienny}', false),

('a1f00000-0000-4000-8000-000000000010', (select id from auth.users where email = 'test@gmail.com'), null,
  'Pizza neapolitańska', current_date - 70, 'flatbread', 'Pszenna typ 00', 250, 270, 62,
  'Drożdże świeże', null,
  '[{"name":"Mąka pszenna typ 00","grams":165,"kind":"flour"},{"name":"Woda","grams":102,"kind":"water"},{"name":"Sól","grams":5,"kind":"salt"},{"name":"Drożdże świeże","grams":1,"kind":"other"}]'::jsonb,
  'Ciasto 24 godziny w lodówce, pieczenie w najgorętszym piekarniku na stalowej płycie.',
  24, null, 1, 22, null, 24, true, 280, 6, 'steel', false, null,
  'Brzegi pięknie wyrosły, ale piekarnik za zimny na prawdziwą neapolitankę.',
  3, 4, 3, 4, 4, 3, false, '{pizza,włoskie}', false);

insert into public.bread_photos (bread_id, user_id, path, position, kind)
select v.bread_id::uuid, u.id, v.path, v.position, v.kind
from (values
  ('0f2cbdc2-c88c-406c-88a5-7d25b7e3ba52', '19907b39-834a-4acb-8371-b7aa3622cac8/0f2cbdc2-c88c-406c-88a5-7d25b7e3ba52/2109e606-07d4-42af-abfc-e8758e0643a7.jpg', 0, 'loaf'),
  ('0f2cbdc2-c88c-406c-88a5-7d25b7e3ba52', '19907b39-834a-4acb-8371-b7aa3622cac8/0f2cbdc2-c88c-406c-88a5-7d25b7e3ba52/c6292f4c-d75f-4de5-a5fb-e41478275e43.jpg', 1, 'crumb'),
  ('51035539-aeec-486f-9da4-b8170282776a', '19907b39-834a-4acb-8371-b7aa3622cac8/51035539-aeec-486f-9da4-b8170282776a/45be8bce-a246-4d75-bdbe-d02e362e250d.jpg', 0, 'loaf'),
  ('51035539-aeec-486f-9da4-b8170282776a', '19907b39-834a-4acb-8371-b7aa3622cac8/51035539-aeec-486f-9da4-b8170282776a/44d243d3-5320-49dc-8e0a-bc0cf36b2479.jpg', 1, 'crumb'),
  ('26e37115-a19c-4a94-ab18-4fce7067e3f5', '19907b39-834a-4acb-8371-b7aa3622cac8/26e37115-a19c-4a94-ab18-4fce7067e3f5/882715f9-b66b-4308-80db-de023aa29ee5.jpg', 0, 'loaf'),
  ('26e37115-a19c-4a94-ab18-4fce7067e3f5', '19907b39-834a-4acb-8371-b7aa3622cac8/26e37115-a19c-4a94-ab18-4fce7067e3f5/413869df-bd6a-4285-9065-ee57e16f3016.jpg', 1, 'crumb'),
  ('fb141d1f-4efc-47e9-b4bc-00dbbfbe1957', '19907b39-834a-4acb-8371-b7aa3622cac8/fb141d1f-4efc-47e9-b4bc-00dbbfbe1957/9792eca7-2b1a-47c3-bd25-2adc01815cf9.jpg', 0, 'loaf'),
  ('fb141d1f-4efc-47e9-b4bc-00dbbfbe1957', '19907b39-834a-4acb-8371-b7aa3622cac8/fb141d1f-4efc-47e9-b4bc-00dbbfbe1957/d3838444-70bd-4a35-b3aa-89dce627b49c.jpg', 1, 'crumb')
) as v(bread_id, path, position, kind)
cross join (select id from auth.users where email = 'test@gmail.com') u;

insert into public.starters (id, user_id, name, flour, hydration_pct, note, archived, created_at)
select v.id::uuid, u.id, v.name, v.flour, v.hydration, v.note, v.archived, now() - v.age
from (values
  ('5b1c0000-0000-4000-8000-000000000001', 'Stefan', 'Żytnia razowa typ 2000', 100, 'Zakwas od babci, bardzo żywotny.', false, interval '240 days'),
  ('5b1c0000-0000-4000-8000-000000000002', 'Pan Zakwas', 'Pszenna typ 650', 100, 'Do bagietek i chleba wiejskiego.', false, interval '90 days'),
  ('5b1c0000-0000-4000-8000-000000000003', 'Mały eksperyment', 'Orkiszowa', 80, 'Zawieszony, za kwaśny.', true, interval '30 days')
) as v(id, name, flour, hydration, note, archived, age)
cross join (select id from auth.users where email = 'test@gmail.com') u;

insert into public.starter_feedings (starter_id, user_id, fed_at, starter_g, flour_g, water_g, note)
select '5b1c0000-0000-4000-8000-000000000001'::uuid, u.id,
  date_trunc('day', now()) - (d || ' days')::interval + interval '8 hours',
  20, 40, 40,
  case when d = 0 then 'Po nocy podwoił objętość.' else null end
from generate_series(0, 8) as d
cross join (select id from auth.users where email = 'test@gmail.com') u;

insert into public.starter_feedings (starter_id, user_id, fed_at, starter_g, flour_g, water_g, note)
select '5b1c0000-0000-4000-8000-000000000002'::uuid, u.id,
  date_trunc('day', now()) - (d || ' days')::interval + interval '19 hours',
  25, 50, 50, null
from generate_series(1, 9, 2) as d
cross join (select id from auth.users where email = 'test@gmail.com') u;

insert into public.starter_feedings (starter_id, user_id, fed_at, starter_g, flour_g, water_g, note)
select '5b1c0000-0000-4000-8000-000000000003'::uuid, u.id, now() - interval '20 days', 10, 20, 16, 'Ostatnie karmienie przed odstawieniem.'
from (select id from auth.users where email = 'test@gmail.com') u;

update public.profiles
set is_admin = true
where id = (select id from auth.users where email = 'test@gmail.com');
