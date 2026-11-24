CREATE TABLE IF NOT EXISTS performances (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  
  title TEXT NOT NULL,
  description TEXT,
  
  venue TEXT,
  location TEXT,
  date TEXT,
  time TEXT,
  duration TEXT,
  
  type TEXT DEFAULT 'solo',
  category TEXT,
  
  director TEXT,
  choreographer TEXT,
  composer TEXT,
  collaborators TEXT,
  
  cover_image TEXT,
  media JSONB DEFAULT '[]'::jsonb,
  video_url TEXT,
  
  about TEXT,
  program_notes TEXT,
  reviews TEXT,
  
  tickets_url TEXT,
  website_url TEXT,
  
  slug TEXT UNIQUE,
  
  status TEXT DEFAULT 'published',
  featured BOOLEAN DEFAULT false,
  
  tags TEXT[],
  
  awards TEXT,
  audience_size INTEGER,
  
  sort_order INTEGER DEFAULT 0,
  
  views_count INTEGER DEFAULT 0,
  
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_performances_status ON performances(status);
CREATE INDEX IF NOT EXISTS idx_performances_featured ON performances(featured);
CREATE INDEX IF NOT EXISTS idx_performances_slug ON performances(slug) WHERE slug IS NOT NULL;
CREATE INDEX IF NOT EXISTS idx_performances_category ON performances(category);
CREATE INDEX IF NOT EXISTS idx_performances_type ON performances(type);
CREATE INDEX IF NOT EXISTS idx_performances_tags ON performances USING GIN(tags);
CREATE INDEX IF NOT EXISTS idx_performances_sort_order ON performances(sort_order);
CREATE INDEX IF NOT EXISTS idx_performances_date ON performances(date);

ALTER TABLE performances ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Allow public read access" ON performances
  FOR SELECT
  USING (status = 'published');

CREATE POLICY "Allow authenticated insert" ON performances
  FOR INSERT
  WITH CHECK (auth.role() = 'authenticated');

CREATE POLICY "Allow authenticated update" ON performances
  FOR UPDATE
  USING (auth.role() = 'authenticated');

CREATE POLICY "Allow authenticated delete" ON performances
  FOR DELETE
  USING (auth.role() = 'authenticated');

CREATE OR REPLACE FUNCTION increment_performance_views(performance_id UUID)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
  UPDATE performances
  SET views_count = COALESCE(views_count, 0) + 1
  WHERE id = performance_id AND status = 'published';
END;
$$;

GRANT EXECUTE ON FUNCTION increment_performance_views(UUID) TO anon, authenticated;

COMMENT ON COLUMN performances.media IS 
'JSONB array storing media file paths. Each item is a path to a file in the "performances" storage bucket.
Example: ["image1.jpg", "image2.jpg", "video1.mp4"]
Access via: supabase.storage.from("performances").getPublicUrl(path)';

CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ language 'plpgsql';

CREATE TRIGGER update_performances_updated_at
  BEFORE UPDATE ON performances
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();
