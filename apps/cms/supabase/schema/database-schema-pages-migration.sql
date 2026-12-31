ALTER TABLE pages
ADD COLUMN IF NOT EXISTS markdown_file_url TEXT,
ADD COLUMN IF NOT EXISTS json_file_url TEXT;

COMMENT ON COLUMN pages.markdown_file_url IS 'URL to the markdown (.md) file in Supabase storage';
COMMENT ON COLUMN pages.json_file_url IS 'URL to the JSON (.json) file in Supabase storage';

CREATE INDEX IF NOT EXISTS idx_pages_markdown_file_url ON pages(markdown_file_url) WHERE markdown_file_url IS NOT NULL;
CREATE INDEX IF NOT EXISTS idx_pages_json_file_url ON pages(json_file_url) WHERE json_file_url IS NOT NULL;
