import { useState, useEffect } from "react";
import FormContainer from "../../form/FormContainer";
import SingleOptionInput from "../../form/inputs/SingleOptionInput";
import TextInput from "../../form/inputs/TextInput";
import DataOptionPanel from "./DataOptionPanel";

const DesignationPanel = (props) => {
  const designations = props.data?.designation || props.data?.filter?.designation || [];
  const designationOptions = designations.map((d) =>
    typeof d === "object" && d !== null && "id" in d
      ? { id: d.id, name: d.name || String(d.id) }
      : { id: d, name: String(d) }
  );
  const [currentEdit, setCurrentEdit] = useState(designationOptions[0] || {});

  // Refetch when panel is shown so list is up to date (e.g. after adding)
  useEffect(() => {
    if (props.dataHandler && typeof props.dataHandler.updateData === "function") {
      props.dataHandler.updateData();
    }
  }, []);

  // Sync currentEdit when designation list updates (e.g. after add/refetch)
  useEffect(() => {
    const list = props.data?.designation || props.data?.filter?.designation || [];
    if (list.length > 0) {
      const options = list.map((d) =>
        typeof d === "object" && d !== null && "id" in d
          ? { id: d.id, name: d.name || String(d.id) }
          : { id: d, name: String(d) }
      );
      setCurrentEdit((prev) => {
        const stillExists = options.some((d) => d.id == prev.id);
        return stillExists ? prev : options[0];
      });
    } else {
      setCurrentEdit({});
    }
  }, [props.data?.designation, props.data?.filter?.designation]);

  if (!props.data) {
    return (
      <div style={{ padding: "20px", textAlign: "center" }}>
        <p>Loading designation data...</p>
      </div>
    );
  }
  const hasDesignations = designationOptions.length > 0;
  const emptyMsg = (
    <div style={{ padding: "16px", background: "#f0f0f0", borderRadius: "8px", marginTop: "12px" }}>
      <p style={{ margin: 0 }}>No designations in the list yet. Add one above — it will appear here after you add it.</p>
      <p style={{ margin: "8px 0 0 0", fontSize: "13px", color: "#666" }}>If you just added one, the list will refresh in a moment.</p>
    </div>
  );
  return (
    <DataOptionPanel dataLabel="Designation">
      <FormContainer
        dataHandler={props.dataHandler}
        action="addDsgn"
        apiPrefix={props.apiPrefix}
        key={`add-dsgn-${designations.length}`}
      >
        <TextInput label="Designation Name" name="name"></TextInput>
        <div></div>
      </FormContainer>
      {hasDesignations ? (
        <FormContainer
          dataHandler={props.dataHandler}
          action="editDsgn"
          apiPrefix={props.apiPrefix}
          additionalData={currentEdit.id ? [{ name: "id", value: currentEdit.id }] : []}
        >
          <SingleOptionInput
            label="Designation"
            name="dsgn"
            options={designationOptions}
            selected={currentEdit.id}
            editChange={setCurrentEdit}
          ></SingleOptionInput>
          <TextInput
            label="New Designation name"
            value={currentEdit.name}
            name="name"
          ></TextInput>
        </FormContainer>
      ) : (
        emptyMsg
      )}
      {hasDesignations ? (
        <FormContainer
          dataHandler={props.dataHandler}
          action="delDsgn"
          apiPrefix={props.apiPrefix}
          additionalData={currentEdit.id ? [{ name: "id", value: currentEdit.id }] : []}
          checkLen={designations.length}
        >
          <SingleOptionInput
            label="Designation"
            name="dsgn"
            options={designationOptions}
            selected={currentEdit.id}
            editChange={setCurrentEdit}
          ></SingleOptionInput>
          <div></div>
        </FormContainer>
      ) : (
        emptyMsg
      )}
    </DataOptionPanel>
  );
};
export default DesignationPanel;
