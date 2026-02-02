import React, { useState } from "react";
import "../Styles/dataentry.css";
import DepartmentPanel from "../Components/Panel/DataEntryPanels/DepartmentPanel";
import TrainingPanel from "../Components/Panel/DataEntryPanels/TrainingPanel";
import EmployeePanel from "../Components/Panel/DataEntryPanels/EmployeePanel";
import DesignationPanel from "../Components/Panel/DataEntryPanels/DesignationPanel";
import TrainerPanel from "../Components/Panel/DataEntryPanels/TrainerPanel";
import SchedulePanel from "../Components/Panel/DataEntryPanels/SchedulePanel";
import NominationPanel from "../Components/Panel/DataEntryPanels/NominationPanel";
import AttendancePanel from "../Components/Panel/DataEntryPanels/AttendancePanel";

const DataEntry = (props) => {
  const [tableId, setTableId] = useState(0);
  const [currentSystem, setCurrentSystem] = useState('EOHS');
  
  console.log("DataEntry - Component Rendered");
  console.log("DataEntry - tableId:", tableId);
  console.log("DataEntry - currentSystem:", currentSystem);
  console.log("DataEntry - props.data:", props.data);
  
  // Add null check to prevent errors when data is not loaded yet
  if (!props.data) {
    return <div>Loading data...</div>;
  }
  
  const handleSystemChange = (system) => {
    console.log("DataEntry - handleSystemChange called with:", system);
    setCurrentSystem(system);
    console.log("DataEntry - currentSystem set to:", system);
  };
  
  const TableType = (props) => {
    return (
      <div
        className="choose-table-btn"
        onClick={() => setTableId(props.tableid)}
      >
        {props.name}
      </div>
    );
  };

  let tableList = [
    "Department",
    "Training",
    "Employee",
    "Desgination",
    "Trainer",
    "Schedule",
    "Nominate Training",
    "Attendence",
  ];

  // Determine module based on current system
  const module = currentSystem === 'IATF' ? 'iatf' : 'eohs';
  const apiPrefix = currentSystem === 'IATF' ? '/iatf' : '/eohs';

  return (
    <div className="maincont">
      <div className="leftcont">
        <ul>
          {tableList.map((value, index) => {
            const i = index;
            return (
              <li key={index} className="li" style={{ width: "100%" }} id="li1">
                <TableType tableid={i} name={value}></TableType>
              </li>
            );
          })}
        </ul>
      </div>
      <div className="rightcont">
        {tableId === 0 && (
          <DepartmentPanel
            data={props.data}
            dataHandler={props.dataHandler}
            module={module}
            apiPrefix={apiPrefix}
          ></DepartmentPanel>
        )}
        {tableId === 1 && (
          <TrainingPanel
            data={props.data}
            dataHandler={props.dataHandler}
            module={module}
            apiPrefix={apiPrefix}
            currentSystem={currentSystem}
            onSystemChange={handleSystemChange}
          ></TrainingPanel>
        )}
        {tableId === 2 && (
          <EmployeePanel
            data={props.data}
            dataHandler={props.dataHandler}
            module={module}
            apiPrefix={apiPrefix}
          ></EmployeePanel>
        )}
        {tableId === 3 && (
          <DesignationPanel
            data={props.data}
            dataHandler={props.dataHandler}
            module={module}
            apiPrefix={apiPrefix}
          ></DesignationPanel>
        )}
        {tableId === 4 && (
          <TrainerPanel
            data={props.data}
            dataHandler={props.dataHandler}
            module={module}
            apiPrefix={apiPrefix}
          ></TrainerPanel>
        )}
        {tableId === 5 && (
          <SchedulePanel
            data={props.data}
            dataHandler={props.dataHandler}
            module={module}
            apiPrefix={apiPrefix}
          ></SchedulePanel>
        )}
        {tableId === 6 && (
          <NominationPanel
            data={props.data}
            dataHandler={props.dataHandler}
            module={module}
            apiPrefix={apiPrefix}
          ></NominationPanel>
        )}
        {tableId === 7 && (
          <AttendancePanel
            data={props.data}
            dataHandler={props.dataHandler}
            module={module}
            apiPrefix={apiPrefix}
          ></AttendancePanel>
        )}
      </div>
    </div>
  );
};
export default DataEntry;