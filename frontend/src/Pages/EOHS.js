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
import { API_BASE_URL } from "../config";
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
      .get(`${API_BASE_URL}/eohs`)
      .then((response) => {
        console.log("EOHS Data received:", response.data);
        console.log("EOHS - Department count:", response.data?.department?.length || 0);
        console.log("EOHS - Training count:", response.data?.training?.length || 0);
        console.log("EOHS - Schedule count:", response.data?.schedule?.length || 0);
        console.log("EOHS - Employee count:", response.data?.employees?.length || 0);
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
                      {data && data.department && data.department.length > 0 && data.training && data.training.length > 0 ? (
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
                          <h2>EOHS System Ready</h2>
                          <p>No training data available yet. Please add training data through the Data Entry section.</p>
                          <p>Department Count: {data?.department?.length || 0}</p>
                          <p>Training Count: {data?.training?.length || 0}</p>
                          <p>Schedule Count: {data?.schedule?.length || 0}</p>
                          <p>Employee Count: {data?.employees?.length || 0}</p>
                        </div>
                      )}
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
      </Switch>
    </>
  );
};
