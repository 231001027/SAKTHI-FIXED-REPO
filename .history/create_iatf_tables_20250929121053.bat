@echo off
echo Creating IATF Database Tables...

set PGPASSWORD=root
set PATH=%PATH%;C:\Program Files\PostgreSQL\17\bin

echo Creating iatf_department table...
psql -Upostgres -d sakthi_project_db2 -c "CREATE TABLE IF NOT EXISTS iatf_department (id SERIAL PRIMARY KEY, name VARCHAR(100) NOT NULL UNIQUE, head VARCHAR(100), created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP, updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP);"

echo Creating iatf_designation table...
psql -Upostgres -d sakthi_project_db2 -c "CREATE TABLE IF NOT EXISTS iatf_designation (id SERIAL PRIMARY KEY, name VARCHAR(100) NOT NULL UNIQUE, created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP, updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP);"

echo Creating iatf_employee table...
psql -Upostgres -d sakthi_project_db2 -c "CREATE TABLE IF NOT EXISTS iatf_employee (id SERIAL PRIMARY KEY, name VARCHAR(100) NOT NULL, designation_id INTEGER REFERENCES iatf_designation(id), department_id INTEGER REFERENCES iatf_department(id), created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP, updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP);"

echo Creating iatf_trainingtype table...
psql -Upostgres -d sakthi_project_db2 -c "CREATE TABLE IF NOT EXISTS iatf_trainingtype (id SERIAL PRIMARY KEY, name VARCHAR(100) NOT NULL UNIQUE, description TEXT, type CHAR(3) DEFAULT 'iat' NOT NULL, created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP, updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP);"

echo Creating iatf_trainingtype_department table...
psql -Upostgres -d sakthi_project_db2 -c "CREATE TABLE IF NOT EXISTS iatf_trainingtype_department (id SERIAL PRIMARY KEY, trainingtype_id INTEGER REFERENCES iatf_trainingtype(id) ON DELETE CASCADE, department_id INTEGER REFERENCES iatf_department(id) ON DELETE CASCADE, created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP, updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP, UNIQUE(trainingtype_id, department_id));"

echo Creating iatf_trainer table...
psql -Upostgres -d sakthi_project_db2 -c "CREATE TABLE IF NOT EXISTS iatf_trainer (id SERIAL PRIMARY KEY, name VARCHAR(100) NOT NULL, expertise VARCHAR(200), designation_id INTEGER REFERENCES iatf_designation(id), category VARCHAR(50), created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP, updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP);"

echo Creating iatf_trainingschedule table...
psql -Upostgres -d sakthi_project_db2 -c "CREATE TABLE IF NOT EXISTS iatf_trainingschedule (id SERIAL PRIMARY KEY, name_id INTEGER REFERENCES iatf_trainingtype(id), trainer_id INTEGER REFERENCES iatf_trainer(id), from_date DATE NOT NULL, to_date DATE NOT NULL, duration INTEGER NOT NULL, venue VARCHAR(200), created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP, updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP);"

echo Creating iatf_trainingnomination table...
psql -Upostgres -d sakthi_project_db2 -c "CREATE TABLE IF NOT EXISTS iatf_trainingnomination (id SERIAL PRIMARY KEY, training_id INTEGER REFERENCES iatf_trainingschedule(id) ON DELETE CASCADE, employee_id INTEGER REFERENCES iatf_employee(id) ON DELETE CASCADE, created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP, updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP, UNIQUE(training_id, employee_id));"

echo Creating iatf_trainingattendance table...
psql -Upostgres -d sakthi_project_db2 -c "CREATE TABLE IF NOT EXISTS iatf_trainingattendance (id SERIAL PRIMARY KEY, training_id INTEGER REFERENCES iatf_trainingschedule(id) ON DELETE CASCADE, employee_id INTEGER REFERENCES iatf_employee(id) ON DELETE CASCADE, attended_days INTEGER DEFAULT 0, created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP, updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP, UNIQUE(training_id, employee_id));"

echo.
echo Inserting sample IATF data...

echo Inserting departments...
psql -Upostgres -d sakthi_project_db2 -c "INSERT INTO iatf_department (name, head) VALUES ('Quality Assurance', 'John Quality'), ('Production', 'Jane Production'), ('Engineering', 'Dr. Mike Engineering'), ('Management', 'Sarah Management') ON CONFLICT (name) DO NOTHING;"

echo Inserting designations...
psql -Upostgres -d sakthi_project_db2 -c "INSERT INTO iatf_designation (name) VALUES ('Quality Manager'), ('Production Engineer'), ('Process Engineer'), ('Management Representative'), ('Quality Inspector'), ('Production Supervisor'), ('Quality Analyst'), ('Training Coordinator') ON CONFLICT (name) DO NOTHING;"

echo Inserting employees...
psql -Upostgres -d sakthi_project_db2 -c "INSERT INTO iatf_employee (name, designation_id, department_id) VALUES ('Alice Johnson', 1, 1), ('Bob Wilson', 2, 2), ('Carol Davis', 3, 3), ('David Brown', 4, 4), ('Eva Martinez', 5, 1), ('Frank Lee', 6, 2), ('Grace Taylor', 7, 3), ('Henry Clark', 8, 4) ON CONFLICT DO NOTHING;"

echo Inserting training types...
psql -Upostgres -d sakthi_project_db2 -c "INSERT INTO iatf_trainingtype (name, description, type) VALUES ('IATF 16949 Awareness', 'IATF 16949 standard awareness and requirements', 'iat'), ('Quality Management System', 'QMS implementation and maintenance', 'iat'), ('Process Approach', 'Process-based thinking and methodology', 'iat'), ('Risk Management', 'Risk identification and mitigation strategies', 'iat'), ('Internal Auditing', 'Internal audit planning and execution', 'iat'), ('Corrective Action', 'Non-conformity handling and corrective actions', 'iat'), ('Management Review', 'Management review process and requirements', 'iat'), ('Customer Satisfaction', 'Customer focus and satisfaction measurement', 'iat') ON CONFLICT (name) DO NOTHING;"

echo Inserting trainers...
psql -Upostgres -d sakthi_project_db2 -c "INSERT INTO iatf_trainer (name, expertise, designation_id, category) VALUES ('IATF Expert Smith', 'IATF 16949, Quality Systems', 1, 'External'), ('Quality Guru Green', 'QMS, Process Improvement', 2, 'Internal'), ('Audit Specialist Dr. White', 'Internal Auditing, Risk Management', 3, 'Certified'), ('Management Expert Legal', 'Leadership, Management Review', 4, 'Management') ON CONFLICT DO NOTHING;"

echo.
echo IATF Database Tables Created Successfully!
echo.
pause
