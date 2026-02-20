import { useState, useEffect } from "react";
import FormContainer from "../../form/FormContainer";
import SingleOptionInput from "../../form/inputs/SingleOptionInput";
import TextInput from "../../form/inputs/TextInput";
import DataOptionPanel from "./DataOptionPanel";
import TextInputHint from "../../form/inputs/TextInputHint";

const TrainerPanel = (props) => {
  let [trainerHint, setTrainerHint] = useState("");
  let [currentEdit, setCurrentEdit] = useState(props.data?.trainer?.[0] || {});
  let [editUpdate, setEditUpdate] = useState(false);
  const [currentDesignation, setCurrentDesignation] = useState(null);

  const designationList = Array.isArray(props.data?.designation)
    ? props.data.designation
    : Array.isArray(props.data?.filter?.designation)
    ? props.data.filter.designation
    : [];

  // Refetch when Trainer panel opens so Designation dropdown has latest data
  useEffect(() => {
    if (props.dataHandler && typeof props.dataHandler.updateData === "function") {
      props.dataHandler.updateData();
    }
  }, []);

  // Sync current designation when designation list updates (e.g. after add in Designation panel)
  useEffect(() => {
    if (designationList.length > 0) {
      setCurrentDesignation((prev) => {
        const stillValid = prev && designationList.some((d) => d.id == prev.id);
        return stillValid ? prev : designationList[0];
      });
    } else {
      setCurrentDesignation(null);
    }
  }, [props.data?.designation, props.data?.filter?.designation]);

  // Add null checks to prevent errors
  if (!props.data) {
    return (
      <div style={{ padding: "20px", textAlign: "center" }}>
        <p>Loading trainer data...</p>
      </div>
    );
  }

  // Handle designation selection
  const handleDesignationChange = (selectedDesignation) => {
    setCurrentDesignation(selectedDesignation);
  };

  if (editUpdate) {
    let min = 0;
    let max = props.data.trainer.length;
    setCurrentEdit(
      props.data.trainer[Math.floor(Math.random() * (max - min)) + min]
    );
    setEditUpdate(false);
  }
  return (
    <DataOptionPanel dataLabel="Trainer">
      <FormContainer
        dataHandler={props.dataHandler}
        action="addTrainer" apiPrefix={props.apiPrefix}
        key={Math.floor(Math.random() * 10000)}
      >
        <TextInput label="Trainer Name" name="name"></TextInput>
        <TextInput label="Trainer Category" name="category"></TextInput>
        <TextInput label="Trainer Expertise" name="expertise"></TextInput>
        <SingleOptionInput
          label="Designation"
          name="designation_id"
          value={currentDesignation?.id || ''}
          options={designationList.map((d) => ({ id: d.id, name: d.name != null ? String(d.name) : "" }))}
          editChange={handleDesignationChange}
        ></SingleOptionInput>
      </FormContainer>
      {props.data.trainer.length != 0 && currentEdit ? (
        <FormContainer
          dataHandler={props.dataHandler}
          action="editTrainer" apiPrefix={props.apiPrefix}
          key={Math.floor(Math.random() * 10000)}
          additionalData={currentEdit.id ? [{ name: "id", value: currentEdit.id }] : []}
        >
          <TextInputHint
            label="Trainer Name (Hint)"
            setHint={setTrainerHint}
            value={trainerHint}
          ></TextInputHint>
          <SingleOptionInput
            label="Select Trainer"
            name="oname"
            options={
              props.data.trainer.filter((ele) => {
                return (
                  ele.name.toLowerCase().indexOf(trainerHint.toLowerCase()) !==
                  -1
                );
              }).length == 0
                ? props.data.trainer
                : props.data.trainer.filter((ele) => {
                    return (
                      ele.name
                        .toLowerCase()
                        .indexOf(trainerHint.toLowerCase()) !== -1
                    );
                  })
            }
            selected={currentEdit.id}
            editChange={setCurrentEdit}
          ></SingleOptionInput>
          <TextInput
            label="Trainer Name"
            name="name"
            value={currentEdit.name}
          ></TextInput>
          <TextInput
            label="Trainer Category"
            name="category"
            value={currentEdit.category}
          ></TextInput>
          <TextInput
            label="Trainer Expertise"
            name="expertise"
            value={currentEdit.expertise}
          ></TextInput>
          <SingleOptionInput
            label="Designation"
            name="designation_id"
            selected={currentEdit.designation_id}
            options={designationList.map((d) => ({ id: d.id, name: d.name != null ? String(d.name) : "" }))}
            value={currentEdit.designation_id}
          ></SingleOptionInput>
        </FormContainer>
      ) : (
        <h2>No data Present</h2>
      )}
      {props.data.trainer.length != 0 && currentEdit ? (
        <FormContainer
          dataHandler={props.dataHandler}
          action="delTrainer" apiPrefix={props.apiPrefix}
          key={Math.floor(Math.random() * 10000)}
          additionalData={currentEdit.id ? [{ name: "id", value: currentEdit.id }] : []}
          checkLen={props.data.trainer.length}
        >
          <TextInputHint
            label="Trainer Name (Hint)"
            setHint={setTrainerHint}
            value={trainerHint}
          ></TextInputHint>
          <SingleOptionInput
            label="Select Trainer"
            name="oname"
            options={
              props.data.trainer.filter((ele) => {
                return (
                  ele.name.toLowerCase().indexOf(trainerHint.toLowerCase()) !==
                  -1
                );
              }).length == 0
                ? props.data.trainer
                : props.data.trainer.filter((ele) => {
                    return (
                      ele.name
                        .toLowerCase()
                        .indexOf(trainerHint.toLowerCase()) !== -1
                    );
                  })
            }
            selected={currentEdit.id}
            editChange={setCurrentEdit}
          ></SingleOptionInput>
          <div></div>
        </FormContainer>
      ) : (
        <h2>No data Present</h2>
      )}
    </DataOptionPanel>
  );
};
export default TrainerPanel;
