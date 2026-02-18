import { useState, useEffect } from "react";
import FormContainer from "../../form/FormContainer";
import DataOptionPanel from "./DataOptionPanel";
import SingleOptionInput from "../../form/inputs/SingleOptionInput";
import MultiFieldSelect from "../../form/inputs/MultiFieldSelect";
import TextInput from "../../form/inputs/TextInput";
import TextInputHint from "../../form/inputs/TextInputHint";
import FileUpload from "../../form/inputs/FileUpload";

const AttendancePanel = (props) => {
  console.log("AttendancePanel - Props received:", props);
  console.log("AttendancePanel - Data:", props.data);
  
  // State management - initialize with proper defaults
  let [employeeHint, setEmployeeHint] = useState("");
  let [attendedDaysHint, setAttendedDaysHint] = useState("1");
  let [currentEdit, setCurrentEdit] = useState({});
  let [currentTraining, setCurrentTraining] = useState({ id: null, name: '' });
  let [availableEmployees, setAvailableEmployees] = useState([]);

  // On load: set first training and first schedule so Training Code and employee list are available
  useEffect(() => {
    if (!props.data?.schedule?.length || !props.data?.training?.length) return;
    const trainingsWithSchedules = props.data.training.filter((t) =>
      props.data.schedule.some((s) => s.name_id == t.id)
    );
    if (trainingsWithSchedules.length === 0) return;
    const firstTraining = trainingsWithSchedules[0];
    const firstSchedule = props.data.schedule.find((s) => s.name_id == firstTraining.id);
    if (firstSchedule) {
      setCurrentTraining(firstTraining);
      setCurrentEdit(firstSchedule);
    }
  }, [props.data?.training, props.data?.schedule]);

  // Sync currentEdit to full schedule when it's only an option object (has id but no name_id)
  useEffect(() => {
    if (!props.data?.schedule?.length || !currentTraining?.id) return;
    if (currentEdit?.id && currentEdit?.name_id != null && currentEdit.name_id == currentTraining.id) return;
    if (currentEdit?.id && !currentEdit?.name_id) {
      const full = props.data.schedule.find((s) => s.id == currentEdit.id);
      if (full) setCurrentEdit(full);
      return;
    }
    const forTraining = props.data.schedule.filter((s) => s.name_id == currentTraining.id);
    if (forTraining.length > 0) setCurrentEdit(forTraining[0]);
  }, [currentTraining?.id, currentEdit?.id, currentEdit?.name_id, props.data?.schedule]);

  // Auto-populate employees when training and training code are selected
  // Filter employees based on nominations for the specific schedule
  useEffect(() => {
    if (currentEdit?.id && props.data?.employees && props.data?.nominationtable) {
      console.log("=== AttendancePanel - Employee Filtering ===");
      console.log("AttendancePanel - Schedule ID:", currentEdit.id, "Type:", typeof currentEdit.id);
      console.log("AttendancePanel - Schedule name:", currentEdit.name);
      console.log("AttendancePanel - Total nominations in table:", props.data.nominationtable?.length);
      console.log("AttendancePanel - Total employees:", props.data.employees?.length);
      
      // Get nominated employee IDs for this specific schedule
      // Convert to string for comparison to handle type mismatches
      const scheduleId = String(currentEdit.id);
      
      // Log first 5 nominations to see the structure
      console.log("AttendancePanel - Sample nominations (first 5):");
      props.data.nominationtable.slice(0, 5).forEach((nom, idx) => {
        console.log(`  Nomination ${idx + 1}:`, {
          id: nom.id,
          schedule_id: nom.schedule_id,
          employee_id: nom.employee_id,
          schedule_id_type: typeof nom.schedule_id,
          all_fields: nom
        });
      });
      
      console.log("AttendancePanel - Looking for schedule_id:", scheduleId);
      
      const nominationsForSchedule = props.data.nominationtable.filter(nomination => {
        // The nomination table uses 'training_id' which is actually the schedule ID
        const nomScheduleId = String(nomination.training_id || nomination.schedule_id);
        const match = nomScheduleId === scheduleId;
        if (match) {
          console.log("AttendancePanel - Found matching nomination:", nomination);
        }
        return match;
      });
      
      console.log("AttendancePanel - Nominations for this schedule:", nominationsForSchedule.length);
      
      const nominatedEmployeeIds = nominationsForSchedule.map(nomination => nomination.employee_id);
      
      console.log("AttendancePanel - Nominated employee IDs:", nominatedEmployeeIds);
      
      // Filter employees to only show those who are nominated for this schedule
      // Convert IDs to strings for comparison
      const nominatedEmployees = props.data.employees.filter(employee => {
        const employeeIdStr = String(employee.id);
        const isNominated = nominatedEmployeeIds.some(nomId => String(nomId) === employeeIdStr);
        return isNominated;
      });
      
      console.log("AttendancePanel - Found nominated employees:", nominatedEmployees.length);
      
      // Add department information to each employee
      const employeesWithDept = nominatedEmployees.map(employee => {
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
      
      console.log("AttendancePanel - Final employees with dept info:", sortedEmployees.length);
      console.log("AttendancePanel - Employee names (sorted A-Z):", sortedEmployees.map(e => e.name));
      setAvailableEmployees(sortedEmployees);
    } else {
      console.log("AttendancePanel - Missing required data:");
      console.log("  - currentEdit?.id:", currentEdit?.id);
      console.log("  - props.data?.employees:", props.data?.employees?.length);
      console.log("  - props.data?.nominationtable:", props.data?.nominationtable?.length);
      setAvailableEmployees([]);
    }
  }, [currentEdit?.id, props.data?.employees, props.data?.department, props.data?.nominationtable]);

  // Add null checks for data
  if (!props.data || !props.data.schedule || !props.data.training) {
    return (
      <DataOptionPanel dataLabel="Training Attendance">
        <div style={{ padding: "20px", textAlign: "center" }}>
          <p>Loading data...</p>
        </div>
      </DataOptionPanel>
    );
  }

  // Ensure currentTraining has proper structure
  if (!currentTraining || !currentTraining.id) {
    currentTraining = { id: null, name: '' };
  }

  // Data processing variables
  let scheduleMap = [];

  // Build schedule map with display names
  if (props.data?.schedule?.length > 0) {
    scheduleMap = props.data.schedule.map((ele) => {
      let k = JSON.parse(JSON.stringify(ele));
      k["name"] = k["tp_code"] || k["venue"] || k["name"] || `Schedule ${k.id}`;
      return k;
    });
  }

  // Debug information
  console.log("AttendancePanel - Final data check:");
  console.log("AttendancePanel - props.data:", props.data);
  console.log("AttendancePanel - props.data.schedule:", props.data.schedule);
  console.log("AttendancePanel - props.data.schedule length:", props.data.schedule?.length);
  console.log("AttendancePanel - props.data.training:", props.data.training);
  console.log("AttendancePanel - props.data.training length:", props.data.training?.length);
  console.log("AttendancePanel - currentEdit:", currentEdit);
  console.log("AttendancePanel - currentTraining:", currentTraining);

  // Show message if no data available
  if (!props.data.schedule || props.data.schedule.length === 0) {
    return (
      <DataOptionPanel dataLabel="Training Attendance">
        <div style={{ padding: "20px", textAlign: "center" }}>
          <p>No training schedules available. Please add schedules first.</p>
        </div>
      </DataOptionPanel>
    );
  }

  if (!props.data.training || props.data.training.length === 0) {
    return (
      <DataOptionPanel dataLabel="Training Attendance">
        <div style={{ padding: "20px", textAlign: "center" }}>
          <p>No training types available. Please add training types first.</p>
        </div>
      </DataOptionPanel>
    );
  }

  return (
    <DataOptionPanel dataLabel="Training Attendance" childCount={1}>
      <FormContainer
        dataHandler={props.dataHandler}
        action="addAttendance"
        apiPrefix={props.apiPrefix}
        key={`attendance-${currentTraining?.id || 'default'}-${currentEdit?.id || 'none'}`}
        additionalData={[{ name: "id", value: currentEdit?.id || "" }]}
      >

        {/* Training Type Selection */}
        <SingleOptionInput
          label="Training"
          name="name_id"
          value={currentTraining?.id || ""}
          selected={currentTraining?.id || ""}
          placeholder="Select Training"
          options={(() => {
            if (!props.data.training || !props.data.schedule) return [];
            
            // Filter trainings that have schedules
            const trainingsWithSchedules = props.data.training.filter(training => {
              const hasSchedule = props.data.schedule.some(schedule => schedule.name_id == training.id);
              return hasSchedule;
            }).map((training) => ({
              id: training.id,
              name: training.name,
              type: training.type
            }));
            
            // If no trainings with schedules found, show all trainings
            if (trainingsWithSchedules.length === 0) {
              return props.data.training.map((training) => ({
                id: training.id,
                name: training.name,
                type: training.type
              }));
            }
            
            return trainingsWithSchedules;
          })()}
          editChange={(selectedTraining) => {
            if (selectedTraining && selectedTraining.id) {
              setCurrentTraining(selectedTraining);
              console.log("AttendancePanel - Training changed to:", selectedTraining);
              
              // Reset currentEdit when training changes
              setCurrentEdit(null);
              
              // Find schedules for this training
              const schedulesForTraining = props.data.schedule.filter(schedule => 
                schedule.name_id == selectedTraining.id
              );
              
              console.log("AttendancePanel - Schedules for training:", schedulesForTraining);
              
              if (schedulesForTraining.length > 0) {
                setCurrentEdit(schedulesForTraining[0]);
              }
            }
          }}
        />

        {/* Training Code Selection */}
        <SingleOptionInput
          label="Training Code"
          name="id"
          value={currentEdit?.id || ""}
          selected={currentEdit?.id || ""}
          placeholder="Select Training Code"
          options={(() => {
            if (!currentTraining || !props.data.schedule) return [];
            
            const filteredSchedules = props.data.schedule.filter(schedule => 
              schedule.name_id == currentTraining.id
            );
            
            if (filteredSchedules.length === 0) {
              return [];
            }
            
            return filteredSchedules.map((schedule) => {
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
          })()}
          editChange={(selectedSchedule) => {
            if (!selectedSchedule?.id) return;
            const fullSchedule = props.data.schedule?.find((s) => s.id == selectedSchedule.id);
            setCurrentEdit(fullSchedule || selectedSchedule);
          }}
        />

        {/* Number of Days Attended */}
        <TextInputHint
          label="Number of Days Attended"
          name="attended_days"
          hint="Enter the number of days the employee attended the training"
          value={attendedDaysHint}
          setHint={setAttendedDaysHint}
        />

        {/* Employee Selection */}
        <MultiFieldSelect
          label="Employees (Nominated Only)"
          name="employees"
          hint={employeeHint}
          options={(() => {
            if (!availableEmployees || availableEmployees.length === 0) {
              return [];
            }
            
            const filteredEmployees = availableEmployees.filter(emp => {
              return emp.name && emp.name.trim() !== '';
            });
            
            console.log("AttendancePanel - Filtered employees for display:", filteredEmployees.length);
            return filteredEmployees;
          })()} 
        />

        {/* Warning when no employees are nominated */}
        {currentEdit?.id && availableEmployees.length === 0 && (
          <div style={{
            backgroundColor: '#fff3cd',
            border: '1px solid #ffc107',
            borderRadius: '4px',
            padding: '12px',
            margin: '10px 0',
            color: '#856404'
          }}>
            <strong>⚠️ No employees nominated for this training schedule</strong>
            <p style={{ margin: '8px 0 0 0', fontSize: '14px' }}>
              Please go to the <strong>"Nominate Training"</strong> section and nominate employees 
              for schedule: <strong>{currentEdit.name}</strong>
            </p>
          </div>
        )}

        {/* Attendance File Upload */}
        <FileUpload
          value="dummy"
          label="Attendence"
          name="Attendence"
          scheduleID={currentEdit?.id || ""}
          apiPrefix={props.apiPrefix}
        />

        {/* Content Document Upload */}
        <FileUpload
          value="dummy"
          label="Content"
          name="Content"
          scheduleID={currentEdit?.id || ""}
          apiPrefix={props.apiPrefix}
        />

        {/* Feedback Document Upload */}
        <FileUpload
          value="dummy"
          label="Feedback"
          name="Feedback"
          scheduleID={currentEdit?.id || ""}
          apiPrefix={props.apiPrefix}
        />
      </FormContainer>
    </DataOptionPanel>
  );
};
export default AttendancePanel;