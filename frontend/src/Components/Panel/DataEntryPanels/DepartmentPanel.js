import { useState } from "react";
import FormContainer from "../../form/FormContainer";
import SingleOptionInput from "../../form/inputs/SingleOptionInput";
import TextInput from "../../form/inputs/TextInput";
import DataOptionPanel from "./DataOptionPanel";

const DepartmentPanel = (props) => {
  let [currentEdit, setCurrentEdit] = useState(props.data?.department?.[0] || {});
  let [selectedSystemType, setSelectedSystemType] = useState('EOHS');
  
  // Add null checks to prevent errors
  if (!props.data) {
    return (
      <div style={{ padding: "20px", textAlign: "center" }}>
        <p>Loading department data...</p>
      </div>
    );
  }
  // console.log(props.data.department);
  return (
    <DataOptionPanel dataLabel="Department">
      <FormContainer dataHandler={props.dataHandler} action="addDept" apiPrefix="/eohs">
        <TextInput label="Department Name" name="name"></TextInput>
        <TextInput label="Department Head" name="head"></TextInput>
        <SingleOptionInput
          label="System Type"
          name="system_type"
          value={selectedSystemType}
          options={[
            { name: "IATF", value: "IATF", id: "IATF" },
            { name: "EOHS", value: "EOHS", id: "EOHS" },
          ]}
          selected={selectedSystemType}
          editChange={(selectedOption) => {
            console.log("DepartmentPanel - System Type changed to:", selectedOption);
            setSelectedSystemType(selectedOption.id);
          }}
        ></SingleOptionInput>
      </FormContainer>
      <FormContainer
        dataHandler={props.dataHandler}
        action="editDept"
        apiPrefix="/eohs"
        additionalData={currentEdit.id ? [{ name: "id", value: currentEdit.id }] : []}
      >
        <SingleOptionInput
          label="Department"
          name="dept"
          options={props.data.department}
          selected={currentEdit.id}
          editChange={setCurrentEdit}
        ></SingleOptionInput>
        <TextInput
          label="Department name"
          value={currentEdit.name}
          name="name"
        ></TextInput>
        <TextInput
          label="Department Head"
          value={currentEdit.head}
          name="head"
        ></TextInput>
      </FormContainer>
      <FormContainer
        dataHandler={props.dataHandler}
        action="delDept"
        apiPrefix="/eohs"
        additionalData={[
          { name: "id", value: currentEdit.id }
        ]}
      >
        <SingleOptionInput
          label="Department"
          name="dept"
          options={props.data.department}
          selected={currentEdit.id}
          editChange={setCurrentEdit}
        ></SingleOptionInput>
      </FormContainer>
    </DataOptionPanel>
  );
};
export default DepartmentPanel;
