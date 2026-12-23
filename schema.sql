create extension if not exists btree_gist;
create table profiles (
  id uuid primary key references auth.users on delete cascade,
  role text not null check (role in ('student','tutor')),
  name text not null, headline text default '', bio text default '',
  skills text[] default '{}', hourly_rate int default 0 check (hourly_rate >= 0),
  rating numeric(3,2) default 0, review_count int default 0);
create table demo_videos (
  id uuid primary key default gen_random_uuid(),
  tutor_id uuid not null references profiles on delete cascade,
  title text not null, subject text not null, path text not null,
  duration int not null check (duration between 60 and 90));
create table bookings (
  id uuid primary key default gen_random_uuid(),
  student_id uuid not null references profiles, tutor_id uuid not null references profiles,
  starts_at timestamptz not null, ends_at timestamptz not null, amount int not null,
  status text not null default 'held_in_escrow' check (status in ('held_in_escrow','completed')),
  exclude using gist (tutor_id with =, tstzrange(starts_at, ends_at) with &&));
create table reviews (
  booking_id uuid primary key references bookings,
  stars int not null check (stars between 1 and 5), body text default '');

create function new_user() returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into profiles(id, role, name) values (new.id,
    coalesce(new.raw_user_meta_data->>'role','student'), coalesce(new.raw_user_meta_data->>'name','New user'));
  return new;
end $$;
create trigger on_signup after insert on auth.users for each row execute function new_user();

create function refresh_rating() returns trigger language plpgsql security definer set search_path = public as $$
declare t uuid;
begin
  select tutor_id into t from bookings where id = new.booking_id;
  perform 1 from profiles where id = t for update;
  update profiles set (rating, review_count) =
    (select round(avg(r.stars),2), count(*) from reviews r join bookings b on b.id = r.booking_id where b.tutor_id = t)
  where id = t;
  return new;
end $$;
create trigger on_review after insert on reviews for each row execute function refresh_rating();

-- Price is computed here so the browser cannot set it
create function book_session(p_tutor uuid, p_start timestamptz, p_minutes int) returns uuid
language plpgsql security definer set search_path = public as $$
declare r int; new_id uuid;
begin
  if not exists (select 1 from profiles where id = auth.uid() and role = 'student') then raise 'Students only'; end if;
  if p_start <= now() or p_minutes not in (30,60,90) then raise 'Invalid slot'; end if;
  select hourly_rate into r from profiles where id = p_tutor and role = 'tutor';
  if r is null then raise 'Tutor not found'; end if;
  insert into bookings(student_id, tutor_id, starts_at, ends_at, amount)
  values (auth.uid(), p_tutor, p_start, p_start + make_interval(mins => p_minutes), round(r * p_minutes / 60.0))
  returning id into new_id;
  return new_id;
end $$;
create function complete_session(p_id uuid) returns void
language plpgsql security definer set search_path = public as $$
begin
  update bookings set status = 'completed'
  where id = p_id and tutor_id = auth.uid() and ends_at <= now() and status = 'held_in_escrow';
  if not found then raise 'Session cannot be completed yet'; end if;
end $$;

alter table profiles enable row level security;
alter table demo_videos enable row level security;
alter table bookings enable row level security;
alter table reviews enable row level security;
create policy read_profiles on profiles for select using (true);
create policy edit_own on profiles for update using (id = auth.uid());
revoke update on profiles from anon, authenticated;
grant update (name, headline, bio, skills, hourly_rate) on profiles to authenticated;
create policy read_videos on demo_videos for select using (true);
create policy own_videos on demo_videos for all using (tutor_id = auth.uid())
  with check (tutor_id = auth.uid() and exists (select 1 from profiles where id = auth.uid() and role = 'tutor'));
create policy own_bookings on bookings for select using (auth.uid() in (student_id, tutor_id));
create policy read_reviews on reviews for select using (true);
create policy verified_review on reviews for insert with check (exists (
  select 1 from bookings b where b.id = booking_id and b.student_id = auth.uid() and b.status = 'completed'));

insert into storage.buckets(id, name, public, file_size_limit, allowed_mime_types)
values ('demo-videos','demo-videos', true, 52428800, array['video/mp4','video/webm']);
create policy upload_own on storage.objects for insert to authenticated with check (
  bucket_id = 'demo-videos' and (storage.foldername(name))[1] = auth.uid()::text
  and exists (select 1 from public.profiles where id = auth.uid() and role = 'tutor'));
create policy delete_own on storage.objects for delete to authenticated using (
  bucket_id = 'demo-videos' and (storage.foldername(name))[1] = auth.uid()::text);
