# Employee Excel Upload – Format

Use this format when uploading employees via **Add Data → Employee → Upload Excel File**.

## Required columns (first row = headers)

| Column       | Description        | Example    |
|-------------|--------------------|------------|
| **emp_id**  | Employee ID        | EMP001     |
| **name**    | Full name          | John Doe   |
| **department**  | Department name | HR         |
| **designation** | Job title/role   | Manager    |

Column names must match exactly (case-sensitive): `emp_id`, `name`, `department`, `designation`.

## Example Excel layout

```
emp_id   | name        | department | designation
---------|-------------|------------|-------------
EMP001   | John Doe    | HR         | Manager
EMP002   | Jane Smith  | IT         | Developer
EMP003   | Bob Johnson | Safety     | Safety Officer
```

## File requirements

- **Format:** `.xlsx` or `.xls`
- **First row:** Headers (`emp_id`, `name`, `department`, `designation`)
- **Data:** One employee per row; rows with missing `emp_id` or `name` are skipped

## Behaviour

- **Departments & designations:** If a department or designation does not exist, it is created automatically. Matching is case-insensitive and trims spaces.
- **Empty rows:** Skipped.
- **Duplicate names:** Handled by the app (existing departments/designations are reused).

## Quick template (copy to Excel)

| emp_id | name       | department | designation |
|--------|------------|------------|-------------|
| E001   | Employee 1 | Production | Operator    |
| E002   | Employee 2 | Quality    | Inspector   |
| E003   | Employee 3 | Safety     | Officer     |

Save as `.xlsx` and upload via the app.
