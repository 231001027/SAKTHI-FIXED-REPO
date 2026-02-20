import React, { useEffect } from "react";
import { useState } from "react";
import axios from "axios";
import Log from "./Log";
import { API_BASE_URL } from "../../config";

const { default: Submit } = require("./inputs/Submit");

let FormContainer = (props) => {
  console.log("FormContainer - Component rendered with props:", props);
  console.log("FormContainer - props.apiPrefix:", props.apiPrefix);
  console.log("FormContainer - props.apiPrefix type:", typeof props.apiPrefix);
  console.log("FormContainer - props.apiPrefix value:", props.apiPrefix);
  let [dataState, setDataState] = useState([]);
  let [refresh, setRefresh] = useState(true);
  
  // Force re-render when apiPrefix changes
  useEffect(() => {
    console.log("FormContainer - useEffect triggered, apiPrefix:", props.apiPrefix);
  }, [props.apiPrefix]);

  let [logText, setLogText] = useState("");
  let [dangerLog, setDangerLog] = useState(false);
  if (dataState.length == 0) {
    let data = [];
    const children = Array.isArray(props.children) ? props.children : [props.children];
    children.map((element, index) => {
      if (!element || !element.type) {
        console.log("FormContainer - Skipping invalid element at index:", index, element);
        return; // Skip undefined elements
      }
      if (element && element.type && element.type.displayName == "TextInput") {
        if ("value" in element.props) {
          data.push({ value: element.props.value, name: element.props.name });
        } else {
          data.push({ value: "", name: element.props.name });
        }
      } else if (element && element.type && element.type.displayName == "SingleOptionInput") {
        if ("value" in element.props) {
          data.push({
            value: element.props.value,
            name: element.props.name,
            options: element.props.options,
          });
        } else {
          data.push({
            name: element.props.name,
            options: element.props.options || [],
            value: (element.props.options && element.props.options.length > 0) ? element.props.options[0].value : "",
          });
        }
      } else if (element && element.type && element.type.displayName == "MultiOptionInput") {
        if ("value" in element.props) {
          data.push({
            name: element.props.name,
            value: element.props.value,
            options: element.props.options || [],
          });
        } else {
          data.push({
            name: element.props.name,
            value: [],
            options: element.props.options || [],
          });
        }
      } else if (element && element.type && element.type.displayName == "MultiFieldSelect") {
        if ("value" in element.props) {
          data.push({
            name: element.props.name,
            options: element.props.options || [],
            value: element.props.value,
          });
        } else {
          data.push({
            name: element.props.name,
            options: element.props.options || [],
            value: [],
          });
        }
      } else if (element && element.type && element.type.displayName == "FileUpload") {
        if ("value" in element.props) {
          data.push({
            value: element.props.value,
            name: "f@j" + element.props.name,
          });
        } else {
          data.push({ value: "", name: "f@j" + element.props.name });
        }
      } else {
        data.push([]);
      }
    });
    setDataState(data);
  }

  const submit = async (e) => {
    let data = {};
    if (props.checkLen)
      if (props.checkLen == 1) {
        alert("only one data present! create other data to delete this");
        return;
      }
    for (let el in dataState) {
      let ele = dataState[el];
      if (!ele || !("value" in ele)) {
        console.log("FormContainer - Skipping invalid data element:", el, ele);
        continue;
      }

      if (!("options" in ele)) {
        if (ele.value == "") {
          setDangerLog(true);
          setLogText("Field cannot be empty");
          alert("Fields cannot be empty");
        } else {
          setLogText("");
        }
      }
      
      // Don't send UI-only fields to the backend (avoids "Invalid column name" errors)
      if (ele.name === "schedule_selector" || ele.name === "schedule_id") continue;
      // Special handling for employee selection in nomination and attendance
      if (ele.name === "employees" && Array.isArray(ele.value)) {
        // Map employee IDs to name_id field for backend
        data["name_id"] = ele.value;
      } else {
        data[ele.name] = ele.value;
      }
    }
    if (props.additionalData) {
      for (let el in props.additionalData) {
        let ele = props.additionalData[el];
        if (ele && ele.name && ele.value !== undefined) {
          data[ele.name] = ele.value;
        }
      }
    }
    if (data["depts"]) {
      if (Array.isArray(data["depts"])) {
        if (data["depts"].length == 0) {
          alert("select atleast one department");
          return;
        }
      }
    }
    // IATF and EOHS employee tables have no emp_id column; strip so backend never gets it
    if ((props.action === "addEmployee" || props.action === "editEmployee") && (props.apiPrefix === "/iatf" || props.apiPrefix === "/eohs")) {
      delete data.emp_id;
    }

  console.log("=== FormContainer DEBUG ===");
  console.log("Form data being sent:", data);
  console.log("API Prefix:", props.apiPrefix);
  console.log("Action:", props.action);
  console.log("Full URL:", API_BASE_URL + (props.apiPrefix || "") + "/" + props.action);
  console.log("FormContainer - props.apiPrefix:", props.apiPrefix);
  console.log("FormContainer - props.action:", props.action);
  console.log("FormContainer - All props:", props);
  console.log("FormContainer - Component key:", props.key);
  console.log("FormContainer - tp_code field:", data.tp_code);
  console.log("FormContainer - training_area field:", data.training_area);
    
    // Determine the correct API prefix so IATF data goes to /iatf and EOHS to /eohs
    const systemTypeActions = ["addDept", "editDept", "delDept"];
    let finalApiPrefix;

    if (props.action === "addDept" && (data.system_type === "IATF" || data.system_type === "EOHS")) {
      // Add form: use the form's System Type dropdown so selecting IATF actually adds to IATF
      finalApiPrefix = data.system_type === "IATF" ? "/iatf" : "/eohs";
      console.log("FormContainer - addDept using form system_type:", data.system_type, "->", finalApiPrefix);
    } else if (systemTypeActions.includes(props.action) && data.system_type && !props.apiPrefix) {
      // No apiPrefix provided: use generic endpoint that routes by system_type
      finalApiPrefix = "";
      console.log("FormContainer - Using generic endpoint for system_type action");
    } else {
      // Use system-specific endpoint from panel (edit/delete use current panel context)
      finalApiPrefix = props.apiPrefix || "";
      if (!finalApiPrefix && props.currentSystem) {
        finalApiPrefix = props.currentSystem === 'IATF' ? '/iatf' : '/eohs';
      }
      if (!finalApiPrefix) {
        finalApiPrefix = '/eohs'; // Default fallback
      }
    }
    
    console.log("FormContainer - Final apiPrefix being used:", finalApiPrefix);
    console.log("FormContainer - Full URL being called:", API_BASE_URL + finalApiPrefix + "/" + props.action);
    console.log("FormContainer - system_type in data:", data.system_type);
    
    axios
      .post(
        API_BASE_URL + finalApiPrefix + "/" + props.action,
        data
      )
      .then(async function (response) {
        console.log("FormContainer - Response received:", response);
        console.log("FormContainer - Response status:", response.status);
        console.log("FormContainer - Response data:", response.data);
        
        if (response.status === 200 && (
          response.data.status === "success" || 
          response.data === "Data Insertion Successfull" ||
          response.data === "Data Entry Successfull" ||
          response.data === "Data Deletion Successfull"
        )) {
          setDangerLog(false);
          setLogText("Data Entry Success");
          alert("Data Entry Success");
          // When addDept succeeded, switch view to that system so Edit dropdown shows the new department
          const didSwitchSystem = props.action === "addDept" && typeof props.onAddDeptSuccess === "function";
          if (didSwitchSystem) {
            const system = finalApiPrefix === "/iatf" ? "IATF" : "EOHS";
            props.onAddDeptSuccess(system);
          }
          // Refetch current list (skip if we switched system — parent will refetch for the new system)
          if (!didSwitchSystem) {
            try {
              if (props.dataHandler && props.dataHandler.updateData) {
                await props.dataHandler.updateData();
                // For add actions, refetch again after delay so new DB row is visible (avoids "added but not showing")
                const isAddAction = props.action && props.action.startsWith("add");
                if (isAddAction) {
                  await new Promise((r) => setTimeout(r, 500));
                  await props.dataHandler.updateData();
                  await new Promise((r) => setTimeout(r, 300));
                  await props.dataHandler.updateData();
                }
              }
            } catch (updateError) {
              console.log("FormContainer - Error updating data:", updateError);
            }
          }
        } else {
          setDangerLog(true);
          setLogText(response.data?.message || response.data || "Data Entry Failed");
          alert(response.data?.message || response.data || "Data Entry Failed");
        }
        
        if (props.setEditUpdate) props.setEditUpdate(true);
      })
      .catch(function (error) {
        console.log("FormContainer - Error occurred:", error);
        setDangerLog(true);
        let errorMessage = "Unknown error occurred";
        
        if (error.response?.data) {
          if (typeof error.response.data === 'string') {
            errorMessage = error.response.data;
          } else if (error.response.data.message) {
            errorMessage = error.response.data.message;
          } else {
            errorMessage = JSON.stringify(error.response.data);
          }
        } else if (error.message) {
          errorMessage = error.message;
        }
        
        setLogText("Error: " + errorMessage);
        alert("Error: " + errorMessage);
      });
  };

  const action = props.action;
  let indexELement;
  if (props.children && props.children[0] && props.children[0].type && props.children[0].type.displayName == "TextInputHint") indexELement = 0;
  else indexELement = 0;
  return (
    <div className="form-container">
      {dataState.length != 0
        ? (Array.isArray(props.children) ? props.children : [props.children]).map((element, index) => {
            if (!element || !React.isValidElement(element)) {
              console.warn("FormContainer - Invalid element at index:", index, element);
              return null;
            }
            indexELement += 1;
            return React.cloneElement(element, {
              data: dataState,
              setDataState: setDataState,
              index: indexELement - 1,
            });
          })
        : null}
      <Submit sendData={submit}></Submit>
      <br></br>
      <Log text={logText} danger={dangerLog}></Log>
    </div>
  );
};

export default FormContainer;
