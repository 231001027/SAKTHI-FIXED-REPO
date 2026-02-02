-- EOHS Database Tables
-- Environmental, Occupational Health & Safety Training Management System

-- EOHS Department Table
CREATE TABLE IF NOT EXISTS eohs_department (
    id SERIAL PRIMARY KEY,
    name VARCHAR(100) NOT NULL UNIQUE,
    head VARCHAR(100),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- EOHS Designation Table
CREATE TABLE IF NOT EXISTS eohs_designation (
    id SERIAL PRIMARY KEY,
    name VARCHAR(100) NOT NULL UNIQUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- EOHS Employee Table
CREATE TABLE IF NOT EXISTS eohs_employee (
    id SERIAL PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    designation_id INTEGER REFERENCES eohs_designation(id),
    department_id INTEGER REFERENCES eohs_department(id),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- EOHS Training Type Table
CREATE TABLE IF NOT EXISTS eohs_trainingtype (
    id SERIAL PRIMARY KEY,
    name VARCHAR(100) NOT NULL UNIQUE,
    description TEXT,
    type CHAR(3) DEFAULT 'eoh' NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- EOHS Training Type Department Relationship Table
CREATE TABLE IF NOT EXISTS eohs_trainingtype_department (
    id SERIAL PRIMARY KEY,
    trainingtype_id INTEGER REFERENCES eohs_trainingtype(id) ON DELETE CASCADE,
    department_id INTEGER REFERENCES eohs_department(id) ON DELETE CASCADE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(trainingtype_id, department_id)
);

-- EOHS Trainer Table
CREATE TABLE IF NOT EXISTS eohs_trainer (
    id SERIAL PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    expertise VARCHAR(200),
    designation_id INTEGER REFERENCES eohs_designation(id),
    category VARCHAR(50),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- EOHS Training Schedule Table
CREATE TABLE IF NOT EXISTS eohs_trainingschedule (
    id SERIAL PRIMARY KEY,
    tp_code VARCHAR(255) NOT NULL UNIQUE,
    name_id INTEGER REFERENCES eohs_trainingtype(id),
    trainer_id INTEGER REFERENCES eohs_trainer(id),
    from_date DATE NOT NULL,
    to_date DATE NOT NULL,
    duration INTEGER NOT NULL,
    venue VARCHAR(200),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- EOHS Training Nomination Table
CREATE TABLE IF NOT EXISTS eohs_trainingnomination (
    id SERIAL PRIMARY KEY,
    training_id INTEGER REFERENCES eohs_trainingschedule(id) ON DELETE CASCADE,
    employee_id INTEGER REFERENCES eohs_employee(id) ON DELETE CASCADE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(training_id, employee_id)
);

-- EOHS Training Attendance Table
CREATE TABLE IF NOT EXISTS eohs_trainingattendance (
    id SERIAL PRIMARY KEY,
    training_id INTEGER REFERENCES eohs_trainingschedule(id) ON DELETE CASCADE,
    employee_id INTEGER REFERENCES eohs_employee(id) ON DELETE CASCADE,
    attended_days INTEGER DEFAULT 0,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(training_id, employee_id)
);

-- Insert sample EOHS data
INSERT INTO eohs_department (name, head) VALUES
('Safety Department', 'John Safety'),
('Environmental Department', 'Jane Green'),
('Health Department', 'Dr. Mike Health'),
('Compliance Department', 'Sarah Compliance')
ON CONFLICT (name) DO NOTHING;

INSERT INTO eohs_designation (name) VALUES
('Safety Manager'),
('Environmental Engineer'),
('Health Officer'),
('Compliance Officer'),
('Safety Inspector'),
('Environmental Specialist'),
('Health Specialist'),
('Training Coordinator')
ON CONFLICT (name) DO NOTHING;

INSERT INTO eohs_employee (name, designation_id, department_id) VALUES
('Alice Johnson', 1, 1),
('Bob Wilson', 2, 2),
('Carol Davis', 3, 3),
('David Brown', 4, 4),
('Eva Martinez', 5, 1),
('Frank Lee', 6, 2),
('Grace Taylor', 7, 3),
('Henry Clark', 8, 4)
ON CONFLICT DO NOTHING;

INSERT INTO eohs_trainingtype (name, description, type) VALUES
('Fire Safety Training', 'Comprehensive fire safety and emergency response training', 'eoh'),
('Environmental Awareness', 'Environmental protection and sustainability training', 'eoh'),
('Occupational Health', 'Workplace health and safety protocols', 'eoh'),
('Emergency Response', 'Emergency preparedness and response procedures', 'eoh'),
('Chemical Safety', 'Safe handling and storage of chemicals', 'eoh'),
('Personal Protective Equipment', 'Proper use and maintenance of PPE', 'eoh'),
('Environmental Compliance', 'Regulatory compliance and reporting requirements', 'eoh'),
('Health Monitoring', 'Employee health monitoring and assessment', 'eoh')
ON CONFLICT (name) DO NOTHING;

INSERT INTO eohs_trainer (name, expertise, designation_id, category) VALUES
('Safety Expert Smith', 'Fire Safety, Emergency Response', 1, 'External'),
('Environmental Guru Green', 'Environmental Compliance, Sustainability', 2, 'Internal'),
('Health Specialist Dr. White', 'Occupational Health, Medical', 3, 'Medical'),
('Compliance Master Legal', 'Regulatory Compliance, Legal', 4, 'Legal')
ON CONFLICT DO NOTHING;

-- Create indexes for better performance
CREATE INDEX IF NOT EXISTS idx_eohs_employee_department ON eohs_employee(department_id);
CREATE INDEX IF NOT EXISTS idx_eohs_employee_designation ON eohs_employee(designation_id);
CREATE INDEX IF NOT EXISTS idx_eohs_trainingtype_department_training ON eohs_trainingtype_department(trainingtype_id);
CREATE INDEX IF NOT EXISTS idx_eohs_trainingtype_department_dept ON eohs_trainingtype_department(department_id);
CREATE INDEX IF NOT EXISTS idx_eohs_trainingschedule_training ON eohs_trainingschedule(name_id);
CREATE INDEX IF NOT EXISTS idx_eohs_trainingschedule_trainer ON eohs_trainingschedule(trainer_id);
CREATE INDEX IF NOT EXISTS idx_eohs_nomination_training ON eohs_trainingnomination(training_id);
CREATE INDEX IF NOT EXISTS idx_eohs_nomination_employee ON eohs_trainingnomination(employee_id);
CREATE INDEX IF NOT EXISTS idx_eohs_attendance_training ON eohs_trainingattendance(training_id);
CREATE INDEX IF NOT EXISTS idx_eohs_attendance_employee ON eohs_trainingattendance(employee_id);

-- Add comments for documentation
COMMENT ON TABLE eohs_department IS 'EOHS Department management table';
COMMENT ON TABLE eohs_designation IS 'EOHS Job designation/position table';
COMMENT ON TABLE eohs_employee IS 'EOHS Employee information table';
COMMENT ON TABLE eohs_trainingtype IS 'EOHS Training types and programs table';
COMMENT ON TABLE eohs_trainingtype_department IS 'Many-to-many relationship between training types and departments';
COMMENT ON TABLE eohs_trainer IS 'EOHS Trainer information table';
COMMENT ON TABLE eohs_trainingschedule IS 'EOHS Training schedule and sessions table';
COMMENT ON TABLE eohs_trainingnomination IS 'EOHS Training nominations table';
COMMENT ON TABLE eohs_trainingattendance IS 'EOHS Training attendance tracking table';
