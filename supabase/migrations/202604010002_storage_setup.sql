-- Create storage bucket for winner proofs
insert into storage.buckets (id, name, public)
values ('winner-proofs', 'winner-proofs', false)
on conflict (id) do nothing;

-- Set up RLS for the storage bucket
-- Users can only upload to their own folder within the bucket
create policy "users can upload own proof"
on storage.objects for insert
with check (
  bucket_id = 'winner-proofs' and
  (storage.foldername(name))[1] = auth.uid()::text
);

-- Users can only read their own proof
create policy "users can read own proof"
on storage.objects for select
using (
  bucket_id = 'winner-proofs' and
  (storage.foldername(name))[1] = auth.uid()::text
);

-- Admins can read all proofs
create policy "admins can read all proofs"
on storage.objects for select
using (
  bucket_id = 'winner-proofs' and
  (select role from public.profiles where id = auth.uid()) = 'admin'
);
