import { useState, useEffect } from "react";
import "../Styles/Main.css";
import axios from "axios";
import EOHSDataHandler from "../Utility/EOHSDataHandler";
import EOHSDataEntryForm from "./EOHSDataEntryForm";
import EOHSNavbar from "../Components/EOHSNavbar";
import SystemToggle from "../Components/SystemToggle";

export const EOHSDataEntry = () => {
  let [data, dataH] = useState();
  let [dataHandler, dhh] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    setIsLoading(true);
    axios
      .get("http://" + window.location.hostname + ":8001/eohs")
      .then((response) => {
        dataH(response.data);
            dhh(new EOHSDataHandler(dataH));
        setIsLoading(false);
      })
      .catch((error) => {
        console.error("EOHS Data Entry API Error:", error);
        setIsLoading(false);
      });
  }, []);

  return (
    <>
      <EOHSNavbar />
      <SystemToggle />
      {isLoading ? (
        <div style={{ textAlign: "center", padding: "50px", fontSize: "18px" }}>
          Loading EOHS Data Entry...
        </div>
      ) : (
        <EOHSDataEntryForm data={data} dataHandler={dataHandler} />
      )}
    </>
  );
};
