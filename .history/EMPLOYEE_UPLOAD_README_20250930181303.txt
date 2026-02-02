================================================================================
              EMPLOYEE EXCEL UPLOAD - QUICK START GUIDE
================================================================================

📁 SAMPLE FILE: employee_sample.xlsx

This sample Excel file demonstrates the correct format for bulk employee uploads.

================================================================================
EXCEL FILE FORMAT
================================================================================

Your Excel file MUST have these 4 columns in the first row (header):

1. emp_id      - Employee ID (e.g., EMP001, E12345)
2. name        - Full employee name
3. department  - Department name
4. designation - Job designation/title

Example:
┌───────────┬──────────────────┬─────────────────────┬───────────────────────┐
│ emp_id    │ name             │ department          │ designation           │
├───────────┼──────────────────┼─────────────────────┼───────────────────────┤
│ EMP001    │ John Doe         │ Safety Department   │ Safety Manager        │
│ EMP002    │ Jane Smith       │ Quality Department  │ Quality Inspector     │
│ EMP003    │ Bob Johnson      │ Production Dept     │ Production Lead       │
└───────────┴──────────────────┴─────────────────────┴───────────────────────┘

================================================================================
HOW TO USE
================================================================================

1. Open the Employee Data Entry page:
   - For EOHS employees: Select "EOHS" from the system toggle
   - For IATF employees: Select "IATF" from the system toggle

2. Navigate to the "Employee" section

3. Click "Choose File" under "Upload Excel File"

4. Select your Excel file (must be .xlsx or .xls format)

5. Click "Upload Excel" button

6. Wait for the success message showing:
   - Number of employees added
   - Any errors (if applicable)
   - New departments created (if any)
   - New designations created (if any)

================================================================================
✨ AUTO-CREATE FEATURE
================================================================================

🎯 NEW! Departments and designations are created AUTOMATICALLY!

If your Excel file contains departments or designations that don't exist in the
system, they will be created automatically in the correct system (EOHS/IATF).

Example:
- If "HR Department" doesn't exist, it will be created
- If "System Administrator" designation doesn't exist, it will be created
- All new entries are linked to the correct system (EOHS or IATF)

================================================================================
SYSTEM-SPECIFIC UPLOAD
================================================================================

⚠️ IMPORTANT: Employees are uploaded to the CURRENTLY SELECTED system!

• If you're on EOHS Data Entry page → Employees go to EOHS database
• If you're on IATF Data Entry page → Employees go to IATF database

Make sure you're on the correct system page before uploading!

================================================================================
COMMON ISSUES & SOLUTIONS
================================================================================

❌ Error: "Row X: Cannot read properties of undefined"
   → Check that the row has all 4 columns filled

❌ Error: "Failed to create department/designation"
   → Check database connection
   → Make sure you have proper permissions

❌ "File loaded: 0 rows found"
   → Check that your Excel has a header row
   → Make sure the file has data rows below the header

❌ "Error Data missing"
   → Ensure emp_id and name are not empty
   → All 4 columns must have values

================================================================================
SAMPLE DATA INCLUDED
================================================================================

The employee_sample.xlsx file includes 5 sample employees:

1. John Doe (Safety Department - Safety Manager)
2. Jane Smith (Quality Department - Quality Inspector)
3. Bob Johnson (Production Department - Production Lead)
4. Alice Williams (HR Department - HR Executive)
5. Charlie Brown (IT Department - System Administrator)

You can modify this file or create your own following the same format.

================================================================================
TIPS FOR BEST RESULTS
================================================================================

✓ Keep column names exactly as specified (case-sensitive)
✓ Use the first sheet in your Excel workbook
✓ Don't leave empty rows in the middle of your data
✓ Department and designation names will be trimmed (spaces removed)
✓ Matching is case-insensitive (HR = hr = Hr)
✓ You can upload the same file multiple times safely

================================================================================
GENERATING YOUR OWN SAMPLE FILE
================================================================================

To create a new sample file with your own data:

1. Run: node create_sample_excel.js
2. Edit the data array in the script
3. The new employee_sample.xlsx will be generated

================================================================================
SUPPORT
================================================================================

For issues or questions, check:
- employee_template.xlsx_instructions.txt (detailed technical guide)
- Backend logs: pm2 logs
- Frontend console: Browser Developer Tools (F12)

================================================================================
