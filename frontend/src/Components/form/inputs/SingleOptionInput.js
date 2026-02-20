const SingleOptionInput = (props) => {

  const handleChange = (e) => {
    // Don't prevent default for select elements - it interferes with dropdown functionality
    // e.preventDefault(); // Removed this line as it was preventing dropdown from working
    
    // Call editChange first to update parent state
    if (props.editChange) {
      const opts = Array.isArray(props.options) ? props.options : [];
      const selectedOption = opts.filter((ele) => ele.id == e.target.value)[0];
      if (selectedOption) {
        props.editChange(selectedOption);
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
        {(Array.isArray(props.options) ? props.options : []).map((element) => {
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
