-- IATF Database Tables
-- International Automotive Task Force Training Management System

-- IATF Department Table
CREATE TABLE IF NOT EXISTS iatf_department (
    id SERIAL PRIMARY KEY,
    name VARCHAR(100) NOT NULL UNIQUE,
    head VARCHAR(100),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- IATF Designation Table
CREATE TABLE IF NOT EXISTS iatf_designation (
    id SERIAL PRIMARY KEY,
    name VARCHAR(100) NOT NULL UNIQUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- IATF Employee Table
CREATE TABLE IF NOT EXISTS iatf_employee (
    id SERIAL PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    designation_id INTEGER REFERENCES iatf_designation(id),
    department_id INTEGER REFERENCES iatf_department(id),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- IATF Training Type Table
CREATE TABLE IF NOT EXISTS iatf_trainingtype (
    id SERIAL PRIMARY KEY,
    name VARCHAR(100) NOT NULL UNIQUE,
    description TEXT,
    type CHAR(3) DEFAULT 'iat' NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- IATF Training Type Department Relationship Table
CREATE TABLE IF NOT EXISTS iatf_trainingtype_department (
    id SERIAL PRIMARY KEY,
    trainingtype_id INTEGER REFERENCES iatf_trainingtype(id) ON DELETE CASCADE,
    department_id INTEGER REFERENCES iatf_department(id) ON DELETE CASCADE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(trainingtype_id, department_id)
);

-- IATF Trainer Table
CREATE TABLE IF NOT EXISTS iatf_trainer (
    id SERIAL PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    expertise VARCHAR(200),
    designation_id INTEGER REFERENCES iatf_designation(id),
    category VARCHAR(50),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- IATF Training Schedule Table
CREATE TABLE IF NOT EXISTS iatf_trainingschedule (
    id SERIAL PRIMARY KEY,
    tp_code VARCHAR(255) NOT NULL UNIQUE,
    name_id INTEGER REFERENCES iatf_trainingtype(id),
    trainer_id INTEGER REFERENCES iatf_trainer(id),
    from_date DATE NOT NULL,
    to_date DATE NOT NULL,
    duration INTEGER NOT NULL,
    venue VARCHAR(200),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- IATF Training Nomination Table
CREATE TABLE IF NOT EXISTS iatf_trainingnomination (
    id SERIAL PRIMARY KEY,
    training_id INTEGER REFERENCES iatf_trainingschedule(id) ON DELETE CASCADE,
    employee_id INTEGER REFERENCES iatf_employee(id) ON DELETE CASCADE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(training_id, employee_id)
);

-- IATF Training Attendance Table
CREATE TABLE IF NOT EXISTS iatf_trainingattendance (
    id SERIAL PRIMARY KEY,
    training_id INTEGER REFERENCES iatf_trainingschedule(id) ON DELETE CASCADE,
    employee_id INTEGER REFERENCES iatf_employee(id) ON DELETE CASCADE,
    attended_days INTEGER DEFAULT 0,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(training_id, employee_id)
);

-- Insert sample IATF data
INSERT INTO iatf_department (name, head) VALUES
('Quality Department', 'Jane Quality'),
('Production Department', 'Bob Production'),
('Engineering Department', 'Alice Engineering');

INSERT INTO iatf_designation (name) VALUES
('Quality Manager'),
('Production Supervisor'),
('Engineer'),
('Technician'),
('Operator');

INSERT INTO iatf_trainingtype (name, description, type) VALUES
('IATF 16949 Awareness', 'Basic awareness training for IATF 16949 standard', 'iat'),
('Core Tools Training', 'Training on core quality tools', 'iat'),
('Process Audit', 'Internal process auditing training', 'iat'),
('Supplier Management', 'Supplier quality management training', 'iat');

INSERT INTO iatf_trainer (name, expertise, designation_id, category) VALUES
('John IATF Expert', 'IATF 16949, Core Tools', 1, 'Internal'),
('Sarah Quality Lead', 'Process Audit, Supplier Management', 1, 'Internal'),
('Mike Production Lead', 'Production Processes', 2, 'Internal');

-- Create indexes for better performance
CREATE INDEX IF NOT EXISTS idx_iatf_trainingschedule_training ON iatf_trainingschedule(name_id);
CREATE INDEX IF NOT EXISTS idx_iatf_trainingschedule_trainer ON iatf_trainingschedule(trainer_id);
CREATE INDEX IF NOT EXISTS idx_iatf_trainingschedule_tp_code ON iatf_trainingschedule(tp_code);
CREATE INDEX IF NOT EXISTS idx_iatf_nomination_training ON iatf_trainingnomination(training_id);
CREATE INDEX IF NOT EXISTS idx_iatf_nomination_employee ON iatf_trainingnomination(employee_id);
CREATE INDEX IF NOT EXISTS idx_iatf_attendance_training ON iatf_trainingattendance(training_id);
CREATE INDEX IF NOT EXISTS idx_iatf_attendance_employee ON iatf_trainingattendance(employee_id);

-- Add comments for documentation
COMMENT ON TABLE iatf_department IS 'IATF Department management table';
COMMENT ON TABLE iatf_designation IS 'IATF Job designation/position table';
COMMENT ON TABLE iatf_employee IS 'IATF Employee information table';
COMMENT ON TABLE iatf_trainingtype IS 'IATF Training types and programs table';
COMMENT ON TABLE iatf_trainer IS 'IATF Trainer information table';
COMMENT ON TABLE iatf_trainingschedule IS 'IATF Training schedule and sessions table';
COMMENT ON TABLE iatf_trainingnomination IS 'IATF Training nominations table';
COMMENT ON TABLE iatf_trainingattendance IS 'IATF Training attendance tracking table';
