-- Migration script to add tp_code column to eohs_trainingschedule table
-- This script should be run if the table already exists without the tp_code column

-- Add tp_code column to eohs_trainingschedule table
ALTER TABLE eohs_trainingschedule 
ADD COLUMN IF NOT EXISTS tp_code VARCHAR(255);

-- Make tp_code NOT NULL and UNIQUE (after adding the column)
-- Note: This will fail if there are existing rows, so we need to handle that
-- For existing rows, we'll generate unique tp_code values

-- First, update existing rows with generated tp_code values
UPDATE eohs_trainingschedule 
SET tp_code = 'EOHS-' || id || '-' || EXTRACT(EPOCH FROM created_at)::INTEGER
WHERE tp_code IS NULL;

-- Now make tp_code NOT NULL and UNIQUE
ALTER TABLE eohs_trainingschedule 
ALTER COLUMN tp_code SET NOT NULL;

-- Add unique constraint
ALTER TABLE eohs_trainingschedule 
ADD CONSTRAINT eohs_trainingschedule_tp_code_unique UNIQUE (tp_code);

-- Create index for better performance
CREATE INDEX IF NOT EXISTS idx_eohs_trainingschedule_tp_code ON eohs_trainingschedule(tp_code);
