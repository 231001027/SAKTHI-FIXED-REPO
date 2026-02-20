import React, { useState } from "react";
import ReactDOM from "react-dom";
import axios from "axios";
import * as XLSX from "xlsx";
import { API_BASE_URL } from "../../../config";

// Canonical keys and allowed Excel header variants (case/spacing insensitive)
const EMPLOYEE_EXCEL_COLUMNS = {
  emp_id: ["emp_id", "employee_id", "employee id", "emp id"],
  name: ["name", "employee name", "employeename"],
  department: ["department", "dept", "department name"],
  designation: ["designation", "designation name", "title", "role"],
};

function normalizeHeaderStr(h) {
  if (h == null) return "";
  return String(h)
    .trim()
    .toLowerCase()
    .replace(/\s+/g, "_");
}

/** Build row object with canonical keys from Excel row and header mapping */
function parseRowToCanonical(row, headerIndexToCanonical) {
  const rowData = { emp_id: null, name: null, department: null, designation: null };
  Object.keys(headerIndexToCanonical).forEach((index) => {
    const canonKey = headerIndexToCanonical[index];
    const raw = row[parseInt(index, 10)];
    const value =
      raw === undefined || raw === null || raw === ""
        ? null
        : typeof raw === "number"
          ? String(raw)
          : String(raw).trim();
    rowData[canonKey] = value || null;
  });
  return rowData;
}

const FileInput = (props) => {
  const [data, setData] = useState([]);
  const [uploadStatus, setUploadStatus] = useState("");
  const [uploadProgress, setUploadProgress] = useState({ current: 0, total: 0, isUploading: false });

  const handleFileUpload = (event) => {
    const file = event.target.files[0];
    if (!file) return;
    const reader = new FileReader();

    reader.onload = (e) => {
      try {
        const binaryStr = e.target.result;
        const workbook = XLSX.read(binaryStr, { type: "binary" });
        const sheetName = workbook.SheetNames[0];
        const sheet = workbook.Sheets[sheetName];
        const sheetData = XLSX.utils.sheet_to_json(sheet, { header: 1 });
        const headers = sheetData[0] || [];
        const rows = sheetData.slice(1);

        // Map each column index to canonical key (emp_id, name, department, designation)
        const headerIndexToCanonical = {};
        headers.forEach((header, index) => {
          const normalized = normalizeHeaderStr(header);
          for (const [canonKey, aliases] of Object.entries(EMPLOYEE_EXCEL_COLUMNS)) {
            const match = aliases.some((a) => normalizeHeaderStr(a) === normalized);
            if (match) {
              headerIndexToCanonical[index] = canonKey;
              break;
            }
          }
        });

        const jsonData = rows.map((row) => parseRowToCanonical(row, headerIndexToCanonical));
        setData(jsonData);
      } catch (err) {
        console.error("Excel read error:", err);
        setData([]);
        setUploadStatus(`Could not read Excel: ${err.message}`);
      }
    };

    reader.readAsArrayBuffer(file);
  };

  const handleSendData = async () => {
    const validRows = data.filter((r) => r.emp_id && r.name);
    const total = Math.max(validRows.length, 1);
    setUploadProgress({ current: 0, total, isUploading: true });
    setUploadStatus(`Starting upload... 0 of ${total} rows`);
    await new Promise((r) => requestAnimationFrame(r));
    await new Promise((r) => setTimeout(r, 150));
    let successCount = 0;
    let errorCount = 0;
    let errors = [];
    let newDepartments = [];
    let newDesignations = [];

    // Safe lists for current system (EOHS or IATF) – avoid undefined when filtering
    const departments = Array.isArray(props.department) ? props.department : [];
    const designations = Array.isArray(props.designation) ? props.designation : [];
    const apiPrefix = props.apiPrefix || "/eohs";
    const isIATF = apiPrefix.includes("iatf");

    try {
      let processedCount = 0;
      for (let i = 0; i < data.length; i++) {
        const row = data[i];

        try {
          if (!row.emp_id || !row.name) {
            continue;
          }
          processedCount++;

          let dat = { emp_id: row.emp_id, name: row.name };

          // Find or create department
          const deptName = row.department ? String(row.department).trim() : "";
          let departmentMatch = departments.filter((ele) => {
            return (
              ele.name &&
              deptName &&
              ele.name.toLowerCase().trim() === deptName.toLowerCase()
            );
          });

          if (departmentMatch.length === 0 && deptName) {
            await axios.post(`${API_BASE_URL}${apiPrefix}/addDept`, {
              name: deptName,
              head: "Auto-created from Excel",
            });
            await new Promise((resolve) => setTimeout(resolve, 300));
            const freshDataResponse = await axios.get(`${API_BASE_URL}${apiPrefix}?t=${Date.now()}`);
            const freshDepartments = freshDataResponse.data.department || [];
            departmentMatch = freshDepartments.filter((ele) => {
              return (
                ele.name && ele.name.toLowerCase().trim() === deptName.toLowerCase()
              );
            });
            if (departmentMatch.length === 0) {
              throw new Error(`Failed to create department "${deptName}"`);
            }
            newDepartments.push(deptName);
          }
          if (departmentMatch.length === 0) {
            throw new Error(`Missing or invalid department for row (emp_id: ${row.emp_id})`);
          }
          dat.department_id = departmentMatch[0].id;

          const desigName = row.designation ? String(row.designation).trim() : "";
          let designationMatch = designations.filter((ele) => {
            return (
              ele.name &&
              desigName &&
              ele.name.toLowerCase().trim() === desigName.toLowerCase()
            );
          });
          
          if (designationMatch.length === 0 && desigName) {
            try {
              await axios.post(`${API_BASE_URL}${apiPrefix}/addDsgn`, {
                name: desigName,
              });
              await new Promise((resolve) => setTimeout(resolve, 300));
              const freshDataResponse = await axios.get(`${API_BASE_URL}${apiPrefix}?t=${Date.now()}`);
              const freshDesignations = freshDataResponse.data.designation || [];
              designationMatch = freshDesignations.filter((ele) => {
                return (
                  ele.name && ele.name.toLowerCase().trim() === desigName.toLowerCase()
                );
              });
              if (designationMatch.length > 0) newDesignations.push(desigName);
            } catch (designationError) {
              await new Promise((resolve) => setTimeout(resolve, 300));
              const freshDataResponse = await axios.get(`${API_BASE_URL}${apiPrefix}?t=${Date.now()}`);
              const freshDesignations = freshDataResponse.data.designation || [];
              designationMatch = freshDesignations.filter((ele) => {
                return (
                  ele.name && ele.name.toLowerCase().trim() === desigName.toLowerCase()
                );
              });
              if (designationMatch.length === 0) {
                throw new Error(
                  `Failed to create or find designation "${desigName}": ${designationError.message}`
                );
              }
            }
          }
          if (designationMatch.length === 0) {
            throw new Error(`Missing or invalid designation for row (emp_id: ${row.emp_id})`);
          }
          dat.designation_id = designationMatch[0].id;

          // Payload must match backend: emp_id, name (strings), department_id, designation_id (numbers)
          const payload = {
            emp_id: String(dat.emp_id).trim(),
            name: String(dat.name).trim(),
            department_id: Number(dat.department_id),
            designation_id: Number(dat.designation_id),
          };
          if (!payload.emp_id || !payload.name) {
            throw new Error("emp_id and name cannot be empty");
          }
          if (Number.isNaN(payload.department_id) || Number.isNaN(payload.designation_id)) {
            throw new Error("Invalid department or designation id");
          }

          const addResp = await axios.post(
            `${API_BASE_URL}${apiPrefix}/addEmployee`,
            payload,
            { validateStatus: () => true }
          );
          if (addResp.status !== 200) {
            const msg = addResp.data?.message || addResp.statusText || `HTTP ${addResp.status}`;
            throw new Error(msg);
          }
          successCount++;
          setUploadProgress((p) => ({ ...p, current: processedCount }));
          setUploadStatus(`Processing... ${processedCount} of ${total} rows (${successCount} successful)`);
        } catch (rowError) {
          errorCount++;
          const message =
            rowError.response?.data?.message ||
            rowError.message ||
            String(rowError);
          errors.push(`Row ${i + 2} (${row.name || "Unknown"}): ${message}`);
          console.error(`Error processing row ${i + 2}:`, rowError);
          setUploadProgress((p) => ({ ...p, current: processedCount }));
          setUploadStatus(`Processing... ${processedCount} of ${total} rows (${successCount} ok, ${errorCount} failed)`);
        }
      }
      setUploadProgress((p) => ({ ...p, isUploading: false }));

      // Refresh list so uploaded employees appear (same as manual add)
      if (props.dataHandler && typeof props.dataHandler.updateData === "function") {
        await props.dataHandler.updateData();
        await new Promise((r) => setTimeout(r, 400));
        await props.dataHandler.updateData();
      }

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
      setUploadProgress((p) => ({ ...p, isUploading: false }));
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
        disabled={!data.length || uploadProgress.isUploading}
        style={{
          padding: "10px 20px",
          fontSize: "16px",
          cursor: data.length && !uploadProgress.isUploading ? "pointer" : "not-allowed",
          marginTop: "10px",
          opacity: uploadProgress.isUploading ? 0.7 : 1
        }}
      >
        {uploadProgress.isUploading ? "Uploading..." : "Upload Excel"}
      </button>
      {uploadProgress.isUploading &&
        ReactDOM.createPortal(
          <div
            style={{
              position: "fixed",
              top: 0,
              left: 0,
              right: 0,
              bottom: 0,
              zIndex: 9999,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              backgroundColor: "rgba(0,0,0,0.5)",
            }}
          >
            <div
              style={{
                padding: "24px 32px",
                backgroundColor: "#2a3f5f",
                borderRadius: "12px",
                border: "2px solid #4CAF50",
                minWidth: "360px",
                boxShadow: "0 4px 20px rgba(0,0,0,0.5)",
              }}
            >
              <div style={{ color: "#fff", fontSize: "16px", marginBottom: "12px", fontWeight: 600 }}>
                Uploading employees...
              </div>
              <div
                style={{
                  width: "100%",
                  height: "24px",
                  backgroundColor: "rgba(255,255,255,0.15)",
                  borderRadius: "12px",
                  overflow: "hidden",
                  marginBottom: "8px",
                }}
              >
                <div
                  style={{
                    width:
                      uploadProgress.total > 0
                        ? `${Math.min(100, (uploadProgress.current / uploadProgress.total) * 100)}%`
                        : "30%",
                    height: "100%",
                    backgroundColor: "#4CAF50",
                    transition: "width 0.3s ease",
                    borderRadius: "12px",
                  }}
                />
              </div>
              <div style={{ color: "#b0b0b0", fontSize: "14px" }}>
                {uploadProgress.total > 0
                  ? `${uploadProgress.current} / ${uploadProgress.total} rows`
                  : "Processing..."}
              </div>
            </div>
          </div>,
          document.body
        )}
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
