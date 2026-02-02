import React from "react";
import "../Styles/table.css";

const TrainingDetailsTable = ({ trainingData, trainingName }) => {
  if (!trainingData || trainingData.length === 0) {
    return (
      <div style={{ padding: "20px", textAlign: "center" }}>
        <h3>No schedule data available for {trainingName}</h3>
      </div>
    );
  }

  // Get column headers from the first item
  const columnHeaders = Object.keys(trainingData[0]);
  
  // Add action columns
  const allHeaders = [...columnHeaders, "Content", "Attendance", "Feedback"];

  return (
    <div style={{ margin: "20px 0" }}>
      <h3 style={{ marginBottom: "15px", color: "#223343" }}>{trainingName}</h3>
      <div className="needbot">
        <table className="tabl" id="wfull">
          <thead>
            <tr style={{ backgroundColor: "#223343" }}>
              {allHeaders.map((header) => (
                <th key={header} style={{ color: "white", padding: "10px" }}>
                  {header.toUpperCase()}
                </th>
              ))}
            </tr>
          </thead>
          <tbody style={{ backgroundColor: "white" }}>
            {trainingData.map((item, index) => (
              <tr key={item.id || index} style={{ 
                backgroundColor: index % 2 === 0 ? "#f8f9fa" : "white" 
              }}>
                {columnHeaders.map((header) => (
                  <td key={header} style={{ padding: "8px" }}>
                    {item[header]}
                  </td>
                ))}
                <td style={{ padding: "8px" }}>
                  <a 
                    target="_blank" 
                    href={`http://${window.location.hostname}:8001/uploads/${item.id}f@jContent.pdf`}
                    style={{ color: "#007bff", textDecoration: "none" }}
                  >
                    Click Me
                  </a>
                </td>
                <td style={{ padding: "8px" }}>
                  <a 
                    target="_blank" 
                    href={`http://${window.location.hostname}:8001/uploads/${item.id}f@jAttendence.pdf`}
                    style={{ color: "#007bff", textDecoration: "none" }}
                  >
                    Click Me
                  </a>
                </td>
                <td style={{ padding: "8px" }}>
                  <a 
                    target="_blank" 
                    href={`http://${window.location.hostname}:8001/uploads/${item.id}f@jFeedback.pdf`}
                    style={{ color: "#007bff", textDecoration: "none" }}
                  >
                    Click Me
                  </a>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default TrainingDetailsTable;
