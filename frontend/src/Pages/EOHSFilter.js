import { useState, useEffect } from "react";
import "../Styles/Main.css";
import axios from "axios";
import { API_BASE_URL } from "../config";
import DataHandler from "../Utility/DataHandler";
import Additional_Filter from "./Additional_Filter";
import EOHSNavbar from "../Components/EOHSNavbar";
import { Switch, Route } from "react-router-dom";

export const EOHSFilter = () => {
  let [data, dataH] = useState();
  let [dataHandler, dhh] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    setIsLoading(true);
    axios
      .get(`${API_BASE_URL}/eohs`)
      .then((response) => {
        dataH(response.data);
        dhh(new DataHandler(dataH));
        setIsLoading(false);
      })
      .catch((error) => {
        console.error("EOHS Filter API Error:", error);
        setIsLoading(false);
      });
  }, []);

  return (
    <>
      <EOHSNavbar />
      {isLoading ? (
        <div style={{ textAlign: "center", padding: "50px", fontSize: "18px" }}>
          Loading EOHS Filter...
        </div>
      ) : (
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
      )}
    </>
  );
};
