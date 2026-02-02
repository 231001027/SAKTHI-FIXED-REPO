import { useState, useEffect } from "react";
import FormContainer from "../../form/FormContainer";
import MultiOptionInput from "../../form/inputs/MultiOptionInput";
import SingleOptionInput from "../../form/inputs/SingleOptionInput";
import TextInput from "../../form/inputs/TextInput";
import DataOptionPanel from "./DataOptionPanel";

const TrainingPanel = (props) => {
  console.log("TrainingPanel - Props received:", props);
  console.log("TrainingPanel - currentSystem:", props.currentSystem);
  console.log("TrainingPanel - apiPrefix:", props.apiPrefix);
  console.log("TrainingPanel - data received:", props.data);
  console.log("TrainingPanel - department data:", props.data?.department);
  console.log("TrainingPanel - department count:", props.data?.department?.length);
  console.log("TrainingPanel - department names:", props.data?.department?.map(dept => dept.name));
  
  let [currentEdit, setCurrentEdit] = useState(props.data?.training?.[0] || {});
  let [editUpdate, setEditUpdate] = useState(false);
  let [selectedSystem, setSelectedSystem] = useState(props.currentSystem || 'EOHS');
  let [selectedTrainingType, setSelectedTrainingType] = useState('in');
  
  // Update selected system when currentSystem prop changes
  useEffect(() => {
    console.log("TrainingPanel - currentSystem changed to:", props.currentSystem);
    setSelectedSystem(props.currentSystem || 'EOHS');
  }, [props.currentSystem]);

  // Log department data changes
  useEffect(() => {
    console.log("TrainingPanel - Department data changed:", props.data?.department);
    console.log("TrainingPanel - Department names:", props.data?.department?.map(dept => dept.name));
  }, [props.data?.department]);
  
  // Force re-render when system changes
  useEffect(() => {
    console.log("TrainingPanel - System changed, forcing re-render");
  }, [selectedSystem]);
  
  // Add null checks to prevent errors
  if (!props.data || !props.data.department || props.data.department.length === 0) {
    return (
      <div style={{ padding: "20px", textAlign: "center" }}>
        <p>Loading department data...</p>
        <p style={{ fontSize: "12px", color: "#666" }}>
          Current System: {selectedSystem} | Loading departments...
        </p>
      </div>
    );
  }
  if (editUpdate) {
    let min = 0;
    let max = props.data.training.length;
    setCurrentEdit(
      props.data.training[Math.floor(Math.random() * (max - min)) + min]
    );
    setEditUpdate(false);
  }
  console.log("=== TrainingPanel DEBUG ===");
  console.log("TrainingPanel - Rendering FormContainer with apiPrefix:", props.apiPrefix);
  console.log("TrainingPanel - selectedSystem:", selectedSystem);
  console.log("TrainingPanel - FormContainer key:", `addTraining-${selectedSystem}-${props.data.department.length}`);
  console.log("TrainingPanel - All props:", props);
  console.log("TrainingPanel - props.apiPrefix type:", typeof props.apiPrefix);
  console.log("TrainingPanel - props.apiPrefix value:", props.apiPrefix);
  
  return (
    <DataOptionPanel dataLabel="Training">
      <FormContainer
        dataHandler={props.dataHandler}
        action="addTraining"
        apiPrefix={props.apiPrefix}
        key={`addTraining-${selectedSystem}-${props.data.department.length}`}
        currentSystem={selectedSystem}
      >
        <TextInput label="Training Name" name="name"></TextInput>
        <TextInput label="Training Description" name="description"></TextInput>
        <SingleOptionInput
          label="Training Type"
          name="type"
          options={[
            { name: "Internal", value: "in", id: "in" },
            { name: "External", value: "ex", id: "ex" },
          ]}
          selected={selectedTrainingType}
          editChange={(selectedOption) => {
            console.log("TrainingPanel - Training Type changed to:", selectedOption);
            setSelectedTrainingType(selectedOption.id);
          }}
        ></SingleOptionInput>
        <SingleOptionInput
          label="System Type"
          name="system_type"
          options={[
            { name: "IATF", value: "IATF", id: "IATF" },
            { name: "EOHS", value: "EOHS", id: "EOHS" },
          ]}
          selected={selectedSystem}
          onSystemChange={(system) => {
            console.log("TrainingPanel - System changed to:", system);
            setSelectedSystem(system);
            if (props.onSystemChange) {
              props.onSystemChange(system);
            }
          }}
        ></SingleOptionInput>
                <MultiOptionInput
                  label="Departments"
                  name="depts"
                  options={props.data.department.map((ele) => {
                    let dt = {
                      id: ele.id,
                      name: ele.name,
                    };
                    return dt;
                  })}
                  key={`depts-${selectedSystem}-${props.data.department.length}`}
                ></MultiOptionInput>
                <div style={{ fontSize: "10px", color: "#666", marginTop: "5px" }}>
                  Debug: MultiOptionInput options = {JSON.stringify(props.data.department.map(dept => ({id: dept.id, name: dept.name})))}
                </div>
        <div style={{ fontSize: "10px", color: "#666", marginTop: "5px" }}>
          Debug: Current System = {selectedSystem} | Available departments = {props.data.department.length}
        </div>
        <div style={{ fontSize: "10px", color: "#666", marginTop: "5px" }}>
          Debug: Department names = {props.data.department.map(dept => dept.name).join(", ")}
        </div>
      </FormContainer>
      <FormContainer
        dataHandler={props.dataHandler}
        action="editTraining"
        apiPrefix=""
        key={Math.floor(Math.random() * 10000)}
        additionalData={[
          { name: "id", value: currentEdit.id },
          { name: "system_type", value: selectedSystem }
        ]}
        setEditUpdate={setEditUpdate}
      >
        <SingleOptionInput
          label="Training"
          name="training"
          options={props.data.training}
          selected={currentEdit.id}
          editChange={setCurrentEdit}
        ></SingleOptionInput>
        <TextInput
          label="Training Name"
          value={currentEdit.name}
          name="name"
        ></TextInput>
        <TextInput
          label="Training Description"
          value={currentEdit.description}
          name="description"
        ></TextInput>
        <SingleOptionInput
          label="Training Type"
          name="type"
          options={[
            { name: "Internal", value: "in", id: "in" },
            { name: "External", value: "ex", id: "ex" },
          ]}
          selected={currentEdit.type || 'in'}
          editChange={(selectedOption) => {
            console.log("TrainingPanel - Edit Training Type changed to:", selectedOption);
            setCurrentEdit({...currentEdit, type: selectedOption.id});
          }}
        ></SingleOptionInput>
        <MultiOptionInput
          label="Departments"
          name="depts"
          options={props.data.department.map((ele) => {
            let dt = {
              id: ele.id,
              name: ele.name,
            };
            return dt;
          })}
          value={props.data.links[currentEdit.id]}
        ></MultiOptionInput>
      </FormContainer>
      <FormContainer
        dataHandler={props.dataHandler}
        action="delTraining"
        apiPrefix=""
        key={Math.floor(Math.random() * 10000)}
        additionalData={[
          { name: "id", value: currentEdit.id },
          { name: "system_type", value: selectedSystem }
        ]}
        checkLen={props.data.training.length}
      >
        <SingleOptionInput
          label="Training"
          name="training"
          options={props.data.training}
          selected={currentEdit.id}
          editChange={setCurrentEdit}
        ></SingleOptionInput>
        <div></div>
      </FormContainer>
    </DataOptionPanel>
  );
};
export default TrainingPanel;
