-- Jaika Supabase schema — run once in Supabase Dashboard > SQL Editor > New query > Run.
-- Project: https://kpozgjzqaynoexgisxen.supabase.co
-- After this runs, jaika-api reads restaurants/menu from Supabase and mirrors new
-- orders into Supabase automatically. D1 stays as fallback (auth/admin/orders source).
-- The publishable key can only: read restaurants/menu_items, insert orders (RLS below).
-- It cannot read, update or delete orders, and customers/passwords never go to Supabase.

create table if not exists public.restaurants (
  id text primary key,
  name text not null,
  cuisine text default '',
  area text default '',
  rating numeric default 4.5,
  ratings integer default 0,
  time integer default 30,
  dist numeric default 1,
  cost integer default 300,
  offer text default '',
  emo text default '',
  color text default '#0a7a45',
  veg boolean default false,
  open boolean default true
);

create table if not exists public.menu_items (
  id text primary key,
  restaurant_id text not null references public.restaurants(id) on delete cascade,
  name text not null,
  cat text default 'Main Course',
  price integer not null check (price > 0),
  "desc" text default '',
  emo text default '',
  veg boolean default false,
  bestseller boolean default false,
  rating numeric default 4.5,
  available boolean default true
);

create table if not exists public.orders (
  id text primary key,
  restaurant_id text references public.restaurants(id) on delete set null,
  items jsonb not null default '{}'::jsonb,
  name text not null,
  phone text not null,
  addr text not null,
  pay text default 'Cash on Delivery',
  subtotal integer default 0,
  discount integer default 0,
  delivery integer default 0,
  promo text,
  total integer not null,
  status integer default 0,
  placed_at bigint not null,
  created_at timestamptz default now()
);

alter table public.restaurants enable row level security;
alter table public.menu_items enable row level security;
alter table public.orders enable row level security;

drop policy if exists "public read restaurants" on public.restaurants;
create policy "public read restaurants" on public.restaurants
  for select to anon, authenticated using (true);

drop policy if exists "public read menu" on public.menu_items;
create policy "public read menu" on public.menu_items
  for select to anon, authenticated using (true);

drop policy if exists "anon insert orders" on public.orders;
create policy "anon insert orders" on public.orders
  for insert to anon, authenticated with check (true);
-- No select/update/delete policy on orders: publishable key cannot read orders back.

-- Seed: same demo restaurants/menu as D1 (safe to re-run).

insert into public.restaurants (id,name,cuisine,area,rating,ratings,time,dist,cost,offer,emo,color,veg,open) values ('pakghar','Pakghar Assamese Kitchen','Assamese, Thali','Christian Basti',4.3,187,28,1.2,350,'50% OFF up to ₹100','🍛','#0a7a45',false,true) on conflict (id) do update set name=excluded.name,cuisine=excluded.cuisine,area=excluded.area,rating=excluded.rating,ratings=excluded.ratings,time=excluded.time,dist=excluded.dist,cost=excluded.cost,offer=excluded.offer,emo=excluded.emo,color=excluded.color,veg=excluded.veg,open=excluded.open;
insert into public.restaurants (id,name,cuisine,area,rating,ratings,time,dist,cost,offer,emo,color,veg,open) values ('juti','Juti Home Kitchen','Home Food, Assamese','Ganeshguri',4.6,93,22,0.8,300,'Free delivery','🏠','#f2762e',false,true) on conflict (id) do update set name=excluded.name,cuisine=excluded.cuisine,area=excluded.area,rating=excluded.rating,ratings=excluded.ratings,time=excluded.time,dist=excluded.dist,cost=excluded.cost,offer=excluded.offer,emo=excluded.emo,color=excluded.color,veg=excluded.veg,open=excluded.open;
insert into public.restaurants (id,name,cuisine,area,rating,ratings,time,dist,cost,offer,emo,color,veg,open) values ('momoadda','Momo Adda','Momos, Fast Food, Chinese','Zoo Road',4.1,412,18,1.5,250,'Buy 1 Get 1 Free','🥟','#d63a2f',false,true) on conflict (id) do update set name=excluded.name,cuisine=excluded.cuisine,area=excluded.area,rating=excluded.rating,ratings=excluded.ratings,time=excluded.time,dist=excluded.dist,cost=excluded.cost,offer=excluded.offer,emo=excluded.emo,color=excluded.color,veg=excluded.veg,open=excluded.open;
insert into public.restaurants (id,name,cuisine,area,rating,ratings,time,dist,cost,offer,emo,color,veg,open) values ('sattvik','Sattvik Pure Veg','North Indian, Pure Veg','Paltan Bazaar',4.4,268,25,2.1,400,'30% OFF up to ₹75','🥗','#2e9e4f',true,true) on conflict (id) do update set name=excluded.name,cuisine=excluded.cuisine,area=excluded.area,rating=excluded.rating,ratings=excluded.ratings,time=excluded.time,dist=excluded.dist,cost=excluded.cost,offer=excluded.offer,emo=excluded.emo,color=excluded.color,veg=excluded.veg,open=excluded.open;
insert into public.restaurants (id,name,cuisine,area,rating,ratings,time,dist,cost,offer,emo,color,veg,open) values ('biryanihut','Biryani Hut','Biryani, Mughlai, Rolls','Fancy Bazaar',3.9,537,32,2.8,450,'₹100 OFF above ₹399','🍗','#8a4b12',false,true) on conflict (id) do update set name=excluded.name,cuisine=excluded.cuisine,area=excluded.area,rating=excluded.rating,ratings=excluded.ratings,time=excluded.time,dist=excluded.dist,cost=excluded.cost,offer=excluded.offer,emo=excluded.emo,color=excluded.color,veg=excluded.veg,open=excluded.open;
insert into public.restaurants (id,name,cuisine,area,rating,ratings,time,dist,cost,offer,emo,color,veg,open) values ('mitha','Mitha Mukh Sweets & Chai','Sweets, Snacks, Tea','Ulubari',4.5,76,15,0.6,200,'Free delivery','🍮','#c2185b',true,true) on conflict (id) do update set name=excluded.name,cuisine=excluded.cuisine,area=excluded.area,rating=excluded.rating,ratings=excluded.ratings,time=excluded.time,dist=excluded.dist,cost=excluded.cost,offer=excluded.offer,emo=excluded.emo,color=excluded.color,veg=excluded.veg,open=excluded.open;

insert into public.menu_items (id,restaurant_id,name,cat,price,"desc",emo,veg,bestseller,rating,available) values ('thali','pakghar','Assamese Veg Thali','Thali',149,'Rice, dal, sabzi, pitika, pickle and papad.','🍛',true,true,4.4,true) on conflict (id) do update set restaurant_id=excluded.restaurant_id,name=excluded.name,cat=excluded.cat,price=excluded.price,"desc"=excluded."desc",emo=excluded.emo,veg=excluded.veg,bestseller=excluded.bestseller,rating=excluded.rating,available=excluded.available;
insert into public.menu_items (id,restaurant_id,name,cat,price,"desc",emo,veg,bestseller,rating,available) values ('chicken','pakghar','Chicken Curry Meal','Thali',219,'Home-style chicken curry with steamed rice.','🍗',false,true,4.2,true) on conflict (id) do update set restaurant_id=excluded.restaurant_id,name=excluded.name,cat=excluded.cat,price=excluded.price,"desc"=excluded."desc",emo=excluded.emo,veg=excluded.veg,bestseller=excluded.bestseller,rating=excluded.rating,available=excluded.available;
insert into public.menu_items (id,restaurant_id,name,cat,price,"desc",emo,veg,bestseller,rating,available) values ('fish','pakghar','Masor Tenga Meal','Thali',249,'Tangy Assamese fish curry with rice.','🐟',false,false,4.1,true) on conflict (id) do update set restaurant_id=excluded.restaurant_id,name=excluded.name,cat=excluded.cat,price=excluded.price,"desc"=excluded."desc",emo=excluded.emo,veg=excluded.veg,bestseller=excluded.bestseller,rating=excluded.rating,available=excluded.available;
insert into public.menu_items (id,restaurant_id,name,cat,price,"desc",emo,veg,bestseller,rating,available) values ('duck','pakghar','Duck Curry with Rice','Special',349,'Slow-cooked duck, Assamese spices.','🦆',false,false,4.6,true) on conflict (id) do update set restaurant_id=excluded.restaurant_id,name=excluded.name,cat=excluded.cat,price=excluded.price,"desc"=excluded."desc",emo=excluded.emo,veg=excluded.veg,bestseller=excluded.bestseller,rating=excluded.rating,available=excluded.available;
insert into public.menu_items (id,restaurant_id,name,cat,price,"desc",emo,veg,bestseller,rating,available) values ('khar','juti','Khar Thali','Thali',129,'Traditional khar, dal, sabzi and rice.','🍚',true,true,4.7,true) on conflict (id) do update set restaurant_id=excluded.restaurant_id,name=excluded.name,cat=excluded.cat,price=excluded.price,"desc"=excluded."desc",emo=excluded.emo,veg=excluded.veg,bestseller=excluded.bestseller,rating=excluded.rating,available=excluded.available;
insert into public.menu_items (id,restaurant_id,name,cat,price,"desc",emo,veg,bestseller,rating,available) values ('pork','juti','Pork with Lai Xaak','Special',279,'Smoked pork with mustard greens.','🍖',false,true,4.5,true) on conflict (id) do update set restaurant_id=excluded.restaurant_id,name=excluded.name,cat=excluded.cat,price=excluded.price,"desc"=excluded."desc",emo=excluded.emo,veg=excluded.veg,bestseller=excluded.bestseller,rating=excluded.rating,available=excluded.available;
insert into public.menu_items (id,restaurant_id,name,cat,price,"desc",emo,veg,bestseller,rating,available) values ('aloopitika','juti','Aloo Pitika Meal','Thali',119,'Mashed potato pitika, dal and rice.','🥔',true,false,4.3,true) on conflict (id) do update set restaurant_id=excluded.restaurant_id,name=excluded.name,cat=excluded.cat,price=excluded.price,"desc"=excluded."desc",emo=excluded.emo,veg=excluded.veg,bestseller=excluded.bestseller,rating=excluded.rating,available=excluded.available;
insert into public.menu_items (id,restaurant_id,name,cat,price,"desc",emo,veg,bestseller,rating,available) values ('pitha','juti','Pitha Platter','Snacks & Sweets',89,'Traditional Assamese pitha, fresh made.','🍘',true,false,4.0,true) on conflict (id) do update set restaurant_id=excluded.restaurant_id,name=excluded.name,cat=excluded.cat,price=excluded.price,"desc"=excluded."desc",emo=excluded.emo,veg=excluded.veg,bestseller=excluded.bestseller,rating=excluded.rating,available=excluded.available;
insert into public.menu_items (id,restaurant_id,name,cat,price,"desc",emo,veg,bestseller,rating,available) values ('momo','momoadda','Chicken Momos (8 pc)','Momos',129,'Steamed momos with spicy chutney.','🥟',false,true,4.4,true) on conflict (id) do update set restaurant_id=excluded.restaurant_id,name=excluded.name,cat=excluded.cat,price=excluded.price,"desc"=excluded."desc",emo=excluded.emo,veg=excluded.veg,bestseller=excluded.bestseller,rating=excluded.rating,available=excluded.available;
insert into public.menu_items (id,restaurant_id,name,cat,price,"desc",emo,veg,bestseller,rating,available) values ('vegmomo','momoadda','Veg Momos (8 pc)','Momos',99,'Cabbage-carrot momos, spicy chutney.','🥟',true,false,3.9,true) on conflict (id) do update set restaurant_id=excluded.restaurant_id,name=excluded.name,cat=excluded.cat,price=excluded.price,"desc"=excluded."desc",emo=excluded.emo,veg=excluded.veg,bestseller=excluded.bestseller,rating=excluded.rating,available=excluded.available;
insert into public.menu_items (id,restaurant_id,name,cat,price,"desc",emo,veg,bestseller,rating,available) values ('chow','momoadda','Veg Chowmein','Chinese',99,'Wok-tossed noodles with fresh vegetables.','🍜',true,true,4.1,true) on conflict (id) do update set restaurant_id=excluded.restaurant_id,name=excluded.name,cat=excluded.cat,price=excluded.price,"desc"=excluded."desc",emo=excluded.emo,veg=excluded.veg,bestseller=excluded.bestseller,rating=excluded.rating,available=excluded.available;
insert into public.menu_items (id,restaurant_id,name,cat,price,"desc",emo,veg,bestseller,rating,available) values ('hakka','momoadda','Chicken Hakka Noodles','Chinese',149,'Smoky wok noodles, chicken strips.','🍝',false,false,4.2,true) on conflict (id) do update set restaurant_id=excluded.restaurant_id,name=excluded.name,cat=excluded.cat,price=excluded.price,"desc"=excluded."desc",emo=excluded.emo,veg=excluded.veg,bestseller=excluded.bestseller,rating=excluded.rating,available=excluded.available;
insert into public.menu_items (id,restaurant_id,name,cat,price,"desc",emo,veg,bestseller,rating,available) values ('paneer','sattvik','Paneer Butter Masala','Main Course',199,'Creamy tomato gravy, soft paneer.','🧀',true,true,4.5,true) on conflict (id) do update set restaurant_id=excluded.restaurant_id,name=excluded.name,cat=excluded.cat,price=excluded.price,"desc"=excluded."desc",emo=excluded.emo,veg=excluded.veg,bestseller=excluded.bestseller,rating=excluded.rating,available=excluded.available;
insert into public.menu_items (id,restaurant_id,name,cat,price,"desc",emo,veg,bestseller,rating,available) values ('dalmakhani','sattvik','Dal Makhani + Naan','Main Course',179,'Black dal simmered overnight, butter naan.','🫓',true,false,4.3,true) on conflict (id) do update set restaurant_id=excluded.restaurant_id,name=excluded.name,cat=excluded.cat,price=excluded.price,"desc"=excluded."desc",emo=excluded.emo,veg=excluded.veg,bestseller=excluded.bestseller,rating=excluded.rating,available=excluded.available;
insert into public.menu_items (id,restaurant_id,name,cat,price,"desc",emo,veg,bestseller,rating,available) values ('vegbiryani','sattvik','Veg Dum Biryani','Biryani',169,'Layered basmati, raita and mirchi salan.','🍚',true,true,4.0,true) on conflict (id) do update set restaurant_id=excluded.restaurant_id,name=excluded.name,cat=excluded.cat,price=excluded.price,"desc"=excluded."desc",emo=excluded.emo,veg=excluded.veg,bestseller=excluded.bestseller,rating=excluded.rating,available=excluded.available;
insert into public.menu_items (id,restaurant_id,name,cat,price,"desc",emo,veg,bestseller,rating,available) values ('chole','sattvik','Chole Bhature','Snacks',129,'Amritsari chole, fluffy bhature.','🍛',true,false,4.2,true) on conflict (id) do update set restaurant_id=excluded.restaurant_id,name=excluded.name,cat=excluded.cat,price=excluded.price,"desc"=excluded."desc",emo=excluded.emo,veg=excluded.veg,bestseller=excluded.bestseller,rating=excluded.rating,available=excluded.available;
insert into public.menu_items (id,restaurant_id,name,cat,price,"desc",emo,veg,bestseller,rating,available) values ('chbiryani','biryanihut','Chicken Dum Biryani','Biryani',229,'Seeraga samba rice, mirchi salan, raita.','🍗',false,true,4.3,true) on conflict (id) do update set restaurant_id=excluded.restaurant_id,name=excluded.name,cat=excluded.cat,price=excluded.price,"desc"=excluded."desc",emo=excluded.emo,veg=excluded.veg,bestseller=excluded.bestseller,rating=excluded.rating,available=excluded.available;
insert into public.menu_items (id,restaurant_id,name,cat,price,"desc",emo,veg,bestseller,rating,available) values ('mutbiryani','biryanihut','Mutton Biryani','Biryani',329,'Tender mutton layered with basmati.','🍖',false,true,4.6,true) on conflict (id) do update set restaurant_id=excluded.restaurant_id,name=excluded.name,cat=excluded.cat,price=excluded.price,"desc"=excluded."desc",emo=excluded.emo,veg=excluded.veg,bestseller=excluded.bestseller,rating=excluded.rating,available=excluded.available;
insert into public.menu_items (id,restaurant_id,name,cat,price,"desc",emo,veg,bestseller,rating,available) values ('roll','biryanihut','Egg Roll','Rolls',79,'Flaky paratha, egg, onion and sauce.','🌯',false,false,3.8,true) on conflict (id) do update set restaurant_id=excluded.restaurant_id,name=excluded.name,cat=excluded.cat,price=excluded.price,"desc"=excluded."desc",emo=excluded.emo,veg=excluded.veg,bestseller=excluded.bestseller,rating=excluded.rating,available=excluded.available;
insert into public.menu_items (id,restaurant_id,name,cat,price,"desc",emo,veg,bestseller,rating,available) values ('chroll','biryanihut','Chicken Kathi Roll','Rolls',139,'Charred chicken, mint mayo, paratha.','🌯',false,false,4.1,true) on conflict (id) do update set restaurant_id=excluded.restaurant_id,name=excluded.name,cat=excluded.cat,price=excluded.price,"desc"=excluded."desc",emo=excluded.emo,veg=excluded.veg,bestseller=excluded.bestseller,rating=excluded.rating,available=excluded.available;
insert into public.menu_items (id,restaurant_id,name,cat,price,"desc",emo,veg,bestseller,rating,available) values ('doi','mitha','Mishti Doi','Sweets',69,'Sweet curd cup, chilled.','🍮',true,true,4.6,true) on conflict (id) do update set restaurant_id=excluded.restaurant_id,name=excluded.name,cat=excluded.cat,price=excluded.price,"desc"=excluded."desc",emo=excluded.emo,veg=excluded.veg,bestseller=excluded.bestseller,rating=excluded.rating,available=excluded.available;
insert into public.menu_items (id,restaurant_id,name,cat,price,"desc",emo,veg,bestseller,rating,available) values ('chai','mitha','Masala Chai','Tea',39,'Strong spiced tea, 200 ml.','☕',true,true,4.4,true) on conflict (id) do update set restaurant_id=excluded.restaurant_id,name=excluded.name,cat=excluded.cat,price=excluded.price,"desc"=excluded."desc",emo=excluded.emo,veg=excluded.veg,bestseller=excluded.bestseller,rating=excluded.rating,available=excluded.available;
insert into public.menu_items (id,restaurant_id,name,cat,price,"desc",emo,veg,bestseller,rating,available) values ('rosogolla','mitha','Rosogolla (4 pc)','Sweets',89,'Soft spongy rosogolla.','🍡',true,false,4.2,true) on conflict (id) do update set restaurant_id=excluded.restaurant_id,name=excluded.name,cat=excluded.cat,price=excluded.price,"desc"=excluded."desc",emo=excluded.emo,veg=excluded.veg,bestseller=excluded.bestseller,rating=excluded.rating,available=excluded.available;
insert into public.menu_items (id,restaurant_id,name,cat,price,"desc",emo,veg,bestseller,rating,available) values ('singara','mitha','Singara (2 pc)','Snacks',49,'Crisp potato singara with chutney.','🥟',true,false,3.9,true) on conflict (id) do update set restaurant_id=excluded.restaurant_id,name=excluded.name,cat=excluded.cat,price=excluded.price,"desc"=excluded."desc",emo=excluded.emo,veg=excluded.veg,bestseller=excluded.bestseller,rating=excluded.rating,available=excluded.available;

-- Verify (should return 6 and 24):
select (select count(*) from public.restaurants) as restaurants, (select count(*) from public.menu_items) as menu_items;
