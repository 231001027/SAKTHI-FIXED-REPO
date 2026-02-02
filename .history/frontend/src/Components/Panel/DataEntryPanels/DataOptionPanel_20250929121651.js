import { useState } from "react";
import React from "react";
import "../../../Styles/DataOption.css";
import SystemToggle from "../../SystemToggle";

const DataOptionPanel = (props) => {
  const [panelType, setPanelType] = useState(0);
  const [currentSystem, setCurrentSystem] = useState('EOHS');
  
  const handlePanelChange = (e) => {
    setPanelType(e.target.value);
    // console.log(e.target.value);
  };

  const handleSystemChange = (system) => {
    setCurrentSystem(system);
  };
  return (
    <div className="data-option-panel">
      <div className="data-option-head-cont">
        <div className="data-option-panel-label">
          {props.dataLabel}
          {props.dataLabel === "Training" && (
            <div style={{ display: "inline-block", marginLeft: "20px" }}>
              <SystemToggle onSystemChange={handleSystemChange} />
            </div>
          )}
        </div>
        {!props.childCount && (
          <select
            name={props.name}
            className="select-panel"
            onChange={handlePanelChange}
            value={panelType}
          >
            <option value={0}>Add</option>
            <option value={1}>Edit</option>
            <option value={2}>Delete</option>
          </select>
        )}
      </div>
      {React.cloneElement(props.children[panelType], {
        key: Math.floor(Math.random() * 10000),
        currentSystem: currentSystem,
        apiPrefix: props.apiPrefix || (currentSystem === 'IATF' ? '' : '/eohs'),
      })}
    </div>
  );
};
export default DataOptionPanel;
