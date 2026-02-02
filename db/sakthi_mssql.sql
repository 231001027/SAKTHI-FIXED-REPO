-- MS SQL Server / Azure SQL Edge schema for Sakthi Training Management
-- Run this in database sakthi_project_db2 (e.g. via sqlcmd or Node script)

-- training_department
IF NOT EXISTS (SELECT * FROM sys.tables WHERE name = 'training_department')
CREATE TABLE training_department (
    id BIGINT IDENTITY(1,1) PRIMARY KEY,
    name NVARCHAR(255) NOT NULL,
    head NVARCHAR(255)
);

-- training_designation
IF NOT EXISTS (SELECT * FROM sys.tables WHERE name = 'training_designation')
CREATE TABLE training_designation (
    id BIGINT IDENTITY(1,1) PRIMARY KEY,
    name NVARCHAR(255) NOT NULL
);

-- training_trainingtype
IF NOT EXISTS (SELECT * FROM sys.tables WHERE name = 'training_trainingtype')
CREATE TABLE training_trainingtype (
    id BIGINT IDENTITY(1,1) PRIMARY KEY,
    name NVARCHAR(255) NOT NULL,
    description NVARCHAR(MAX)
);

-- training_trainingtype_department
IF NOT EXISTS (SELECT * FROM sys.tables WHERE name = 'training_trainingtype_department')
CREATE TABLE training_trainingtype_department (
    id BIGINT IDENTITY(1,1) PRIMARY KEY,
    trainingtype_id BIGINT NOT NULL,
    department_id BIGINT NOT NULL
);

-- training_employee
IF NOT EXISTS (SELECT * FROM sys.tables WHERE name = 'training_employee')
CREATE TABLE training_employee (
    id BIGINT IDENTITY(1,1) PRIMARY KEY,
    emp_id NVARCHAR(255) NOT NULL,
    name NVARCHAR(255) NOT NULL,
    department_id BIGINT NOT NULL,
    designation_id BIGINT NOT NULL
);

-- training_trainer
IF NOT EXISTS (SELECT * FROM sys.tables WHERE name = 'training_trainer')
CREATE TABLE training_trainer (
    id BIGINT IDENTITY(1,1) PRIMARY KEY,
    tr_code NVARCHAR(255),
    name NVARCHAR(255) NOT NULL,
    category NVARCHAR(20) NOT NULL,
    expertise NVARCHAR(MAX),
    designation_id BIGINT NOT NULL
);

-- training_trainingschedule
IF NOT EXISTS (SELECT * FROM sys.tables WHERE name = 'training_trainingschedule')
CREATE TABLE training_trainingschedule (
    id BIGINT IDENTITY(1,1) PRIMARY KEY,
    tp_code NVARCHAR(255) NOT NULL,
    name_id BIGINT NOT NULL,
    duration INT NOT NULL,
    from_date DATE NOT NULL,
    to_date DATE NOT NULL,
    training_area NVARCHAR(255) NOT NULL,
    trainer_id BIGINT,
    CONSTRAINT chk_duration CHECK (duration >= 0)
);

-- training_trainingnomination
IF NOT EXISTS (SELECT * FROM sys.tables WHERE name = 'training_trainingnomination')
CREATE TABLE training_trainingnomination (
    id BIGINT IDENTITY(1,1) PRIMARY KEY,
    employee_id BIGINT NOT NULL,
    training_id BIGINT NOT NULL
);

-- training_trainingattendance
IF NOT EXISTS (SELECT * FROM sys.tables WHERE name = 'training_trainingattendance')
CREATE TABLE training_trainingattendance (
    id BIGINT IDENTITY(1,1) PRIMARY KEY,
    attended_days INT NOT NULL,
    employee_id BIGINT NOT NULL,
    training_id BIGINT NOT NULL,
    CONSTRAINT chk_attended_days CHECK (attended_days >= 0)
);
