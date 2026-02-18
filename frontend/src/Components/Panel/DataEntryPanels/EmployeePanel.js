import { useState, useEffect } from "react";
import FormContainer from "../../form/FormContainer";
import SingleOptionInput from "../../form/inputs/SingleOptionInput";
import TextInput from "../../form/inputs/TextInput";
import DataOptionPanel from "./DataOptionPanel";
import TextInputHint from "../../form/inputs/TextInputHint";
import FileInput from "../../form/inputs/FileInput";
import axios from "axios";
import { API_BASE_URL } from "../../../config";

const EmployeePanel = (props) => {
  const currentSystem = props.apiPrefix === '/iatf' ? 'IATF' : 'EOHS';
  let [employeeHint, setEmployeeHint] = useState("");
  let [currentEdit, setCurrentEdit] = useState(props.data?.employees?.[0] || {});
  const [currentDepartment, setCurrentDepartment] = useState(null);
  const [currentDesignation, setCurrentDesignation] = useState(null);
  const [selectedSystemType, setSelectedSystemType] = useState(currentSystem);
  const [filteredDepartments, setFilteredDepartments] = useState([]);
  const [otherSystemDepartments, setOtherSystemDepartments] = useState([]);
  const [isLoadingOtherSystem, setIsLoadingOtherSystem] = useState(false);

  // Keep selected system type in sync with current panel (IATF vs EOHS)
  useEffect(() => {
    setSelectedSystemType(props.apiPrefix === '/iatf' ? 'IATF' : 'EOHS');
  }, [props.apiPrefix]);

  // Build department list: use current system's data when types match, else other system's fetched list
  useEffect(() => {
    const currentSystem = props.apiPrefix === '/iatf' ? 'IATF' : 'EOHS';
    const safeDepts = Array.isArray(props.data?.department) ? props.data.department : [];

    let filtered;
    if (selectedSystemType === currentSystem) {
      filtered = safeDepts;
    } else {
      filtered = otherSystemDepartments.length > 0 ? otherSystemDepartments : safeDepts;
    }

    setFilteredDepartments(filtered);
    if (filtered.length > 0) {
      setCurrentDepartment((prev) => {
        const stillValid = prev && filtered.some((d) => d.id === prev.id);
        return stillValid ? prev : filtered[0];
      });
    } else {
      setCurrentDepartment(null);
    }
  }, [props.data?.department, selectedSystemType, props.apiPrefix, otherSystemDepartments]);

  // When user selects the other system type, fetch that system's departments
  useEffect(() => {
    const currentSystem = props.apiPrefix === '/iatf' ? 'IATF' : 'EOHS';
    if (selectedSystemType !== currentSystem) {
      fetchOtherSystemDepartments(selectedSystemType);
    }
  }, [selectedSystemType, props.apiPrefix]);

  // Refetch when Employee panel is shown so Designation/Department dropdowns have latest data (e.g. after Excel upload)
  useEffect(() => {
    if (props.dataHandler && typeof props.dataHandler.updateData === "function") {
      props.dataHandler.updateData();
    }
  }, []);

  // Designation list: use both possible sources (main + filter) so dropdown is never stale
  const designationList = Array.isArray(props.data?.designation)
    ? props.data.designation
    : Array.isArray(props.data?.filter?.designation)
    ? props.data.filter.designation
    : [];

  // Initialize current designation when list updates (e.g. after Excel upload or add in Designation panel)
  useEffect(() => {
    const list = Array.isArray(props.data?.designation)
      ? props.data.designation
      : Array.isArray(props.data?.filter?.designation)
      ? props.data.filter.designation
      : [];
    if (list.length > 0) {
      setCurrentDesignation((prev) => {
        const stillValid = prev && list.some((d) => d.id == prev.id);
        return stillValid ? prev : list[0];
      });
    } else {
      setCurrentDesignation(null);
    }
  }, [props.data?.designation, props.data?.filter?.designation]);

  // When employees list updates (e.g. after Excel upload), keep selection in sync
  useEffect(() => {
    const employees = props.data?.employees;
    if (!Array.isArray(employees) || employees.length === 0) return;
    setCurrentEdit((prev) => {
      const stillInList = prev?.id && employees.some((e) => e.id === prev.id);
      return stillInList ? prev : employees[0];
    });
  }, [props.data?.employees]);

  // Handle department selection
  const handleDepartmentChange = (selectedDepartment) => {
    setCurrentDepartment(selectedDepartment);
  };

  // Handle designation selection
  const handleDesignationChange = (selectedDesignation) => {
    setCurrentDesignation(selectedDesignation);
  };

  // Fetch departments from the other system's API (IATF or EOHS)
  const fetchOtherSystemDepartments = async (system) => {
    const endpoint = system === 'IATF' ? '/iatf' : '/eohs';
    const url = `${API_BASE_URL}${endpoint}`;
    setIsLoadingOtherSystem(true);
    try {
      const response = await axios.get(url);
      const depts = response.data?.department ?? [];
      setOtherSystemDepartments(Array.isArray(depts) ? depts : []);
    } catch (error) {
      console.error(`EmployeePanel - Error fetching ${system} departments:`, error);
      setOtherSystemDepartments([]);
    } finally {
      setIsLoadingOtherSystem(false);
    }
  };
  
  // Add null checks to prevent errors
  if (!props.data) {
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
          label="System Type"
          name="system_type"
          value={selectedSystemType}
          options={[
            { name: "EOHS", value: "EOHS", id: "EOHS" },
            { name: "IATF", value: "IATF", id: "IATF" },
          ]}
          editChange={(selectedOption) => {
            console.log("EmployeePanel - System Type changed to:", selectedOption);
            setSelectedSystemType(selectedOption.id);
          }}
        ></SingleOptionInput>
        <SingleOptionInput
          label={`Department ${isLoadingOtherSystem ? '(Loading...)' : ''}`}
          name="department_id"
          value={currentDepartment?.id || ''}
          options={filteredDepartments?.map(department => ({
            id: department.id,
            name: department.name
          })) || []}
          editChange={handleDepartmentChange}
        ></SingleOptionInput>
        {isLoadingOtherSystem && (
          <div style={{ fontSize: "12px", color: "#666", marginTop: "5px" }}>
            Loading {selectedSystemType} departments...
          </div>
        )}
        <div style={{ fontSize: "10px", color: "#666", marginTop: "5px" }}>
          Debug: Current System = {props.apiPrefix === '/iatf' ? 'IATF' : 'EOHS'} | Selected System = {selectedSystemType} | Filtered Departments = {filteredDepartments.length} | All Departments = {otherSystemDepartments.length}
        </div>
        <SingleOptionInput
          label="Designation"
          name="designation_id"
          value={currentDesignation?.id || ''}
          options={designationList.map((d) => ({
            id: d.id,
            name: d.name != null ? String(d.name) : ""
          }))}
          editChange={handleDesignationChange}
        ></SingleOptionInput>
        <FileInput
          department={props.data.department}
          designation={designationList}
          dataHandler={props.dataHandler}
          apiPrefix={props.apiPrefix || ''}
        ></FileInput>
      </FormContainer>
      {props.data.employees.length != 0 && currentEdit ? (
        <FormContainer
          dataHandler={props.dataHandler}
          action="editEmployee" apiPrefix={props.apiPrefix}
          key={Math.floor(Math.random() * 10000)}
          additionalData={currentEdit.id ? [{ name: "id", value: currentEdit.id }] : []}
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
            options={designationList.map((d) => ({ id: d.id, name: d.name != null ? String(d.name) : "" }))}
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
          additionalData={currentEdit.id ? [{ name: "id", value: currentEdit.id }] : []}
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
