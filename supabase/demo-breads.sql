-- Example breads for looking at the UI. Replace the e-mail below with the account you sign in with.
-- Remove them again with the delete statement at the bottom.

insert into public.breads (
  user_id, title, baked_on, flour, weight_g, dough_weight_g, hydration_pct, bread_type, starter, preferment_pct,
  dough_temp_c, autolyse_min, bulk_hours, bulk_temp_c, folds, proof_hours, proof_cold, steam, bake_vessel,
  internal_temp_c, oven_temp_c, bake_minutes, ingredients, process, notes,
  rating, crumb_rating, crust_rating, flavor_rating, spring_rating, aroma_rating
) values
((select id from auth.users where email = 'test@gmail.com'), 'Chleb wiejski na zakwasie', current_date - 2,
  'Pszenna typ 650 + żytnia typ 720', 880, 1000, 72, 'sourdough', 'Zakwas pszenny', 20,
  25, 30, 4, 24, 3, 12, true, true, 'dutch_oven', 96, 240, 45,
  '[{"name":"Mąka pszenna typ 650","grams":900,"kind":"flour"},{"name":"Mąka żytnia typ 720","grams":100,"kind":"flour"},{"name":"Woda","grams":720,"kind":"water"},{"name":"Sól","grams":20,"kind":"salt"},{"name":"Zakwas pszenny","grams":200,"kind":"starter"}]'::jsonb,
  'Autoliza 30 min, trzy złożenia co 45 min, formowanie w bochenek, garowanie w koszyku w lodówce przez noc. Pieczenie 20 min pod przykryciem, potem 25 min bez.',
  'Bardzo dobry przyrost i kruchy miękisz. Skórka chrupiąca przez cały dzień.',
  5, 4, 5, 5, 4, 4),

((select id from auth.users where email = 'test@gmail.com'), 'Żytni razowy 100%', current_date - 5,
  'Żytnia razowa typ 2000', 1080, 1200, 85, 'rye', 'Zakwas żytni', 30,
  28, null, 3, 26, null, 1.5, false, false, 'tin', 98, 230, 60,
  '[{"name":"Mąka żytnia razowa","grams":1000,"kind":"flour"},{"name":"Woda","grams":850,"kind":"water"},{"name":"Sól","grams":18,"kind":"salt"},{"name":"Zakwas żytni","grams":300,"kind":"starter"}]'::jsonb,
  'Mieszanie łyżką, bez złożeń. Ciasto przełożone do formy, garowanie do pęknięcia powierzchni.',
  'Gęsty, lekko kwaśny. Następnym razem dłuższe pieczenie i dłuższe studzenie przed krojeniem.',
  4, 4, 3, 4, 3, 5),

((select id from auth.users where email = 'test@gmail.com'), 'Bagietki tradycyjne na poolish', current_date - 9,
  'Pszenna typ 550', 740, 800, 70, 'yeasted', 'Poolish', 30,
  23, 20, 2, 23, 2, 1, false, true, 'stone', 98, 250, 22,
  '[{"name":"Mąka pszenna typ 550","grams":480,"kind":"flour"},{"name":"Woda","grams":336,"kind":"water"},{"name":"Sól","grams":9,"kind":"salt"},{"name":"Drożdże świeże","grams":1,"kind":"other"},{"name":"Poolish","grams":144,"kind":"starter"}]'::jsonb,
  'Poolish 12 godzin w temperaturze pokojowej. Dwa złożenia, podział na trzy kawałki, formowanie, garowanie w lnie.',
  'Piękne nacięcia i duży przyrost. Miękisz z nieregularnymi dziurami.',
  4, 5, 4, 4, 5, 4),

((select id from auth.users where email = 'test@gmail.com'), 'Maślana brioche', current_date - 14,
  'Pszenna typ 650', 940, 1020, 30, 'enriched', 'Drożdże świeże', null,
  24, null, 2, 24, null, 2, false, false, 'tin', 92, 180, 35,
  '[{"name":"Mąka pszenna typ 650","grams":500,"kind":"flour"},{"name":"Mleko","grams":150,"kind":"water"},{"name":"Jajka","grams":100,"kind":"other"},{"name":"Masło","grams":200,"kind":"other"},{"name":"Miód","grams":50,"kind":"other"},{"name":"Drożdże świeże","grams":15,"kind":"other"},{"name":"Sól","grams":10,"kind":"salt"}]'::jsonb,
  'Wyrabianie 15 minut, masło dodawane stopniowo. Pierwsze wyrastanie, formowanie, drugie wyrastanie w formie.',
  'Miękka i aromatyczna, idealna na śniadanie. Wierzch posmarowany żółtkiem.',
  5, 5, 4, 5, 5, 5),

((select id from auth.users where email = 'test@gmail.com'), 'Focaccia z rozmarynem', current_date - 20,
  'Pszenna typ 650', 800, 880, 80, 'flatbread', 'Drożdże suche', null,
  null, null, 1, 22, null, 16, true, false, 'tray', null, 230, 25,
  '[{"name":"Mąka pszenna typ 650","grams":500,"kind":"flour"},{"name":"Woda","grams":400,"kind":"water"},{"name":"Sól","grams":12,"kind":"salt"},{"name":"Oliwa z oliwek","grams":40,"kind":"other"},{"name":"Drożdże suche","grams":3,"kind":"other"},{"name":"Rozmaryn","grams":5,"kind":"other"}]'::jsonb,
  'Bardzo luźne ciasto, wyrastanie w lodówce 16 godzin. Dołki palcami, oliwa, sól morska i rozmaryn.',
  'Chrupiąca od spodu, miękka w środku. Dużo oliwy robi różnicę.',
  5, 5, 5, 5, 4, 5),

((select id from auth.users where email = 'test@gmail.com'), 'Chleb razowy z ziarnami', current_date - 27,
  'Pszenna razowa', 650, null, null, 'wholegrain', null, null,
  null, null, null, null, null, null, false, false, null, null, null, null,
  '[]'::jsonb, null,
  'Za mało wyrósł, spróbować dłuższego garowania.',
  3, null, null, null, null, null);

-- Remove the examples again:
-- delete from public.breads where title in (
--   'Chleb wiejski na zakwasie', 'Żytni razowy 100%', 'Bagietki tradycyjne na poolish',
--   'Maślana brioche', 'Focaccia z rozmarynem', 'Chleb razowy z ziarnami');
