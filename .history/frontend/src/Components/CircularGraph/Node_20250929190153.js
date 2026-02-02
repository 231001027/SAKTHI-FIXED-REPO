import { useState, useEffect } from "react";
import logo from "../../images/logo.jpeg";

export const Node = (props) => {
  let value = props.value;
  let x, y, x2, y2, x3, y3;
  let angle = props.angle;
  
  // Function to break text into multiple lines
  const wrapText = (text, maxCharsPerLine = 12) => {
    if (!text) return [''];
    
    // If text is short enough, return as single line
    if (text.length <= maxCharsPerLine) {
      return [text];
    }
    
    const words = text.split(' ');
    const lines = [];
    let currentLine = '';
    
    for (const word of words) {
      // If adding this word would exceed the limit, start a new line
      if (currentLine.length + word.length + 1 > maxCharsPerLine && currentLine.length > 0) {
        lines.push(currentLine.trim());
        currentLine = word;
      } else {
        currentLine += (currentLine.length > 0 ? ' ' : '') + word;
      }
    }
    
    // Add the last line
    if (currentLine.length > 0) {
      lines.push(currentLine.trim());
    }
    
    // Limit to maximum 3 lines to prevent excessive height
    return lines.slice(0, 3);
  };
  
  // Get wrapped text lines
  const textLines = wrapText(value.name, 12);
  if (props.angle != NaN) {
    // Adjust rotation for better readability
    let adjustedAngle = props.angle;
    if (props.angle > 90 && props.angle < 270) {
      adjustedAngle += 180;
      adjustedAngle %= 360;
    }
    
    // Limit rotation for better readability (max 45 degrees)
    if (adjustedAngle > 45 && adjustedAngle < 315) {
      adjustedAngle = Math.min(45, Math.max(-45, adjustedAngle - 180));
    }
    
    angle = adjustedAngle;
    x = Math.cos((props.angle * Math.PI) / 180) * props.positionRadius;
    y = Math.sin((props.angle * Math.PI) / 180) * props.positionRadius;

    // Adjust positioning based on number of text lines
    const lineHeight = 12; // Approximate line height in pixels
    const totalTextHeight = textLines.length * lineHeight;
    const verticalOffset = (totalTextHeight - lineHeight) / 2; // Center the multi-line text
    
    x2 =
      Math.cos((props.angle * Math.PI) / 180) *
        (props.positionRadius + props.radius + 80) -
      75;
    y2 =
      Math.sin((props.angle * Math.PI) / 180) *
        (props.positionRadius + props.radius + 80) -
      10 - verticalOffset;

    x3 =
      Math.cos((props.angle * Math.PI) / 180) *
        (props.positionRadius + props.radius + 80) -
      75;
    y3 =
      Math.sin((props.angle * Math.PI) / 180) *
        (props.positionRadius + props.radius + 80) -
      10 - verticalOffset;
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
            width: "150px",
            color: props.active ? "#222e3c" : null,
            transform: ` rotate(${angle}deg) `,
            lineHeight: "1.2",
            textAlign: "center",
          }}
        >
          {textLines.map((line, index) => (
            <div key={index} style={{ display: "block" }}>
              {line}
            </div>
          ))}
        </div>
      ) : null}

      {props.angle != NaN && props.angle > 90 && props.angle < 270 ? (
        <div
          className="node-text"
          style={{
            top: y3,
            left: x3,
            width: "150px",
            color: props.active ? "#222e3c" : null,
            transform: `rotate(${angle}deg) `,
            zIndex: "0",
            textAlign: "center",
            lineHeight: "1.2",
          }}
        >
          {textLines.map((line, index) => (
            <div key={index} style={{ display: "block" }}>
              {line}
            </div>
          ))}
        </div>
      ) : null}
    </div>
  );
};
