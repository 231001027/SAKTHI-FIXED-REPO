-- Migration script to add tp_code column to iatf_trainingschedule table
-- This script should be run if the table already exists without the tp_code column

-- Add tp_code column to iatf_trainingschedule table
ALTER TABLE iatf_trainingschedule 
ADD COLUMN IF NOT EXISTS tp_code VARCHAR(255);

-- Make tp_code NOT NULL and UNIQUE (after adding the column)
-- Note: This will fail if there are existing rows, so we need to handle that
-- For existing rows, we'll generate unique tp_code values

-- First, update existing rows with generated tp_code values
UPDATE iatf_trainingschedule 
SET tp_code = 'IATF-' || id || '-' || EXTRACT(EPOCH FROM created_at)::INTEGER
WHERE tp_code IS NULL;

-- Now make tp_code NOT NULL and UNIQUE
ALTER TABLE iatf_trainingschedule 
ALTER COLUMN tp_code SET NOT NULL;

-- Add unique constraint
ALTER TABLE iatf_trainingschedule 
ADD CONSTRAINT iatf_trainingschedule_tp_code_unique UNIQUE (tp_code);

-- Create index for better performance
CREATE INDEX IF NOT EXISTS idx_iatf_trainingschedule_tp_code ON iatf_trainingschedule(tp_code);
