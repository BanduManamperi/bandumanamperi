INSERT INTO storage.buckets (id, name, public)
VALUES ('performances', 'performances', true)
ON CONFLICT (id) DO NOTHING;

ALTER TABLE storage.objects ENABLE ROW LEVEL SECURITY;

CREATE POLICY IF NOT EXISTS "Allow public read access"
  ON storage.objects FOR SELECT
  USING (bucket_id = 'performances');

CREATE POLICY IF NOT EXISTS "Allow authenticated uploads"
  ON storage.objects FOR INSERT
  WITH CHECK (
    bucket_id = 'performances'
    AND auth.role() = 'authenticated'
  );

CREATE POLICY IF NOT EXISTS "Allow authenticated updates"
  ON storage.objects FOR UPDATE
  USING (
    bucket_id = 'performances'
    AND auth.role() = 'authenticated'
  );

CREATE POLICY IF NOT EXISTS "Allow authenticated deletes"
  ON storage.objects FOR DELETE
  USING (
    bucket_id = 'performances'
    AND auth.role() = 'authenticated'
  );
