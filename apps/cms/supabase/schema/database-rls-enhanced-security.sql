DROP POLICY IF EXISTS "Allow public read access" ON artworks;
DROP POLICY IF EXISTS "Allow authenticated insert" ON artworks;
DROP POLICY IF EXISTS "Allow authenticated update" ON artworks;
DROP POLICY IF EXISTS "Allow authenticated delete" ON artworks;

CREATE POLICY "Public can view published artworks"
ON artworks FOR SELECT
TO public
USING (status = 'published');

CREATE POLICY "Users can view their own artworks"
ON artworks FOR SELECT
TO authenticated
USING (true);

CREATE POLICY "Authenticated users can create artworks"
ON artworks FOR INSERT
TO authenticated
WITH CHECK (auth.role() = 'authenticated');

CREATE POLICY "Authenticated users can update artworks"
ON artworks FOR UPDATE
TO authenticated
USING (auth.role() = 'authenticated')
WITH CHECK (auth.role() = 'authenticated');

CREATE POLICY "Authenticated users can delete artworks"
ON artworks FOR DELETE
TO authenticated
USING (auth.role() = 'authenticated');

ALTER TABLE pages ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Public can view published pages" ON pages;
DROP POLICY IF EXISTS "Users can view their own pages" ON pages;
DROP POLICY IF EXISTS "Users can create their own pages" ON pages;
DROP POLICY IF EXISTS "Users can update their own pages" ON pages;
DROP POLICY IF EXISTS "Users can delete their own pages" ON pages;

CREATE POLICY "Public can view published pages"
ON pages FOR SELECT
TO public
USING (status = 'published');

CREATE POLICY "Users can view their own pages"
ON pages FOR SELECT
TO authenticated
USING (user_id = auth.uid());

CREATE POLICY "Users can create their own pages"
ON pages FOR INSERT
TO authenticated
WITH CHECK (user_id = auth.uid());

CREATE POLICY "Users can update their own pages"
ON pages FOR UPDATE
TO authenticated
USING (user_id = auth.uid())
WITH CHECK (user_id = auth.uid());

CREATE POLICY "Users can delete their own pages"
ON pages FOR DELETE
TO authenticated
USING (user_id = auth.uid());

ALTER TABLE blogs ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Public can view published blogs" ON blogs;
DROP POLICY IF EXISTS "Users can view their own blogs" ON blogs;
DROP POLICY IF EXISTS "Users can create their own blogs" ON blogs;
DROP POLICY IF EXISTS "Users can update their own blogs" ON blogs;
DROP POLICY IF EXISTS "Users can delete their own blogs" ON blogs;

CREATE POLICY "Public can view published blogs"
ON blogs FOR SELECT
TO public
USING (status = 'published');

CREATE POLICY "Users can view their own blogs"
ON blogs FOR SELECT
TO authenticated
USING (user_id = auth.uid());

CREATE POLICY "Users can create their own blogs"
ON blogs FOR INSERT
TO authenticated
WITH CHECK (user_id = auth.uid());

CREATE POLICY "Users can update their own blogs"
ON blogs FOR UPDATE
TO authenticated
USING (user_id = auth.uid())
WITH CHECK (user_id = auth.uid());

CREATE POLICY "Users can delete their own blogs"
ON blogs FOR DELETE
TO authenticated
USING (user_id = auth.uid());

ALTER TABLE performances ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Public can view published performances" ON performances;
DROP POLICY IF EXISTS "Authenticated users can view all performances" ON performances;
DROP POLICY IF EXISTS "Authenticated users can create performances" ON performances;
DROP POLICY IF EXISTS "Authenticated users can update performances" ON performances;
DROP POLICY IF EXISTS "Authenticated users can delete performances" ON performances;

CREATE POLICY "Public can view published performances"
ON performances FOR SELECT
TO public
USING (status = 'published');

CREATE POLICY "Authenticated users can view all performances"
ON performances FOR SELECT
TO authenticated
USING (auth.role() = 'authenticated');

CREATE POLICY "Authenticated users can create performances"
ON performances FOR INSERT
TO authenticated
WITH CHECK (auth.role() = 'authenticated');

CREATE POLICY "Authenticated users can update performances"
ON performances FOR UPDATE
TO authenticated
USING (auth.role() = 'authenticated')
WITH CHECK (auth.role() = 'authenticated');

CREATE POLICY "Authenticated users can delete performances"
ON performances FOR DELETE
TO authenticated
USING (auth.role() = 'authenticated');

ALTER TABLE media ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Users can view their own media" ON media;
DROP POLICY IF EXISTS "Users can create their own media" ON media;
DROP POLICY IF EXISTS "Users can update their own media" ON media;
DROP POLICY IF EXISTS "Users can delete their own media" ON media;

CREATE POLICY "Users can view their own media"
ON media FOR SELECT
TO authenticated
USING (user_id = auth.uid());

CREATE POLICY "Users can create their own media"
ON media FOR INSERT
TO authenticated
WITH CHECK (user_id = auth.uid());

CREATE POLICY "Users can update their own media"
ON media FOR UPDATE
TO authenticated
USING (user_id = auth.uid())
WITH CHECK (user_id = auth.uid());

CREATE POLICY "Users can delete their own media"
ON media FOR DELETE
TO authenticated
USING (user_id = auth.uid());

DROP POLICY IF EXISTS "Users can upload to pages bucket" ON storage.objects;
DROP POLICY IF EXISTS "Users can update pages files" ON storage.objects;
DROP POLICY IF EXISTS "Users can delete pages files" ON storage.objects;
DROP POLICY IF EXISTS "Public can view pages files" ON storage.objects;

CREATE POLICY "Authenticated users can upload to pages bucket"
ON storage.objects FOR INSERT
TO authenticated
WITH CHECK (bucket_id = 'pages' AND auth.role() = 'authenticated');

CREATE POLICY "Authenticated users can update pages files"
ON storage.objects FOR UPDATE
TO authenticated
USING (bucket_id = 'pages' AND auth.role() = 'authenticated')
WITH CHECK (bucket_id = 'pages' AND auth.role() = 'authenticated');

CREATE POLICY "Authenticated users can delete pages files"
ON storage.objects FOR DELETE
TO authenticated
USING (bucket_id = 'pages' AND auth.role() = 'authenticated');

CREATE POLICY "Public can view pages files"
ON storage.objects FOR SELECT
TO public
USING (bucket_id = 'pages');

DROP POLICY IF EXISTS "Users can upload to performances bucket" ON storage.objects;
DROP POLICY IF EXISTS "Users can update performances files" ON storage.objects;
DROP POLICY IF EXISTS "Users can delete performances files" ON storage.objects;
DROP POLICY IF EXISTS "Public can view performances files" ON storage.objects;

CREATE POLICY "Authenticated users can upload to performances bucket"
ON storage.objects FOR INSERT
TO authenticated
WITH CHECK (bucket_id = 'performances' AND auth.role() = 'authenticated');

CREATE POLICY "Authenticated users can update performances files"
ON storage.objects FOR UPDATE
TO authenticated
USING (bucket_id = 'performances' AND auth.role() = 'authenticated')
WITH CHECK (bucket_id = 'performances' AND auth.role() = 'authenticated');

CREATE POLICY "Authenticated users can delete performances files"
ON storage.objects FOR DELETE
TO authenticated
USING (bucket_id = 'performances' AND auth.role() = 'authenticated');

CREATE POLICY "Public can view performances files"
ON storage.objects FOR SELECT
TO public
USING (bucket_id = 'performances');
