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
  let [systemType, setSystemType] = useState("EOHS"); // User can switch between EOHS/IATF
  let [currentEdit, setCurrentEdit] = useState({});
  let [currentTraining, setCurrentTraining] = useState({ id: null, name: '' });

  // Add null checks for data
  if (!props.data || !props.data.schedule || !props.data.training) {
    return (
      <DataOptionPanel dataLabel="Training Attendance" childCount={1}>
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
  let option = [];

  // Build schedule map with display names
  if (props.data?.schedule?.length > 0) {
    scheduleMap = props.data.schedule.map((ele) => {
      let k = JSON.parse(JSON.stringify(ele));
      k["name"] = k["tp_code"] || k["venue"] || `Schedule ${k.id}`;
      return k;
    });

    // Handle training-schedule synchronization
    if (currentTraining && currentEdit && currentEdit.name_id != currentTraining.id) {
      let data = scheduleMap.filter((ele) => {
        return ele.name_id == currentTraining.id;
      });
      if (data.length == 0) {
        const training = props.data.training?.filter((ele) => ele.id == currentEdit.name_id)[0];
        setCurrentTraining(training);
      } else {
        setCurrentEdit(data[0]);
      }
    }

    // Build employee options based on nominations for current schedule
    if (currentEdit && props.data.nominationtable) {
      props.data.nominationtable.forEach((ele) => {
        if (ele.training_id == currentEdit.id) {
          const employee = props.data.employees?.filter((el) => el.id == ele.employee_id)[0];
          if (employee) {
            let data = JSON.parse(JSON.stringify(employee));
            const department = props.data.department?.filter(
              (el) => data["department_id"] == el.id
            )[0];
            data["department_name"] = department?.name || "Unknown Department";
            option.push(data);
          }
        }
      });

      // Apply employee name hint filtering
      option = option.filter((ele) => {
        return ele.name.toLowerCase().indexOf(employeeHint.toLowerCase()) !== -1;
      });
    }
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
      <DataOptionPanel dataLabel="Training Attendance" childCount={1}>
        <div style={{ padding: "20px", textAlign: "center" }}>
          <p>No training schedules available. Please add schedules first.</p>
        </div>
      </DataOptionPanel>
    );
  }

  if (!props.data.training || props.data.training.length === 0) {
    return (
      <DataOptionPanel dataLabel="Training Attendance" childCount={1}>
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
        key={`attendance-${systemType}-${currentTraining?.id || 'default'}-${currentEdit?.id || 'none'}`}
        additionalData={[{ name: "id", value: currentEdit?.id || "" }]}
      >
        {/* System Type Filter - User can switch between EOHS and IATF */}
        <SingleOptionInput
          label="System Type"
          name="system_type"
          value={systemType}
          selected={systemType}
          options={[
            { id: "EOHS", name: "EOHS" },
            { id: "IATF", name: "IATF" }
          ]}
          editChange={(selected) => {
            if (selected && selected.id) {
              console.log("AttendancePanel - System Type changed to:", selected.id);
              setSystemType(selected.id);
              // Reset training and schedule when system type changes
              setCurrentTraining({ id: null, name: '' });
              setCurrentEdit({});
            }
          }}
        />

        {/* Training Type Selection - Filtered by selected system type */}
        <SingleOptionInput
          label="Training"
          name="name_id"
          value={currentTraining?.id || ""}
          selected={currentTraining?.id || ""}
          placeholder={`Select ${systemType} Training`}
          options={(() => {
            if (!props.data.training || !props.data.schedule) return [];
            
            console.log('AttendancePanel - DEBUG: All trainings:', props.data.training);
            console.log('AttendancePanel - DEBUG: All schedules:', props.data.schedule);
            console.log('AttendancePanel - DEBUG: Selected system type:', systemType);
            
            // Helper function to check if training type matches selected system
            const matchesSystem = (trainingType) => {
              if (!trainingType) return false;
              // Trim whitespace and convert to uppercase for comparison
              const typeUpper = String(trainingType).trim().toUpperCase();
              
              console.log(`    matchesSystem: type="${trainingType}" -> trimmed="${typeUpper}" -> checking against ${systemType}`);
              
              // Match EOHS trainings (internal trainings)
              if (systemType === "EOHS") {
                const isMatch = typeUpper === "EOH" || typeUpper === "EOHS" || 
                       typeUpper === "INT" || typeUpper === "IN" || 
                       typeUpper === "INTERNAL";
                console.log(`      EOHS match: ${isMatch}`);
                return isMatch;
              }
              
              // Match IATF trainings (external trainings)
              if (systemType === "IATF") {
                const isMatch = typeUpper === "IAT" || typeUpper === "IATF" || 
                       typeUpper === "EXT" || typeUpper === "EX" || 
                       typeUpper === "EXTERNAL";
                console.log(`      IATF match: ${isMatch}`);
                return isMatch;
              }
              
              return false;
            };
            
            // Filter trainings by system type AND that have schedules
            const trainingsWithSchedules = props.data.training.filter(training => {
              const hasSchedule = props.data.schedule.some(schedule => schedule.name_id == training.id);
              const matchesSystemType = matchesSystem(training.type);
              
              console.log(`  Training "${training.name}" (id:${training.id}, type:"${training.type}") - Matches ${systemType}: ${matchesSystemType}, Has Schedule: ${hasSchedule}`);
              
              return hasSchedule && matchesSystemType;
            }).map((training) => ({
              id: training.id,
              name: training.name,
              type: training.type
            }));
            
            console.log(`AttendancePanel - Found ${trainingsWithSchedules.length} ${systemType} trainings with schedules`);
            
            // If no trainings with schedules found, show all trainings matching the system type
            if (trainingsWithSchedules.length === 0) {
              const allMatchingTrainings = props.data.training
                .filter(training => matchesSystem(training.type))
                .map((training) => ({
                  id: training.id,
                  name: training.name,
                  type: training.type
                }));
              
              console.log(`AttendancePanel - Fallback: Showing ${allMatchingTrainings.length} ${systemType} trainings (without schedule requirement)`);
              return allMatchingTrainings;
            }
            
            return trainingsWithSchedules;
          })()}
          editChange={(selectedTraining) => {
            if (selectedTraining && selectedTraining.id) {
              setCurrentTraining(selectedTraining);
              // Reset to first schedule of selected training
              const schedulesForTraining = scheduleMap.filter((ele) => {
                return ele.name_id == selectedTraining.id;
              });
              if (schedulesForTraining.length > 0) {
                setCurrentEdit(schedulesForTraining[0]);
              } else {
                setCurrentEdit({});
              }
            } else {
              setCurrentTraining({ id: null, name: '' });
              setCurrentEdit({});
            }
          }}
        />

        {/* Training Code Selection */}
        <SingleOptionInput
          label="Training Code"
          name="tp_code"
          value={currentEdit?.id || ""}
          selected={currentEdit?.id || ""}
          placeholder={currentTraining?.id ? "Select Training Code" : "Please select a training first"}
          options={(() => {
            const filteredSchedules = scheduleMap.filter((ele) => {
              return ele.name_id == currentTraining?.id;
            });
            
            console.log("AttendancePanel - Training Code Options:");
            console.log("  currentTraining.id:", currentTraining?.id);
            console.log("  filteredSchedules:", filteredSchedules);
            console.log("  currentEdit:", currentEdit);
            console.log("  currentEdit.id:", currentEdit?.id);
            
            if (filteredSchedules.length === 0 && currentTraining?.id) {
              return [{
                id: 'no-schedules',
                name: 'No training codes available for this training',
                disabled: true
              }];
            }
            
            const options = filteredSchedules.map(schedule => {
              // Extract schedule code from venue field (handles CODE: prefix)
              let displayName;
              if (schedule.venue && schedule.venue.startsWith('CODE:')) {
                displayName = schedule.venue.replace('CODE:', '');
              } else if (schedule.venue && schedule.venue.trim() !== '') {
                displayName = schedule.venue;
              } else if (schedule.tp_code && schedule.tp_code.trim() !== '') {
                displayName = schedule.tp_code;
              } else {
                displayName = `Schedule ${schedule.id}`;
              }
              
              return {
                id: schedule.id,
                name: displayName,
                tp_code: schedule.tp_code,
                venue: schedule.venue,
                from_date: schedule.from_date,
                to_date: schedule.to_date,
                name_id: schedule.name_id
              };
            });
            
            console.log("  Mapped options:", options);
            return options;
          })()}
          editChange={(selectedSchedule) => {
            console.log("AttendancePanel - Training Code changed to:", selectedSchedule);
            setCurrentEdit(selectedSchedule);
          }}
        />

        {/* Days Attended Input */}
        <TextInput
          type="number"
          label="No of days attended"
          value={0}
          name="attended_days"
        />

        {/* Employee Search Hint */}
        <TextInputHint
          label="Employee Name (Hint)"
          setHint={setEmployeeHint}
          value={employeeHint}
        />

        {/* Multi-Select Employee List */}
        <MultiFieldSelect name="name_id" options={option} />

        {/* File Upload Sections */}
        <FileUpload
          value="dummy"
          label="Feedback"
          name="Feedback"
          scheduleID={currentEdit?.id || ""}
        />
        <FileUpload
          value="dummy"
          label="Content"
          name="Content"
          scheduleID={currentEdit?.id || ""}
        />
        <FileUpload
          value="dummy"
          label="Attendance"
          name="Attendance"
          scheduleID={currentEdit?.id || ""}
        />
      </FormContainer>
    </DataOptionPanel>
  );
};
export default AttendancePanel;
