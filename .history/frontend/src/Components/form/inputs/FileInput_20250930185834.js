import React, { useState } from "react";
import axios from "axios";
import * as XLSX from "xlsx";

const FileInput = (props) => {
  const [data, setData] = useState([]);
  const [uploadStatus, setUploadStatus] = useState("");

  const handleFileUpload = (event) => {
    const file = event.target.files[0];
    const reader = new FileReader();

    reader.onload = (e) => {
      const binaryStr = e.target.result;
      const workbook = XLSX.read(binaryStr, { type: "binary" });

      // Assuming you want the first sheet
      const sheetName = workbook.SheetNames[0];
      const sheet = workbook.Sheets[sheetName];

      // Convert sheet to JSON without headers
      const sheetData = XLSX.utils.sheet_to_json(sheet, { header: 1 }); // `header: 1` gets all rows as arrays
      const headers = sheetData[0]; // First row as headers
      const rows = sheetData.slice(1); // Data rows without headers
      // Convert rows into JSON objects
      const jsonData = rows.map((row) => {
        const rowData = {};
        headers.forEach((header, index) => {
          rowData[header] = row[index] || null; // Assign data to header keys, defaulting to null
        });
        return rowData;
      });

      setData(jsonData);
    };

    reader.readAsArrayBuffer(file);
  };

  const handleSendData = async () => {
    setUploadStatus("Sending...");
    let successCount = 0;
    let errorCount = 0;
    let errors = [];
    let newDepartments = [];
    let newDesignations = [];

    try {
      // Send each row individually
      for (let i = 0; i < data.length; i++) {
        const row = data[i];
        
        try {
          // Skip empty rows
          if (!row["emp_id"] || !row["name"]) {
            console.log(`Row ${i + 2}: Skipping empty row`);
            continue;
          }

          let dat = {};
          dat["emp_id"] = row["emp_id"];
          dat["name"] = row["name"];
          
          // Find or create department
          let departmentMatch = props.department.filter((ele) => {
            return ele.name && row["department"] && 
                   ele.name.toLowerCase().trim() === row["department"].toLowerCase().trim();
          });
          
          if (departmentMatch.length === 0) {
            // Department doesn't exist - create it
            console.log(`Creating new department: ${row["department"]}`);
            
            // Determine system type from apiPrefix
            let systemType = 'EOHS'; // default
            if (props.apiPrefix && props.apiPrefix.includes('iatf')) {
              systemType = 'IATF';
            }
            
            const newDeptResponse = await axios.post(
              "http://" + window.location.hostname + ":8001/addDept",
              { 
                name: row["department"],
                head: "Auto-created from Excel",
                system_type: systemType
              }
            );
            
            // Refresh department list and get fresh data
            await props.dataHandler.updateData();
            
            // Wait a moment for the update to complete
            await new Promise(resolve => setTimeout(resolve, 500));
            
            // Fetch fresh data from the backend
            const freshDataResponse = await axios.get(
              "http://" + window.location.hostname + ":8001" + (props.apiPrefix || "/eohs")
            );
            const freshDepartments = freshDataResponse.data.department || [];
            
            // Find the newly created department in fresh data
            departmentMatch = freshDepartments.filter((ele) => {
              return ele.name && row["department"] && 
                     ele.name.toLowerCase().trim() === row["department"].toLowerCase().trim();
            });
            
            if (departmentMatch.length === 0) {
              throw new Error(`Failed to create department "${row["department"]}"`);
            }
            
            newDepartments.push(row["department"]);
          }
          dat["department_id"] = departmentMatch[0].id;
          
          // Find or create designation
          let designationMatch = props.designation.filter((ele) => {
            return ele.name && row["designation"] && 
                   ele.name.toLowerCase().trim() === row["designation"].toLowerCase().trim();
          });
          
          if (designationMatch.length === 0) {
            // Designation doesn't exist - create it
            console.log(`Creating new designation: ${row["designation"]}`);
            try {
              const newDesigResponse = await axios.post(
                "http://" + window.location.hostname + ":8001" + (props.apiPrefix || "/eohs") + "/addDsgn",
                { name: row["designation"] }
              );
              
              // Refresh designation list and get fresh data
              await props.dataHandler.updateData();
              await new Promise(resolve => setTimeout(resolve, 500));
              
              // Fetch fresh data from the backend
              const freshDataResponse = await axios.get(
                "http://" + window.location.hostname + ":8001" + (props.apiPrefix || "/eohs")
              );
              const freshDesignations = freshDataResponse.data.designation || [];
              
              // Re-check designation match with fresh data
              designationMatch = freshDesignations.filter((ele) => {
                return ele.name && row["designation"] && 
                       ele.name.toLowerCase().trim() === row["designation"].toLowerCase().trim();
              });
              
              if (designationMatch.length > 0) {
                newDesignations.push(row["designation"]);
              }
            } catch (designationError) {
              // If designation creation fails (e.g., duplicate), try to find it again
              console.log(`Designation "${row["designation"]}" might already exist, searching again...`);
              await props.dataHandler.updateData();
              await new Promise(resolve => setTimeout(resolve, 500));
              
              // Fetch fresh data
              const freshDataResponse = await axios.get(
                "http://" + window.location.hostname + ":8001" + (props.apiPrefix || "/eohs")
              );
              const freshDesignations = freshDataResponse.data.designation || [];
              
              designationMatch = freshDesignations.filter((ele) => {
                return ele.name && row["designation"] && 
                       ele.name.toLowerCase().trim() === row["designation"].toLowerCase().trim();
              });
              
              if (designationMatch.length === 0) {
                throw new Error(`Failed to create or find designation "${row["designation"]}": ${designationError.message}`);
              }
              
              console.log(`Found existing designation: ${row["designation"]}`);
            }
            
            // Find the designation (either newly created or existing) - fetch fresh data to be sure
            if (designationMatch.length === 0) {
              const freshDataResponse = await axios.get(
                "http://" + window.location.hostname + ":8001" + (props.apiPrefix || "/eohs")
              );
              const freshDesignations = freshDataResponse.data.designation || [];
              
              designationMatch = freshDesignations.filter((ele) => {
                return ele.name && row["designation"] && 
                       ele.name.toLowerCase().trim() === row["designation"].toLowerCase().trim();
              });
            }
            
            if (designationMatch.length === 0) {
              throw new Error(`Failed to locate designation "${row["designation"]}"`);
            }
          }
          dat["designation_id"] = designationMatch[0].id;
          
          console.log(`Row ${i + 2}:`, dat);
          
          await axios.post(
            "http://" + window.location.hostname + ":8001" + (props.apiPrefix || "/eohs") + "/addEmployee",
            dat
          );
          successCount++;
        } catch (rowError) {
          errorCount++;
          errors.push(`Row ${i + 2} (${row["name"] || 'Unknown'}): ${rowError.message}`);
          console.error(`Error processing row ${i + 2}:`, rowError);
        }
      }
      
      await props.dataHandler.updateData();
      
      let statusMessage = '';
      if (errorCount === 0) {
        statusMessage = `✓ All ${successCount} employees added successfully!`;
      } else {
        statusMessage = `Completed: ${successCount} successful, ${errorCount} failed.\n\nErrors:\n${errors.join('\n')}`;
      }
      
      // Add info about new departments/designations
      if (newDepartments.length > 0) {
        statusMessage += `\n\n✨ New Departments Created:\n- ${[...new Set(newDepartments)].join('\n- ')}`;
      }
      if (newDesignations.length > 0) {
        statusMessage += `\n\n✨ New Designations Created:\n- ${[...new Set(newDesignations)].join('\n- ')}`;
      }
      
      setUploadStatus(statusMessage);
      
      // Show browser alert for success
      if (errorCount === 0) {
        alert(`✓ SUCCESS!\n\n${successCount} employees added successfully!\n\nNew Departments: ${newDepartments.length}\nNew Designations: ${newDesignations.length}\n\nCheck the Reports page to see your data!`);
      } else {
        alert(`⚠ UPLOAD COMPLETED WITH ERRORS\n\nSuccessful: ${successCount}\nFailed: ${errorCount}\n\nCheck the status message below for details.`);
      }
    } catch (error) {
      setUploadStatus(`Error: ${error.message}`);
      alert(`❌ UPLOAD FAILED\n\n${error.message}\n\nPlease check the file format and try again.`);
    }
  };

  return (
    <div>
      <div style={{ color: "white", fontSize: "30px" }}>Upload Excel File</div>
      <div style={{ color: "white", fontSize: "20px" }}>
        must have the following columns : emp_id,name,department,designation
      </div>
      <div style={{ color: "lightgreen", fontSize: "15px" }}>
        ✨ Auto-Create: New departments and designations will be created automatically!
      </div>
      <div style={{ color: "red", fontSize: "15px" }}>
        Clicking "Upload Excel" is enough to add Data
      </div>
      <input 
        type="file" 
        accept=".xlsx, .xls" 
        onChange={handleFileUpload}
        style={{ marginTop: "10px", marginBottom: "10px" }}
      />
      {data.length > 0 && (
        <div style={{ color: "lightgreen", fontSize: "14px" }}>
          ✓ File loaded: {data.length} rows found
        </div>
      )}
      <button 
        onClick={handleSendData} 
        disabled={!data.length}
        style={{
          padding: "10px 20px",
          fontSize: "16px",
          cursor: data.length ? "pointer" : "not-allowed",
          marginTop: "10px"
        }}
      >
        Upload Excel
      </button>
      {uploadStatus && (
        <pre style={{ 
          color: uploadStatus.includes('✓') ? "lightgreen" : 
                 uploadStatus.includes('failed') ? "orange" : "white",
          fontSize: "14px",
          whiteSpace: "pre-wrap",
          marginTop: "10px",
          padding: "10px",
          backgroundColor: "rgba(0,0,0,0.3)",
          borderRadius: "5px",
          maxHeight: "200px",
          overflow: "auto"
        }}>
          {uploadStatus}
        </pre>
      )}
      <br></br>
    </div>
  );
};
FileInput.displayName = "FileInput";
export default FileInput;
