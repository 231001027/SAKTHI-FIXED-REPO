-- Add tp_code column to eohs_trainingschedule table
ALTER TABLE eohs_trainingschedule ADD COLUMN tp_code VARCHAR(255);

-- Add tp_code column to iatf_trainingschedule table (if it exists)
ALTER TABLE iatf_trainingschedule ADD COLUMN tp_code VARCHAR(255);
