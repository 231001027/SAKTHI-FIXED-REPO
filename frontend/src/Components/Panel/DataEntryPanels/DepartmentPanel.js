import { useState, useEffect } from "react";
import FormContainer from "../../form/FormContainer";
import SingleOptionInput from "../../form/inputs/SingleOptionInput";
import TextInput from "../../form/inputs/TextInput";
import DataOptionPanel from "./DataOptionPanel";

const DepartmentPanel = (props) => {
  const defaultSystem = props.apiPrefix === "/iatf" ? "IATF" : "EOHS";
  let [currentEdit, setCurrentEdit] = useState(props.data?.department?.[0] || {});
  let [selectedSystemType, setSelectedSystemType] = useState(defaultSystem);

  useEffect(() => {
    setSelectedSystemType(props.apiPrefix === "/iatf" ? "IATF" : "EOHS");
  }, [props.apiPrefix]);

  useEffect(() => {
    const depts = props.data?.department;
    if (depts && depts.length > 0) {
      const first = depts[0];
      setCurrentEdit((prev) => (prev && depts.some((d) => d.id === prev.id)) ? prev : first);
    } else {
      setCurrentEdit({});
    }
  }, [props.data?.department]);

  // Add null checks to prevent errors
  if (!props.data) {
    return (
      <div style={{ padding: "20px", textAlign: "center" }}>
        <p>Loading department data...</p>
      </div>
    );
  }
  // console.log(props.data.department);
  const apiPrefix = props.apiPrefix || "/eohs";
  const departmentOptions = (props.data.department || []).map((d) =>
    typeof d === "object" && d !== null && "id" in d
      ? { id: d.id, name: d.name || String(d.id) }
      : { id: d, name: String(d) }
  );

  return (
    <DataOptionPanel dataLabel="Department">
      <FormContainer
        dataHandler={props.dataHandler}
        action="addDept"
        apiPrefix={apiPrefix}
        onAddDeptSuccess={props.onAddDeptSuccess}
      >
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
            setSelectedSystemType(selectedOption.id);
          }}
        ></SingleOptionInput>
      </FormContainer>
      <FormContainer
        dataHandler={props.dataHandler}
        action="editDept"
        apiPrefix={apiPrefix}
        additionalData={currentEdit.id ? [{ name: "id", value: currentEdit.id }] : []}
      >
        <SingleOptionInput
          label="Department"
          name="dept"
          options={departmentOptions}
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
        apiPrefix={apiPrefix}
        additionalData={[
          { name: "id", value: currentEdit.id }
        ]}
      >
        <SingleOptionInput
          label="Department"
          name="dept"
          options={departmentOptions}
          selected={currentEdit.id}
          editChange={setCurrentEdit}
        ></SingleOptionInput>
      </FormContainer>
    </DataOptionPanel>
  );
};
export default DepartmentPanel;
