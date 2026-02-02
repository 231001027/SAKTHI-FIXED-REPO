@echo off
echo Creating EOHS Database Tables...

set PGPASSWORD=root
set PATH=%PATH%;C:\Program Files\PostgreSQL\17\bin

echo Creating eohs_department table...
psql -Upostgres -d sakthi_project_db2 -c "CREATE TABLE IF NOT EXISTS eohs_department (id SERIAL PRIMARY KEY, name VARCHAR(100) NOT NULL UNIQUE, head VARCHAR(100), created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP, updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP);"

echo Creating eohs_designation table...
psql -Upostgres -d sakthi_project_db2 -c "CREATE TABLE IF NOT EXISTS eohs_designation (id SERIAL PRIMARY KEY, name VARCHAR(100) NOT NULL UNIQUE, created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP, updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP);"

echo Creating eohs_employee table...
psql -Upostgres -d sakthi_project_db2 -c "CREATE TABLE IF NOT EXISTS eohs_employee (id SERIAL PRIMARY KEY, name VARCHAR(100) NOT NULL, designation_id INTEGER REFERENCES eohs_designation(id), department_id INTEGER REFERENCES eohs_department(id), created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP, updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP);"

echo Creating eohs_trainingtype table...
psql -Upostgres -d sakthi_project_db2 -c "CREATE TABLE IF NOT EXISTS eohs_trainingtype (id SERIAL PRIMARY KEY, name VARCHAR(100) NOT NULL UNIQUE, description TEXT, type CHAR(3) DEFAULT 'eoh' NOT NULL, created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP, updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP);"

echo Creating eohs_trainingtype_department table...
psql -Upostgres -d sakthi_project_db2 -c "CREATE TABLE IF NOT EXISTS eohs_trainingtype_department (id SERIAL PRIMARY KEY, trainingtype_id INTEGER REFERENCES eohs_trainingtype(id) ON DELETE CASCADE, department_id INTEGER REFERENCES eohs_department(id) ON DELETE CASCADE, created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP, updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP, UNIQUE(trainingtype_id, department_id));"

echo Creating eohs_trainer table...
psql -Upostgres -d sakthi_project_db2 -c "CREATE TABLE IF NOT EXISTS eohs_trainer (id SERIAL PRIMARY KEY, name VARCHAR(100) NOT NULL, expertise VARCHAR(200), designation_id INTEGER REFERENCES eohs_designation(id), category VARCHAR(50), created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP, updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP);"

echo Creating eohs_trainingschedule table...
psql -Upostgres -d sakthi_project_db2 -c "CREATE TABLE IF NOT EXISTS eohs_trainingschedule (id SERIAL PRIMARY KEY, name_id INTEGER REFERENCES eohs_trainingtype(id), trainer_id INTEGER REFERENCES eohs_trainer(id), from_date DATE NOT NULL, to_date DATE NOT NULL, duration INTEGER NOT NULL, venue VARCHAR(200), created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP, updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP);"

echo Creating eohs_trainingnomination table...
psql -Upostgres -d sakthi_project_db2 -c "CREATE TABLE IF NOT EXISTS eohs_trainingnomination (id SERIAL PRIMARY KEY, training_id INTEGER REFERENCES eohs_trainingschedule(id) ON DELETE CASCADE, employee_id INTEGER REFERENCES eohs_employee(id) ON DELETE CASCADE, created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP, updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP, UNIQUE(training_id, employee_id));"

echo Creating eohs_trainingattendance table...
psql -Upostgres -d sakthi_project_db2 -c "CREATE TABLE IF NOT EXISTS eohs_trainingattendance (id SERIAL PRIMARY KEY, training_id INTEGER REFERENCES eohs_trainingschedule(id) ON DELETE CASCADE, employee_id INTEGER REFERENCES eohs_employee(id) ON DELETE CASCADE, attended_days INTEGER DEFAULT 0, created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP, updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP, UNIQUE(training_id, employee_id));"

echo.
echo Inserting sample EOHS data...

echo Inserting departments...
psql -Upostgres -d sakthi_project_db2 -c "INSERT INTO eohs_department (name, head) VALUES ('Safety Department', 'John Safety'), ('Environmental Department', 'Jane Green'), ('Health Department', 'Dr. Mike Health'), ('Compliance Department', 'Sarah Compliance') ON CONFLICT (name) DO NOTHING;"

echo Inserting designations...
psql -Upostgres -d sakthi_project_db2 -c "INSERT INTO eohs_designation (name) VALUES ('Safety Manager'), ('Environmental Engineer'), ('Health Officer'), ('Compliance Officer'), ('Safety Inspector'), ('Environmental Specialist'), ('Health Specialist'), ('Training Coordinator') ON CONFLICT (name) DO NOTHING;"

echo Inserting employees...
psql -Upostgres -d sakthi_project_db2 -c "INSERT INTO eohs_employee (name, designation_id, department_id) VALUES ('Alice Johnson', 1, 1), ('Bob Wilson', 2, 2), ('Carol Davis', 3, 3), ('David Brown', 4, 4), ('Eva Martinez', 5, 1), ('Frank Lee', 6, 2), ('Grace Taylor', 7, 3), ('Henry Clark', 8, 4) ON CONFLICT DO NOTHING;"

echo Inserting training types...
psql -Upostgres -d sakthi_project_db2 -c "INSERT INTO eohs_trainingtype (name, description, type) VALUES ('Fire Safety Training', 'Comprehensive fire safety and emergency response training', 'eoh'), ('Environmental Awareness', 'Environmental protection and sustainability training', 'eoh'), ('Occupational Health', 'Workplace health and safety protocols', 'eoh'), ('Emergency Response', 'Emergency preparedness and response procedures', 'eoh'), ('Chemical Safety', 'Safe handling and storage of chemicals', 'eoh'), ('Personal Protective Equipment', 'Proper use and maintenance of PPE', 'eoh'), ('Environmental Compliance', 'Regulatory compliance and reporting requirements', 'eoh'), ('Health Monitoring', 'Employee health monitoring and assessment', 'eoh') ON CONFLICT (name) DO NOTHING;"

echo Inserting trainers...
psql -Upostgres -d sakthi_project_db2 -c "INSERT INTO eohs_trainer (name, expertise, designation_id, category) VALUES ('Safety Expert Smith', 'Fire Safety, Emergency Response', 1, 'External'), ('Environmental Guru Green', 'Environmental Compliance, Sustainability', 2, 'Internal'), ('Health Specialist Dr. White', 'Occupational Health, Medical', 3, 'Medical'), ('Compliance Master Legal', 'Regulatory Compliance, Legal', 4, 'Legal') ON CONFLICT DO NOTHING;"

echo.
echo EOHS Database Tables Created Successfully!
echo.
pause
