import React from "react";
import "../Styles/dataentry.css";
import { useState } from "react";
import FormContainer from "../Components/form/FormContainer";
import TextInput from "../Components/form/inputs/TextInput";
import SingleOptionInput from "../Components/form/inputs/SingleOptionInput";
import MultiOptionInput from "../Components/form/inputs/MultiOptionInput";
import DataOptionPanel from "../Components/Panel/DataEntryPanels/DataOptionPanel";
import DepartmentPanel from "../Components/Panel/DataEntryPanels/DepartmentPanel";
import TrainingPanel from "../Components/Panel/DataEntryPanels/TrainingPanel";
import EmployeePanel from "../Components/Panel/DataEntryPanels/EmployeePanel";
import DesignationPanel from "../Components/Panel/DataEntryPanels/DesignationPanel";
import TrainerPanel from "../Components/Panel/DataEntryPanels/TrainerPanel";
import EnhancedSchedulePanel from "../Components/Panel/DataEntryPanels/EnhancedSchedulePanel";
import NominationPanel from "../Components/Panel/DataEntryPanels/NominationPanel";
import AttendancePanel from "../Components/Panel/DataEntryPanels/AttendancePanel";

const IATFDataEntry = (props) => {
  const [tableId, setTableId] = useState(0);
  const TableType = (props) => {
    return (
      <button
        className="btn"
        onClick={() => setTableId(props.tableid)}
        style={{
          backgroundColor: tableId == props.tableid ? "#3498db" : "#2c3e50",
          color: "white",
          border: "none",
          padding: "10px 20px",
          borderRadius: "5px",
          cursor: "pointer",
          width: "100%",
          textAlign: "left",
        }}
      >
        {props.name}
      </button>
    );
  };

  const tableList = [
    "Department",
    "Training",
    "Employee",
    "Designation",
    "Trainer",
    "Schedule",
    "Nominate Training",
    "Attendence",
  ];

  return (
    <div className="maincont">
        <div className="leftcont">
          <ul>
            {tableList.map((value, index) => {
              const i = index;
              return (
                <li key={i} className="li" style={{ width: "100%" }} id="li1">
                  <TableType tableid={i} name={value}></TableType>
                </li>
              );
            })}
          </ul>
        </div>
        <div className="rightcont">
        {tableId == 0 && (
          <DepartmentPanel
            data={props.data}
            dataHandler={props.dataHandler}
            apiPrefix="/iatf"
          />
        )}
        {tableId == 1 && (
          <TrainingPanel
            data={props.data}
            dataHandler={props.dataHandler}
            apiPrefix="/iatf"
            currentSystem="IATF"
            onSystemChange={() => {}}
          />
        )}
        {tableId == 2 && (
          <EmployeePanel
            data={props.data}
            dataHandler={props.dataHandler}
            apiPrefix="/iatf"
          />
        )}
        {tableId == 3 && (
          <DesignationPanel
            data={props.data}
            dataHandler={props.dataHandler}
            apiPrefix="/iatf"
          />
        )}
        {tableId == 4 && (
          <TrainerPanel
            data={props.data}
            dataHandler={props.dataHandler}
            apiPrefix="/iatf"
          />
        )}
        {tableId == 5 && (
          <EnhancedSchedulePanel
            data={props.data}
            dataHandler={props.dataHandler}
            apiPrefix="/iatf"
          />
        )}
        {tableId == 6 && (
          <NominationPanel
            data={props.data}
            dataHandler={props.dataHandler}
            apiPrefix="/iatf"
          />
        )}
        {tableId == 7 && (
          <AttendancePanel
            data={props.data}
            dataHandler={props.dataHandler}
            apiPrefix="/iatf"
          />
        )}
      </div>
    </div>
  );
};

export default IATFDataEntry;
