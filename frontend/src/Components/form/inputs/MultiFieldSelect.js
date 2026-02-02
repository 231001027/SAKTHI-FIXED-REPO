import { useState, useRef } from "react";
import MultiOptionInput from "./MultiOptionInput";
import SingleOptionInput from "./SingleOptionInput";
import TextInput from "./TextInput";

const RowData = (props) => {
  const clickTimeoutRef = useRef(null);

  const change = (e) => {
    // Prevent default form submission behavior
    e.preventDefault();
    
    if (e.currentTarget.checked) {
      props.addId(e.target.dataset.id);
    } else {
      props.removeId(e.target.dataset.id);
    }
  };
  
  // Handle click on the entire row to toggle checkbox
  const handleRowClick = (e) => {
    // Don't trigger if clicking directly on the checkbox
    if (e.target.type === 'checkbox') {
      return;
    }
    
    e.preventDefault();
    
    // Clear any existing timeout
    if (clickTimeoutRef.current) {
      clearTimeout(clickTimeoutRef.current);
      clickTimeoutRef.current = null;
      return; // This was a double-click, don't process
    }
    
    // Set a timeout to handle single clicks
    clickTimeoutRef.current = setTimeout(() => {
      // Toggle the checkbox
      if (props.checked) {
        props.removeId(props.data.id);
      } else {
        props.addId(props.data.id);
      }
      clickTimeoutRef.current = null;
    }, 250); // 250ms delay to detect double-clicks
  };
  
  return (
    <div 
      className="row-data" 
      onClick={handleRowClick}
      style={{ cursor: 'pointer' }}
    >
      <input
        type="checkbox"
        data-id={props.data.id}
        onChange={change}
        id={`checkbox-${props.data.id}`}
        checked={props.checked}
        className="checkbox-select"
      ></input>
      <label htmlFor={`checkbox-${props.data.id}`} className="checkbox-name">
        {props.data.name}
      </label>
      <label htmlFor={`checkbox-${props.data.id}`} className="checkbox-dept">
        {props.data.department_name + " "}
      </label>
    </div>
  );
};

const MultiFieldSelect = (props) => {
  let options = props.options;
  if (!props.options) options = [];
  let [selectState, setSelectState] = useState(true);
  const delValue = (val) => {
    let datae = JSON.parse(JSON.stringify(props.data));
    let data = datae[props.index].value;
    var index = data.indexOf(val);
    if (index >= 0) {
      data.splice(index, 1);
    }
    props.setDataState(datae);
  };
  const addValue = (val) => {
    let datae = JSON.parse(JSON.stringify(props.data));
    let data = datae[props.index].value;
    data.push(val);
    props.setDataState(datae);
  };

  const selectStateEvent = (e) => {
    // Prevent default form submission behavior
    e.preventDefault();
    
    if (selectState) {
      let datae = JSON.parse(JSON.stringify(props.data));
      datae[props.index].value = [];
      let data = datae[props.index].value;
      options.map((ele) => {
        data.push(ele.id);
      });
      props.setDataState(datae);
      setSelectState(!selectState);
    } else {
      let datae = JSON.parse(JSON.stringify(props.data));
      datae[props.index].value = [];
      props.setDataState(datae);
      setSelectState(!selectState);
    }
  };
  return (
    <div className="multi-field-select">
      <button className="multi-field-selectall" onClick={selectStateEvent}>
        {selectState ? "Select All" : "Deselect All"}
      </button>
      <div className="row-data" style={{ fontSize: "x-large", color: "black" }}>
        <input
          type="checkbox"
          className="checkbox-select"
          style={{ opacity: 0 }}
        ></input>
        <label className="checkbox-name">
          NAME
        </label>
        <label className="checkbox-dept">
          DEPARTMENT
        </label>
      </div>
      {options.map((ele) => {
        return (
          <RowData
            checked={props.data[props.index].value.includes(ele.id)}
            removeId={delValue}
            addId={addValue}
            data={ele}
          ></RowData>
        );
      })}
      <br />
    </div>
  );
};
MultiFieldSelect.displayName = "MultiFieldSelect";
export default MultiFieldSelect;
