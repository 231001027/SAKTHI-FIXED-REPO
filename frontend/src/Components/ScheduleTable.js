import React from "react";
import "../Styles/table.css";
import { API_BASE_URL } from "../config";
const ScheduleTable = (props) => {
  let clone = (data) => {
    return JSON.parse(JSON.stringify(data));
  };

  let data = [];
  props.data.map((element) => {
    let cl = clone(element);
    delete cl.created_at;
    cl.from_date = cl.from_date && cl.from_date.slice ? cl.from_date.slice(0, 10) : cl.from_date;
    cl.to_date = cl.to_date && cl.to_date.slice ? cl.to_date.slice(0, 10) : cl.to_date;
    delete cl.name_id;
    delete cl.trainer_id;
    delete cl.updated_at;
    if (cl.System !== undefined && cl.system === undefined) cl.system = cl.System;
    delete cl.System; // ensure only lowercase system is used for display
    data.push(cl);
  });

  // Already sorted by ScheduleView (system then date); keep stable order
  const hasSystem = data.length && data[0].hasOwnProperty('system');
  if (hasSystem) {
    data.sort((a, b) => {
      const order = { IATF: 0, EOHS: 1 };
      const sysA = order[a.system] ?? 0;
      const sysB = order[b.system] ?? 0;
      if (sysA !== sysB) return sysA - sysB;
      return new Date(b.from_date || 0) - new Date(a.from_date || 0);
    });
  } else {
    data.sort((a, b) => new Date(b.from_date || 0) - new Date(a.from_date || 0));
  }

  let columnHeaders;
  if (data.length == 0) {
    columnHeaders = ["No Data Available"];
  } else {
    columnHeaders = Object.keys(data[0]);
    // Remove attendance_details and attendance_summary from display (they're used internally)
    columnHeaders = columnHeaders.filter(header => header !== 'attendance_details' && header !== 'attendance_summary');
    columnHeaders.push("Content");
    columnHeaders.push("Attendance");
    columnHeaders.push("Feedback");
  }

  return (
    <div className="needbot">
      <table className="tabl" id="wfull">
        <thead>
          <tr style={{ backgroundColor: "#223343" }}>
            {columnHeaders.map((header) => (
              <th key={header}>{header.toUpperCase()}</th>
            ))}
          </tr>
        </thead>
        <tbody style={{ backgroundColor: "white" }}>
          {data.map((element, index) => {
            let trainingData = element;
            return (
              <tr key={`schedule-${element.id || index}`}>
                {columnHeaders.map((header) => (
                  <>
                    <td>
                      {header === "document" ? (
                        <a
                          href={
                            "http://" +
                            window.location.hostname +
                            ":9052/media/" +
                            trainingData[header]
                          }
                        >
                          Click here
                        </a>
                      ) : header === "Content" ? (
                        <a 
                          target="_blank" 
                          href={`${API_BASE_URL}/uploads/${trainingData["id"]}f@jContent.pdf`}
                          onClick={(e) => {
                            // Let the browser handle the 404 naturally
                            // Users will see a browser error page if file doesn't exist
                          }}
                        >
                          Click Me
                        </a>
                      ) : header === "Attendance" ? (
                        <a 
                          target="_blank" 
                          href={`${API_BASE_URL}/uploads/${trainingData["id"]}f@jAttendence.pdf`}
                          onClick={(e) => {
                            // Let the browser handle the 404 naturally
                            // Users will see a browser error page if file doesn't exist
                          }}
                        >
                          Click Me
                        </a>
                      ) : header === "Feedback" ? (
                        <a 
                          target="_blank" 
                          href={`${API_BASE_URL}/uploads/${trainingData["id"]}f@jFeedback.pdf`}
                          onClick={(e) => {
                            // Let the browser handle the 404 naturally
                            // Users will see a browser error page if file doesn't exist
                          }}
                        >
                          Click Me
                        </a>
                      ) : (header === "system" || header === "System") ? (
                        <span style={{ 
                          color: (trainingData.system || trainingData.System) === 'IATF' ? '#2196F3' : '#4CAF50',
                          fontWeight: 'bold',
                          backgroundColor: (trainingData.system || trainingData.System) === 'IATF' ? '#E3F2FD' : '#E8F5E8',
                          padding: '2px 8px',
                          borderRadius: '4px'
                        }}>
                          {trainingData.system || trainingData.System || 'Unknown'}
                        </span>
                      ) : (
                        trainingData[header]
                      )}
                    </td>
                  </>
                ))}
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
};

export default ScheduleTable;
