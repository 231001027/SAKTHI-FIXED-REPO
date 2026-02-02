import { useState, useEffect } from "react";
import "../Styles/Main.css";
import axios from "axios";
import DataHandler from "../Utility/DataHandler";
import Additional_Filter from "./Additional_Filter";
import EOHSNavbar from "../Components/EOHSNavbar";
import { Switch, Route } from "react-router-dom";

export const EOHSFilter = () => {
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
      <Switch>
        <Route exact path="/eohs/filter">
          <Additional_Filter
            data={data}
            dataHandler={dataHandler}
          />
        </Route>
        <Route exact path="/eohs/filter-internal">
          <Additional_Filter
            data={data}
            dataHandler={dataHandler}
            type={"in"}
          />
        </Route>
        <Route exact path="/eohs/filter-external">
          <Additional_Filter
            data={data}
            dataHandler={dataHandler}
            type={"ex"}
          />
        </Route>
      </Switch>
    </>
  );
};
