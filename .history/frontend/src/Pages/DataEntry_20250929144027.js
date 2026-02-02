import React, { useState, useEffect } from "react";
import "../Styles/dataentry.css";
import DepartmentPanel from "../Components/Panel/DataEntryPanels/DepartmentPanel";
import TrainingPanel from "../Components/Panel/DataEntryPanels/TrainingPanel";
import EmployeePanel from "../Components/Panel/DataEntryPanels/EmployeePanel";
import DesignationPanel from "../Components/Panel/DataEntryPanels/DesignationPanel";
import TrainerPanel from "../Components/Panel/DataEntryPanels/TrainerPanel";
import SchedulePanel from "../Components/Panel/DataEntryPanels/SchedulePanel";
import NominationPanel from "../Components/Panel/DataEntryPanels/NominationPanel";
import AttendancePanel from "../Components/Panel/DataEntryPanels/AttendancePanel";
import EOHSDataHandler from "../Utility/EOHSDataHandler";
import axios from "axios";

const DataEntry = (props) => {
  const [tableId, setTableId] = useState(0);
  const [currentSystem, setCurrentSystem] = useState('EOHS');
  const [systemData, setSystemData] = useState(null);
  const [systemDataHandler, setSystemDataHandler] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  
  console.log("DataEntry - Component Rendered");
  console.log("DataEntry - tableId:", tableId);
  console.log("DataEntry - currentSystem:", currentSystem);
  console.log("DataEntry - systemData:", systemData);
  
  // Fetch data based on current system
  useEffect(() => {
    console.log("DataEntry - useEffect triggered with currentSystem:", currentSystem);
    setIsLoading(true);
    const apiEndpoint = currentSystem === 'IATF' ? 'iatf' : 'eohs';
    const apiUrl = `http://${window.location.hostname}:8001/${apiEndpoint}`;
    
    console.log("DataEntry - Fetching data for system:", currentSystem);
    console.log("DataEntry - API endpoint:", apiEndpoint);
    console.log("DataEntry - API URL:", apiUrl);
    
    axios
      .get(apiUrl)
      .then((response) => {
        console.log("DataEntry - Data received for", currentSystem, ":", response.data);
        console.log("DataEntry - Department data:", response.data.department);
        console.log("DataEntry - Department count:", response.data.department.length);
        console.log("DataEntry - Department names:", response.data.department.map(dept => dept.name));
        setSystemData(response.data);
        setSystemDataHandler(new EOHSDataHandler(setSystemData));
        setIsLoading(false);
      })
      .catch((error) => {
        console.error("DataEntry - API Error:", error);
        setIsLoading(false);
      });
  }, [currentSystem]);
  
  // Add null check to prevent errors when data is not loaded yet
  if (isLoading || !systemData) {
    return <div>Loading {currentSystem} data...</div>;
  }
  
  const handleSystemChange = (system) => {
    console.log("DataEntry - handleSystemChange called with:", system);
    console.log("DataEntry - Previous currentSystem:", currentSystem);
    setCurrentSystem(system);
    console.log("DataEntry - currentSystem set to:", system);
    console.log("DataEntry - This should trigger useEffect with new system:", system);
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
            data={systemData}
            dataHandler={systemDataHandler}
            module={module}
            apiPrefix={apiPrefix}
          ></DepartmentPanel>
        )}
        {tableId === 1 && (
          <TrainingPanel
            data={systemData}
            dataHandler={systemDataHandler}
            module={module}
            apiPrefix={apiPrefix}
            currentSystem={currentSystem}
            onSystemChange={handleSystemChange}
          ></TrainingPanel>
        )}
        {tableId === 2 && (
          <EmployeePanel
            data={systemData}
            dataHandler={systemDataHandler}
            module={module}
            apiPrefix={apiPrefix}
          ></EmployeePanel>
        )}
        {tableId === 3 && (
          <DesignationPanel
            data={systemData}
            dataHandler={systemDataHandler}
            module={module}
            apiPrefix={apiPrefix}
          ></DesignationPanel>
        )}
        {tableId === 4 && (
          <TrainerPanel
            data={systemData}
            dataHandler={systemDataHandler}
            module={module}
            apiPrefix={apiPrefix}
          ></TrainerPanel>
        )}
        {tableId === 5 && (
          <SchedulePanel
            data={systemData}
            dataHandler={systemDataHandler}
            module={module}
            apiPrefix={apiPrefix}
          ></SchedulePanel>
        )}
        {tableId === 6 && (
          <NominationPanel
            data={systemData}
            dataHandler={systemDataHandler}
            module={module}
            apiPrefix={apiPrefix}
          ></NominationPanel>
        )}
        {tableId === 7 && (
          <AttendancePanel
            data={systemData}
            dataHandler={systemDataHandler}
            module={module}
            apiPrefix={apiPrefix}
          ></AttendancePanel>
        )}
      </div>
    </div>
  );
};
export default DataEntry;