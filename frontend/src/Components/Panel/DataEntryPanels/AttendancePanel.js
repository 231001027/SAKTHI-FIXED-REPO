import { useState, useEffect } from "react";
import FormContainer from "../../form/FormContainer";
import DataOptionPanel from "./DataOptionPanel";
import SingleOptionInput from "../../form/inputs/SingleOptionInput";
import MultiFieldSelect from "../../form/inputs/MultiFieldSelect";
import TextInput from "../../form/inputs/TextInput";
import TextInputHint from "../../form/inputs/TextInputHint";
import FileUpload from "../../form/inputs/FileUpload";

const AttendancePanel = (props) => {
  // State management - initialize with proper defaults
  let [employeeHint, setEmployeeHint] = useState("");
  let [attendedDaysHint, setAttendedDaysHint] = useState("1");
  let [currentEdit, setCurrentEdit] = useState({});
  let [currentTraining, setCurrentTraining] = useState({ id: null, name: '' });
  let [availableEmployees, setAvailableEmployees] = useState([]);

  // Refetch when panel opens or system changes
  useEffect(() => {
    if (props.dataHandler && typeof props.dataHandler.updateData === "function") {
      props.dataHandler.updateData();
    }
  }, [props.apiPrefix]);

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
      // Get nominated employee IDs for this specific schedule
      // Convert to string for comparison to handle type mismatches
      const scheduleId = String(currentEdit.id);
      const nominationsForSchedule = props.data.nominationtable.filter(nomination => {
        // The nomination table uses 'training_id' which is actually the schedule ID
        const nomScheduleId = String(nomination.training_id || nomination.schedule_id);
        const match = nomScheduleId === scheduleId;
        return match;
      });
      const nominatedEmployeeIds = nominationsForSchedule.map(nomination => nomination.employee_id);
      
      // Filter employees to only show those who are nominated for this schedule
      // Convert IDs to strings for comparison
      const nominatedEmployees = props.data.employees.filter(employee => {
        const employeeIdStr = String(employee.id);
        const isNominated = nominatedEmployeeIds.some(nomId => String(nomId) === employeeIdStr);
        return isNominated;
      });
      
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
      setAvailableEmployees(sortedEmployees);
    } else {
      setAvailableEmployees([]);
    }
  }, [currentEdit?.id, props.data?.employees, props.data?.department, props.data?.nominationtable]);

  const emptyStateStyle = {
    padding: "24px",
    textAlign: "center",
    backgroundColor: "#2a3f5f",
    color: "#e0e0e0",
    borderRadius: "8px",
    margin: "16px",
    minHeight: "140px",
    display: "flex",
    flexDirection: "column",
    justifyContent: "center",
    width: "100%",
    boxSizing: "border-box",
  };

  if (!props.data) {
    return (
      <DataOptionPanel dataLabel="Training Attendance" childCount={1}>
        <div style={emptyStateStyle}>
          <p style={{ margin: 0, fontSize: "16px" }}>Loading data...</p>
        </div>
      </DataOptionPanel>
    );
  }

  const scheduleList = Array.isArray(props.data.schedule) ? props.data.schedule : [];
  const trainingList = Array.isArray(props.data.training) ? props.data.training : [];

  if (scheduleList.length === 0) {
    return (
      <DataOptionPanel dataLabel="Training Attendance" childCount={1}>
        <div style={emptyStateStyle}>
          <p style={{ margin: 0, fontSize: "16px" }}>No training schedules yet.</p>
          <p style={{ margin: "12px 0 0", fontSize: "14px", color: "#b0b0b0" }}>
            Add trainings under <strong>Training</strong>, then add schedules under <strong>Schedule</strong>, then nominate employees in <strong>Nominate Training</strong>. After that you can mark attendance here.
          </p>
        </div>
      </DataOptionPanel>
    );
  }

  if (trainingList.length === 0) {
    return (
      <DataOptionPanel dataLabel="Training Attendance" childCount={1}>
        <div style={emptyStateStyle}>
          <p style={{ margin: 0, fontSize: "16px" }}>No training types yet.</p>
          <p style={{ margin: "12px 0 0", fontSize: "14px", color: "#b0b0b0" }}>
            Add training types under <strong>Training</strong> first, then add schedules under <strong>Schedule</strong>.
          </p>
        </div>
      </DataOptionPanel>
    );
  }

  // Ensure currentTraining has proper structure
  if (!currentTraining || !currentTraining.id) {
    currentTraining = { id: null, name: '' };
  }

  const handleRefreshData = () => {
    if (props.dataHandler && typeof props.dataHandler.updateData === "function") {
      props.dataHandler.updateData();
    }
  };

  return (
    <DataOptionPanel dataLabel="Training Attendance" childCount={1}>
      <div style={{ width: "100%", marginBottom: "10px" }}>
        <button
          onClick={handleRefreshData}
          style={{
            padding: "5px 10px",
            fontSize: "12px",
            backgroundColor: "#6a1b9a",
            color: "white",
            border: "none",
            borderRadius: "3px",
            cursor: "pointer",
            float: "right",
          }}
        >
          Refresh Data
        </button>
      </div>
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
              // Reset currentEdit when training changes
              setCurrentEdit(null);
              
              // Find schedules for this training
              const schedulesForTraining = props.data.schedule.filter(schedule => 
                schedule.name_id == selectedTraining.id
              );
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