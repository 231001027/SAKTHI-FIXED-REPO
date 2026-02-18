import { useState, useEffect } from "react";
import FormContainer from "../../form/FormContainer";
import DataOptionPanel from "./DataOptionPanel";
import SingleOptionInput from "../../form/inputs/SingleOptionInput";
import MultiFieldSelect from "../../form/inputs/MultiFieldSelect";

const NominationPanel = (props) => {
  console.log("=== NominationPanel START ===");
  console.log("NominationPanel - Props received:", props);
  console.log("NominationPanel - Data:", props.data);
  console.log("NominationPanel - Data keys:", props.data ? Object.keys(props.data) : "No data");
  console.log("NominationPanel - Training count:", props.data?.training?.length || 0);
  console.log("NominationPanel - Schedule count:", props.data?.schedule?.length || 0);
  console.log("NominationPanel - Employee count:", props.data?.employees?.length || 0);
  console.log("NominationPanel - Department count:", props.data?.department?.length || 0);
  
  // State management - initialize with proper defaults
  let [employeeHint, setEmployeeHint] = useState("");
  let [currentEdit, setCurrentEdit] = useState({});
  let [currentTraining, setCurrentTraining] = useState({ id: null, name: '' });
  let [availableEmployees, setAvailableEmployees] = useState([]);

  // On load: auto-select first training and first schedule so employee list shows
  useEffect(() => {
    if (!props.data?.training?.length || !props.data?.schedule?.length) return;
    const trainingsWithSchedules = props.data.training.filter(t =>
      props.data.schedule?.some(s => s.name_id == t.id)
    );
    if (trainingsWithSchedules.length === 0) return;
    const firstTraining = trainingsWithSchedules[0];
    const schedulesForFirst = props.data.schedule.filter(s => s.name_id == firstTraining.id);
    if (schedulesForFirst.length === 0) return;
    setCurrentTraining(firstTraining);
    setCurrentEdit(schedulesForFirst[0]);
  }, [props.data?.training, props.data?.schedule]);

  // Auto-populate employees when training and training code are selected
  useEffect(() => {
    console.log("NominationPanel - useEffect triggered");
    console.log("NominationPanel - currentTraining:", currentTraining);
    console.log("NominationPanel - currentEdit:", currentEdit);
    console.log("NominationPanel - props.data.employees:", props.data?.employees);
    console.log("NominationPanel - props.data.department:", props.data?.department);
    
    if (currentTraining?.id && currentEdit?.id && props.data?.employees && props.data?.department) {
      console.log("NominationPanel - Auto-populating employees for training:", currentTraining.id, "schedule:", currentEdit.id);
      
      // Get all employees associated with this training through departments
      const trainingDepartments = props.data.links?.[currentTraining.id] || [];
      console.log("NominationPanel - Training departments:", trainingDepartments);
      
      let employees = [];
      
      if (trainingDepartments.length > 0) {
        // Get employees from departments associated with this training
        employees = props.data.employees.filter(employee => {
          return trainingDepartments.includes(employee.department_id);
        });
      } else {
        // If no specific department links, show all employees
        employees = props.data.employees;
      }
      
      // Add department information to each employee
      const employeesWithDept = employees.map(employee => {
        const department = props.data.department?.find(dept => dept.id === employee.department_id);
        return {
          ...employee,
          department_name: department?.name || "Unknown Department"
        };
      });
      
      // Sort employees alphabetically by name (A to Z)
      const sortedEmployees = employeesWithDept.sort((a, b) => {
        const nameA = (a.name || '').toUpperCase();
        const nameB = (b.name || '').toUpperCase();
        return nameA.localeCompare(nameB);
      });
      
      console.log("NominationPanel - Found employees (sorted A-Z):", sortedEmployees.length);
      setAvailableEmployees(sortedEmployees);
    } else {
      console.log("NominationPanel - Not enough data to populate employees");
      setAvailableEmployees([]);
    }
  }, [currentTraining?.id, currentEdit?.id, props.data?.employees, props.data?.department, props.data?.links]);

  // Add null checks for data
  if (!props.data) {
    return (
      <DataOptionPanel dataLabel="Training Nomination">
        <div style={{ padding: "20px", textAlign: "center" }}>
          <p>Loading data...</p>
        </div>
      </DataOptionPanel>
    );
  }

  // Show message if no data available
  if (!props.data.schedule || props.data.schedule.length === 0) {
    console.log("NominationPanel - No schedule data available");
    console.log("NominationPanel - props.data.schedule:", props.data.schedule);
    return (
      <DataOptionPanel dataLabel="Training Nomination">
        <div style={{ padding: "20px", textAlign: "center" }}>
          <p>No training schedules available. Please add schedules first.</p>
          <div style={{ fontSize: "12px", color: "#666", marginTop: "10px" }}>
            Debug: Schedule count = {props.data.schedule?.length || 0}
          </div>
        </div>
      </DataOptionPanel>
    );
  }

  if (!props.data.training || props.data.training.length === 0) {
    console.log("NominationPanel - No training data available");
    console.log("NominationPanel - props.data.training:", props.data.training);
    return (
      <DataOptionPanel dataLabel="Training Nomination">
        <div style={{ padding: "20px", textAlign: "center" }}>
          <p>No training types available. Please add training types first.</p>
          <div style={{ fontSize: "12px", color: "#666", marginTop: "10px" }}>
            Debug: Training count = {props.data.training?.length || 0}
          </div>
        </div>
      </DataOptionPanel>
    );
  }

  const handleRefreshData = async () => {
    console.log("NominationPanel - Manually refreshing data...");
    await props.dataHandler.updateData();
  };

  return (
    <DataOptionPanel dataLabel="Training Nomination" childCount={1}>
      <div style={{ marginBottom: "10px", textAlign: "right" }}>
        <button 
          onClick={handleRefreshData}
          style={{
            padding: "5px 10px",
            fontSize: "12px",
            backgroundColor: "#6a1b9a",
            color: "white",
            border: "none",
            borderRadius: "3px",
            cursor: "pointer"
          }}
        >
          🔄 Refresh Data
        </button>
      </div>
      <FormContainer
        dataHandler={props.dataHandler}
        action="addNomination"
        apiPrefix={props.apiPrefix || '/eohs'}
        key={`nomination-${currentTraining?.id || 'default'}-${currentEdit?.id || 'none'}`}
        additionalData={[{ name: "id", value: currentEdit?.id || null }]}
      >
        <SingleOptionInput
          key={`training-${currentTraining?.id || 'default'}`}
          label="Training"
          name="name_id"
          value={currentTraining?.id || ""}
          selected={currentTraining?.id || ""}
          placeholder="Select Training"
          options={(() => {
            const trainings = props.data.training?.filter(training => {
              // Filter trainings that have schedules
              return props.data.schedule?.some(schedule => schedule.name_id == training.id);
            }).map((training) => ({
              id: training.id,
              name: training.name,
              type: training.type
            })) || [];
            console.log("NominationPanel - Training options:", trainings);
            return trainings;
          })()}
          editChange={(selectedTraining) => {
            if (selectedTraining && selectedTraining.id) {
              setCurrentTraining(selectedTraining);
              console.log("NominationPanel - Training changed to:", selectedTraining);
              
              // Reset currentEdit when training changes
              setCurrentEdit(null);
              
              // Find schedules for this training
              const schedulesForTraining = props.data.schedule.filter(schedule => 
                schedule.name_id == selectedTraining.id
              );
              
              console.log("NominationPanel - Schedules for training:", schedulesForTraining);
              
              if (schedulesForTraining.length > 0) {
                setCurrentEdit(schedulesForTraining[0]);
              }
            }
          }}
        />

        <SingleOptionInput
          key={`schedule-${currentEdit?.id || 'default'}`}
          label="Training Code"
          name="id"
          value={currentEdit?.id || ""}
          selected={currentEdit?.id || ""}
          placeholder="Select Training Code"
          options={(() => {
            if (!currentTraining || !props.data.schedule) {
              console.log("NominationPanel - No currentTraining or schedule data");
              return [];
            }
            
            const filteredSchedules = props.data.schedule.filter(schedule => 
              schedule.name_id == currentTraining.id
            );
            
            console.log("NominationPanel - Filtered schedules:", filteredSchedules);
            console.log("NominationPanel - First schedule details:", filteredSchedules[0]);
            if (filteredSchedules[0]) {
              console.log("NominationPanel - Schedule name:", filteredSchedules[0].name);
              console.log("NominationPanel - Schedule tp_code:", filteredSchedules[0].tp_code);
              console.log("NominationPanel - Schedule venue:", filteredSchedules[0].venue);
            }
            
            if (filteredSchedules.length === 0) {
              console.log("NominationPanel - No schedules found for training");
              return [];
            }
            
            const scheduleOptions = filteredSchedules.map((schedule) => {
              // Extract schedule code from the name field (which contains "Code -> Timestamp")
              let scheduleCode = schedule.name;
              if (schedule.name && schedule.name.includes(' -> ')) {
                scheduleCode = schedule.name.split(' -> ')[0];
              } else if (schedule.tp_code) {
                scheduleCode = schedule.tp_code;
              } else if (schedule.venue && schedule.venue.startsWith('CODE:')) {
                scheduleCode = schedule.venue.replace('CODE:', '');
              } else {
                scheduleCode = `Code-${schedule.id}`;
              }
              
              return {
                id: schedule.id,
                name: scheduleCode,
                tp_code: scheduleCode
              };
            });
            
            console.log("NominationPanel - Schedule options:", scheduleOptions);
            return scheduleOptions;
          })()}
          editChange={(selectedSchedule) => {
            console.log("NominationPanel - Training Code changed to:", selectedSchedule);
            setCurrentEdit(selectedSchedule);
          }}
        />

        {(!props.data?.employees || props.data.employees.length === 0) ? (
          <div style={{ padding: "12px", background: "#2a2a2a", borderRadius: "6px", marginTop: "8px" }}>
            <p style={{ margin: 0, color: "#ccc" }}>No employees in the system yet.</p>
            <p style={{ margin: "6px 0 0", fontSize: "12px", color: "#888" }}>Add employees under the &quot;Employee&quot; section, then click <strong>Refresh Data</strong> above.</p>
          </div>
        ) : (
          <MultiFieldSelect
            label="Employees"
            name="employees"
            hint={employeeHint || (availableEmployees.length === 0 ? "Select a Training and Training Code above to see employees" : "Select employees to nominate for this training")}
            options={(() => {
              if (!availableEmployees || availableEmployees.length === 0) {
                return [];
              }
              return availableEmployees.filter(emp => emp.name && emp.name.trim() !== "");
            })()}
          />
        )}
      </FormContainer>
    </DataOptionPanel>
  );
};
export default NominationPanel;