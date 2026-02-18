-- IATF tables for MS SQL Server / Azure SQL Edge
-- International Automotive Task Force

IF NOT EXISTS (SELECT * FROM sys.tables WHERE name = 'iatf_department')
CREATE TABLE iatf_department (
    id BIGINT IDENTITY(1,1) PRIMARY KEY,
    name NVARCHAR(100) NOT NULL,
    head NVARCHAR(100),
    created_at DATETIME2 DEFAULT GETDATE(),
    updated_at DATETIME2 DEFAULT GETDATE()
);

IF NOT EXISTS (SELECT * FROM sys.tables WHERE name = 'iatf_designation')
CREATE TABLE iatf_designation (
    id BIGINT IDENTITY(1,1) PRIMARY KEY,
    name NVARCHAR(100) NOT NULL,
    created_at DATETIME2 DEFAULT GETDATE(),
    updated_at DATETIME2 DEFAULT GETDATE()
);

IF NOT EXISTS (SELECT * FROM sys.tables WHERE name = 'iatf_employee')
CREATE TABLE iatf_employee (
    id BIGINT IDENTITY(1,1) PRIMARY KEY,
    name NVARCHAR(100) NOT NULL,
    designation_id BIGINT NULL,
    department_id BIGINT NULL,
    created_at DATETIME2 DEFAULT GETDATE(),
    updated_at DATETIME2 DEFAULT GETDATE()
);

IF NOT EXISTS (SELECT * FROM sys.tables WHERE name = 'iatf_trainingtype')
CREATE TABLE iatf_trainingtype (
    id BIGINT IDENTITY(1,1) PRIMARY KEY,
    name NVARCHAR(100) NOT NULL,
    description NVARCHAR(MAX),
    type NCHAR(3) DEFAULT 'iat' NOT NULL,
    created_at DATETIME2 DEFAULT GETDATE(),
    updated_at DATETIME2 DEFAULT GETDATE()
);

IF NOT EXISTS (SELECT * FROM sys.tables WHERE name = 'iatf_trainingtype_department')
CREATE TABLE iatf_trainingtype_department (
    id BIGINT IDENTITY(1,1) PRIMARY KEY,
    trainingtype_id BIGINT NOT NULL,
    department_id BIGINT NOT NULL,
    created_at DATETIME2 DEFAULT GETDATE(),
    updated_at DATETIME2 DEFAULT GETDATE()
);

IF NOT EXISTS (SELECT * FROM sys.tables WHERE name = 'iatf_trainer')
CREATE TABLE iatf_trainer (
    id BIGINT IDENTITY(1,1) PRIMARY KEY,
    name NVARCHAR(100) NOT NULL,
    expertise NVARCHAR(200),
    designation_id BIGINT NULL,
    category NVARCHAR(50),
    created_at DATETIME2 DEFAULT GETDATE(),
    updated_at DATETIME2 DEFAULT GETDATE()
);

IF NOT EXISTS (SELECT * FROM sys.tables WHERE name = 'iatf_trainingschedule')
CREATE TABLE iatf_trainingschedule (
    id BIGINT IDENTITY(1,1) PRIMARY KEY,
    tp_code NVARCHAR(255) NULL,
    name_id BIGINT NULL,
    trainer_id BIGINT NULL,
    from_date DATE NOT NULL,
    to_date DATE NOT NULL,
    duration INT NOT NULL,
    venue NVARCHAR(200),
    training_area NVARCHAR(255),
    created_at DATETIME2 DEFAULT GETDATE(),
    updated_at DATETIME2 DEFAULT GETDATE()
);

IF NOT EXISTS (SELECT * FROM sys.tables WHERE name = 'iatf_trainingnomination')
CREATE TABLE iatf_trainingnomination (
    id BIGINT IDENTITY(1,1) PRIMARY KEY,
    training_id BIGINT NOT NULL,
    employee_id BIGINT NOT NULL,
    created_at DATETIME2 DEFAULT GETDATE(),
    updated_at DATETIME2 DEFAULT GETDATE()
);

IF NOT EXISTS (SELECT * FROM sys.tables WHERE name = 'iatf_trainingattendance')
CREATE TABLE iatf_trainingattendance (
    id BIGINT IDENTITY(1,1) PRIMARY KEY,
    training_id BIGINT NOT NULL,
    employee_id BIGINT NOT NULL,
    attended_days INT DEFAULT 0,
    created_at DATETIME2 DEFAULT GETDATE(),
    updated_at DATETIME2 DEFAULT GETDATE()
);
