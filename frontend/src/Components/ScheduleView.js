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

  // Fetch IATF and EOHS data (use /iatf and /eohs endpoints so schedule data loads correctly)
  useEffect(() => {
    const fetchAllData = async () => {
      setIsLoading(true);
      let iatfData = null;
      let eohsData = null;

      try {
        iatfData = (await axios.get(`${API_BASE_URL}/iatf`)).data;
      } catch (err) {
        console.warn("ScheduleView - IATF fetch failed:", err?.message);
      }
      try {
        eohsData = (await axios.get(`${API_BASE_URL}/eohs`)).data;
      } catch (err) {
        console.warn("ScheduleView - EOHS fetch failed:", err?.message);
      }

      if (!iatfData && !eohsData) {
        setCombinedData(props.data || { schedule: [], training: [], trainer: [], eohs: {} });
        setIsLoading(false);
        return;
      }
      if (!iatfData) iatfData = { schedule: [], training: [], trainer: [], trainingAttendenceEmp: {} };
      if (!eohsData) eohsData = { schedule: [], training: [], trainer: [], trainingAttendenceEmp: {} };

      const iatfSchedulesWithSystem = (iatfData.schedule || []).map(({ system: _s, System: _S, ...s }) => ({ ...s, system: "IATF" }));
      const eohsSchedulesWithSystem = (eohsData.schedule || []).map(({ system: _s, System: _S, ...s }) => ({ ...s, system: "EOHS" }));

      const combined = {
        ...iatfData,
        eohs: eohsData,
        schedule: [...iatfSchedulesWithSystem, ...eohsSchedulesWithSystem],
        training: [
          ...(iatfData.training || []).map((t) => ({ ...t, system: "IATF" })),
          ...(eohsData.training || []).map((t) => ({ ...t, system: "EOHS" })),
        ],
        trainingAttendenceEmp: {
          ...(iatfData.trainingAttendenceEmp || {}),
          ...(eohsData.trainingAttendenceEmp || {}),
        },
      };
      setCombinedData(combined);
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

  const data = combinedData || props.data || {};
  const scheduleList = data.schedule || [];
  let outList = [];

  scheduleList.forEach((element) => {
    // For combined view, show all schedules regardless of filter
    const isTrainingInFilter = true; // Show all schedules for combined view
    const isDateInRange = true; // Show all dates for combined view
    
    console.log(`ScheduleView - Schedule ${element.id} (${element.system}): training in filter: ${isTrainingInFilter}, date in range: ${isDateInRange}`);
    console.log(`ScheduleView - Schedule ${element.id} element.system:`, element.system);
    
    if (isTrainingInFilter && isDateInRange) {
      let outD = clone(element);
      // Strip any backend system keys so only our 'system' is used for display
      delete outD.System;
      delete outD.system_type;

      // Use schedule source as single source of truth: IATF/EOHS was set when we built combined.schedule
      const sourceSystem = (element.system === 'IATF' || element.system === 'EOHS') ? element.system : null;

      let training = null;
      let trainer = null;
      if (sourceSystem === 'EOHS') {
        training = data.eohs?.training?.find(t => t.id == element.name_id);
        trainer = data.eohs?.trainer?.find(t => t.id == element.trainer_id);
      } else if (sourceSystem === 'IATF') {
        training = data.training?.find(t => t.id == element.name_id && t.system === 'IATF');
        trainer = data.trainer?.find(t => t.id == element.trainer_id);
      } else {
        // Fallback when props.data has no system (e.g. after fetch error): resolve by lookup
        const iatfT = data.training?.find(t => t.id == element.name_id);
        const iatfR = data.trainer?.find(t => t.id == element.trainer_id);
        const eohsT = data.eohs?.training?.find(t => t.id == element.name_id);
        const eohsR = data.eohs?.trainer?.find(t => t.id == element.trainer_id);
        if (iatfT || iatfR) {
          training = iatfT || training;
          trainer = iatfR || trainer;
        }
        if (eohsT || eohsR) {
          training = training || eohsT;
          trainer = trainer || eohsR;
        }
      }

      const resolvedSystem = sourceSystem ||
        (data.training?.some(t => t.id == element.name_id) || data.trainer?.some(t => t.id == element.trainer_id) ? 'IATF' :
         (data.eohs?.training?.some(t => t.id == element.name_id) || data.eohs?.trainer?.some(t => t.id == element.trainer_id) ? 'EOHS' : 'IATF'));

      outD.training = training ? training.name : "Unknown Training";
      outD.system = resolvedSystem;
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
  
  // Sort by system (IATF first, then EOHS) then by from_date descending
  outList.sort((a, b) => {
    const order = { IATF: 0, EOHS: 1 };
    const sysA = order[a.system] ?? 0;
    const sysB = order[b.system] ?? 0;
    if (sysA !== sysB) return sysA - sysB;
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
                <>
                  {(() => {
                    const iatfList = outList.filter(s => s.system === 'IATF');
                    const eohsList = outList.filter(s => s.system === 'EOHS');
                    return (
                      <>
                        {iatfList.length > 0 && (
                          <div style={{ marginBottom: '24px' }}>
                            <h3 style={{ color: '#2196F3', marginBottom: '8px', fontSize: '1.1rem' }}>
                              IATF Schedules ({iatfList.length})
                            </h3>
                            <ScheduleTable data={iatfList} />
                          </div>
                        )}
                        {eohsList.length > 0 && (
                          <div>
                            <h3 style={{ color: '#4CAF50', marginBottom: '8px', fontSize: '1.1rem' }}>
                              EOHS Schedules ({eohsList.length})
                            </h3>
                            <ScheduleTable data={eohsList} />
                          </div>
                        )}
                      </>
                    );
                  })()}
                </>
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
                  <p>Total IATF schedules: {scheduleList.filter(s => s.system === 'IATF').length || 0}</p>
                  <p>Total EOHS schedules: {scheduleList.filter(s => s.system === 'EOHS').length || 0}</p>
                  <p>Total schedules: {scheduleList.length || 0}</p>
                  <p>IATF training count: {data.training?.length || 0}</p>
                  <p>EOHS training count: {data.eohs?.training?.length || 0}</p>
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
