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
import Additional_Filter from "./Additional_Filter";
import DoubleBar from "../Components/graphs/DoubleBar";
import DataEntry from "./DataEntry";
import { Switch, Route, Link } from "react-router-dom";
import EOHSNavbar from "../Components/EOHSNavbar";

export const EOHS = () => {
  let [data, dataH] = useState();
  const [isPopupOpen, setPopupOpen] = useState(false);
  const [isPopupOpen2, setPopupOpen2] = useState(false);
  const [isPopupOpen3, setPopupOpen3] = useState(false);

  const [isExpanded, setExpanded] = useState(false);
  const [isSchedule, setSchedule] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  let [dataHandler, dhh] = useState(null);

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

  // EOHS API endpoint
  useEffect(() => {
    setIsLoading(true);
    axios
      .get("http://" + window.location.hostname + ":8001/eohs")
      .then((response) => {
        console.log("EOHS Data received:", response.data);
        dataH(response.data);
        dhh(new DataHandler(dataH));
        setIsLoading(false);
      })
      .catch((error) => {
        console.error("EOHS API Error:", error);
        setIsLoading(false);
      });
  }, []);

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
      <EOHSNavbar />
      <Switch>
            <Route exact path="/eohs">
              <>
                <div className="main" style={{ position: "relative" }}>
                  {isLoading ? (
                    <div style={{ textAlign: "center", padding: "50px", fontSize: "18px" }}>
                      Loading EOHS Data...
                    </div>
                  ) : !isExpanded && !isSchedule ? (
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
                      <button
                        className="popupmodal homebt"
                        onClick={() => dataHandler && dataHandler.emptyFilter(data)}
                        style={{ marginLeft: "10px" }}
                      >
                        <div className="rootfl">
                          <div className="ani">Deselect ALL</div>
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
            <Route exact path="/eohs/filter">
              <Additional_Filter
                data={data}
                dataHandler={dataHandler}
              ></Additional_Filter>
            </Route>
            <Route exact path="/eohs/filter-internal">
              <Additional_Filter
                data={data}
                dataHandler={dataHandler}
                type={"in"}
              ></Additional_Filter>
            </Route>
            <Route exact path="/eohs/filter-external">
              <Additional_Filter
                data={data}
                type={"ex"}
                dataHandler={dataHandler}
              ></Additional_Filter>
            </Route>
            <Route exact path="/eohs/filter-training/:trainingId">
              <Additional_Filter
                data={data}
                dataHandler={dataHandler}
                trainingId={window.location.pathname.split('/').pop()}
              ></Additional_Filter>
            </Route>
            <Route exact path="/eohs/data-entry">
              <DataEntry data={data} dataHandler={dataHandler}></DataEntry>
            </Route>
      </Switch>
    </>
  );
};
