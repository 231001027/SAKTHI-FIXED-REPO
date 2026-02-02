import { useState, useEffect } from "react";
import logo from "../../images/logo.jpeg";

export const Node = (props) => {
  let value = props.value;
  let x, y, x2, y2, x3, y3;
  let angle = props.angle;
  if (props.angle != NaN) {
    if (props.angle > 90 && props.angle < 270) {
      angle += 180;
      angle %= 360;
    }
    x = Math.cos((props.angle * Math.PI) / 180) * props.positionRadius;
    y = Math.sin((props.angle * Math.PI) / 180) * props.positionRadius;

    // Calculate dynamic spacing to prevent overlapping
    const isInner = props.positionRadius < 200; // Assuming inner radius is smaller
    const textLength = value.name ? value.name.length : 0;
    const baseDistance = isInner ? 60 : 100; // Different distances for inner/outer
    const dynamicDistance = baseDistance + (textLength * 1.5); // Add spacing based on text length
    
    x2 =
      Math.cos((props.angle * Math.PI) / 180) *
        (props.positionRadius + props.radius + dynamicDistance) -
      75;
    y2 =
      Math.sin((props.angle * Math.PI) / 180) *
        (props.positionRadius + props.radius + dynamicDistance) -
      10;

    x3 =
      Math.cos((props.angle * Math.PI) / 180) *
        (props.positionRadius + props.radius + dynamicDistance) -
      75;
    y3 =
      Math.sin((props.angle * Math.PI) / 180) *
        (props.positionRadius + props.radius + dynamicDistance) -
      10;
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
            width: "150px",
            color: props.active ? "#222e3c" : null,
            transform: `rotate(${angle}deg) `,
            zIndex: "0",
            textAlign: "right",
          }}
        >
          {value.name}
        </div>
      ) : null}
    </div>
  );
};
