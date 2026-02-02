import React, { useState, useEffect } from "react";
import "../Styles/nav.css";
import logo from "../images/logo.jpeg";
import axios from "axios";
import { Link } from "react-router-dom";

const EOHSNavbar = () => {
  const [eohsTrainings, setEohsTrainings] = useState([]);
  const [loading, setLoading] = useState(true);

  // Fetch EOHS trainings
  useEffect(() => {
    const fetchTrainings = async () => {
      try {
        setLoading(true);
        
        // Fetch EOHS trainings
        const eohsResponse = await axios.get(`http://${window.location.hostname}:8001/eohs`);
        if (eohsResponse.data?.training) {
          setEohsTrainings(eohsResponse.data.training);
        }
      } catch (error) {
        console.error("Error fetching EOHS trainings:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchTrainings();
  }, []);

  return (
    <div>
      <nav>
        <label className="logo" style={{ letterSpacing: "3px" }}>
          T MAP
        </label>
        <ul className="nav-menu">
          <li>
            <Link className="a" to="/">
              IATF
            </Link>
          </li>
          <li className="drpliup">
            <Link className="a repbtn" to="/eohs/filter">
              REPORTS
            </Link>
            <ul className="drpdown">
              {loading ? (
                <li>
                  <span className="lllink" style={{ color: '#666', fontStyle: 'italic' }}>
                    Loading...
                  </span>
                </li>
              ) : eohsTrainings.length > 0 ? (
                eohsTrainings.map((training) => (
                  <li key={training.id}>
                    <Link 
                      className="lllink" 
                      to={`/eohs/filter-training/${training.id}`}
                      title={`${training.name} (${training.type})`}
                    >
                      {training.name}
                    </Link>
                  </li>
                ))
              ) : (
                <li>
                  <span className="lllink" style={{ color: '#666', fontStyle: 'italic' }}>
                    No EOHS trainings available
                  </span>
                </li>
              )}
            </ul>
          </li>
          <li>
            <Link className="a" to="/eohs/data-entry">
              ADD DATA
            </Link>
          </li>
          <li>
            <Link className="a" to="/eohs">
              EOHS
            </Link>
          </li>
        </ul>
      </nav>
    </div>
  );
};

export default EOHSNavbar;
