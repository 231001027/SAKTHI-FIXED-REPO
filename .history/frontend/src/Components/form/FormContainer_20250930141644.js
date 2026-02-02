import React, { useEffect } from "react";
import { useState } from "react";
import axios from "axios";
import Log from "./Log";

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
    props.children.map((element) => {
      if (element.type.displayName == "TextInput") {
        if ("value" in element.props) {
          data.push({ value: element.props.value, name: element.props.name });
        } else {
          data.push({ value: "", name: element.props.name });
        }
      } else if (element.type.displayName == "SingleOptionInput") {
        if ("value" in element.props) {
          data.push({
            value: element.props.value,
            name: element.props.name,
            options: element.props.options,
          });
        } else {
          data.push({
            name: element.props.name,
            options: element.props.options,
            value: element.props.options[0].value,
          });
        }
      } else if (element.type.displayName == "MultiOptionInput") {
        if ("value" in element.props) {
          data.push({
            name: element.props.name,
            value: element.props.value,
            options: element.props.options,
          });
        } else {
          data.push({
            name: element.props.name,
            value: [],
            options: element.props.options,
          });
        }
      } else if (element.type.displayName == "MultiFieldSelect") {
        if ("value" in element.props) {
          data.push({
            name: element.props.name,
            options: element.props.options,
            value: element.props.value,
          });
        } else {
          data.push({
            name: element.props.name,
            options: element.props.options,
            value: [],
          });
        }
      } else if (element.type.displayName == "FileUpload") {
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
      if (!("value" in ele)) {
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
      data[ele.name] = ele.value;
    }
    for (let el in props.additionalData) {
      let ele = props.additionalData[el];
      data[ele.name] = ele.value;
    }
    if (data["depts"]) {
      if (Array.isArray(data["depts"])) {
        if (data["depts"].length == 0) {
          alert("select atleast one department");
          return;
        }
      }
    }

  console.log("=== FormContainer DEBUG ===");
  console.log("Form data being sent:", data);
  console.log("API Prefix:", props.apiPrefix);
  console.log("Action:", props.action);
  console.log("Full URL:", "http://" + window.location.hostname + ":8001" + (props.apiPrefix || "") + "/" + props.action);
  console.log("FormContainer - props.apiPrefix:", props.apiPrefix);
  console.log("FormContainer - props.action:", props.action);
  console.log("FormContainer - All props:", props);
  console.log("FormContainer - Component key:", props.key);
  console.log("FormContainer - tp_code field:", data.tp_code);
  console.log("FormContainer - training_area field:", data.training_area);
    
    // Determine the correct API prefix
    // For system_type actions, use generic endpoint (no prefix)
    const systemTypeActions = ["addDept", "editDept", "delDept"];
    let finalApiPrefix;
    
    if (systemTypeActions.includes(props.action) && data.system_type) {
      // Use generic endpoint for actions with system_type
      finalApiPrefix = "";
      console.log("FormContainer - Using generic endpoint for system_type action");
    } else {
      // Use system-specific endpoint
      finalApiPrefix = props.apiPrefix || "";
      if (!finalApiPrefix && props.currentSystem) {
        finalApiPrefix = props.currentSystem === 'IATF' ? '/iatf' : '/eohs';
      }
      if (!finalApiPrefix) {
        finalApiPrefix = '/eohs'; // Default fallback
      }
    }
    
    console.log("FormContainer - Final apiPrefix being used:", finalApiPrefix);
    console.log("FormContainer - Full URL being called:", "http://" + window.location.hostname + ":8001" + finalApiPrefix + "/" + props.action);
    console.log("FormContainer - system_type in data:", data.system_type);
    
    axios
      .post(
        "http://" + window.location.hostname + ":8001" + finalApiPrefix + "/" + props.action,
        data
      )
      .then(async function (response) {
        console.log("FormContainer - Response received:", response);
        console.log("FormContainer - Response status:", response.status);
        console.log("FormContainer - Response data:", response.data);
        
        if (response.status === 200 && response.data.status === "success") {
          setDangerLog(false);
          setLogText("Data Entry Success");
          alert("Data Entry Success");
          // Update data after successful submission
          try {
            if (props.dataHandler && props.dataHandler.updateData) {
              await props.dataHandler.updateData();
            }
          } catch (updateError) {
            console.log("FormContainer - Error updating data:", updateError);
          }
        } else {
          setDangerLog(true);
          setLogText(response.data?.message || "Data Entry Failed");
          alert(response.data?.message || "Data Entry Failed");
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
  if (props.children[0].type.displayName == "TextInputHint") indexELement = 0;
  else indexELement = 0;
  return (
    <div className="form-container">
      {dataState.length != 0
        ? props.children.map((element) => {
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
