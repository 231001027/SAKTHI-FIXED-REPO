import React, { useState } from "react";
import "../Styles/Filter.css";
import search from "../images/search.jpeg";
import DataHandler from "../Utility/DataHandler";
import ScheduleTable from "./ScheduleTable";

const ScheduleView = (props) => {
  let onClose = props.onClose;

  const clone = (data) => {
    return JSON.parse(JSON.stringify(data));
  };

  let outList = [];
  props.data.schedule.forEach((element) => {
    if (
      props.data.filter.training.filter((ele) => ele.id == element.name_id) &&
      props.fromDate <= element.from_date &&
      props.toDate >= element.to_date
    ) {
      let outD = clone(element);
      
      // Get training with null safety
      const training = props.dataHandler.getTrainingById(
        props.data,
        element.name_id
      );
      outD.training = training ? training.name : "Unknown Training";
      
      // Get trainer with null safety
      const trainer = props.dataHandler.getTrainerById(
        props.data,
        element.trainer_id
      );
      outD.trainer = trainer ? trainer.name : "N/A";
      outD.trainerType = trainer ? trainer.category : "N/A";
      
      // Extract schedule code from venue field if it has CODE: prefix
      // Keep both venue and tp_code columns
      if (outD.venue && outD.venue.startsWith('CODE:')) {
        // If venue has CODE: prefix, extract it to tp_code and clean venue
        if (!outD.tp_code || outD.tp_code.trim() === '') {
          outD.tp_code = outD.venue.replace('CODE:', '');
        }
        outD.venue = outD.venue.replace('CODE:', '');
      }
      
      // Set default values if empty
      if (!outD.tp_code || outD.tp_code.trim() === '') {
        outD.tp_code = `Code-${outD.id}`;
      }
      if (!outD.venue || outD.venue.trim() === '') {
        outD.venue = "N/A";
      }
      
      outList.push(outD);
    }
  });
  
  // Sort outList by from_date in descending order (latest to oldest)
  outList.sort((a, b) => {
    return new Date(b.from_date) - new Date(a.from_date);
  });
  // console.log(outList);

  return (
    <div className="popup" style={{ zIndex: "121" }}>
      <div className="popup-content">
        <div className="main-2">
          <div className="content-2" style={{ width: "90%" }}>
            <div style={{ width: "100%" }}>
              <button className="close-btn" onClick={onClose}>
                &#10006;
              </button>
              <ScheduleTable data={outList}></ScheduleTable>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ScheduleView;
