import { useState, useEffect } from "react";
import "../Styles/Main.css";
import axios from "axios";
import DataHandler from "../Utility/DataHandler";
import DataEntry from "./DataEntry";
import EOHSNavbar from "../Components/EOHSNavbar";

export const EOHSDataEntry = () => {
  let [data, dataH] = useState();
  let [dataHandler, dhh] = useState(null);

  useEffect(() => {
    axios
      .get("http://" + window.location.hostname + ":8001/eohs")
      .then((response) => {
        dataH(response.data);
        dhh(new DataHandler(dataH));
      });
  }, []);

  return (
    <>
      <EOHSNavbar />
      <DataEntry data={data} dataHandler={dataHandler} />
    </>
  );
};
