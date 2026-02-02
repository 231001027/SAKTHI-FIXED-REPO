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
import SchedulePanel from "../Components/Panel/DataEntryPanels/SchedulePanel";
import NominationPanel from "../Components/Panel/DataEntryPanels/NominationPanel";
import AttendancePanel from "../Components/Panel/DataEntryPanels/AttendancePanel";
import EOHSDataHandler from "../Utility/EOHSDataHandler";
import SystemToggle from "../Components/SystemToggle";
import axios from "axios";

const DataEntry = (props) => {
  const [tableId, setTableId] = useState(0);
  const [systemData, setSystemData] = useState(null);
  const [systemDataHandler, setSystemDataHandler] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [currentSystem, setCurrentSystem] = useState('EOHS');
  
  const handleSystemChange = (system) => {
    console.log('DataEntry: System changed to:', system);
    setCurrentSystem(system);
  };
  
  // Debug currentSystem changes
  useEffect(() => {
    console.log('DataEntry: currentSystem updated to:', currentSystem);
  }, [currentSystem]);

  // Fetch data based on current system
  useEffect(() => {
    setIsLoading(true);
    const apiEndpoint = currentSystem === 'IATF' ? 'iatf' : 'eohs';
    const apiUrl = `http://${window.location.hostname}:8001/${apiEndpoint}`;
    
    console.log('DataEntry: Fetching data from:', apiUrl);
    
    axios
      .get(apiUrl)
      .then((response) => {
        setSystemData(response.data);
        if (currentSystem === 'IATF') {
          // For IATF, we can use the same EOHSDataHandler or create a new one
          setSystemDataHandler(new EOHSDataHandler(setSystemData));
        } else {
          setSystemDataHandler(new EOHSDataHandler(setSystemData));
        }
        setIsLoading(false);
      })
      .catch((error) => {
        console.error(`${currentSystem} Data Entry API Error:`, error);
        setIsLoading(false);
      });
  }, [currentSystem]);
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
            {tableId === 1 && (
              <div style={{ marginTop: "20px", padding: "10px" }}>
                <SystemToggle onSystemChange={handleSystemChange} />
                <div style={{ marginTop: "10px" }}>
                  <button onClick={() => handleSystemChange('IATF')} style={{ marginRight: "5px", padding: "2px 5px", fontSize: "10px" }}>
                    Test IATF
                  </button>
                  <button onClick={() => handleSystemChange('EOHS')} style={{ padding: "2px 5px", fontSize: "10px" }}>
                    Test EOHS
                  </button>
                </div>
                <div style={{ fontSize: "12px", color: "#666", marginTop: "5px" }}>
                  Current System: {currentSystem}
                </div>
                <div style={{ fontSize: "10px", color: "#999", marginTop: "2px" }}>
                  Function: {typeof handleSystemChange}
                </div>
              </div>
            )}
          </div>
          <div className="rightcont">
            {systemData && systemDataHandler && systemData.department && systemData.department.length > 0 ? (
              <>
                {tableId == 0 && (
                  <DepartmentPanel
                    data={systemData}
                    dataHandler={systemDataHandler}
                    apiPrefix={currentSystem === 'IATF' ? '' : '/eohs'}
                  ></DepartmentPanel>
                )}
                {tableId == 1 && (
                  <TrainingPanel
                    data={systemData}
                    dataHandler={systemDataHandler}
                    apiPrefix={currentSystem === 'IATF' ? '' : '/eohs'}
                    currentSystem={currentSystem}
                  ></TrainingPanel>
                )}
                {tableId == 2 && (
                  <EmployeePanel
                    data={systemData}
                    dataHandler={systemDataHandler}
                    apiPrefix={currentSystem === 'IATF' ? '' : '/eohs'}
                  ></EmployeePanel>
                )}
                {tableId == 3 && (
                  <DesignationPanel
                    data={systemData}
                    dataHandler={systemDataHandler}
                    apiPrefix={currentSystem === 'IATF' ? '' : '/eohs'}
                  ></DesignationPanel>
                )}
                {tableId == 4 && (
                  <TrainerPanel
                    data={systemData}
                    dataHandler={systemDataHandler}
                    apiPrefix={currentSystem === 'IATF' ? '' : '/eohs'}
                  ></TrainerPanel>
                )}
                {tableId == 5 && (
                  <SchedulePanel
                    data={systemData}
                    dataHandler={systemDataHandler}
                    apiPrefix={currentSystem === 'IATF' ? '' : '/eohs'}
                  ></SchedulePanel>
                )}
                {tableId == 6 && (
                  <NominationPanel
                    data={systemData}
                    dataHandler={systemDataHandler}
                    apiPrefix={currentSystem === 'IATF' ? '' : '/eohs'}
                  ></NominationPanel>
                )}
                {tableId == 7 && (
                  <AttendancePanel
                    data={systemData}
                    dataHandler={systemDataHandler}
                    apiPrefix={currentSystem === 'IATF' ? '' : '/eohs'}
                  ></AttendancePanel>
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
