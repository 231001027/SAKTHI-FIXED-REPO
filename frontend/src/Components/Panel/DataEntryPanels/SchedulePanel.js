import { useState } from "react";
import FormContainer from "../../form/FormContainer";
import SingleOptionInput from "../../form/inputs/SingleOptionInput";
import TextInput from "../../form/inputs/TextInput";
import DataOptionPanel from "./DataOptionPanel";

const SchedulePanel = (props) => {
  let [currentEdit, setCurrentEdit] = useState(props.data.schedule.length > 0 ? props.data.schedule[0] : null);

  let [currentTraining, setCurrentTraining] = useState(
    props.data.schedule.length != 0
      ? props.data.training.filter(
          (ele) => ele.id == props.data.schedule[0].name_id
        )[0]
      : props.data.training[0]
  );
  let scheduleMap = [];
  if (props.data.schedule.length != 0) {
    if (!currentEdit) {
      setCurrentEdit(props.data.schedule[0]);
    }
    if (!currentTraining) {
      setCurrentTraining(
        props.data.training.filter((ele) => ele.id == currentEdit.name_id)[0]
      );
    }
    if (currentEdit) {
      if (!("name" in currentEdit)) {
        let k = JSON.parse(JSON.stringify(currentEdit));
        // Check if venue contains a schedule code (prefixed with CODE:)
        if (k.venue && k.venue.startsWith('CODE:')) {
          const scheduleCode = k.venue.replace('CODE:', '');
          k["name"] = scheduleCode;
          k["tp_code"] = scheduleCode;
        } else if (k.venue && k.venue.trim() !== '') {
          // For existing data with venue names, use venue as display name
          k["name"] = k.venue;
          k["tp_code"] = k.venue;
        } else {
          // Fallback to generated code for empty venue
          k["name"] = `Code-${k.id}`;
          k["tp_code"] = `Code-${k.id}`;
        }
        setCurrentEdit(k);
      }
      scheduleMap = props.data.schedule.map((ele) => {
        let k = JSON.parse(JSON.stringify(ele));
        // Check if venue contains a schedule code (prefixed with CODE:)
        if (ele.venue && ele.venue.startsWith('CODE:')) {
          const scheduleCode = ele.venue.replace('CODE:', '');
          k["name"] = scheduleCode;
          k["tp_code"] = scheduleCode;
        } else if (ele.venue && ele.venue.trim() !== '') {
          // For existing data with venue names, use venue as display name
          k["name"] = ele.venue;
          k["tp_code"] = ele.venue;
        } else {
          // Fallback to generated code for empty venue
          k["name"] = `Code-${ele.id}`;
          k["tp_code"] = `Code-${ele.id}`;
        }
        return k;
      }).sort((a, b) => {
        // Sort by from_date in descending order (latest to oldest)
        return new Date(b.from_date) - new Date(a.from_date);
      });
      if (currentEdit.name_id != currentTraining.id) {
        let data = scheduleMap.filter((ele) => {
          return ele.name_id == currentTraining.id;
        });
        if (data.length == 0)
          setCurrentTraining(
            props.data.training.filter(
              (ele) => ele.id == currentEdit.name_id
            )[0]
          );
        else setCurrentEdit(data[0]);
      }
    }
  }
  function addDaysToDate(dateStr, days) {
    let date2 = new Date(
      new Date(dateStr).getTime() + days * 24 * 60 * 60 * 1000
    );
    return date2.toISOString().split("T")[0];
  }
  return (
    <DataOptionPanel dataLabel="Schedule">
      <FormContainer
        dataHandler={props.dataHandler}
        action="addSchedule" 
        apiPrefix={props.apiPrefix || '/eohs'}
      >
        <TextInput label="Schedule Code" name="tp_code" placeholder="Enter schedule code (e.g., NIGHT)"></TextInput>
        <SingleOptionInput
          label="Training Type"
          name="name_id"
          value={currentTraining?.id || ''}
          options={props.data.training?.map(training => ({
            id: training.id,
            name: training.name,
            description: training.description,
            type: training.type
          })) || []}
          editChange={(selectedTraining) => {
            setCurrentTraining(selectedTraining);
          }}
        ></SingleOptionInput>
        <TextInput type="number" label="Duration" name="duration"></TextInput>
        <TextInput type="date" label="Start Date" name="from_date"></TextInput>
        <TextInput label="Training Venue" name="training_area"></TextInput>
        <SingleOptionInput
          label="Trainer"
          name="trainer_id"
          options={props.data.trainer}
          value={props.data.trainer.length == 0 ? 0 : props.data.trainer[0].id}
        ></SingleOptionInput>
      </FormContainer>
      {props.data.schedule.length != 0 && currentEdit ? (
        <FormContainer
          dataHandler={props.dataHandler}
          action="editSchedule" 
          apiPrefix={props.apiPrefix || '/eohs'}
          key="editSchedule"
          additionalData={currentEdit.id ? [{ name: "id", value: currentEdit.id }] : []}
        >
          <SingleOptionInput
            label="Training Type"
            name="name_id"
            options={props.data.training?.filter(training => {
              // Only show trainings that have associated schedules
              const hasSchedule = props.data.schedule && props.data.schedule.some(schedule => schedule.name_id === training.id);
              console.log(`SchedulePanel - Training ${training.name} (ID: ${training.id}) has schedule:`, hasSchedule);
              return hasSchedule;
            }).map(training => ({
              id: training.id,
              name: training.name,
              description: training.description,
              type: training.type
            })) || []}
            editChange={setCurrentTraining}
            value={currentTraining.id}
            selected={currentTraining.id}
          ></SingleOptionInput>
          <SingleOptionInput
            label="Training Code"
            name="tp_code"
            options={scheduleMap.filter((ele) => {
              return ele.name_id == currentTraining.id;
            })}
            selected={currentEdit.id}
            value={currentEdit.id}
            editChange={setCurrentEdit}
          ></SingleOptionInput>
          <TextInput
            type="number"
            label="Duration"
            value={currentEdit.duration}
            name="duration"
          ></TextInput>
          <TextInput
            type="date"
            label="Start Date"
            value={new Date(currentEdit.from_date).toISOString().split("T")[0]}
            name="from_date"
          ></TextInput>
          <TextInput
            label="Training Venue"
            value={currentEdit.training_area}
            name="training_area"
          ></TextInput>
          <SingleOptionInput
            label="Trainer"
            name="trainer_id"
            value={currentEdit.trainer_id}
            selected={currentEdit.trainer_id}
            options={props.data.trainer}
          ></SingleOptionInput>
        </FormContainer>
      ) : (
        <h1>no data present</h1>
      )}
      {props.data.schedule.length != 0 && currentEdit ? (
        <FormContainer
          dataHandler={props.dataHandler}
          action="delSchedule" 
          apiPrefix={props.apiPrefix || '/eohs'}
          key="editSchedule"
          additionalData={currentEdit.id ? [{ name: "id", value: currentEdit.id }] : []}
        >
          <SingleOptionInput
            label="Training Type"
            name="name_id"
            options={props.data.training?.filter(training => {
              // Only show trainings that have associated schedules
              const hasSchedule = props.data.schedule && props.data.schedule.some(schedule => schedule.name_id === training.id);
              console.log(`SchedulePanel - Training ${training.name} (ID: ${training.id}) has schedule:`, hasSchedule);
              return hasSchedule;
            }).map(training => ({
              id: training.id,
              name: training.name,
              description: training.description,
              type: training.type
            })) || []}
            editChange={setCurrentTraining}
            value={currentTraining.id}
            selected={currentTraining.id}
          ></SingleOptionInput>
          <SingleOptionInput
            label="Training Code"
            name="tp_code"
            options={scheduleMap.filter((ele) => {
              return ele.name_id == currentTraining.id;
            })}
            selected={currentEdit.id}
            value={currentEdit.id}
            editChange={setCurrentEdit}
          ></SingleOptionInput>
        </FormContainer>
      ) : (
        <h1>no data present</h1>
      )}
    </DataOptionPanel>
  );
};
export default SchedulePanel;
