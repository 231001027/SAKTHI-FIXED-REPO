@echo off
echo Updating schedule tables to include tp_code field...

echo.
echo Running EOHS migration...
psql -h localhost -U postgres -d sakthi -f db/add_tp_code_to_eohs.sql

echo.
echo Running IATF migration...
psql -h localhost -U postgres -d sakthi -f db/add_tp_code_to_iatf.sql

echo.
echo Migration completed!
pause
