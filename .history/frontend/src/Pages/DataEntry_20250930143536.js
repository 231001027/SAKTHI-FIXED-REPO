import React, { useState, useEffect } from "react";
import "../Styles/dataentry.css";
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
import EOHSDataHandler from "../Utility/EOHSDataHandler";
import axios from "axios";

const DataEntry = (props) => {
  const [tableId, setTableId] = useState(0);
  const [systemData, setSystemData] = useState(null);
  const [systemDataHandler, setSystemDataHandler] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [currentSystem, setCurrentSystem] = useState('EOHS');
  
  console.log("DataEntry - Component Rendered");
  console.log("DataEntry - tableId:", tableId);
  console.log("DataEntry - currentSystem:", currentSystem);
  
  // Force currentSystem to never be undefined
  if (!currentSystem) {
    console.log("DataEntry - currentSystem is undefined, setting to EOHS");
    setCurrentSystem('EOHS');
  }
  
  // Ensure currentSystem is never undefined
  const effectiveCurrentSystem = currentSystem || 'EOHS';
  const effectiveApiPrefix = effectiveCurrentSystem === 'IATF' ? '/iatf' : '/eohs';
  
  console.log("DataEntry - currentSystem:", currentSystem);
  console.log("DataEntry - effectiveCurrentSystem:", effectiveCurrentSystem);
  console.log("DataEntry - effectiveApiPrefix:", effectiveApiPrefix);
  
  const handleSystemChange = (system) => {
    console.log("DataEntry - handleSystemChange called with:", system);
    console.log("DataEntry - Previous currentSystem:", currentSystem);
    setCurrentSystem(system);
    console.log("DataEntry - currentSystem set to:", system);
    console.log("DataEntry - This should trigger useEffect with effectiveCurrentSystem:", system);
  };
  
  // Force initialization of currentSystem on component mount
  useEffect(() => {
    if (!currentSystem) {
      console.log("DataEntry - Initializing currentSystem to EOHS");
      setCurrentSystem('EOHS');
    }
  }, []);

  // Fetch data based on current system
  useEffect(() => {
    setIsLoading(true);
    let apiEndpoint, apiUrl;
    
    // For Attendance panel (tableId 7), fetch from main endpoint to get ALL data (EOHS + IATF)
    // Other panels use system-specific endpoints
    if (tableId === 7) {
      apiEndpoint = '';
      apiUrl = `http://${window.location.hostname}:8001/`;
    } else {
      apiEndpoint = effectiveCurrentSystem === 'IATF' ? 'iatf' : 'eohs';
      apiUrl = `http://${window.location.hostname}:8001/${apiEndpoint}`;
    }
    
    console.log("DataEntry - useEffect triggered with effectiveCurrentSystem:", effectiveCurrentSystem);
    console.log("DataEntry - tableId:", tableId);
    console.log("DataEntry - API endpoint:", apiEndpoint);
    console.log("DataEntry - Full API URL:", apiUrl);
    
    axios
      .get(apiUrl)
      .then((response) => {
        console.log("DataEntry - Data received for", effectiveCurrentSystem, ":", response.data);
        console.log("DataEntry - Department data:", response.data.department);
        console.log("DataEntry - Department count:", response.data.department?.length || 0);
        console.log("DataEntry - Department names:", response.data.department?.map(dept => dept.name) || []);
        console.log("DataEntry - Schedule data:", response.data.schedule);
        console.log("DataEntry - Schedule count:", response.data.schedule?.length || 0);
        console.log("DataEntry - Training data:", response.data.training);
        console.log("DataEntry - Training count:", response.data.training?.length || 0);
        setSystemData(response.data);
        if (effectiveCurrentSystem === 'IATF') {
          // For IATF, we can use the same EOHSDataHandler or create a new one
          setSystemDataHandler(new EOHSDataHandler(setSystemData));
        } else {
          setSystemDataHandler(new EOHSDataHandler(setSystemData));
        }
        setIsLoading(false);
      })
      .catch((error) => {
        console.error(`${effectiveCurrentSystem} Data Entry API Error:`, error);
        setIsLoading(false);
      });
  }, [effectiveCurrentSystem, tableId]);
  const TableType = (props) => {
    return (
      <div
        className="choose-table-btn"
        onClick={() => {
          console.log("DataEntry - TableType clicked:", props.name, "tableid:", props.tableid);
          setTableId(props.tableid);
        }}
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

  return (
    <div className="maincont">
        {isLoading ? (
        <div style={{ textAlign: "center", padding: "50px", fontSize: "18px" }}>
          Loading {currentSystem} Data Entry...
        </div>
      ) : (
        <>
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
            {systemData && systemDataHandler && systemData.department && systemData.department.length > 0 ? (
              <>
                {tableId == 0 && (
                  <DepartmentPanel
                    data={systemData}
                    dataHandler={systemDataHandler}
                    apiPrefix={effectiveApiPrefix}
                  ></DepartmentPanel>
                )}
                {tableId == 1 && (
                  <>
                    {console.log("DataEntry - Passing to TrainingPanel - effectiveApiPrefix:", effectiveApiPrefix)}
                    <TrainingPanel
                      key={`training-${effectiveCurrentSystem}-${systemData?.department?.length || 0}`}
                      data={systemData}
                      dataHandler={systemDataHandler}
                      apiPrefix={effectiveApiPrefix}
                      currentSystem={effectiveCurrentSystem}
                      onSystemChange={handleSystemChange}
                    ></TrainingPanel>
                  </>
                )}
                {tableId == 2 && (
                  <EmployeePanel
                    data={systemData}
                    dataHandler={systemDataHandler}
                    apiPrefix={currentSystem === 'IATF' ? '/iatf' : '/eohs'}
                  ></EmployeePanel>
                )}
                {tableId == 3 && (
                  <DesignationPanel
                    data={systemData}
                    dataHandler={systemDataHandler}
                    apiPrefix={currentSystem === 'IATF' ? '/iatf' : '/eohs'}
                  ></DesignationPanel>
                )}
                {tableId == 4 && (
                  <TrainerPanel
                    data={systemData}
                    dataHandler={systemDataHandler}
                    apiPrefix={currentSystem === 'IATF' ? '/iatf' : '/eohs'}
                  ></TrainerPanel>
                )}
                {tableId == 5 && (
                  <>
                    {console.log("DataEntry - Rendering EnhancedSchedulePanel with currentSystem:", currentSystem)}
                    {console.log("DataEntry - Calculated apiPrefix:", currentSystem === 'IATF' ? '/iatf' : '/eohs')}
                    <EnhancedSchedulePanel
                      data={systemData}
                      dataHandler={systemDataHandler}
                      apiPrefix={currentSystem === 'IATF' ? '/iatf' : '/eohs'}
                    ></EnhancedSchedulePanel>
                  </>
                )}
                {tableId == 6 && (
                  <NominationPanel
                    data={systemData}
                    dataHandler={systemDataHandler}
                    apiPrefix={currentSystem === 'IATF' ? '/iatf' : '/eohs'}
                  ></NominationPanel>
                )}
                {tableId == 7 && (
                  <>
                    {console.log("DataEntry - Rendering AttendancePanel with systemData:", systemData)}
                    {console.log("DataEntry - systemData.schedule:", systemData?.schedule)}
                    {console.log("DataEntry - systemData.training:", systemData?.training)}
                    {console.log("DataEntry - systemData.employees:", systemData?.employees)}
                    {console.log("DataEntry - Passing apiPrefix to AttendancePanel:", currentSystem === 'IATF' ? '/iatf' : '/eohs')}
                    <AttendancePanel
                      data={systemData}
                      dataHandler={systemDataHandler}
                      apiPrefix={currentSystem === 'IATF' ? '/iatf' : '/eohs'}
                    ></AttendancePanel>
                  </>
                )}
              </>
            ) : (
              <div style={{ padding: "20px", textAlign: "center" }}>
                <p>Loading data...</p>
              </div>
            )}
          </div>
        </>
      )}
    </div>
  );
};
export default DataEntry;
