import React from "react";
import "../Styles/table.css";
const ScheduleTable = (props) => {
  let clone = (data) => {
    return JSON.parse(JSON.stringify(data));
  };

  let data = [];
  props.data.map((element) => {
    let cl = clone(element);
    delete cl.created_at;
    cl.from_date = cl.from_date.slice(0, 10);
    cl.to_date = cl.to_date.slice(0, 10);
    delete cl.name_id;
    delete cl.trainer_id;
    delete cl.updated_at;
    data.push(cl);
  });
  
  // Sort data by from_date in descending order (latest to oldest)
  data.sort((a, b) => {
    return new Date(b.from_date) - new Date(a.from_date);
  });

  let columnHeaders;
  if (data.length == 0) {
    columnHeaders = ["No Data Available"];
  } else {
    columnHeaders = Object.keys(data[0]);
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
          {data.map((element) => {
            let trainingData = element;
            return (
              <tr>
                {columnHeaders.map((header) => (
                  <>
                    <td>
                      {header === "document" ? (
                        <a
                          href={
                            "http://" +
                            window.location.hostname +
                            ":8000/media/" +
                            trainingData[header]
                          }
                        >
                          Click here
                        </a>
                      ) : header === "Content" ? (
                        <a 
                          target="_blank" 
                          href={"http://" + window.location.hostname + ":8001/uploads/"+trainingData["id"]+"f@j"+"Content.pdf"}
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
                          href={"http://" + window.location.hostname + ":8001/uploads/"+trainingData["id"]+"f@j"+"Attendance.pdf"}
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
                          href={"http://" + window.location.hostname + ":8001/uploads/"+trainingData["id"]+"f@j"+"Feedback.pdf"}
                          onClick={(e) => {
                            // Let the browser handle the 404 naturally
                            // Users will see a browser error page if file doesn't exist
                          }}
                        >
                          Click Me
                        </a>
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
