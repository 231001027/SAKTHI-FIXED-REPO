const AddRemoveButton = (props) => {
  const handleChange1 = (e) => {
    let outarr = props.options
      .filter((ele) => ele.training_id == props.currentSchedule.id)
      .map((ele) => ele.employee_id);

    let datae = JSON.parse(JSON.stringify(props.data));
    for (let i = 0; i < outarr.length; i++) {
      datae[5].value.push(outarr[i]);
    }
    props.setDataState(datae);
  };

  const handleChange2 = (e) => {
    let outarr = props.options
      .filter((ele) => ele.training_id == props.currentSchedule.id)
      .map((ele) => ele.employee_id);

    let datae = JSON.parse(JSON.stringify(props.data));
    for (let i = 0; i < outarr.length; i++) {
      var index = datae[5].value.indexOf(outarr[i]);
      if (index >= 0) {
        datae[5].value.splice(index, 1);
      }
    }
    props.setDataState(datae);
  };

  return (
    <div style={{ width: "100%" }}>
      <button
        style={{
          float: "right",
          padding: "0.25rem",
          border: "0px solid black",
          borderRadius: "5px",
          marginLeft: "4px",
        }}
        onClick={handleChange2}
      >
        Deselect All
      </button>
      <button
        style={{
          float: "right",
          padding: "0.25rem",
          border: "0px solid black",
          borderRadius: "5px",
          marginLeft: "4px",
        }}
        onClick={handleChange1}
      >
        Select All
      </button>
      <label style={{ color: "white", float: "right" }}>
        For the above select Schedule :{" "}
      </label>
    </div>
  );
};
AddRemoveButton.displayName = "AddRemoveButton";
export default AddRemoveButton;
