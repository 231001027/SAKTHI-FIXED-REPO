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
  
  // State management based on working example
  let [employeeHint, setEmployeeHint] = useState("");
  let [currentEdit, setCurrentEdit] = useState(null);
  let [currentTraining, setCurrentTraining] = useState(null);

  // Initialize current training and schedule
  useEffect(() => {
    console.log("AttendancePanel - useEffect triggered");
    console.log("AttendancePanel - props.data:", props.data);
    
    if (props.data?.schedule?.length > 0) {
      setCurrentEdit(props.data.schedule[0]);
      const firstSchedule = props.data.schedule[0];
      const training = props.data.training?.find(t => t.id === firstSchedule.name_id);
      setCurrentTraining(training || props.data.training?.[0]);
      console.log("AttendancePanel - Set currentEdit:", props.data.schedule[0]);
      console.log("AttendancePanel - Set currentTraining:", training);
    } else if (props.data?.training?.length > 0) {
      setCurrentTraining(props.data.training[0]);
      console.log("AttendancePanel - Set currentTraining from first training:", props.data.training[0]);
    }
  }, [props.data]);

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

  // Handle training selection change
  const handleTrainingChange = (selectedTraining) => {
    console.log("AttendancePanel - Training changed to:", selectedTraining);
    setCurrentTraining(selectedTraining);
    // Reset to first schedule of selected training
    const schedulesForTraining = scheduleMap.filter((ele) => {
      return ele.name_id == selectedTraining.id;
    });
    if (schedulesForTraining.length > 0) {
      setCurrentEdit(schedulesForTraining[0]);
    }
  };

  // Loading state
  if (!props.data) {
    return (
      <DataOptionPanel dataLabel="Training Attendance" childCount={1}>
        <div style={{ padding: "20px", textAlign: "center" }}>
          <p>Loading attendance data...</p>
        </div>
      </DataOptionPanel>
    );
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
        key={Math.floor(Math.random() * 10000)}
        additionalData={[{ name: "id", value: currentEdit?.id || "" }]}
      >
        {/* Training Type Selection */}
        <SingleOptionInput
          label="Training"
          name="name_id"
          options={props.data.training?.filter(training => {
            // Only show trainings that have associated schedules
            const hasSchedule = props.data.schedule && props.data.schedule.some(schedule => schedule.name_id === training.id);
            return hasSchedule;
          }).map(training => ({
            id: training.id,
            name: training.name,
            description: training.description,
            type: training.type
          })) || []}
          placeholder="Select Training Type"
          editChange={(selectedTraining) => {
            if (selectedTraining && selectedTraining.id) {
              setCurrentTraining(selectedTraining);
              // Reset currentEdit when training changes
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
          value={currentTraining?.id || null}
          selected={currentTraining?.id || null}
        />

        {/* Training Code Selection */}
        <SingleOptionInput
          label="Training Code"
          name="tp_code"
          placeholder={currentTraining?.id ? "Select Training Code" : "Please select a training first"}
          options={(() => {
            // Get all schedules for the current training type
            const filteredSchedules = scheduleMap.filter((ele) => {
              return ele.name_id == currentTraining?.id;
            });
            
            if (filteredSchedules.length === 0) {
              return [{
                id: 'no-schedules',
                name: 'No training codes available for this training',
                tp_code: '',
                name_id: currentTraining?.id,
                disabled: true
              }];
            }
            
            return filteredSchedules.map(schedule => {
              // Use the schedule code from tp_code or venue field
              let displayName;
              if (schedule.tp_code && schedule.tp_code.trim() !== '') {
                displayName = schedule.tp_code;
              } else if (schedule.venue && schedule.venue.trim() !== '') {
                displayName = schedule.venue;
              } else {
                displayName = `Code-${schedule.id}`;
              }
              
              return {
                id: schedule.id,
                name: displayName,
                tp_code: displayName,
                name_id: schedule.name_id,
                from_date: schedule.from_date,
                to_date: schedule.to_date
              };
            });
          })()}
          selected={currentEdit?.id || null}
          value={currentEdit?.id || null}
          editChange={(selectedSchedule) => {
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
