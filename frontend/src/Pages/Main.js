import { useState, useEffect } from "react";
import "../Styles/Main.css";
import { GraphContainer } from "../Components/CircularGraph/GraphContainer";
import { InfoContainer } from "../Components/InfoContainer";
import axios from "axios";
import Filter from "../Components/Filter";
import search from "../images/search.png";
import "../Styles/Filter.css";
import DataHandler from "../Utility/DataHandler";
import ScheduleView from "../Components/ScheduleView";
import calender from "../images/calender.png";
import MainLayout from "../Components/MainLayout";
import Additional_Filter from "./Additional_Filter";
import DoubleBar from "../Components/graphs/DoubleBar";
import DataEntry from "./DataEntry";
import { API_BASE_URL } from "../config";
import { EOHS } from "./EOHS";
import { EOHSFilter } from "./EOHSFilter";
import { BrowserRouter as Router, Switch, Route, Link } from "react-router-dom";

export const Main = () => {
  let [data, dataH] = useState();
  const [isPopupOpen, setPopupOpen] = useState(false);
  const [isPopupOpen2, setPopupOpen2] = useState(false);
  const [isPopupOpen3, setPopupOpen3] = useState(false);

  const [isExpanded, setExpanded] = useState(false);
  const [isSchedule, setSchedule] = useState(false);

  let [dataHandler, dhh] = useState(null);
  const [refreshTrigger, setRefreshTrigger] = useState(0); // Add refresh trigger

  const handleOpenPopup = () => {
    setPopupOpen(true);
  };

  const handleClosePopup = () => {
    setPopupOpen(false);
  };
  const handleOpenSchedule = () => {
    setSchedule(true);
  };

  const handleCloseSchedule = () => {
    setSchedule(false);
  };

  // https://be2d-115-97-9-234.ngrok-free.app
  //"http://"+window.location.hostname+":8001"

  useEffect(() => {
    console.log("Main.js - Fetching IATF data for home dashboard (refresh trigger:", refreshTrigger, ")");
    axios
      .get(`${API_BASE_URL}/iatf`)
      .then((response) => {
        console.log("Main.js - IATF data received, departments:", response.data.department?.length);
        console.log("Main.js - IATF data received, employees:", response.data.employees?.length);
        console.log("Main.js - IATF data received, training:", response.data.training?.length);
        dataH(response.data);
      })
      .catch((error) => {
        console.error("Main.js - Error fetching IATF data:", error);
      });
    dhh(new DataHandler(dataH));
  }, [refreshTrigger]); // Now depends on refreshTrigger

  const [fromDate, setFromDate] = useState("0001-01-01T18:30:00.000Z");
  const [toDate, setToDate] = useState(new Date().toISOString());

  const [isPopupVisible, setPopupVisibility] = useState(false);
  const handleMouseEnter = () => {
    setPopupVisibility(true);
  };
  const handleMouseLeave = () => {
    setPopupVisibility(false);
  };

  return (
    <>
      <Router>
        <MainLayout>
          <Switch>
            <Route exact path="/">
              <>
                <div className="main" style={{ position: "relative" }}>
                  {!isExpanded && !isSchedule ? (
                    <>
                      <button
                        className="popupmodal homebt"
                        onClick={handleOpenPopup}
                      >
                        <div className="rootfl">
                          <div className="ani">Filter</div>
                          <img className="filter imcent" src={search}></img>
                        </div>
                      </button>
                      <div
                        className="animodal schedulemodal"
                        onClick={handleOpenSchedule}
                      >
                        <img className="caln" src={calender}></img>
                      </div>
                      <GraphContainer
                        className="graph-container"
                        data={data}
                        dataHandler={dataHandler}
                      ></GraphContainer>
                    </>
                  ) : null}
                  <InfoContainer
                    className="info-container"
                    isVisible={isPopupVisible}
                    isPopupOpen={isPopupOpen}
                    onMouseEnter={handleMouseEnter}
                    onMouseLeave={handleMouseLeave}
                    data={data}
                    dataHandler={dataHandler}
                    expand={[isExpanded, setExpanded]}
                  ></InfoContainer>
                </div>

                {isPopupOpen && (
                  <Filter
                    fromDate={fromDate}
                    toDate={toDate}
                    setFromDate={setFromDate}
                    setToDate={setToDate}
                    onClose={handleClosePopup}
                    data={data}
                    dataHandler={dataHandler}
                  />
                )}
                {isSchedule && (
                  <ScheduleView
                    fromDate={fromDate}
                    toDate={toDate}
                    onClose={handleCloseSchedule}
                    data={data}
                    dataHandler={dataHandler}
                  />
                )}
              </>
            </Route>
            <Route exact path="/filter">
              <Additional_Filter
                data={data}
                dataHandler={dataHandler}
                onRefresh={() => setRefreshTrigger(prev => prev + 1)}
              ></Additional_Filter>
            </Route>
            <Route exact path="/filter-internal">
              <Additional_Filter
                data={data}
                dataHandler={dataHandler}
                type={"in"}
                onRefresh={() => setRefreshTrigger(prev => prev + 1)}
              ></Additional_Filter>
            </Route>
            <Route exact path="/filter-external">
              <Additional_Filter
                data={data}
                type={"ex"}
                dataHandler={dataHandler}
                onRefresh={() => setRefreshTrigger(prev => prev + 1)}
              ></Additional_Filter>
            </Route>
            <Route exact path="/data-entry">
              <DataEntry data={data} dataHandler={dataHandler} />
            </Route>
            <Route exact path="/eohs-data-entry">
              <DataEntry data={data} dataHandler={dataHandler} />
            </Route>
            <Route exact path="/eohs">
              <EOHS />
            </Route>
            <Route exact path="/eohs/filter">
              <EOHSFilter />
            </Route>
            <Route exact path="/eohs/filter-internal">
              <EOHSFilter />
            </Route>
            <Route exact path="/eohs/filter-external">
              <EOHSFilter />
            </Route>
            <Route exact path="/eohs/data-entry">
              <DataEntry data={data} dataHandler={dataHandler} />
            </Route>
          </Switch>
        </MainLayout>
      </Router>
    </>
  );
};
