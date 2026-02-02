import os
import re

# Directory containing the panel files
panel_dir = r"C:\Users\vigne\Desktop\college projects\sakthi new\sakthi-trial-error\frontend\src\Components\Panel\DataEntryPanels"

# Panel files to update (excluding DepartmentPanel.js and TrainingPanel.js which are already updated)
panel_files = [
    "EmployeePanel.js",
    "DesignationPanel.js", 
    "TrainerPanel.js",
    "SchedulePanel.js",
    "NominationPanel.js",
    "AttendancePanel.js"
]

def update_panel_file(file_path):
    """Update a panel file to add apiPrefix to all FormContainer components"""
    with open(file_path, 'r', encoding='utf-8') as f:
        content = f.read()
    
    # Pattern to match FormContainer with action but without apiPrefix
    pattern = r'(<FormContainer\s+[^>]*action="[^"]*"[^>]*?)(\s+[^>]*>)'
    
    def replace_form_container(match):
        before_closing = match.group(1)
        after_closing = match.group(2)
        
        # Check if apiPrefix is already present
        if 'apiPrefix=' in before_closing:
            return match.group(0)  # No change needed
        
        # Add apiPrefix before the closing >
        return before_closing + ' apiPrefix={props.apiPrefix}' + after_closing
    
    updated_content = re.sub(pattern, replace_form_container, content)
    
    # Write back the updated content
    with open(file_path, 'w', encoding='utf-8') as f:
        f.write(updated_content)
    
    print(f"Updated {file_path}")

# Update each panel file
for panel_file in panel_files:
    file_path = os.path.join(panel_dir, panel_file)
    if os.path.exists(file_path):
        update_panel_file(file_path)
    else:
        print(f"File not found: {file_path}")

print("All panel files updated successfully!")
