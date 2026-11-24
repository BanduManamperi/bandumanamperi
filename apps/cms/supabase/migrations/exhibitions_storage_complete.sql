INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
    'exhibitions',
    'exhibitions',
    true,
    52428800,
    ARRAY['image/jpeg', 'image/jpg', 'image/png', 'image/webp', 'image/gif']
)
ON CONFLICT (id) DO UPDATE SET
    public = EXCLUDED.public,
    file_size_limit = EXCLUDED.file_size_limit,
    allowed_mime_types = EXCLUDED.allowed_mime_types;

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

COMMENT ON TABLE storage.objects IS 
'Storage objects table. The exhibitions bucket stores:
- Cover images: cover-{timestamp}.{ext}
- Exhibition photos: img-{timestamp}-{index}.{ext}
All exhibition images are public-readable but require authentication to modify.';
