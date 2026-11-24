ALTER TABLE artworks 
ADD COLUMN IF NOT EXISTS collector_name TEXT;

ALTER TABLE artworks 
ADD COLUMN IF NOT EXISTS price_upon_request BOOLEAN DEFAULT false;

COMMENT ON COLUMN artworks.collector_name IS 'Name of the collector who owns this artwork';
COMMENT ON COLUMN artworks.price_upon_request IS 'When true, price is not displayed and users should inquire for pricing';
