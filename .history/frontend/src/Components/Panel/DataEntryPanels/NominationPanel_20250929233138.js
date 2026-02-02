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
  let [currentSchedule, setCurrentSchedule] = useState(
    props.data?.schedule?.length == 0 ? 0 : props.data?.schedule?.[0] || {}
  );

  // Force re-render when currentTraining changes
  useEffect(() => {
    console.log("NominationPanel - currentTraining changed:", currentTraining);
  }, [currentTraining]);

  // Force re-render when currentEdit changes
  useEffect(() => {
    console.log("NominationPanel - currentEdit changed:", currentEdit);
  }, [currentEdit]);

  // Force re-render when props.data.training changes
  useEffect(() => {
    console.log("NominationPanel - props.data.training changed:", props.data?.training);
  }, [props.data?.training]);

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
    scheduleMap = props.data.schedule.map((ele) => {
      let k = JSON.parse(JSON.stringify(ele));
      console.log("NominationPanel - Original schedule:", ele);
      console.log("NominationPanel - Schedule tp_code:", ele.tp_code);
      k["name"] = k["tp_code"] || `Code-${ele.id}`;
      console.log("NominationPanel - Mapped schedule name:", k["name"]);
      return k;
    });
    console.log("NominationPanel - All schedules:", props.data.schedule);
    console.log("NominationPanel - Schedule map:", scheduleMap);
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
    console.log("NominationPanel - currentTraining.id:", currentTraining?.id);
    console.log("NominationPanel - props.data.links:", props.data.links);
    console.log("NominationPanel - props.data.employeebyDept:", props.data.employeebyDept);
    console.log("NominationPanel - props.data.employees:", props.data.employees);
    
    if (props.data.links && props.data.links[currentTraining?.id]) {
      console.log("NominationPanel - Found links for training:", props.data.links[currentTraining?.id]);
      props.data.links[currentTraining?.id].map((ele) => {
        if (props.data.employeebyDept && props.data.employeebyDept[ele]) {
          console.log("NominationPanel - Found employees for department:", ele, props.data.employeebyDept[ele]);
          option = [...option, ...props.data.employeebyDept[ele]];
        }
      });
    } else {
      console.log("NominationPanel - No links found, using fallback");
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
    console.log("NominationPanel - Final option array:", option);
  console.log("NominationPanel - currentTraining:", currentTraining);
  console.log("NominationPanel - props.data.training:", props.data.training);
  console.log("NominationPanel - currentTraining.id:", currentTraining?.id);
  console.log("NominationPanel - Training options count:", props.data.training?.length);
  console.log("NominationPanel - Training options:", props.data.training?.map(t => ({ id: t.id, name: t.name })));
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
              console.log(`Training ${training.name} (ID: ${training.id}) has schedule:`, hasSchedule);
              return hasSchedule;
            }).map(training => ({
              id: training.id,
              name: training.name,
              description: training.description,
              type: training.type
            })) || []}
            placeholder="Select Training Type"
            editChange={(selectedTraining) => {
              console.log("NominationPanel - Training changed to:", selectedTraining);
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
              const filteredSchedules = scheduleMap.filter((ele) => {
                return ele.name_id == currentTraining?.id;
              });
              console.log("NominationPanel - Current training ID:", currentTraining?.id);
              console.log("NominationPanel - All scheduleMap:", scheduleMap);
              console.log("NominationPanel - Filtered schedules for training", currentTraining?.id, ":", filteredSchedules);
              
              if (filteredSchedules.length === 0) {
                console.log("NominationPanel - No schedules found for training", currentTraining?.id);
                return [{
                  id: 'no-schedules',
                  name: 'No training codes available for this training',
                  tp_code: '',
                  name_id: currentTraining?.id,
                  disabled: true
                }];
              }
              
              return filteredSchedules.map(schedule => {
                console.log("NominationPanel - Schedule data:", schedule);
                console.log("NominationPanel - Schedule tp_code:", schedule.tp_code);
                console.log("NominationPanel - Schedule name:", schedule.name);
                
                // Use tp_code as the display name, or show a proper fallback
                const displayName = schedule.tp_code || schedule.name || `Code-${schedule.id}`;
                
                return {
                  id: schedule.id,
                  name: displayName,
                  tp_code: schedule.tp_code,
                  name_id: schedule.name_id,
                  from_date: schedule.from_date,
                  to_date: schedule.to_date
                };
              });
            })()}
            selected={currentEdit?.id || null}
            value={currentEdit?.id || null}
            editChange={(selectedSchedule) => {
              console.log("NominationPanel - Training Code changed to:", selectedSchedule);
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
