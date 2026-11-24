DROP POLICY IF EXISTS "Public Access to exhibitions bucket" ON storage.objects;
DROP POLICY IF EXISTS "Authenticated users can upload to exhibitions" ON storage.objects;
DROP POLICY IF EXISTS "Authenticated users can update exhibitions" ON storage.objects;
DROP POLICY IF EXISTS "Authenticated users can delete from exhibitions" ON storage.objects;

CREATE POLICY "Public Access to exhibitions bucket"
ON storage.objects FOR SELECT
TO public
USING (bucket_id = 'exhibitions');

CREATE POLICY "Authenticated users can upload to exhibitions"
ON storage.objects FOR INSERT
TO authenticated
WITH CHECK (bucket_id = 'exhibitions');

CREATE POLICY "Authenticated users can update exhibitions"
ON storage.objects FOR UPDATE
TO authenticated
USING (bucket_id = 'exhibitions');

CREATE POLICY "Authenticated users can delete from exhibitions"
ON storage.objects FOR DELETE
TO authenticated
USING (bucket_id = 'exhibitions');
