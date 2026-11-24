CREATE TABLE IF NOT EXISTS artworks (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title TEXT,
  year TEXT,
  description TEXT,
  link TEXT,
  featured BOOLEAN DEFAULT false,
  category TEXT,
  medium TEXT,
  width NUMERIC,
  height NUMERIC,
  depth NUMERIC,
  unit TEXT DEFAULT 'cm',
  slug TEXT UNIQUE,
  status TEXT DEFAULT 'published',
  tags TEXT[],
  series TEXT,
  materials TEXT,
  technique TEXT,
  location TEXT,
  availability TEXT DEFAULT 'available',
  price NUMERIC,
  currency TEXT DEFAULT 'USD',
  price_upon_request BOOLEAN DEFAULT false,
  collector_name TEXT,
  sort_order INTEGER DEFAULT 0,
  thumbnail_path TEXT,
  artist_notes TEXT,
  date_created DATE,
  exhibition_history JSONB DEFAULT '[]'::jsonb,
  views_count INTEGER DEFAULT 0,
  media JSONB DEFAULT '[]'::jsonb,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_artworks_featured ON artworks(featured);

CREATE INDEX IF NOT EXISTS idx_artworks_category ON artworks(category);

CREATE INDEX IF NOT EXISTS idx_artworks_slug ON artworks(slug) WHERE slug IS NOT NULL;

CREATE INDEX IF NOT EXISTS idx_artworks_status ON artworks(status);

CREATE INDEX IF NOT EXISTS idx_artworks_tags ON artworks USING GIN(tags);

CREATE INDEX IF NOT EXISTS idx_artworks_series ON artworks(series) WHERE series IS NOT NULL;

CREATE INDEX IF NOT EXISTS idx_artworks_availability ON artworks(availability);

CREATE INDEX IF NOT EXISTS idx_artworks_sort_order ON artworks(sort_order);

ALTER TABLE artworks ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Allow public read access" ON artworks
  FOR SELECT
  USING (status = 'published');

CREATE POLICY "Allow authenticated insert" ON artworks
  FOR INSERT
  WITH CHECK (auth.role() = 'authenticated');

CREATE POLICY "Allow authenticated update" ON artworks
  FOR UPDATE
  USING (auth.role() = 'authenticated');

CREATE POLICY "Allow authenticated delete" ON artworks
  FOR DELETE
  USING (auth.role() = 'authenticated');

CREATE OR REPLACE FUNCTION increment_artwork_views(artwork_id UUID)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
  UPDATE artworks
  SET views_count = COALESCE(views_count, 0) + 1
  WHERE id = artwork_id AND status = 'published';
END;
$$;
