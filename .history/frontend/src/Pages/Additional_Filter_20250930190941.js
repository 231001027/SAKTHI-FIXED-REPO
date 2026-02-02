import React from "react";
import { useState, useEffect } from "react";
import "../Styles/Addon.css";
import "../Styles/table.css";
import FilterPop from "../Components/FilterPop";
import Add_Filter from "../Components/Add_Filter";
import PopForAddon from "../Components/PopForAddon";
import DeptPop from "../Components/DeptPop";
import * as XLSX from "xlsx";
import DeptBox from "../Components/Panel/DeptBox";
import axios from "axios";

import styled from "styled-components";
import {
  MDBDropdown,
  MDBDropdownMenu,
  MDBDropdownToggle,
  MDBDropdownItem,
} from "mdb-react-ui-kit";
import "mdb-react-ui-kit/dist/css/mdb.min.css";

const CustomDropdownMenu = styled(MDBDropdownMenu)`
  width: 300px !important;
`;

const Additional_Filter = (props) => {
  const items = [
    "#2C3E50", // Dark Blue-Gray
    "#2980B9", // Bright Blue
    "#8E44AD", // Purple
    "#16A085", // Teal
    "#27AE60", // Green
    "#F39C12", // Orange
    "#D35400", // Dark Orange
    "#C0392B", // Red
    "#7F8C8D", // Gray
    "#34495E", // Dark Gray-Blue
    "#1F3A93", // Midnight Blue
    "#22313F", // Steel Blue
    "#96281B", // Dark Red
    "#1C2833", // Charcoal
    "#6C3483", // Dark Purple
  ];
  let colorcount = 0;

  const [isPopupOpen, setIsPopupOpen] = useState(false);
  const [deptPop, setDeptPop] = useState(false);
  const [showSchedule, setShowSchedule] = useState(null);
  const [showDepartment, setShowDepartment] = useState(null);
  const [currentTraining, setCurrentTraining] = useState(null);
  const [currentDept, setCurrentDept] = useState(null);
  const [currentEmp, setCurrentEmp] = useState(props.data?.department?.[0]?.id || null);
  
  // New state for cascading dropdowns
  const [selectedSystem, setSelectedSystem] = useState(null);
  const [selectedTraining, setSelectedTraining] = useState(null);
  const [systemTrainings, setSystemTrainings] = useState([]);
  
  // State for storing data from both systems
  const [iatfData, setIatfData] = useState(null);
  const [eohsData, setEohsData] = useState(null);
  const [isLoadingData, setIsLoadingData] = useState(false);
  
  // State for More Filters modal
  const [showAttendanceModal, setShowAttendanceModal] = useState(false);
  const [attendanceData, setAttendanceData] = useState([]);

  const [show, setShow] = useState(false);
  const [nullattend, setNullattend] = useState(false);

  const [isAttendenceOpen, setIsAttendenceOpen] = useState(false);
  const [currentTable, setCurrentTable] = useState([]);
  const [columnHeaders, setColumnHeaders] = useState([]);
  const [emplFil, setEmplFil] = useState([]);

  const openPopup = () => {
    setIsPopupOpen(true);
  };
  const closePopup = () => {
    setIsPopupOpen(false);
  };

  // Helper function to get the correct data source
  const getDataSource = () => {
    // For now, always use the original data to make it work
    // We'll filter the trainings based on system type instead
    return props.data;
  };

  // Helper function to normalize data structure between systems
  const normalizeDataSource = (data) => {
    if (!data) return props.data;
    
    // If it's already the original system, return as is
    if (data === props.data) return data;
    
    console.log("Raw data from API:", data);
    
    // Build missing relationships for IATF/EOHS systems
    const buildRelationships = (rawData) => {
      const relationships = {
        trainingDeptAttendence: {},
        revlinks: {},
        employeebyTraining: {},
        deptSpecificAttendence: {},
        departmentCount2: {},
        trainingBySchedules: {},
        links: {},
        linkWemp: {},
        DbarGF: {}
      };
      
      // Build training-department relationships from schedule data
      if (rawData.schedule && rawData.training) {
        rawData.schedule.forEach(schedule => {
          const trainingId = schedule.name_id;
          const deptId = schedule.department_id;
          
          if (!relationships.trainingDeptAttendence[trainingId]) {
            relationships.trainingDeptAttendence[trainingId] = [];
          }
          
          if (!relationships.revlinks[deptId]) {
            relationships.revlinks[deptId] = [];
          }
          
          // Add department to training
          if (!relationships.trainingDeptAttendence[trainingId].find(d => d.dpt === deptId)) {
            relationships.trainingDeptAttendence[trainingId].push({ dpt: deptId, emp: [] });
          }
          
          // Add training to department
          if (!relationships.revlinks[deptId].includes(trainingId)) {
            relationships.revlinks[deptId].push(trainingId);
          }
        });
      }
      
      // Build employee relationships
      if (rawData.employee && rawData.schedule) {
        rawData.employee.forEach(emp => {
          const deptId = emp.department_id;
          if (!relationships.deptSpecificAttendence[deptId]) {
            relationships.deptSpecificAttendence[deptId] = [];
          }
          
          // Add employee to department
          relationships.deptSpecificAttendence[deptId].push({
            emp_id: emp.id,
            emp_name: emp.name,
            attendence_details: []
          });
        });
      }
      
      console.log("Built relationships:", relationships);
      return relationships;
    };
    
    const relationships = buildRelationships(data);
    
    // For IATF/EOHS systems, merge with built relationships
    const normalizedData = {
      ...data,
      ...relationships
    };
    
    console.log("Normalized data source:", normalizedData);
    return normalizedData;
  };

  // Function to fetch data from both systems
  const fetchSystemData = async (system) => {
    setIsLoadingData(true);
    try {
      if (system === "IATF") {
        if (!iatfData) {
          const response = await axios.get(`http://${window.location.hostname}:8001/iatf`);
          console.log("IATF API Response:", response.data);
          console.log("IATF trainingDeptAttendence:", response.data.trainingDeptAttendence);
          console.log("IATF revlinks:", response.data.revlinks);
          setIatfData(response.data);
          return response.data.training || [];
        }
        return iatfData.training || [];
      } else if (system === "EOHS") {
        if (!eohsData) {
          const response = await axios.get(`http://${window.location.hostname}:8001/eohs`);
          console.log("EOHS API Response:", response.data);
          console.log("EOHS trainingDeptAttendence:", response.data.trainingDeptAttendence);
          console.log("EOHS revlinks:", response.data.revlinks);
          setEohsData(response.data);
          return response.data.training || [];
        }
        return eohsData.training || [];
      }
    } catch (error) {
      console.error(`Error fetching ${system} data:`, error);
      return [];
    } finally {
      setIsLoadingData(false);
    }
  };

  // Handler for system selection (IATF/EOHS)
  const handleSystemSelection = (system) => {
    setSelectedSystem(system);
    setSelectedTraining(null);
    setCurrentTraining(null);
    setCurrentTable([]);
    setColumnHeaders([]);
    
    console.log("Filtering trainings for system:", system);
    
    // Filter trainings from the existing data based on system type
    let filteredTrainings = [];
    
    if (system === "IATF") {
      filteredTrainings = props.data.training?.filter(training => 
        training.system_type === "IATF" || training.type === "iatf" || training.system_type === "iatf"
      ) || [];
    } else if (system === "EOHS") {
      filteredTrainings = props.data.training?.filter(training => 
        training.system_type === "EOHS" || training.type === "eoh" || training.system_type === "eohs"
      ) || [];
    }
    
    console.log("Filtered trainings for", system, ":", filteredTrainings);
    setSystemTrainings(filteredTrainings);
  };

  // Handler for training selection within the system
  const handleTrainingSelection = (training) => {
    setSelectedTraining(training);
    setCurrentTraining(training.id);
    
    // Use the original data source
    const dataSource = props.data;
    
    // Set attendance data for the modal
    const attendanceDetails = dataSource.trainingBySchedules?.[training.id] || [];
    setAttendanceData(attendanceDetails);
    
    setCurrentTable(attendanceDetails);
    if (!attendanceDetails || attendanceDetails.length == 0) {
      setColumnHeaders(["No Data Available"]);
    } else {
      setColumnHeaders(
        Object.keys(attendanceDetails[0])
      );
    }
    
    console.log("Training selected:", training);
    console.log("Current training ID:", training.id);
    console.log("Selected system:", selectedSystem);
    console.log("Data source:", dataSource);
  };
  if (!props.data || !props.data.department || !props.data.training) {
    return <div>Loading data...</div>;
  }

  let clone = (data) => {
    return JSON.parse(JSON.stringify(data));
  };

  const dataSource = getDataSource();
  let trainingFiltered;
  
  // Filter trainings based on system type and internal/external type
  if (props.type) {
    // Filter by internal/external type
    trainingFiltered = dataSource.training?.filter(
      (ele) => ele.type == props.type
    ) || [];
  } else {
    // Show all trainings
    trainingFiltered = dataSource.training || [];
  }
  
  // If a system is selected, filter trainings by system type
  if (selectedSystem === "IATF") {
    trainingFiltered = trainingFiltered.filter(training => 
      training.system_type === "IATF" || training.type === "iatf" || training.system_type === "iatf"
    );
  } else if (selectedSystem === "EOHS") {
    trainingFiltered = trainingFiltered.filter(training => 
      training.system_type === "EOHS" || training.type === "eoh" || training.system_type === "eohs"
    );
  }
  
  console.log("Data source:", dataSource);
  console.log("Training filtered:", trainingFiltered);
  console.log("Selected system:", selectedSystem);
  console.log(trainingFiltered);

  const openTraining = (training_id) => {
    setCurrentDept(null);
    setCurrentEmp(null);
    setCurrentTraining(training_id);
    
    const dataSource = getDataSource();
    const trainingData = dataSource.trainingBySchedules?.[training_id] || [];
    setCurrentTable(trainingData);
    
    if (trainingData.length == 0) {
      setColumnHeaders(["No Data Available"]);
    } else {
      setColumnHeaders(Object.keys(trainingData[0]));
    }
  };
  const openDepartment = (dept_id) => {
    setCurrentTraining(null);
    setCurrentEmp(null);
    setCurrentDept(dept_id);
    
    const dataSource = getDataSource();
    const data = dataSource.employeebyDept?.[dept_id] || [];
    setCurrentTable(data);

    if (data.length == 0) {
      setColumnHeaders(["No Data Available"]);
    } else {
      setColumnHeaders(Object.keys(data[0]));
    }
  };

  const openEmployee = (employee_id) => {
    setCurrentDept(null);
    setCurrentEmp(dataSource.department?.[0]?.id || null);
    setCurrentTraining(null);
  };

  let trainData = [];
  trainingFiltered.map((element) => {
    let cl = clone(element);
    delete cl["created_at"];
    delete cl["updated_at"];
    // delete cl['trainer_id']

    trainData.push(cl);
  });

  let empData = [];
  dataSource.employees?.map((element) => {
    let cl = clone(element);
    delete cl["created_at"];
    delete cl["updated_at"];
    // delete cl['trainer_id']

    empData.push(cl);
  });

  let jsonDataForDownload = (data, name) => {
    const worksheet = XLSX.utils.json_to_sheet(data);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, "Sheet1");
    XLSX.writeFile(workbook, name + ".xlsx");
  };

  let dataNormal = () => {
    let out = [];
    dataSource.deptSpecificAttendence?.[currentEmp]?.map((empl) => {
      if ((empl.emp_id && empl.emp_id.toLowerCase().includes(emplFil)) || emplFil == "") {
        let dt = {};
        dt["emp_name"] = empl.emp_name;
        dt["emp_id"] = empl.emp_id;
        let s = "";
        empl.attendence_details.map((atde) => {
          if (
            trainingFiltered.filter((ele) => ele.id == atde.training).length ==
            0
          )
            return;
          s +=
            props.dataHandler.getDataById(trainingFiltered, atde.training)
              ?.name || "Unknown" +
            ":" +
            atde.attended_days +
            ";";
        });
        dt["attendence"] = s;
        out.push(dt);
      }
    });
    jsonDataForDownload(out, "employee");
  };

  let dataNoAttend = () => {
    let out = [];

    dataSource.deptSpecificAttendence?.[currentEmp]?.map((empl) => {
      let hasNull = false;
      empl.attendence_details.map((atde) => {
        if (atde.attended_days == 0) hasNull = true;
      });
      if (!hasNull) return;
      let dt = {};
      dt["emp_name"] = empl.emp_name;
      dt["emp_id"] = empl.emp_id;
      let s = "";
      empl.attendence_details.map((atde) => {
        if (
          trainingFiltered.filter((ele) => ele.id == atde.training).length == 0
        )
          return;
        s +=
          (props.dataHandler.getDataById(trainingFiltered, atde.training)?.name || "Unknown") +
          ";";
      });
      dt["attendence"] = s;
      out.push(dt);
    });
    jsonDataForDownload(out, "ZeroAttendence");
  };
  let messagesEnd = null;
  let scrollEnd = (e) => {
    if (messagesEnd) {
      messagesEnd.scrollIntoView({ behavior: "smooth" });
      // console.log(10013);
    }
  };
  const customStyles = { width: "300px" };

  return (
    <>
      <div className="maincont">
        <div className="leftcon">
          <ul className="ul" style={{ padding: "0.5rem" }}>
            {/* Refresh Button */}
            <li className="li" style={{ width: "100%", marginBottom: "10px" }}>
              <button
                onClick={() => {
                  if (props.onRefresh) {
                    console.log("Refreshing data...");
                    props.onRefresh();
                  }
                }}
                style={{
                  width: "100%",
                  padding: "12px",
                  backgroundColor: "#28a745",
                  color: "white",
                  border: "none",
                  borderRadius: "5px",
                  cursor: "pointer",
                  fontSize: "14px",
                  fontWeight: "bold",
                  transition: "background-color 0.3s"
                }}
                onMouseOver={(e) => e.currentTarget.style.backgroundColor = "#218838"}
                onMouseOut={(e) => e.currentTarget.style.backgroundColor = "#28a745"}
              >
                🔄 Refresh Data
              </button>
            </li>
            <li className="li" style={{ width: "100%" }} id="li1">
              <MDBDropdown
                className="custom-dropdown"
                dropright
                group
                bsStyle="default"
                style={{ width: "100%" }}
              >
        <MDBDropdownToggle
          bsStyle="default"
          style={{
            backgroundColor:
              selectedSystem == null ? "#223343" : "#1560BD",
            width: "100%",
          }}
        >
          {selectedSystem ? `Training (${selectedSystem})` : "Training"}
        </MDBDropdownToggle>
                <MDBDropdownMenu
                  bsStyle="default"
                  style={{ width: "100%", color: "white", backgroundColor: "#6C757D" }}
                >
                  {!selectedSystem ? (
                    // First level: System selection (IATF/EOHS)
                    <div style={{ padding: "10px" }}>
                      <div style={{ marginBottom: "10px", fontWeight: "bold" }}>
                        Select System:
                      </div>
                      <MDBDropdownItem
                        onClick={() => handleSystemSelection("IATF")}
                        style={{ color: "white", padding: "8px 15px", backgroundColor: "#6C757D" }}
                      >
                        IATF
                      </MDBDropdownItem>
                      <MDBDropdownItem
                        onClick={() => handleSystemSelection("EOHS")}
                        style={{ color: "white", padding: "8px 15px", backgroundColor: "#6C757D" }}
                      >
                        EOHS
                      </MDBDropdownItem>
                    </div>
                  ) : (
                    // Second level: Training selection within the system
                    <div style={{ padding: "10px" }}>
                      <div style={{ marginBottom: "10px", fontWeight: "bold" }}>
                        {selectedSystem} Trainings:
                      </div>
         {isLoadingData ? (
           <div style={{ color: "white", padding: "8px 15px", backgroundColor: "#6C757D" }}>
             Loading {selectedSystem} trainings...
           </div>
         ) : systemTrainings.length > 0 ? (
           systemTrainings.map((training) => (
             <MDBDropdownItem
               key={training.id}
               onClick={() => handleTrainingSelection(training)}
               style={{ color: "white", padding: "8px 15px", backgroundColor: "#6C757D" }}
             >
               {training.name}
             </MDBDropdownItem>
           ))
         ) : (
           <div style={{ color: "white", padding: "8px 15px", backgroundColor: "#6C757D" }}>
             No trainings found for {selectedSystem}
           </div>
         )}
                      <MDBDropdownItem
                        onClick={() => {
                          setSelectedSystem(null);
                          setSelectedTraining(null);
                          setSystemTrainings([]);
                          setCurrentTraining(null);
                          setCurrentTable([]);
                          setColumnHeaders([]);
                        }}
                        style={{ color: "#ff6b6b", padding: "8px 15px", borderTop: "1px solid #444", backgroundColor: "#6C757D" }}
                      >
                        ← Back to System Selection
                      </MDBDropdownItem>
                    </div>
                  )}
                </MDBDropdownMenu>
              </MDBDropdown>
            </li>

            <li className="li">
              <MDBDropdown
                dropright
                group
                bsStyle="default"
                style={{ width: "100%" }}
              >
                <MDBDropdownToggle
                  bsStyle="default"
                  style={{
                    backgroundColor:
                      currentDept == null ? "#223343" : "#1560BD",
                    width: "100%",
                  }}
                >
                  Departments
                </MDBDropdownToggle>
                <MDBDropdownMenu
                  bsStyle="default"
                  style={{ width: "100%", color: "white" }}
                >
                  <FilterPop
                    selected={openDepartment}
                    heading={"Department"}
                    data={dataSource.department || []}
                  ></FilterPop>
                </MDBDropdownMenu>
              </MDBDropdown>
            </li>

            <li className="li" onClick={openEmployee}>
              <MDBDropdown
                dropright
                group
                bsStyle="default"
                style={{ width: "100%" }}
              >
                <MDBDropdownToggle
                  bsStyle="default"
                  style={{
                    backgroundColor: currentEmp == null ? "#223343" : "#1560BD",
                    width: "100%",
                  }}
                >
                  Employee
                </MDBDropdownToggle>
                <MDBDropdownMenu
                  bsStyle="default"
                  style={{ width: "100%", color: "white" }}
                >
                  <FilterPop
                    selected={openEmployee}
                    nosubHeader={true}
                    heading={"Employees"}
                  ></FilterPop>
                </MDBDropdownMenu>
              </MDBDropdown>
            </li>
          </ul>
        </div>
        <div className="rightcont">
          <div className="needbot" style={{ width: "98%" }}>
            {currentDept && (
              <h1 style={{ marginLeft: "2%", marginTop: "2%" }}>
                {
                  dataSource.department?.filter(
                    (ele) => ele.id == currentDept
                  )[0]?.name || "Unknown Department"
                }
              </h1>
            )}
            {currentTraining && (
              <h1 style={{ marginLeft: "2%", marginTop: "2%" }}>
                {
                  (() => {
                    // Get the correct data source based on selected system
                    let dataSource = props.data;
                    if (selectedSystem === "IATF" && iatfData) {
                      dataSource = iatfData;
                    } else if (selectedSystem === "EOHS" && eohsData) {
                      dataSource = eohsData;
                    }
                    
                    const training = dataSource.training?.filter(
                      (ele) => ele.id == currentTraining
                    )[0];
                    
                    return training?.name || selectedTraining?.name || "Unknown Training";
                  })()
                }
              </h1>
            )}
            {!currentEmp && (
              <div
                style={{
                  width: "100%",
                  paddingLeft: "0.75rem",
                  paddingTop: "0.75rem",
                }}
              >
                <table style={{ width: "100%" }} className="tabl" id="wfull">
                  <thead>
                    <tr style={{ backgroundColor: "#223343" }}>
                      {columnHeaders.map((header) => (
                        <th key={header}>
                          {header.toUpperCase().replace("_", " ")}
                        </th>
                      ))}
                      {currentTraining && <th>Click</th>}
                    </tr>
                  </thead>
                  <tbody style={{ backgroundColor: "white" }}>
                    {currentTable.map((element) => {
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
                                ) : header == "training" ? (
                                  <>
                                    {trainingData[header].map(
                                      (train, index) => (
                                        <div>
                                          {index +
                                            1 +
                                            ") " +
                                            props.dataHandler.getDataById(
                                              trainingFiltered,
                                              train
                                            )?.name || "Unknown"}
                                        </div>
                                      )
                                    )}
                                  </>
                                ) : header == "from_date" ||
                                  header == "to_date" ? (
                                  trainingData[header].slice(0, 10)
                                ) : (
                                  trainingData[header]
                                )}
                              </td>
                            </>
                          ))}
                          {currentTraining && (
                            <td>
                              <a
                                onClick={() => {
                                  setShowSchedule(element.id);
                                  openPopup();
                                }}
                              >
                                &rarr;
                              </a>
                            </td>
                          )}
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
            <br></br>
            <br></br>
            {currentTraining && (
              <div>
                <h2 style={{ paddingLeft: "1rem" }}>&nbsp;Departments :</h2>
                <ul style={{ paddingLeft: 0 }}>
                  {(() => {
                    console.log("Current training ID:", currentTraining);
                    console.log("Data source:", dataSource);
                    console.log("TrainingDeptAttendence:", dataSource.trainingDeptAttendence);
                    console.log("TrainingDeptAttendence for current training:", dataSource.trainingDeptAttendence?.[currentTraining]);
                    return dataSource.trainingDeptAttendence?.[currentTraining] == null;
                  })() ? (
                    <>
                      <div style={{ paddingLeft: "1.75rem" }}>
                        No Departments trained
                      </div>
                    </>
                  ) : (
                    <div className="boxnew">
                      <DeptBox
                        disdata={
                          dataSource.trainingDeptAttendence?.[currentTraining]
                        }
                        showDepartment={setShowDepartment}
                        setDeptPop={setDeptPop}
                        data={props.data}
                      />
                    </div>
                  )}
                </ul>
              </div>
            )}

            {/* {console.log(props.data.employees)} */}
            {currentDept && (
              <span className="countval">
                No of employee : {dataSource.departmentCount2?.[currentDept] || 0}
                {/* <br></br> */}
              </span>
            )}
            {currentDept && (
              <div>
                <br></br>
                <h2 style={{ paddingLeft: "1rem" }}>&nbsp;Trainings :</h2>
                <ul className="deptna">
                  {dataSource.revlinks?.[currentDept] == null ? (
                    <>No Trainings done</>
                  ) : (
                    dataSource.revlinks?.[currentDept]?.map((dept) => {
                      let ct = 0;
                      if (
                        trainingFiltered.filter((ele) => ele.id == dept)
                          .length == 0
                      )
                        return;
                      if (dataSource.employeebyTraining?.[dept] != null)
                        ct = dataSource.employeebyTraining[dept].length;
                      colorcount += 1;
                      return (
                        <li
                          className="deptli"
                          style={{
                            backgroundColor: items[colorcount % items.length],
                          }}
                        >
                          <div className="line">
                            <h6>
                              {" "}
                              {
                                dataSource.training?.filter(
                                  (dt) => dt.id == dept
                                )[0]?.name || "Unknown Training"
                              }
                            </h6>
                          </div>
                          <hr
                            style={{
                              border: "1px solid white",
                              borderRadius: "0.5rem",
                              width: "85%",
                            }}
                          ></hr>
                          <div>
                            <p className="sizereduce">
                              Number of Employees Trained: {ct}
                            </p>
                          </div>
                        </li>
                      );
                    })
                  )}
                </ul>
              </div>
            )}
            {currentEmp && (
              <div style={{ paddingLeft: "2rem" }}>
                <h2>&nbsp;Employee Filter :</h2>
                <br></br>
                <label style={{ color: "black" }} for="dept">
                  &nbsp;&nbsp;Department :&nbsp;&nbsp;
                </label>
                <select
                  id="dept"
                  onChange={(e) => {
                    setCurrentEmp(e.target.value);
                  }}
                >
                  {dataSource.department?.map((dept) => {
                    return <option value={dept.id}>{dept.name}</option>;
                  })}
                </select>
                <br></br>
                <br></br>
                <label style={{ color: "black" }}>
                  &nbsp;&nbsp;Employee :&nbsp;&nbsp;
                </label>
                <input
                  type="text"
                  placeholder="EMPLOYEE ID"
                  onChange={(e) => setEmplFil(e.target.value)}
                ></input>
                <div
                  ref={(el) => {
                    messagesEnd = el;
                  }}
                >
                  <div style={{ display: "flex" }}>
                    <button
                      className="expand-btn"
                      style={{
                        padding: "0.5rem",
                        width: "12rem",
                        margin: "0.5rem",
                        marginLeft: "0rem",
                      }}
                      onClick={dataNormal}
                    >
                      Download
                    </button>

                    <button
                      className="expand-btn"
                      style={{
                        padding: "0.5rem",
                        width: "12rem",
                        margin: "0.5rem",
                      }}
                      onClick={() => {
                        setNullattend(true);
                      }}
                    >
                      Show Not Attended
                    </button>
                    <button
                      className="expand-btn"
                      style={{
                        padding: "0.5rem",
                        width: "12rem",
                        margin: "0.5rem",
                      }}
                      onClick={() => {
                        scrollEnd();
                      }}
                    >
                      Scroll To End
                    </button>
                  </div>
                  <table id="ta">
                    <thead>
                      <tr id="thh">
                        <th style={{ padding: "8px", width: "150px" }}>
                          EMP ID
                        </th>
                        <th style={{ padding: "8px", width: "150px" }}>
                          EMP NAME
                        </th>
                        <th style={{ padding: "8px", width: "350px" }}>
                          Attendence Details
                        </th>
                      </tr>
                    </thead>
                    <tbody>
                      {dataSource.deptSpecificAttendence?.[currentEmp]?.map(
                        (empl) => {
                          return (empl.emp_id && empl.emp_id.toLowerCase().includes(emplFil)) ||
                            emplFil == "" ? (
                            <tr>
                              <td id="bc" style={{ color: "black" }}>
                                {empl.emp_id}
                              </td>
                              <td id="bcc" style={{ color: "black" }}>
                                {empl.emp_name}
                              </td>
                              <td id="bccc" style={{ color: "black" }}>
                                {empl.attendence_details.map((atde) => {
                                  if (
                                    trainingFiltered.filter(
                                      (ele) => ele.id == atde.training
                                    ).length == 0
                                  )
                                    return;
                                  return (
                                    <div
                                      style={{
                                        display: "flex",
                                        justifyContent: "space-between",
                                      }}
                                    >
                                      <div>
                                        {
                                          props.dataHandler.getDataById(
                                            dataSource.training,
                                            atde.training
                                          )?.name || "Unknown"
                                        }
                                      </div>

                                      <div>{atde.attended_days + " days"}</div>
                                    </div>
                                  );
                                })}
                              </td>
                            </tr>
                          ) : (
                            <></>
                          );
                        }
                      )}
                    </tbody>
                  </table>

                  {nullattend && (
                    <div className="finalpop">
                      <button
                        id="close"
                        onClick={() => {
                          setNullattend(false);
                        }}
                        style={{
                          color: "white",
                          position: "absolute",
                          right: "5%",
                        }}
                      >
                        Close
                      </button>

                      <div className="finaldiv">
                        <div
                          id="wrapper"
                          style={{
                            padding: "2rem",
                            backgroundColor: "#222e3c",
                            borderRadius: "10px",
                            maxHeight: "90%",
                            overflowY: "scroll",
                          }}
                        >
                          <span
                            style={{
                              width: "100px",
                              color: "white",
                              fontSize: "25px",
                            }}
                          >
                            Employee attended <b>Zero</b> trainings sessions
                          </span>
                          <table id="ta" style={{}}>
                            <button
                              className="expand-btn"
                              style={{
                                width: "100%",
                                padding: "0.5rem",
                              }}
                              onClick={dataNoAttend}
                            >
                              Download
                            </button>
                            <tr id="thh">
                              <th style={{ padding: "8px" }}>EMP ID</th>
                              <th style={{ padding: "8px", width: "150px" }}>
                                EMP NAME
                              </th>
                              <th style={{ padding: "8px", width: "250px" }}>
                                Attendence Details
                              </th>
                            </tr>
                            {dataSource.deptSpecificAttendence?.[currentEmp]?.map(
                              (empl) => {
                                let hasNull = false;

                                empl.attendence_details.map((atde) => {
                                  if (atde.attended_days == 0) hasNull = true;
                                });
                                if (hasNull)
                                  return (
                                    <tr>
                                      <td id="bc" style={{ color: "black" }}>
                                        {empl.emp_id}
                                      </td>
                                      <td id="bcc" style={{ color: "black" }}>
                                        {empl.emp_name}
                                      </td>
                                      <td id="bccc" style={{ color: "black" }}>
                                        {empl.attendence_details.map((atde) => {
                                          if (
                                            trainingFiltered.filter(
                                              (ele) => ele.id == atde.training
                                            ).length == 0
                                          )
                                            return;
                                          if (atde.attended_days == 0)
                                            return (
                                              <div>
                                                {
                                                  props.dataHandler.getDataById(
                                                    dataSource.training,
                                                    atde.training
                                                  )?.name || "Unknown"
                                                }
                                              </div>
                                            );
                                        })}
                                      </td>
                                    </tr>
                                  );
                                else return <></>;
                              }
                            )}
                          </table>
                          
                          {/* More Filters Button */}
                          <div style={{ marginTop: '20px', textAlign: 'left' }}>
                            <button
                              onClick={() => setShowAttendanceModal(true)}
                              style={{
                                backgroundColor: '#6C757D',
                                color: 'white',
                                border: 'none',
                                padding: '10px 20px',
                                borderRadius: '4px',
                                cursor: 'pointer',
                                fontSize: '14px'
                              }}
                            >
                              More Filters
                            </button>
                          </div>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {isPopupOpen && (
        <PopForAddon data={props.data} scheduleID={showSchedule}></PopForAddon>
      )}
      {isPopupOpen && (
        <button
          className="close-btn"
          style={{ position: "absolute", top: "50px", right: "50px" }}
          onClick={() => setIsPopupOpen(false)}
        >
          &#10006;
        </button>
      )}

      {deptPop && <DeptPop data={props.data} emp={showDepartment}></DeptPop>}
      {deptPop && (
        <button
          className="close-btn"
          style={{ position: "absolute", top: "50px", right: "50px" }}
          onClick={() => setDeptPop(false)}
        >
          &#10006;
        </button>
      )}

      {isAttendenceOpen && <PopForAddon></PopForAddon>}
      {isAttendenceOpen && (
        <button
          className="close-btn"
          style={{ position: "absolute", top: "50px", right: "50px" }}
          onClick={() => setIsAttendenceOpen(false)}
        >
          &#10006;
        </button>
      )}

      {/* More Filters Modal */}
      {showAttendanceModal && (
        <div style={{
          position: 'fixed',
          top: 0,
          left: 0,
          width: '100%',
          height: '100%',
          backgroundColor: 'rgba(0, 0, 0, 0.5)',
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center',
          zIndex: 1000
        }}>
          <div style={{
            backgroundColor: 'white',
            borderRadius: '8px',
            padding: '20px',
            maxWidth: '600px',
            width: '90%',
            maxHeight: '80%',
            overflow: 'auto',
            boxShadow: '0 4px 6px rgba(0, 0, 0, 0.1)'
          }}>
            <div style={{
              backgroundColor: '#1560BD',
              color: 'white',
              padding: '15px',
              margin: '-20px -20px 20px -20px',
              borderRadius: '8px 8px 0 0',
              fontSize: '18px',
              fontWeight: 'bold'
            }}>
              Attendance Details:
            </div>
            
            {attendanceData.length > 0 ? (
              <div>
                <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                  <thead>
                    <tr style={{ backgroundColor: '#1560BD', color: 'white' }}>
                      <th style={{ padding: '10px', textAlign: 'left', border: '1px solid #ddd' }}>Emp ID</th>
                      <th style={{ padding: '10px', textAlign: 'left', border: '1px solid #ddd' }}>Employee Name</th>
                      <th style={{ padding: '10px', textAlign: 'left', border: '1px solid #ddd' }}>Days</th>
                    </tr>
                  </thead>
                  <tbody>
                    {attendanceData.map((emp, index) => (
                      <tr key={emp.id || index} style={{ backgroundColor: index % 2 === 0 ? '#f9f9f9' : 'white' }}>
                        <td style={{ padding: '10px', border: '1px solid #ddd' }}>{emp.id || emp.employee_id}</td>
                        <td style={{ padding: '10px', border: '1px solid #ddd' }}>{emp.name || emp.employee_name}</td>
                        <td style={{ padding: '10px', border: '1px solid #ddd' }}>{emp.attendedDays || emp.days || 0}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <div style={{ textAlign: 'center', padding: '20px', color: '#666' }}>
                No attendance data available
              </div>
            )}
            
            <div style={{ marginTop: '20px', display: 'flex', justifyContent: 'space-between' }}>
              <button
                onClick={() => setShowAttendanceModal(false)}
                style={{
                  backgroundColor: '#6C757D',
                  color: 'white',
                  border: 'none',
                  padding: '10px 20px',
                  borderRadius: '4px',
                  cursor: 'pointer'
                }}
              >
                Close
              </button>
              <button
                onClick={() => {
                  // Add more filter functionality here
                  console.log('More filters clicked');
                }}
                style={{
                  backgroundColor: '#6C757D',
                  color: 'white',
                  border: 'none',
                  padding: '10px 20px',
                  borderRadius: '4px',
                  cursor: 'pointer'
                }}
              >
                More Filters
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default Additional_Filter;
