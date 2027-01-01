-- إعلانك | I3LANAK Marketing — Supabase schema and access policies
-- Run once in Supabase Dashboard > SQL Editor after creating the project.
-- No service_role key is used by the browser application.

create extension if not exists pgcrypto;

create table if not exists public.products (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  slug text not null unique,
  description text not null default '',
  category text not null default 'websites' check (category in ('websites','apps','telegram','design','marketing')),
  price_label text not null default 'السعر حسب الطلب',
  image_path text,
  featured boolean not null default false,
  position integer not null default 0,
  is_published boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.packages (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  description text not null default '',
  price_label text not null,
  cadence text not null default '',
  features jsonb not null default '[]'::jsonb,
  price_options jsonb not null default '[]'::jsonb,
  highlighted boolean not null default false,
  position integer not null default 0,
  is_published boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.portfolio_work (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  slug text not null unique,
  summary text not null default '',
  category text not null default 'website',
  image_path text,
  demo_label text not null default 'نموذج تجريبي',
  is_demo boolean not null default true,
  is_published boolean not null default true,
  position integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.products enable row level security;
alter table public.packages enable row level security;
alter table public.portfolio_work enable row level security;

grant select on public.products, public.packages, public.portfolio_work to anon, authenticated;
grant insert, update, delete on public.products, public.packages, public.portfolio_work to authenticated;

-- Re-runnable policy definitions: only published rows are visible to visitors.
drop policy if exists "Public reads published products" on public.products;
drop policy if exists "Owner manages products" on public.products;
create policy "Public reads published products" on public.products
  for select to anon, authenticated using (is_published = true);
create policy "Owner manages products" on public.products
  for all to authenticated
  using (lower(coalesce(auth.jwt() ->> 'email', '')) = 'ilanakmarketing@gmail.com')
  with check (lower(coalesce(auth.jwt() ->> 'email', '')) = 'ilanakmarketing@gmail.com');

drop policy if exists "Public reads published packages" on public.packages;
drop policy if exists "Owner manages packages" on public.packages;
create policy "Public reads published packages" on public.packages
  for select to anon, authenticated using (is_published = true);
create policy "Owner manages packages" on public.packages
  for all to authenticated
  using (lower(coalesce(auth.jwt() ->> 'email', '')) = 'ilanakmarketing@gmail.com')
  with check (lower(coalesce(auth.jwt() ->> 'email', '')) = 'ilanakmarketing@gmail.com');

drop policy if exists "Public reads published portfolio" on public.portfolio_work;
drop policy if exists "Owner manages portfolio" on public.portfolio_work;
create policy "Public reads published portfolio" on public.portfolio_work
  for select to anon, authenticated using (is_published = true);
create policy "Owner manages portfolio" on public.portfolio_work
  for all to authenticated
  using (lower(coalesce(auth.jwt() ->> 'email', '')) = 'ilanakmarketing@gmail.com')
  with check (lower(coalesce(auth.jwt() ->> 'email', '')) = 'ilanakmarketing@gmail.com');

-- Publicly displayable images; every mutation still requires the owner's JWT.
insert into storage.buckets (id, name, public)
values ('i3lanak-assets', 'i3lanak-assets', true)
on conflict (id) do update set public = excluded.public;

drop policy if exists "Public reads I3LANAK assets" on storage.objects;
drop policy if exists "Owner uploads I3LANAK assets" on storage.objects;
drop policy if exists "Owner updates I3LANAK assets" on storage.objects;
drop policy if exists "Owner deletes I3LANAK assets" on storage.objects;
create policy "Public reads I3LANAK assets" on storage.objects
  for select to anon, authenticated using (bucket_id = 'i3lanak-assets');
create policy "Owner uploads I3LANAK assets" on storage.objects
  for insert to authenticated
  with check (
    bucket_id = 'i3lanak-assets'
    and lower(coalesce(auth.jwt() ->> 'email', '')) = 'ilanakmarketing@gmail.com'
  );
create policy "Owner updates I3LANAK assets" on storage.objects
  for update to authenticated
  using (
    bucket_id = 'i3lanak-assets'
    and lower(coalesce(auth.jwt() ->> 'email', '')) = 'ilanakmarketing@gmail.com'
  )
  with check (
    bucket_id = 'i3lanak-assets'
    and lower(coalesce(auth.jwt() ->> 'email', '')) = 'ilanakmarketing@gmail.com'
  );
create policy "Owner deletes I3LANAK assets" on storage.objects
  for delete to authenticated
  using (
    bucket_id = 'i3lanak-assets'
    and lower(coalesce(auth.jwt() ->> 'email', '')) = 'ilanakmarketing@gmail.com'
  );

-- Pricing and demo records are the values explicitly supplied in the brief.
insert into public.packages (name, description, price_label, cadence, features, price_options, highlighted, position, is_published)
select
  'إدارة الصفحات الشاملة',
  'حضور متكامل على منصات التواصل وإدارة شهرية واضحة.',
  '3000 أوقية',
  'شهرياً · التزام 3 أشهر',
  '["إنشاء وإدارة صفحات فيسبوك وإنستغرام وتيك توك","شعار وهوية بصرية","12 تصميماً و4 فيديوهات قصيرة","النشر والرد على الرسائل وتقرير شهري"]'::jsonb,
  '[]'::jsonb,
  true, 1, true
where not exists (select 1 from public.packages where name = 'إدارة الصفحات الشاملة');

insert into public.packages (name, description, price_label, cadence, features, price_options, highlighted, position, is_published)
select
  'الإعلانات الممولة',
  'اختر مدة الحملة المناسبة لنشاطك.',
  'تبدأ من 725 أوقية',
  '',
  '["تحديد مدة الحملة قبل الإطلاق","التنسيق حسب الخدمة المطلوبة"]'::jsonb,
  '[{"label":"5 أيام","price":"725 أوقية"},{"label":"7 أيام","price":"815 أوقية"},{"label":"10 أيام","price":"950 أوقية"},{"label":"20 يوماً","price":"1400 أوقية"},{"label":"شهر","price":"1850 أوقية"}]'::jsonb,
  false, 2, true
where not exists (select 1 from public.packages where name = 'الإعلانات الممولة');

insert into public.packages (name, description, price_label, cadence, features, price_options, highlighted, position, is_published)
select
  'المواقع والتطبيقات والبوتات',
  'تطوير حسب احتياج المشروع ونطاقه.',
  'السعر حسب الطلب',
  '',
  '["برمجة المواقع الإلكترونية","برمجة التطبيقات","برمجة بوتات تلجرام"]'::jsonb,
  '[]'::jsonb,
  false, 3, true
where not exists (select 1 from public.packages where name = 'المواقع والتطبيقات والبوتات');

insert into public.portfolio_work (title, slug, summary, category, demo_label, is_demo, is_published, position)
select
  'متجر أزياء موريتانية',
  'mauritanian-fashion-store',
  'تصور تجريبي لواجهة متجر إلكتروني يستلهم ألوان الأقمشة الموريتانية.',
  'website', 'نموذج تجريبي', true, true, 1
where not exists (select 1 from public.portfolio_work where slug = 'mauritanian-fashion-store');

insert into public.portfolio_work (title, slug, summary, category, demo_label, is_demo, is_published, position)
select
  'متجر ثلاثي الأبعاد',
  '3d-store',
  'تصور تجريبي لتجربة عرض منتجات بأسلوب بصري ثلاثي الأبعاد.',
  '3d', 'نموذج تجريبي', true, true, 2
where not exists (select 1 from public.portfolio_work where slug = '3d-store');
