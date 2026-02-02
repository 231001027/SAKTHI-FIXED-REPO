-- Add emp_id column to eohs_employee table
ALTER TABLE eohs_employee ADD COLUMN IF NOT EXISTS emp_id VARCHAR(50);

-- Add emp_id column to iatf_employee table  
ALTER TABLE iatf_employee ADD COLUMN IF NOT EXISTS emp_id VARCHAR(50);

-- Show the updated schema
\d eohs_employee
\d iatf_employee
