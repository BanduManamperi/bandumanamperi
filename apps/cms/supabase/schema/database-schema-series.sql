BEGIN;

CREATE TABLE IF NOT EXISTS series (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL CHECK (btrim(name) <> ''),
  slug TEXT NOT NULL UNIQUE,
  description TEXT,
  cover_image TEXT,
  sort_order INTEGER NOT NULL DEFAULT 0,
  status TEXT NOT NULL DEFAULT 'published' CHECK (status IN ('draft', 'published')),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE UNIQUE INDEX IF NOT EXISTS idx_series_name_unique ON series (lower(btrim(name)));
CREATE INDEX IF NOT EXISTS idx_series_status ON series (status);

ALTER TABLE series ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Allow public read access to published series" ON series;
CREATE POLICY "Allow public read access to published series"
  ON series FOR SELECT
  USING (status = 'published');

DROP POLICY IF EXISTS "Allow authenticated read on series" ON series;
CREATE POLICY "Allow authenticated read on series"
  ON series FOR SELECT
  USING (auth.role() = 'authenticated');

DROP POLICY IF EXISTS "Allow authenticated insert on series" ON series;
CREATE POLICY "Allow authenticated insert on series"
  ON series FOR INSERT
  WITH CHECK (auth.role() = 'authenticated');

DROP POLICY IF EXISTS "Allow authenticated update on series" ON series;
CREATE POLICY "Allow authenticated update on series"
  ON series FOR UPDATE
  USING (auth.role() = 'authenticated');

DROP POLICY IF EXISTS "Allow authenticated delete on series" ON series;
CREATE POLICY "Allow authenticated delete on series"
  ON series FOR DELETE
  USING (auth.role() = 'authenticated');

CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS update_series_updated_at ON series;
CREATE TRIGGER update_series_updated_at
  BEFORE UPDATE ON series
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

CREATE OR REPLACE FUNCTION series_slugify(value TEXT)
RETURNS TEXT AS $$
  SELECT coalesce(
    nullif(btrim(regexp_replace(lower(btrim(value)), '[^a-z0-9]+', '-', 'g'), '-'), ''),
    'series'
  );
$$ LANGUAGE sql IMMUTABLE;

CREATE OR REPLACE FUNCTION series_unique_slug(value TEXT)
RETURNS TEXT AS $$
DECLARE
  base TEXT := series_slugify(value);
  candidate TEXT := base;
  n INTEGER := 1;
BEGIN
  WHILE EXISTS (SELECT 1 FROM series WHERE slug = candidate) LOOP
    n := n + 1;
    candidate := base || '-' || n;
  END LOOP;
  RETURN candidate;
END;
$$ LANGUAGE plpgsql;

CREATE OR REPLACE FUNCTION series_find_or_create(series_name TEXT)
RETURNS UUID AS $$
DECLARE
  found UUID;
BEGIN
  IF nullif(btrim(series_name), '') IS NULL THEN
    RETURN NULL;
  END IF;

  SELECT id INTO found FROM series WHERE lower(btrim(name)) = lower(btrim(series_name));
  IF found IS NULL THEN
    INSERT INTO series (name, slug)
    VALUES (btrim(series_name), series_unique_slug(series_name))
    RETURNING id INTO found;
  END IF;
  RETURN found;
END;
$$ LANGUAGE plpgsql;

ALTER TABLE artworks ADD COLUMN IF NOT EXISTS series_id UUID REFERENCES series(id) ON DELETE SET NULL;
ALTER TABLE artworks ADD COLUMN IF NOT EXISTS series_number INTEGER;
ALTER TABLE artworks ADD COLUMN IF NOT EXISTS parent_artwork_id UUID REFERENCES artworks(id) ON DELETE SET NULL;
ALTER TABLE artworks ADD COLUMN IF NOT EXISTS relation_type TEXT;
ALTER TABLE artworks ADD COLUMN IF NOT EXISTS relation_number INTEGER;
ALTER TABLE artworks ADD COLUMN IF NOT EXISTS edition_size INTEGER;
ALTER TABLE artworks ADD COLUMN IF NOT EXISTS source_filename TEXT;

DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'artworks_relation_type_check') THEN
    ALTER TABLE artworks ADD CONSTRAINT artworks_relation_type_check
      CHECK (relation_type IS NULL OR relation_type IN ('edition', 'version'));
  END IF;

  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'artworks_relation_pair_check') THEN
    ALTER TABLE artworks ADD CONSTRAINT artworks_relation_pair_check
      CHECK ((parent_artwork_id IS NULL) = (relation_type IS NULL));
  END IF;

  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'artworks_not_own_parent_check') THEN
    ALTER TABLE artworks ADD CONSTRAINT artworks_not_own_parent_check
      CHECK (parent_artwork_id IS NULL OR parent_artwork_id <> id);
  END IF;

  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'artworks_positive_numbers_check') THEN
    ALTER TABLE artworks ADD CONSTRAINT artworks_positive_numbers_check
      CHECK (
        (series_number IS NULL OR series_number > 0) AND
        (relation_number IS NULL OR relation_number > 0) AND
        (edition_size IS NULL OR edition_size > 0)
      );
  END IF;
END $$;

CREATE INDEX IF NOT EXISTS idx_artworks_series_id ON artworks (series_id);
CREATE INDEX IF NOT EXISTS idx_artworks_parent ON artworks (parent_artwork_id);
CREATE UNIQUE INDEX IF NOT EXISTS idx_artworks_series_number_unique
  ON artworks (series_id, series_number) WHERE series_id IS NOT NULL AND series_number IS NOT NULL;
CREATE UNIQUE INDEX IF NOT EXISTS idx_artworks_relation_number_unique
  ON artworks (parent_artwork_id, relation_type, relation_number)
  WHERE parent_artwork_id IS NOT NULL AND relation_number IS NOT NULL;

CREATE OR REPLACE FUNCTION artworks_sync_series()
RETURNS TRIGGER AS $$
BEGIN
  IF TG_OP = 'INSERT' THEN
    IF NEW.series_id IS NOT NULL THEN
      NEW.series := (SELECT name FROM series WHERE id = NEW.series_id);
    ELSE
      NEW.series_id := series_find_or_create(NEW.series);
      NEW.series := (SELECT name FROM series WHERE id = NEW.series_id);
    END IF;
  ELSIF NEW.series_id IS DISTINCT FROM OLD.series_id THEN
    NEW.series := (SELECT name FROM series WHERE id = NEW.series_id);
  ELSIF NEW.series IS DISTINCT FROM OLD.series THEN
    NEW.series_id := series_find_or_create(NEW.series);
    NEW.series := (SELECT name FROM series WHERE id = NEW.series_id);
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS artworks_sync_series ON artworks;
CREATE TRIGGER artworks_sync_series
  BEFORE INSERT OR UPDATE ON artworks
  FOR EACH ROW
  EXECUTE FUNCTION artworks_sync_series();

CREATE OR REPLACE FUNCTION series_propagate_name()
RETURNS TRIGGER AS $$
BEGIN
  IF NEW.name IS DISTINCT FROM OLD.name THEN
    UPDATE artworks SET series = NEW.name WHERE series_id = NEW.id;
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS series_propagate_name ON series;
CREATE TRIGGER series_propagate_name
  AFTER UPDATE OF name ON series
  FOR EACH ROW
  EXECUTE FUNCTION series_propagate_name();

DO $$
DECLARE
  spelling RECORD;
BEGIN
  FOR spelling IN
    SELECT DISTINCT ON (lower(name)) name
    FROM (
      SELECT btrim(series) AS name, count(*) AS uses, min(created_at) AS first_used
      FROM artworks
      WHERE nullif(btrim(series), '') IS NOT NULL
      GROUP BY btrim(series)
    ) AS spellings
    ORDER BY lower(name), uses DESC, first_used ASC
  LOOP
    PERFORM series_find_or_create(spelling.name);
  END LOOP;
END $$;

UPDATE artworks a
SET series_id = s.id
FROM series s
WHERE a.series_id IS NULL
  AND nullif(btrim(a.series), '') IS NOT NULL
  AND lower(btrim(a.series)) = lower(btrim(s.name));

UPDATE artworks
SET source_filename = btrim(title)
WHERE source_filename IS NULL
  AND title ~* '^\s*IMG[_ -]?\d*\s*$';

COMMIT;
