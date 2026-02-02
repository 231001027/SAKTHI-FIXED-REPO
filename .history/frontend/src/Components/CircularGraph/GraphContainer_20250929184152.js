import { useState, useEffect } from "react";
import "../../Styles/GraphContainer.css";
import { Node } from "./Node";
import { Circle } from "./Circle";

export const GraphContainer = (props) => {
  const [linkState, setLinkState] = useState([]);
  const [revlinkState, setRevLinkState] = useState([]);

  const [buttonName, setButtonName] = useState(false);
  if (!props.data) return <></>;

  const changeName = () => {
    if (buttonName) props.dataHandler.fillFilter(props.data);
    else props.dataHandler.emptyFilter(props.data);

    setButtonName(!buttonName);
  };

  let inner = props.data.department;
  let outer = props.data.training;
  let perAngleInner = 360 / inner.length;
  let perAngleOuter = 360 / outer.length;

  // Calculate dynamic radii based on content to prevent overlapping
  const calculateDynamicRadii = () => {
    const baseOuterRadius = window.innerWidth * 0.6 * 0.5 * 0.53;
    const baseInnerRadius = window.innerWidth * 0.6 * 0.5 * 0.3;
    
    // Calculate minimum spacing needed based on text lengths
    const maxInnerTextLength = Math.max(...inner.map(item => item.name ? item.name.length : 0));
    const maxOuterTextLength = Math.max(...outer.map(item => item.name ? item.name.length : 0));
    
    // Increase spacing for longer text
    const textSpacingFactor = Math.max(maxInnerTextLength, maxOuterTextLength) * 2;
    const minSpacing = 80 + textSpacingFactor; // Minimum spacing between inner and outer
    
    const adjustedInnerRadius = baseInnerRadius;
    const adjustedOuterRadius = Math.max(baseOuterRadius, adjustedInnerRadius + minSpacing);
    
    return { innerRadius: adjustedInnerRadius, outerRadius: adjustedOuterRadius };
  };

  const { innerRadius, outerRadius } = calculateDynamicRadii();

  // Function to calculate adjusted angles to prevent overlapping
  const calculateAdjustedAngles = (items, radius, isInner = false) => {
    const baseAngle = 360 / items.length;
    const adjustedAngles = [];
    
    for (let i = 0; i < items.length; i++) {
      let angle = i * baseAngle;
      
      // Add small random offset to prevent perfect alignment
      const randomOffset = (Math.random() - 0.5) * 5; // ±2.5 degrees
      angle += randomOffset;
      
      // Ensure angle is within 0-360 range
      angle = ((angle % 360) + 360) % 360;
      
      adjustedAngles.push(angle);
    }
    
    return adjustedAngles;
  };

  // Calculate adjusted angles for both inner and outer circles
  const innerAngles = calculateAdjustedAngles(inner, innerRadius, true);
  const outerAngles = calculateAdjustedAngles(outer, outerRadius, false);

  let highLightDept = [];
  let highLightTraining = [];

  props.data.filter.training.forEach((element) => {
    highLightTraining.push(element.id);
  });
  props.data.filter.department.forEach((element) => {
    highLightDept.push(element.id);
  });

  const trainingClick = (ele) => {
    if (highLightTraining.includes(ele.id)) {
      props.dataHandler.removeTraining(props.data, ele);
    } else props.dataHandler.addTraining(props.data, ele);
  };
  const deptClick = (ele) => {
    if (highLightDept.includes(ele.id))
      props.dataHandler.removeDepartment(props.data, ele);
    else props.dataHandler.addDepartment(props.data, ele);
  };
  const inverseFilter = (ele) => {
    props.dataHandler.inverseFilter(props.data);
  };

  const addLinkState = (training_id) => {
    let k = props.data.links[training_id];
    if (k == null) {
      k = [];
    }
    setLinkState(k);
  };
  const removeLinkState = () => {
    setLinkState([]);
  };
  const addRevlinkState = (department_id) => {
    let k = props.data.revlinks[department_id];
    // console.log(k);
    if (k == null) {
      k = [];
    }
    setRevLinkState(k);
  };
  const removeRevlinkState = () => {
    setRevLinkState([]);
  };

  return (
    <div className="graph-container">
      <div className="inner-graph">
        <div className="centroid">
          <Circle radius={outerRadius * 2}></Circle>
          <Circle radius={innerRadius * 2}></Circle>
          {outer.map((value, index) => {
            let angle = index * perAngleOuter;
            return (
              <Node
                key={`training-${value.id}`}
                clickOpr={trainingClick}
                handleLink={[addLinkState, removeLinkState]}
                linkActive={revlinkState.includes(value.id)}
                active={highLightTraining.includes(value.id)}
                value={value}
                radius={15}
                positionRadius={outerRadius}
                angle={angle}
              ></Node>
            );
          })}
          {inner.map((value, index) => {
            let angle = index * perAngleInner;

            return (
              <Node
                key={`department-${value.id}`}
                clickOpr={deptClick}
                handleLink={[addRevlinkState, removeRevlinkState]}
                linkActive={linkState.includes(value.id)}
                active={highLightDept.includes(value.id)}
                value={value}
                radius={15}
                positionRadius={innerRadius}
                angle={angle}
              ></Node>
            );
          })}
          <Node
            clickOpr={inverseFilter}
            renderImg={true}
            value={"center"}
            handleLink={[() => {}, () => {}]}
            radius={innerRadius * 2 - 50}
            positionRadius={0}
          ></Node>
        </div>
      </div>
      <button className="togglebtn" id="btn-anim" onClick={changeName}>
        {buttonName ? "Select ALL" : "Deselect ALL"}
      </button>
    </div>
  );
};
