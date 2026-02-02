const SingleOptionInput = (props) => {
  console.log("SingleOptionInput - Component rendered with props:", {
    name: props.name,
    value: props.value,
    selected: props.selected,
    optionsCount: props.options?.length,
    hasEditChange: !!props.editChange
  });
  console.log("SingleOptionInput - Final value for select:", props.value || props.selected || '');
  console.log("SingleOptionInput - Available option IDs:", props.options?.map(opt => opt.id));

  const handleChange = (e) => {
    console.log("SingleOptionInput - handleChange called with value:", e.target.value);
    console.log("SingleOptionInput - Available options:", props.options);
    
    // Call editChange first to update parent state
    if (props.editChange) {
      const selectedOption = props.options.filter((ele) => ele.id == e.target.value)[0];
      console.log("SingleOptionInput - Selected option:", selectedOption);
      props.editChange(selectedOption);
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
