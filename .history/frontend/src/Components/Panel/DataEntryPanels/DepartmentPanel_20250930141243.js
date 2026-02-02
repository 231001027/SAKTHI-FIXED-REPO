import { useState } from "react";
import FormContainer from "../../form/FormContainer";
import SingleOptionInput from "../../form/inputs/SingleOptionInput";
import TextInput from "../../form/inputs/TextInput";
import DataOptionPanel from "./DataOptionPanel";

const DepartmentPanel = (props) => {
  let [currentEdit, setCurrentEdit] = useState(props.data?.department?.[0] || {});
  let [selectedSystemType, setSelectedSystemType] = useState('EOHS');
  
  // Add null checks to prevent errors
  if (!props.data || !props.data.department || props.data.department.length === 0) {
    return (
      <div style={{ padding: "20px", textAlign: "center" }}>
        <p>Loading department data...</p>
      </div>
    );
  }
  // console.log(props.data.department);
  return (
    <DataOptionPanel dataLabel="Department">
      <FormContainer dataHandler={props.dataHandler} action="addDept" apiPrefix={props.apiPrefix}>
        <TextInput label="Department Name" name="name"></TextInput>
        <TextInput label="Department Head" name="head"></TextInput>
        <SingleOptionInput
          label="System Type"
          name="system_type"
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
        apiPrefix={props.apiPrefix}
        additionalData={[{ name: "id", value: currentEdit.id }]}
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
        <SingleOptionInput
          label="System Type"
          name="system_type"
          options={[
            { name: "IATF", value: "IATF", id: "IATF" },
            { name: "EOHS", value: "EOHS", id: "EOHS" },
          ]}
          selected={currentEdit.system_type || 'EOHS'}
          editChange={(selectedOption) => {
            console.log("DepartmentPanel - Edit System Type changed to:", selectedOption);
            setCurrentEdit({...currentEdit, system_type: selectedOption.id});
          }}
        ></SingleOptionInput>
      </FormContainer>
      <FormContainer
        dataHandler={props.dataHandler}
        action="delDept"
        apiPrefix={props.apiPrefix}
        additionalData={[
          { name: "id", value: currentEdit.id },
          { name: "system_type", value: currentEdit.system_type || 'EOHS' }
        ]}
        checkLen={props.data.department.length}
      >
        <SingleOptionInput
          label="Department"
          name="dept"
          options={props.data.department}
          selected={currentEdit.id}
          editChange={setCurrentEdit}
        ></SingleOptionInput>
        <SingleOptionInput
          label="System Type"
          name="system_type"
          options={[
            { name: "IATF", value: "IATF", id: "IATF" },
            { name: "EOHS", value: "EOHS", id: "EOHS" },
          ]}
          selected={currentEdit.system_type || 'EOHS'}
          editChange={(selectedOption) => {
            console.log("DepartmentPanel - Delete System Type changed to:", selectedOption);
            setCurrentEdit({...currentEdit, system_type: selectedOption.id});
          }}
        ></SingleOptionInput>
      </FormContainer>
    </DataOptionPanel>
  );
};
export default DepartmentPanel;
