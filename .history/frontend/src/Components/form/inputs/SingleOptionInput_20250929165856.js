const SingleOptionInput = (props) => {
  const handleChange = (e) => {
    console.log("SingleOptionInput - handleChange called with value:", e.target.value);
    let datae = JSON.parse(JSON.stringify(props.data));
    let data = datae[props.index];
    data.value = e.target.value;
    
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
    
    // Update form data state
    if (props.setDataState) {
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
