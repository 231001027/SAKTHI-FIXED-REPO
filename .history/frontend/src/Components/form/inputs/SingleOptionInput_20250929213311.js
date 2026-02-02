const SingleOptionInput = (props) => {

  const handleChange = (e) => {
    console.log("SingleOptionInput - handleChange called with value:", e.target.value);
    console.log("SingleOptionInput - Available options:", props.options);
    
    // Call editChange first to update parent state
    if (props.editChange) {
      const selectedOption = props.options.filter((ele) => ele.id == e.target.value)[0];
      console.log("SingleOptionInput - Selected option:", selectedOption);
      if (selectedOption) {
        props.editChange(selectedOption);
      } else {
        console.log("SingleOptionInput - No matching option found for value:", e.target.value);
      }
    }
    
    // Handle system change for System Type dropdown
    if (props.onSystemChange && props.name === 'system_type') {
      props.onSystemChange(e.target.value);
    }
    
    // Update form data state if available
    if (props.setDataState && props.data && props.index !== undefined) {
      let datae = JSON.parse(JSON.stringify(props.data));
      let data = datae[props.index];
      data.value = e.target.value;
      props.setDataState(datae);
    }
  };
  return (
    <div className="single-select-input">
      <div className="single-select-label">{props.label + " :"}</div>
      <select
        name={props.name}
        id={props.name}
        onChange={handleChange}
        className="single-select-box"
        disabled={props.disabled}
        value={props.value || props.selected || ''}
      >
        <option value="">{props.placeholder || "Select an option..."}</option>
        {props.options.map((element) => {
          return (
            <option key={element.id} value={element.id}>
              {element.name}
            </option>
          );
        })}
      </select>
    </div>
  );
};
SingleOptionInput.displayName = "SingleOptionInput";
export default SingleOptionInput;
