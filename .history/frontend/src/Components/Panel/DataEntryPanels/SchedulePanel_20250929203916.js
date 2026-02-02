import { useState, useEffect } from "react";
import FormContainer from "../../form/FormContainer";
import SingleOptionInput from "../../form/inputs/SingleOptionInput";
import TextInput from "../../form/inputs/TextInput";
import DataOptionPanel from "./DataOptionPanel";

const SchedulePanel = (props) => {
  let [currentEdit, setCurrentEdit] = useState(props.data.schedule.length > 0 ? props.data.schedule[0] : null);

  let [currentTraining, setCurrentTraining] = useState(() => {
    const initialTraining = props.data.training && props.data.training.length > 0 
      ? props.data.training[0] 
      : { id: null, name: '' };
    console.log("SchedulePanel - Initializing currentTraining with:", initialTraining);
    return initialTraining;
  });
  
  console.log("SchedulePanel - Received props:", {
    apiPrefix: props.apiPrefix,
    hasData: !!props.data,
    hasDataHandler: !!props.dataHandler,
    scheduleCount: props.data?.schedule?.length || 0,
    trainingCount: props.data?.training?.length || 0
  });
  
  console.log("SchedulePanel - apiPrefix value:", props.apiPrefix);
  console.log("SchedulePanel - apiPrefix type:", typeof props.apiPrefix);
  console.log("SchedulePanel - Fallback apiPrefix:", props.apiPrefix || '/eohs');
  
  console.log("SchedulePanel - Training data:", props.data?.training);
  console.log("SchedulePanel - Current training:", currentTraining);
  
  // Update currentTraining when data changes - but don't override user selection
  useEffect(() => {
    if (props.data.training && props.data.training.length > 0 && (!currentTraining?.id || currentTraining?.id === null)) {
      console.log("SchedulePanel - Setting initial training to:", props.data.training[0]);
      setCurrentTraining(props.data.training[0]);
    }
  }, [props.data.training]);
  
  // Track currentTraining changes
  useEffect(() => {
    console.log("SchedulePanel - currentTraining updated:", currentTraining);
  }, [currentTraining]);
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
        k["name"] = k["tp_code"];
        setCurrentEdit(k);
      }
      scheduleMap = props.data.schedule.map((ele) => {
        let k = JSON.parse(JSON.stringify(ele));
        k["name"] = k["tp_code"];
        return k;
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
  console.log("SchedulePanel - About to render FormContainer with apiPrefix:", props.apiPrefix || '/eohs');
  
  // Test function to manually set training
  const testSetTraining = () => {
    console.log("SchedulePanel - TEST BUTTON CLICKED!");
    console.log("SchedulePanel - Current training before:", currentTraining);
    const testTraining = props.data.training?.find(t => t.id === 5); // Chemical Safety
    console.log("SchedulePanel - Found test training:", testTraining);
    if (testTraining) {
      console.log("SchedulePanel - TEST: Setting training to Chemical Safety");
      setCurrentTraining(testTraining);
      console.log("SchedulePanel - setCurrentTraining called");
    } else {
      console.log("SchedulePanel - TEST: Chemical Safety training not found!");
    }
  };
  
  return (
    <DataOptionPanel dataLabel="Schedule">
      <div style={{padding: '10px', background: '#f0f0f0', margin: '10px 0'}}>
        <button onClick={testSetTraining} style={{padding: '5px 10px', margin: '5px'}}>
          TEST: Set to Chemical Safety
        </button>
        <span style={{marginLeft: '10px'}}>
          Current: {currentTraining?.name || 'None'} (ID: {currentTraining?.id || 'None'})
        </span>
      </div>
      <FormContainer
        dataHandler={props.dataHandler}
        action="addSchedule" 
        apiPrefix={props.apiPrefix || '/eohs'}
        key="addSchedule"
      >
        <TextInput label="Schedule Code" name="tp_code"></TextInput>
        <SingleOptionInput
          key={`training-${currentTraining?.id || 'none'}`}
          label="Training Type"
          name="name_id"
          value={currentTraining?.id || ''}
          options={props.data.training?.map(training => ({
            ...training,
            name: training.name || 'Unnamed Training',
            id: training.id || training.value || training.training_id
          })) || []}
          editChange={(selectedTraining) => {
            console.log("SchedulePanel - Training changed to:", selectedTraining);
            console.log("SchedulePanel - Setting currentTraining to:", selectedTraining);
            setCurrentTraining(selectedTraining);
          }}
        ></SingleOptionInput>
        
        {/* Debug display */}
        <div style={{padding: '10px', background: '#e0e0e0', margin: '10px 0', fontSize: '12px'}}>
          <strong>DEBUG INFO:</strong><br/>
          Current Training ID: {currentTraining?.id || 'None'}<br/>
          Current Training Name: {currentTraining?.name || 'None'}<br/>
          Available Options: {props.data.training?.length || 0}<br/>
          Selected Value: {currentTraining?.id || 'None'}
        </div>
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
          additionalData={[{ name: "id", value: currentEdit.id }]}
        >
          <SingleOptionInput
            label="Training Type"
            name="name_id"
            options={props.data.training?.filter(training => {
              // Only show trainings that have associated schedules
              const hasSchedule = props.data.schedule && props.data.schedule.some(schedule => schedule.name_id === training.id);
              return hasSchedule;
            }) || []}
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
          additionalData={[{ name: "id", value: currentEdit.id }]}
        >
          <SingleOptionInput
            label="Training Type"
            name="name_id"
            options={props.data.training?.filter(training => {
              // Only show trainings that have associated schedules
              const hasSchedule = props.data.schedule && props.data.schedule.some(schedule => schedule.name_id === training.id);
              return hasSchedule;
            }) || []}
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
