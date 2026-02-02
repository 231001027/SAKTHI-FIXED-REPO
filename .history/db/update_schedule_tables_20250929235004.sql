-- Update schedule tables to include tp_code field
-- This script adds the tp_code column to both EOHS and IATF schedule tables

-- Update EOHS schedule table
ALTER TABLE eohs_trainingschedule 
ADD COLUMN IF NOT EXISTS tp_code VARCHAR(255);

-- Update existing EOHS rows with generated tp_code values
UPDATE eohs_trainingschedule 
SET tp_code = 'EOHS-' || id || '-' || EXTRACT(EPOCH FROM created_at)::INTEGER
WHERE tp_code IS NULL;

-- Make tp_code NOT NULL and UNIQUE for EOHS
ALTER TABLE eohs_trainingschedule 
ALTER COLUMN tp_code SET NOT NULL;

-- Add unique constraint for EOHS
ALTER TABLE eohs_trainingschedule 
ADD CONSTRAINT eohs_trainingschedule_tp_code_unique UNIQUE (tp_code);

-- Create index for EOHS
CREATE INDEX IF NOT EXISTS idx_eohs_trainingschedule_tp_code ON eohs_trainingschedule(tp_code);

-- Update IATF schedule table (if it exists)
ALTER TABLE iatf_trainingschedule 
ADD COLUMN IF NOT EXISTS tp_code VARCHAR(255);

-- Update existing IATF rows with generated tp_code values
UPDATE iatf_trainingschedule 
SET tp_code = 'IATF-' || id || '-' || EXTRACT(EPOCH FROM created_at)::INTEGER
WHERE tp_code IS NULL;

-- Make tp_code NOT NULL and UNIQUE for IATF
ALTER TABLE iatf_trainingschedule 
ALTER COLUMN tp_code SET NOT NULL;

-- Add unique constraint for IATF
ALTER TABLE iatf_trainingschedule 
ADD CONSTRAINT iatf_trainingschedule_tp_code_unique UNIQUE (tp_code);

-- Create index for IATF
CREATE INDEX IF NOT EXISTS idx_iatf_trainingschedule_tp_code ON iatf_trainingschedule(tp_code);
