import { useState, useEffect } from "react";
import logo from "../../images/logo.jpeg";

export const Node = (props) => {
  let value = props.value;
  let x, y, x2, y2, x3, y3;
  let angle = props.angle;
  
  // Calculate text width based on text length for better spacing
  const calculateTextWidth = (text) => {
    if (!text) return 100;
    // Reduced base width + additional width for longer text
    const baseWidth = 80;
    const charWidth = 6; // Reduced character width
    const textLength = text.length;
    return Math.max(baseWidth, Math.min(textLength * charWidth + 15, 150));
  };

  // Calculate dynamic spacing based on text length and position
  const calculateTextPosition = (angle, positionRadius, radius, textWidth, isInner = false) => {
    const baseDistance = isInner ? 25 : 40; // Reduced base distances for inner/outer
    const textLength = value.name ? value.name.length : 0;
    const dynamicDistance = baseDistance + (textLength * 1); // Reduced multiplier for text length
    
    // Add minimal extra spacing for angles that might cause overlapping
    let extraSpacing = 0;
    if (angle > 45 && angle < 135) extraSpacing += 10; // Reduced top area spacing
    if (angle > 225 && angle < 315) extraSpacing += 10; // Reduced bottom area spacing
    
    const finalDistance = dynamicDistance + extraSpacing;
    
    const x = Math.cos((angle * Math.PI) / 180) * (positionRadius + radius + finalDistance);
    let y = Math.sin((angle * Math.PI) / 180) * (positionRadius + radius + finalDistance);
    
    // Prevent text from going too high (into header area)
    const maxY = -window.innerHeight * 0.3; // Limit how high text can go
    if (y < maxY) {
      y = maxY;
    }
    
    return { x, y, textWidth };
  };

  if (props.angle != NaN) {
    if (props.angle > 90 && props.angle < 270) {
      angle += 180;
      angle %= 360;
    }
    x = Math.cos((props.angle * Math.PI) / 180) * props.positionRadius;
    y = Math.sin((props.angle * Math.PI) / 180) * props.positionRadius;

    // Calculate dynamic text positioning
    const isInner = props.positionRadius < 200; // Assuming inner radius is smaller
    const textWidth = calculateTextWidth(value.name);
    const textPos = calculateTextPosition(props.angle, props.positionRadius, props.radius, textWidth, isInner);
    
    x2 = textPos.x - textWidth / 2;
    y2 = textPos.y - 10;
    x3 = textPos.x - textWidth / 2;
    y3 = textPos.y - 10;
  } else {
    x = 0;
    y = 0;
  }
  const click = (e) => {
    props.clickOpr(props.value);
  };
  const setActiveLink = () => {
    // console.log(100);
    props.handleLink[0](props.value.id);
  };
  return (
    <div>
      <div
        className="node"
        onMouseEnter={setActiveLink}
        onMouseLeave={props.handleLink[1]}
        onClick={click}
        style={{
          top: y,
          left: x,
          width: props.radius,
          backgroundColor: props.renderImg
            ? "white"
            : props.active
            ? "#222e3c"
            : null,
          border: props.linkActive ? "5px solid #AAFF00" : null,
          zIndex: "1",
        }}
      >
        {props.renderImg && (
          <div style={{ height: "100%", backgroundColor: "black" }}>
            <img
              src="/logo2.jpeg"
              style={{ height: "72%", marginTop: "15%", marginBottom: "15%" }}
            ></img>
          </div>
        )}
      </div>
      {props.angle != NaN && !(props.angle > 90 && props.angle < 270) ? (
        <div
          className="node-text"
          style={{
            top: y2,
            left: x2,
            width: `${calculateTextWidth(value.name)}px`,
            color: props.active ? "#222e3c" : null,
            transform: ` rotate(${angle}deg) `,
            whiteSpace: "nowrap",
            overflow: "visible",
            textOverflow: "ellipsis",
          }}
        >
          {value.name}
        </div>
      ) : null}

      {props.angle != NaN && props.angle > 90 && props.angle < 270 ? (
        <div
          className="node-text"
          style={{
            top: y3,
            left: x3,
            width: `${calculateTextWidth(value.name)}px`,
            color: props.active ? "#222e3c" : null,
            transform: `rotate(${angle}deg) `,
            zIndex: "0",
            textAlign: "right",
            whiteSpace: "nowrap",
            overflow: "visible",
            textOverflow: "ellipsis",
          }}
        >
          {value.name}
        </div>
      ) : null}
    </div>
  );
};
