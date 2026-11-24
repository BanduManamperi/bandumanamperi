ALTER TABLE performances ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Users can view all performances" ON performances;
DROP POLICY IF EXISTS "Users can insert performances" ON performances;
DROP POLICY IF EXISTS "Users can update performances" ON performances;
DROP POLICY IF EXISTS "Users can delete performances" ON performances;

CREATE POLICY "Users can view all performances"
ON performances FOR SELECT
TO public
USING (true);

CREATE POLICY "Users can insert performances"
ON performances FOR INSERT
TO authenticated
WITH CHECK (auth.role() = 'authenticated');

CREATE POLICY "Users can update performances"
ON performances FOR UPDATE
TO authenticated
USING (auth.role() = 'authenticated')
WITH CHECK (auth.role() = 'authenticated');

CREATE POLICY "Users can delete performances"
ON performances FOR DELETE
TO authenticated
USING (auth.role() = 'authenticated');
