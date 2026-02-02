import { useState, useEffect } from "react";
import FormContainer from "../../form/FormContainer";
import DataOptionPanel from "./DataOptionPanel";
import SingleOptionInput from "../../form/inputs/SingleOptionInput";
import MultiFieldSelect from "../../form/inputs/MultiFieldSelect";
import TextInput from "../../form/inputs/TextInput";
import TextInputHint from "../../form/inputs/TextInputHint";
import FileUpload from "../../form/inputs/FileUpload";

const AttendancePanel = (props) => {
  let [employeeHint, setEmployeeHint] = useState("");
  let [currentEdit, setCurrentEdit] = useState(props.data?.schedule?.[0] || {});
  const [currentTraining, setCurrentTraining] = useState(null);

  // Initialize current training
  useEffect(() => {
    if (props.data?.training && props.data.training.length > 0) {
      // Set first training as default, or find training from first schedule
      if (props.data?.schedule?.length > 0) {
        const firstSchedule = props.data.schedule[0];
        const training = props.data.training.find(t => t.id === firstSchedule.name_id);
        setCurrentTraining(training || props.data.training[0]);
      } else {
        setCurrentTraining(props.data.training[0]);
      }
    }
  }, [props.data?.training, props.data?.schedule]);

  // Handle training selection
  const handleTrainingChange = (selectedTraining) => {
    setCurrentTraining(selectedTraining);
    // Reset current edit when training changes
    const schedulesForTraining = props.data.schedule?.filter(s => s.name_id === selectedTraining.id) || [];
    if (schedulesForTraining.length > 0) {
      setCurrentEdit(schedulesForTraining[0]);
    }
  };

  // Add null checks for data
  if (!props.data || !props.data.schedule || !props.data.training || !currentTraining || !currentEdit) {
    return (
      <DataOptionPanel dataLabel="Training Attendance" childCount={1}>
        <div style={{ padding: "20px", textAlign: "center" }}>
          <p>Loading data...</p>
        </div>
      </DataOptionPanel>
    );
  }
  let scheduleMap = [];
  let option = [];
  if (props.data.schedule.length != 0) {
    scheduleMap = props.data.schedule.map((ele) => {
      let k = JSON.parse(JSON.stringify(ele));
      k["name"] = k["tp_code"];
      return k;
    });
    if (currentTraining && currentEdit.name_id != currentTraining.id) {
      let data = scheduleMap.filter((ele) => {
        return ele.name_id == currentTraining.id;
      });
      if (data.length == 0)
        setCurrentTraining(
          props.data.training.filter((ele) => ele.id == currentEdit.name_id)[0]
        );
      else setCurrentEdit(data[0]);
    }
    props.data.nominationtable.forEach((ele) => {
      if (ele.training_id == currentEdit.id) {
        let data = JSON.parse(
          JSON.stringify(
            props.data.employees.filter((el) => el.id == ele.employee_id)[0]
          )
        );
        data["department_name"] = props.data.department.filter(
          (el) => data["department_id"] == el.id
        )[0].name;
        option.push(data);
      }
    });
    option = option.filter((ele)=>{  
      return ele.name.toLowerCase().indexOf(employeeHint.toLowerCase()) !==
      -1
    }
  )
  }
  return (
    <DataOptionPanel dataLabel="Training Attendance" childCount={1}>
      {props.data.schedule.length != 0 ? (
        <FormContainer
          dataHandler={props.dataHandler}
          action="addAttendance" apiPrefix={props.apiPrefix}
          key={Math.floor(Math.random() * 10000)}
          additionalData={[{ name: "id", value: currentEdit?.id || '' }]}
        >
          <SingleOptionInput
            label="Training"
            name="name_id"
            value={currentTraining?.id || ''}
            options={props.data.training?.map(training => ({
              id: training.id,
              name: training.name
            })) || []}
            editChange={handleTrainingChange}
          ></SingleOptionInput>
          <SingleOptionInput
            label="Training Code"
            name="tp_code"
            value={currentEdit?.id || ''}
            options={scheduleMap.filter((ele) => {
              return ele.name_id == currentTraining?.id;
            })}
            editChange={setCurrentEdit}
          ></SingleOptionInput>
          <TextInput
            type="number"
            label="No of days attended"
            value={0}
            name="attended_days"
          ></TextInput>
          <TextInputHint
            label="Employee Name (Hint)"
            setHint={setEmployeeHint}
            value={employeeHint}
          ></TextInputHint>
          <MultiFieldSelect name="name_id" options={option}></MultiFieldSelect>
          <FileUpload value="dummy" label="Feedback" name="Feedback" scheduleID={currentEdit?.id || ''} ></FileUpload>
          <FileUpload value="dummy" label="Content" name="Content" scheduleID={currentEdit?.id || ''} ></FileUpload>
          <FileUpload value="dummy" label="Attendence" name="Attendence" scheduleID={currentEdit?.id || ''} ></FileUpload>
        </FormContainer>
      ) : (
        <div>
          <h2>No Schedule to mark attendance</h2>
        </div>
      )}
    </DataOptionPanel>
  );
};
export default AttendancePanel;
