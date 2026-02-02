import { useState, useEffect } from "react";
import FormContainer from "../../form/FormContainer";
import DataOptionPanel from "./DataOptionPanel";
import SingleOptionInput from "../../form/inputs/SingleOptionInput";
import MultiFieldSelect from "../../form/inputs/MultiFieldSelect";
import TextInput from "../../form/inputs/TextInput";
import TextInputHint from "../../form/inputs/TextInputHint";
import FileUpload from "../../form/inputs/FileUpload";

const AttendancePanel = (props) => {
  // State management based on working example
  let [employeeHint, setEmployeeHint] = useState("");
  let [currentEdit, setCurrentEdit] = useState(props.data?.schedule?.[0] || {});
  let [currentTraining, setCurrentTraining] = useState(
    props.data?.schedule?.length > 0
      ? props.data.training?.filter(
          (ele) => ele.id == props.data.schedule[0].name_id
        )[0]
      : null
  );

  // Data processing variables
  let scheduleMap = [];
  let option = [];

  // Build schedule map with display names
  if (props.data?.schedule?.length > 0) {
    scheduleMap = props.data.schedule.map((ele) => {
      let k = JSON.parse(JSON.stringify(ele));
      k["name"] = k["tp_code"];
      return k;
    });

    // Handle training-schedule synchronization
    if (currentTraining && currentEdit.name_id != currentTraining.id) {
      let data = scheduleMap.filter((ele) => {
        return ele.name_id == currentTraining.id;
      });
      if (data.length == 0) {
        setCurrentTraining(
          props.data.training?.filter((ele) => ele.id == currentEdit.name_id)[0]
        );
      } else {
        setCurrentEdit(data[0]);
      }
    }

    // Build employee options based on nominations for current schedule
    props.data.nominationtable?.forEach((ele) => {
      if (ele.training_id == currentEdit.id) {
        let data = JSON.parse(
          JSON.stringify(
            props.data.employees?.filter((el) => el.id == ele.employee_id)[0]
          )
        );
        if (data) {
          data["department_name"] = props.data.department?.filter(
            (el) => data["department_id"] == el.id
          )[0]?.name || "Unknown Department";
          option.push(data);
        }
      }
    });

    // Apply employee name hint filtering
    option = option.filter((ele) => {
      return ele.name.toLowerCase().indexOf(employeeHint.toLowerCase()) !== -1;
    });
  }

  // Handle training selection change
  const handleTrainingChange = (selectedTraining) => {
    setCurrentTraining(selectedTraining);
    // Reset to first schedule of selected training
    const schedulesForTraining = scheduleMap.filter((ele) => {
      return ele.name_id == selectedTraining.id;
    });
    if (schedulesForTraining.length > 0) {
      setCurrentEdit(schedulesForTraining[0]);
    }
  };

  // Loading state
  if (!props.data || !props.data.schedule || !props.data.training) {
    return (
      <DataOptionPanel dataLabel="Training Attendance" childCount={1}>
        <div style={{ padding: "20px", textAlign: "center" }}>
          <p>Loading attendance data...</p>
        </div>
      </DataOptionPanel>
    );
  }

  return (
    <DataOptionPanel dataLabel="Training Attendance" childCount={1}>
      <FormContainer
        dataHandler={props.dataHandler}
        action="addAttendance"
        apiPrefix={props.apiPrefix}
        key={Math.floor(Math.random() * 10000)}
        additionalData={[{ name: "id", value: currentEdit?.id || "" }]}
      >
        {/* Training Type Selection */}
        <SingleOptionInput
          label="Training"
          name="name_id"
          value={currentTraining?.id || ""}
          options={props.data.training?.map((training) => ({
            id: training.id,
            name: training.name,
          })) || []}
          editChange={handleTrainingChange}
        />

        {/* Training Code Selection */}
        <SingleOptionInput
          label="Training Code"
          name="tp_code"
          value={currentEdit?.id || ""}
          options={scheduleMap.filter((ele) => {
            return ele.name_id == currentTraining?.id;
          })}
          editChange={setCurrentEdit}
        />

        {/* Days Attended Input */}
        <TextInput
          type="number"
          label="No of days attended"
          value={0}
          name="attended_days"
        />

        {/* Employee Search Hint */}
        <TextInputHint
          label="Employee Name (Hint)"
          setHint={setEmployeeHint}
          value={employeeHint}
        />

        {/* Multi-Select Employee List */}
        <MultiFieldSelect name="name_id" options={option} />

        {/* File Upload Sections */}
        <FileUpload
          value="dummy"
          label="Feedback"
          name="Feedback"
          scheduleID={currentEdit?.id || ""}
        />
        <FileUpload
          value="dummy"
          label="Content"
          name="Content"
          scheduleID={currentEdit?.id || ""}
        />
        <FileUpload
          value="dummy"
          label="Attendance"
          name="Attendance"
          scheduleID={currentEdit?.id || ""}
        />
      </FormContainer>
    </DataOptionPanel>
  );
};
export default AttendancePanel;
