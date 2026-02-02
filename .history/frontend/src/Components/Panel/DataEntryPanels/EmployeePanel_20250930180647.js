import { useState, useEffect } from "react";
import FormContainer from "../../form/FormContainer";
import SingleOptionInput from "../../form/inputs/SingleOptionInput";
import TextInput from "../../form/inputs/TextInput";
import DataOptionPanel from "./DataOptionPanel";
import TextInputHint from "../../form/inputs/TextInputHint";
import FileInput from "../../form/inputs/FileInput";

const EmployeePanel = (props) => {
  let [employeeHint, setEmployeeHint] = useState("");
  let [currentEdit, setCurrentEdit] = useState(props.data?.employees?.[0] || {});
  const [currentDepartment, setCurrentDepartment] = useState(null);
  const [currentDesignation, setCurrentDesignation] = useState(null);

  // Initialize current department
  useEffect(() => {
    if (props.data.department && props.data.department.length > 0) {
      setCurrentDepartment(props.data.department[0]);
    }
  }, [props.data.department]);

  // Initialize current designation
  useEffect(() => {
    if (props.data.designation && props.data.designation.length > 0) {
      setCurrentDesignation(props.data.designation[0]);
    }
  }, [props.data.designation]);

  // Handle department selection
  const handleDepartmentChange = (selectedDepartment) => {
    setCurrentDepartment(selectedDepartment);
  };

  // Handle designation selection
  const handleDesignationChange = (selectedDesignation) => {
    setCurrentDesignation(selectedDesignation);
  };
  
  // Add null checks to prevent errors
  if (!props.data || !props.data.employees || props.data.employees.length === 0) {
    return (
      <div style={{ padding: "20px", textAlign: "center" }}>
        <p>Loading employee data...</p>
      </div>
    );
  }
  return (
    <DataOptionPanel dataLabel="Employee">
      <FormContainer
        dataHandler={props.dataHandler}
        action="addEmployee" apiPrefix={props.apiPrefix}
        key={Math.floor(Math.random() * 10000)}
      >
        <TextInput label="Employee ID" name="emp_id"></TextInput>
        <TextInput label="Employee Name" name="name"></TextInput>
        <SingleOptionInput
          label="Department"
          name="department_id"
          value={currentDepartment?.id || ''}
          options={props.data.department?.map(department => ({
            id: department.id,
            name: department.name
          })) || []}
          editChange={handleDepartmentChange}
        ></SingleOptionInput>
        <SingleOptionInput
          label="Designation"
          name="designation_id"
          value={currentDesignation?.id || ''}
          options={props.data.designation?.map(designation => ({
            id: designation.id,
            name: designation.name
          })) || []}
          editChange={handleDesignationChange}
        ></SingleOptionInput>
        <FileInput
          department={props.data.department}
          designation={props.data.designation}
          dataHandler={props.dataHandler}
          apiPrefix={props.apiPrefix || ''}
        ></FileInput>
      </FormContainer>
      {props.data.employees.length != 0 && currentEdit ? (
        <FormContainer
          dataHandler={props.dataHandler}
          action="editEmployee" apiPrefix={props.apiPrefix}
          key={Math.floor(Math.random() * 10000)}
          additionalData={[{ name: "id", value: currentEdit.id }]}
        >
          <TextInputHint
            label="Trainer Name (Hint)"
            setHint={setEmployeeHint}
            value={employeeHint}
          ></TextInputHint>
          <SingleOptionInput
            label="Select Employee"
            name="cname"
            options={
              props.data.employees.filter((ele) => {
                return (
                  ele.name.toLowerCase().indexOf(employeeHint.toLowerCase()) !==
                  -1
                );
              }).length == 0
                ? props.data.employees
                : props.data.employees.filter((ele) => {
                    return (
                      ele.name
                        .toLowerCase()
                        .indexOf(employeeHint.toLowerCase()) !== -1
                    );
                  })
            }
            selected={currentEdit.id}
            editChange={setCurrentEdit}
          ></SingleOptionInput>
          <TextInput
            label="New Employee ID"
            name="emp_id"
            value={currentEdit.emp_id}
          ></TextInput>
          <TextInput
            label="New Employee Name"
            value={currentEdit.name}
            name="name"
          ></TextInput>
          <SingleOptionInput
            label="New Department"
            name="department_id"
            options={props.data.department}
            selected={currentEdit.department_id}
            value={currentEdit.department_id}
          ></SingleOptionInput>
          <SingleOptionInput
            label="New Designation"
            name="designation_id"
            selected={currentEdit.designation_id}
            options={props.data.designation}
            value={currentEdit.designation_id}
          ></SingleOptionInput>
        </FormContainer>
      ) : (
        <h1>no data present</h1>
      )}
      {props.data.employees.length != 0 && currentEdit ? (
        <FormContainer
          dataHandler={props.dataHandler}
          action="delEmployee" apiPrefix={props.apiPrefix}
          key={Math.floor(Math.random() * 10000)}
          additionalData={[{ name: "id", value: currentEdit.id }]}
        >
          <TextInputHint
            label="Trainer Name (Hint)"
            setHint={setEmployeeHint}
            value={employeeHint}
          ></TextInputHint>
          <SingleOptionInput
            label="Select Employee"
            name="cname"
            options={
              props.data.employees.filter((ele) => {
                return (
                  ele.name.toLowerCase().indexOf(employeeHint.toLowerCase()) !==
                  -1
                );
              }).length == 0
                ? props.data.employees
                : props.data.employees.filter((ele) => {
                    return (
                      ele.name
                        .toLowerCase()
                        .indexOf(employeeHint.toLowerCase()) !== -1
                    );
                  })
            }
            selected={currentEdit.id}
            editChange={setCurrentEdit}
          ></SingleOptionInput>
          <SingleOptionInput
            label="Department"
            name="ndept"
            disabled={true}
            options={props.data.department}
            selected={currentEdit.department_id}
            value={currentEdit.department_id}
          ></SingleOptionInput>
          <TextInput
            label="Employee ID"
            name="emp_id"
            value={currentEdit.emp_id}
            disabled={true}
          ></TextInput>
        </FormContainer>
      ) : (
        <h1>no data present</h1>
      )}
    </DataOptionPanel>
  );
};
export default EmployeePanel;
