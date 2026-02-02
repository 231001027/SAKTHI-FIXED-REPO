-- EOHS tables for MS SQL Server / Azure SQL Edge
-- Environmental, Occupational Health & Safety

IF NOT EXISTS (SELECT * FROM sys.tables WHERE name = 'eohs_department')
CREATE TABLE eohs_department (
    id BIGINT IDENTITY(1,1) PRIMARY KEY,
    name NVARCHAR(100) NOT NULL,
    head NVARCHAR(100),
    created_at DATETIME2 DEFAULT GETDATE(),
    updated_at DATETIME2 DEFAULT GETDATE()
);

IF NOT EXISTS (SELECT * FROM sys.tables WHERE name = 'eohs_designation')
CREATE TABLE eohs_designation (
    id BIGINT IDENTITY(1,1) PRIMARY KEY,
    name NVARCHAR(100) NOT NULL,
    created_at DATETIME2 DEFAULT GETDATE(),
    updated_at DATETIME2 DEFAULT GETDATE()
);

IF NOT EXISTS (SELECT * FROM sys.tables WHERE name = 'eohs_employee')
CREATE TABLE eohs_employee (
    id BIGINT IDENTITY(1,1) PRIMARY KEY,
    name NVARCHAR(100) NOT NULL,
    designation_id BIGINT NULL,
    department_id BIGINT NULL,
    created_at DATETIME2 DEFAULT GETDATE(),
    updated_at DATETIME2 DEFAULT GETDATE()
);

IF NOT EXISTS (SELECT * FROM sys.tables WHERE name = 'eohs_trainingtype')
CREATE TABLE eohs_trainingtype (
    id BIGINT IDENTITY(1,1) PRIMARY KEY,
    name NVARCHAR(100) NOT NULL,
    description NVARCHAR(MAX),
    type NCHAR(3) DEFAULT 'eoh' NOT NULL,
    created_at DATETIME2 DEFAULT GETDATE(),
    updated_at DATETIME2 DEFAULT GETDATE()
);

IF NOT EXISTS (SELECT * FROM sys.tables WHERE name = 'eohs_trainingtype_department')
CREATE TABLE eohs_trainingtype_department (
    id BIGINT IDENTITY(1,1) PRIMARY KEY,
    trainingtype_id BIGINT NOT NULL,
    department_id BIGINT NOT NULL,
    created_at DATETIME2 DEFAULT GETDATE(),
    updated_at DATETIME2 DEFAULT GETDATE()
);

IF NOT EXISTS (SELECT * FROM sys.tables WHERE name = 'eohs_trainer')
CREATE TABLE eohs_trainer (
    id BIGINT IDENTITY(1,1) PRIMARY KEY,
    name NVARCHAR(100) NOT NULL,
    expertise NVARCHAR(200),
    designation_id BIGINT NULL,
    category NVARCHAR(50),
    created_at DATETIME2 DEFAULT GETDATE(),
    updated_at DATETIME2 DEFAULT GETDATE()
);

IF NOT EXISTS (SELECT * FROM sys.tables WHERE name = 'eohs_trainingschedule')
CREATE TABLE eohs_trainingschedule (
    id BIGINT IDENTITY(1,1) PRIMARY KEY,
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

IF NOT EXISTS (SELECT * FROM sys.tables WHERE name = 'eohs_trainingnomination')
CREATE TABLE eohs_trainingnomination (
    id BIGINT IDENTITY(1,1) PRIMARY KEY,
    training_id BIGINT NOT NULL,
    employee_id BIGINT NOT NULL,
    created_at DATETIME2 DEFAULT GETDATE(),
    updated_at DATETIME2 DEFAULT GETDATE()
);

IF NOT EXISTS (SELECT * FROM sys.tables WHERE name = 'eohs_trainingattendance')
CREATE TABLE eohs_trainingattendance (
    id BIGINT IDENTITY(1,1) PRIMARY KEY,
    training_id BIGINT NOT NULL,
    employee_id BIGINT NOT NULL,
    attended_days INT DEFAULT 0,
    created_at DATETIME2 DEFAULT GETDATE(),
    updated_at DATETIME2 DEFAULT GETDATE()
);
