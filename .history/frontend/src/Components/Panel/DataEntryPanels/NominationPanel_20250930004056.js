import { useState, useEffect } from "react";
import FormContainer from "../../form/FormContainer";
import DataOptionPanel from "./DataOptionPanel";
import SingleOptionInput from "../../form/inputs/SingleOptionInput";
import MultiFieldSelect from "../../form/inputs/MultiFieldSelect";
import TextInputHint from "../../form/inputs/TextInputHint";
import AddRemoveButton from "../../form/inputs/AddRemoveButton";

const NominationPanel = (props) => {
  let [employeeHint, setEmployeeHint] = useState("");
  let [currentEdit, setCurrentEdit] = useState(props.data?.schedule?.[0] || {});
  let [currentTraining, setCurrentTraining] = useState(
    props.data?.schedule?.length == 0
      ? props.data?.training?.[0] || { id: null, name: '' }
      : props.data?.training?.filter(
          (ele) => ele.id == (props.data?.schedule?.[0]?.name_id || null)
        )?.[0] || props.data?.training?.[0] || { id: null, name: '' }
  );
  
  console.log("NominationPanel - Initial currentTraining:", currentTraining);
  let [currentSchedule, setCurrentSchedule] = useState(
    props.data?.schedule?.length == 0 ? 0 : props.data?.schedule?.[0] || {}
  );


  // Add null checks for data
  if (!props.data || !props.data.schedule || !props.data.training) {
    return (
      <DataOptionPanel dataLabel="Training Nomination" childCount={1}>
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
  let scheduleMap = [];
  let value = [];
  let option = [];

  if (props.data.schedule.length != 0) {
    console.log("NominationPanel - props.data.schedule:", props.data.schedule);
    console.log("NominationPanel - First schedule item:", props.data.schedule[0]);
    scheduleMap = props.data.schedule.map((ele) => {
      let k = JSON.parse(JSON.stringify(ele));
      console.log("NominationPanel - Processing schedule:", ele.id, "venue:", ele.venue);
      
      // Check if venue contains a schedule code (prefixed with CODE:)
      if (ele.venue && ele.venue.startsWith('CODE:')) {
        const scheduleCode = ele.venue.replace('CODE:', '');
        console.log("NominationPanel - Found CODE: prefix, schedule code:", scheduleCode);
        k["name"] = scheduleCode;
        k["tp_code"] = scheduleCode;
      } else if (ele.venue && ele.venue.trim() !== '') {
        // For existing data with venue names, use venue as display name
        console.log("NominationPanel - Using venue name:", ele.venue);
        k["name"] = ele.venue;
        k["tp_code"] = ele.venue;
      } else {
        // Fallback to generated code for empty venue
        console.log("NominationPanel - Using fallback code for empty venue:", ele.id);
        k["name"] = `Code-${ele.id}`;
        k["tp_code"] = `Code-${ele.id}`;
      }
      console.log("NominationPanel - Final display name:", k["name"]);
      return k;
    });
    if (currentEdit?.name_id != currentTraining?.id) {
      let data = scheduleMap.filter((ele) => {
        return ele.name_id == currentTraining?.id;
      });
      if (data.length == 0)
        setCurrentTraining(
          props.data.training.filter((ele) => ele.id == currentEdit?.name_id)[0]
        );
      else setCurrentEdit(data[0]);
    }
    option = [];
    
    if (props.data.links && props.data.links[currentTraining?.id]) {
      props.data.links[currentTraining?.id].map((ele) => {
        if (props.data.employeebyDept && props.data.employeebyDept[ele]) {
          option = [...option, ...props.data.employeebyDept[ele]];
        }
      });
    } else {
      // Fallback: if employeebyDept is not available, use all employees
      // and filter by departments associated with the training type
      if (props.data.employees && props.data.links && props.data.links[currentTraining?.id]) {
        const associatedDepartments = props.data.links[currentTraining?.id];
        option = props.data.employees.filter(employee => 
          associatedDepartments.includes(employee.department_id)
        );
      } else {
        // If no links available, show all employees
        option = props.data.employees || [];
      }
    }
    
    // Add department_name to each employee object
    option = option.map(employee => {
      const employeeWithDept = JSON.parse(JSON.stringify(employee));
      if (props.data.department && employee.department_id) {
        const dept = props.data.department.find(d => d.id == employee.department_id);
        employeeWithDept.department_name = dept ? dept.name : 'Unknown';
      } else {
        employeeWithDept.department_name = 'Unknown';
      }
      return employeeWithDept;
    });
    value = [];
    if (props.data.nominationtable && currentEdit?.id) {
      props.data.nominationtable.forEach((ele) => {
        // console.log(ele.training_id, currentEdit);
        if (ele.training_id == currentEdit.id) value.push(ele.employee_id);
      });
    }
  }
  option = option.filter((ele) => {
    return ele.name.toLowerCase().indexOf(employeeHint.toLowerCase()) !== -1;
  });
  return (
    <DataOptionPanel dataLabel="Training Nomination" childCount={1}>
      {props.data.schedule.length != 0 ? (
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
            options={props.data.training?.filter(training => {
              // Only show trainings that have associated schedules (same logic as SchedulePanel)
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
                setCurrentEdit({});
                // Reset currentSchedule when training changes
                setCurrentSchedule({});
              } else {
                setCurrentTraining({ id: null, name: '' });
                setCurrentEdit({});
                setCurrentSchedule({});
              }
            }}
            value={currentTraining?.id || null}
            selected={currentTraining?.id || null}
          ></SingleOptionInput>
          
          <SingleOptionInput
            label="Training Code"
            name="tp_code"
            placeholder={currentTraining?.id ? "Select Training Code" : "Please select a training first"}
            options={(() => {
              console.log("NominationPanel - Current training ID:", currentTraining?.id);
              console.log("NominationPanel - All scheduleMap:", scheduleMap);
              const filteredSchedules = scheduleMap.filter((ele) => {
                console.log("NominationPanel - Checking schedule:", ele.id, "name_id:", ele.name_id, "currentTraining:", currentTraining?.id);
                return ele.name_id == currentTraining?.id;
              });
              console.log("NominationPanel - Filtered schedules:", filteredSchedules);
              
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
                console.log("NominationPanel - Training Code dropdown - Processing schedule:", schedule.id, "venue:", schedule.venue);
                
                // Use the schedule code from venue field (with CODE: prefix handling)
                let displayName;
                if (schedule.venue && schedule.venue.startsWith('CODE:')) {
                  // New schedule codes with CODE: prefix
                  displayName = schedule.venue.replace('CODE:', '');
                  console.log("NominationPanel - Training Code dropdown - Found CODE: prefix, display name:", displayName);
                } else if (schedule.venue && schedule.venue.trim() !== '') {
                  // Existing venue names (like "Training Hall A")
                  displayName = schedule.venue;
                  console.log("NominationPanel - Training Code dropdown - Using venue name:", displayName);
                } else {
                  // Fallback to generated code
                  displayName = `Code-${schedule.id}`;
                  console.log("NominationPanel - Training Code dropdown - Using fallback:", displayName);
                }
                
                console.log("NominationPanel - Training Code dropdown - Final display name:", displayName);
                
                return {
                  id: schedule.id,
                  name: displayName,
                  tp_code: displayName, // Use the same display name as tp_code
                  name_id: schedule.name_id,
                  from_date: schedule.from_date,
                  to_date: schedule.to_date,
                  venue: schedule.venue // Include original venue for debugging
                };
              });
            })()}
            selected={currentEdit?.id || null}
            value={currentEdit?.id || null}
            editChange={(selectedSchedule) => {
              setCurrentEdit(selectedSchedule);
            }}
          ></SingleOptionInput>
          <SingleOptionInput
            label="Previous Date"
            name="name_id"
            options={props.data.trainingBySchedules2 && props.data.trainingBySchedules2[currentTraining?.id] 
              ? props.data.trainingBySchedules2[currentTraining.id].filter(
                  (ele) => ele.id != currentEdit?.id
                )
              : []}
            editChange={setCurrentSchedule}
            value={currentSchedule?.id || null}
            selected={currentSchedule?.id || null}
          ></SingleOptionInput>
          <AddRemoveButton
            options={props.data.nominationtable || []}
            currentSchedule={currentSchedule}
          ></AddRemoveButton>
          <TextInputHint
            label="Employee Name (Hint)"
            setHint={setEmployeeHint}
            value={employeeHint}
          ></TextInputHint>
          <MultiFieldSelect
            name="name_id"
            options={option}
            value={value}
          ></MultiFieldSelect>
        </FormContainer>
      ) : (
        <h2>No Schedule Present to Nominate</h2>
      )}
      <div></div>
    </DataOptionPanel>
  );
};
export default NominationPanel;
