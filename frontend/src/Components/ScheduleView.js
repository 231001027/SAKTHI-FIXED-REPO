import React, { useState, useEffect } from "react";
import "../Styles/Filter.css";
import search from "../images/search.jpeg";
import DataHandler from "../Utility/DataHandler";
import ScheduleTable from "./ScheduleTable";
import axios from "axios";
import { API_BASE_URL } from "../config";

const ScheduleView = (props) => {
  let onClose = props.onClose;
  const [combinedData, setCombinedData] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  const clone = (data) => {
    return JSON.parse(JSON.stringify(data));
  };

  // Fetch both IATF and EOHS data
  useEffect(() => {
    const fetchAllData = async () => {
      setIsLoading(true);
      try {
        const [iatfResponse, eohsResponse] = await Promise.all([
          axios.get(API_BASE_URL),
          axios.get(`${API_BASE_URL}/eohs`)
        ]);

        console.log("ScheduleView - IATF Data:", iatfResponse.data);
        console.log("ScheduleView - IATF Schedules:", iatfResponse.data.schedule?.length || 0);
        console.log("ScheduleView - EOHS Data:", eohsResponse.data);
        console.log("ScheduleView - EOHS Schedules:", eohsResponse.data.schedule?.length || 0);
        console.log("ScheduleView - IATF schedule sample:", iatfResponse.data.schedule?.[0]);
        console.log("ScheduleView - EOHS schedule sample:", eohsResponse.data.schedule?.[0]);

        // Combine both datasets
        const iatfSchedulesWithSystem = (iatfResponse.data.schedule || []).map(s => ({ ...s, system: 'IATF' }));
        const eohsSchedulesWithSystem = (eohsResponse.data.schedule || []).map(s => ({ ...s, system: 'EOHS' }));
        
        console.log("ScheduleView - IATF schedules with system:", iatfSchedulesWithSystem.slice(0, 2));
        console.log("ScheduleView - EOHS schedules with system:", eohsSchedulesWithSystem.slice(0, 2));
        
        const combined = {
          ...iatfResponse.data,
          eohs: eohsResponse.data,
          // Add EOHS schedules to main schedule array with system prefix
          schedule: [
            ...iatfSchedulesWithSystem,
            ...eohsSchedulesWithSystem
          ],
          // Combine training data
          training: [
            ...(iatfResponse.data.training || []).map(t => ({ ...t, system: 'IATF' })),
            ...(eohsResponse.data.training || []).map(t => ({ ...t, system: 'EOHS' }))
          ],
          // Combine attendance data
          trainingAttendenceEmp: {
            ...(iatfResponse.data.trainingAttendenceEmp || {}),
            ...(eohsResponse.data.trainingAttendenceEmp || {})
          }
        };

        console.log("ScheduleView - Combined Data:", combined);
        console.log("ScheduleView - Combined Schedules:", combined.schedule?.length || 0);
        console.log("ScheduleView - IATF Schedules in combined:", combined.schedule?.filter(s => s.system === 'IATF').length || 0);
        console.log("ScheduleView - EOHS Schedules in combined:", combined.schedule?.filter(s => s.system === 'EOHS').length || 0);
        console.log("ScheduleView - Sample schedule with system:", combined.schedule?.[0]);
        console.log("ScheduleView - IATF training count:", combined.training?.length || 0);
        console.log("ScheduleView - IATF trainer count:", combined.trainer?.length || 0);
        console.log("ScheduleView - EOHS training count:", combined.eohs?.training?.length || 0);
        console.log("ScheduleView - EOHS trainer count:", combined.eohs?.trainer?.length || 0);
        console.log("ScheduleView - IATF training IDs:", combined.training?.map(t => t.id));
        console.log("ScheduleView - IATF trainer IDs:", combined.trainer?.map(t => t.id));
        console.log("ScheduleView - EOHS training IDs:", combined.eohs?.training?.map(t => t.id));
        console.log("ScheduleView - EOHS trainer IDs:", combined.eohs?.trainer?.map(t => t.id));
        console.log("ScheduleView - First few schedules with system property:");
        combined.schedule?.slice(0, 3).forEach((s, i) => {
          console.log(`  Schedule ${i + 1}: ID=${s.id}, system=${s.system}, name_id=${s.name_id}`);
        });
        setCombinedData(combined);
      } catch (error) {
        console.error("ScheduleView - Error fetching data:", error);
        setCombinedData(props.data); // Fallback to original data
      }
      setIsLoading(false);
    };

    fetchAllData();
  }, []);

  if (isLoading) {
    return (
      <div className="popup" style={{ zIndex: "121" }}>
        <div className="popup-content">
          <div className="main-2">
            <div className="content-2" style={{ width: "90%" }}>
              <div style={{ textAlign: "center", padding: "50px", fontSize: "18px" }}>
                Loading IATF and EOHS data...
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  const data = combinedData || props.data;
  let outList = [];
  console.log("ScheduleView - Processing data:", data);
  console.log("ScheduleView - Schedule data:", data.schedule);
  
  data.schedule.forEach((element) => {
    // For combined view, show all schedules regardless of filter
    const isTrainingInFilter = true; // Show all schedules for combined view
    const isDateInRange = true; // Show all dates for combined view
    
    console.log(`ScheduleView - Schedule ${element.id} (${element.system}): training in filter: ${isTrainingInFilter}, date in range: ${isDateInRange}`);
    console.log(`ScheduleView - Schedule ${element.id} element.system:`, element.system);
    
    if (isTrainingInFilter && isDateInRange) {
      let outD = clone(element);
      
      console.log(`ScheduleView - Schedule ${element.id} original element.system:`, element.system);
      console.log(`ScheduleView - Schedule ${element.id} cloned outD.system:`, outD.system);
      
      // Get training and trainer data from the correct system
      let training = null;
      let trainer = null;
      
      if (element.system === 'EOHS') {
        // For EOHS schedules, look in EOHS data
        training = data.eohs?.training?.find(t => t.id == element.name_id);
        trainer = data.eohs?.trainer?.find(t => t.id == element.trainer_id);
      } else {
        // For IATF schedules, look in main data (IATF data)
        training = data.training?.find(t => t.id == element.name_id);
        trainer = data.trainer?.find(t => t.id == element.trainer_id);
      }
      
      outD.training = training ? training.name : "Unknown Training";
      outD.system = element.system || "Unknown";
      outD.trainer = trainer ? trainer.name : "N/A";
      outD.trainerType = trainer ? trainer.category : "N/A";
      
      console.log(`ScheduleView - Schedule ${element.id} element.system:`, element.system);
      console.log(`ScheduleView - Schedule ${element.id} outD.system before:`, outD.system);
      console.log(`ScheduleView - Schedule ${element.id} final system value:`, outD.system);
      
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
      
      // Add attendance information from combined data
      const attendanceData = data.trainingAttendenceEmp?.[element.id] || [];
      const attendedCount = attendanceData.filter(att => att.attended).length;
      const totalNominated = attendanceData.length;
      
      console.log(`ScheduleView - Schedule ${element.id} (${element.system}) attendance data:`, attendanceData);
      console.log(`ScheduleView - Schedule ${element.id} (${element.system}) attended: ${attendedCount}/${totalNominated}`);
      console.log(`ScheduleView - Schedule ${element.id} (${element.system}) training lookup - name_id: ${element.name_id}, found: ${training ? training.name : 'NOT FOUND'}`);
      console.log(`ScheduleView - Schedule ${element.id} (${element.system}) trainer lookup - trainer_id: ${element.trainer_id}, found: ${trainer ? trainer.name : 'NOT FOUND'}`);
      
      outD.attendance_summary = `${attendedCount}/${totalNominated} attended`;
      outD.attendance_details = attendanceData;
      
      console.log(`ScheduleView - Adding schedule ${element.id} (${element.system}) to outList`);
      outList.push(outD);
    }
  });
  
  // Sort outList by from_date in descending order (latest to oldest)
  outList.sort((a, b) => {
    return new Date(b.from_date) - new Date(a.from_date);
  });
  
  console.log("ScheduleView - Final outList:", outList);
  console.log("ScheduleView - Total schedules found:", outList.length);
  console.log("ScheduleView - IATF schedules in final output:", outList.filter(s => s.system === 'IATF').length);
  console.log("ScheduleView - EOHS schedules in final output:", outList.filter(s => s.system === 'EOHS').length);
  console.log("ScheduleView - Sample IATF schedule from final output:", outList.find(s => s.system === 'IATF'));
  console.log("ScheduleView - Sample EOHS schedule from final output:", outList.find(s => s.system === 'EOHS'));

  return (
    <div className="popup" style={{ zIndex: "121" }}>
      <div className="popup-content">
        <div className="main-2">
          <div className="content-2" style={{ width: "90%" }}>
            <div style={{ width: "100%" }}>
              <button className="close-btn" onClick={onClose}>
                &#10006;
              </button>
              {outList.length > 0 ? (
                <ScheduleTable data={outList}></ScheduleTable>
              ) : (
                <div style={{ 
                  textAlign: "center", 
                  padding: "50px", 
                  fontSize: "18px",
                  color: "white",
                  backgroundColor: "#223343",
                  borderRadius: "10px",
                  margin: "20px"
                }}>
                  <h2>No Schedules Found</h2>
                  <p>No training schedules found for the selected date range.</p>
                  <p>Total IATF schedules: {data.schedule?.filter(s => s.system === 'IATF').length || 0}</p>
                  <p>Total EOHS schedules: {data.schedule?.filter(s => s.system === 'EOHS').length || 0}</p>
                  <p>Total schedules: {data.schedule?.length || 0}</p>
                  <p>IATF training count: {data.filter?.training?.length || 0}</p>
                  <p>EOHS training count: {data.eohs?.filter?.training?.length || 0}</p>
                  <p>Date range: {props.fromDate} to {props.toDate}</p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ScheduleView;
