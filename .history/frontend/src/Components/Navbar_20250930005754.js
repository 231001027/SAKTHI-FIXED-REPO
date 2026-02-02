import React, { useState, useEffect } from "react";
import "../Styles/nav.css";
import logo from "../images/logo.jpeg";
import axios from "axios";

import { Link, useLocation } from "react-router-dom";
const Navbar = () => {
  const location = useLocation();
  const isEOHSPage = location.pathname.startsWith('/eohs');
  const [iatfTrainings, setIatfTrainings] = useState([]);
  const [eohsTrainings, setEohsTrainings] = useState([]);
  const [loading, setLoading] = useState(true);

  // Fetch trainings from both systems
  useEffect(() => {
    const fetchTrainings = async () => {
      try {
        setLoading(true);
        
        // Fetch IATF trainings
        const iatfResponse = await axios.get(`http://${window.location.hostname}:8001/iatf`);
        if (iatfResponse.data?.training) {
          setIatfTrainings(iatfResponse.data.training);
        }

        // Fetch EOHS trainings
        const eohsResponse = await axios.get(`http://${window.location.hostname}:8001/eohs`);
        if (eohsResponse.data?.training) {
          setEohsTrainings(eohsResponse.data.training);
        }
      } catch (error) {
        console.error("Error fetching trainings:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchTrainings();
  }, []);

  // Determine which trainings to show based on current page
  const currentTrainings = isEOHSPage ? eohsTrainings : iatfTrainings;
  const systemType = isEOHSPage ? 'eoh' : 'iat';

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
            <Link className="a repbtn" to={isEOHSPage ? "/eohs/filter" : "/filter"}>
              REPORTS
            </Link>
            <ul className="drpdown">
              {loading ? (
                <li>
                  <span className="lllink" style={{ color: '#666', fontStyle: 'italic' }}>
                    Loading...
                  </span>
                </li>
              ) : currentTrainings.length > 0 ? (
                currentTrainings.map((training) => (
                  <li key={training.id}>
                    <Link 
                      className="lllink" 
                      to={`${isEOHSPage ? "/eohs" : ""}/filter-training/${training.id}`}
                      title={`${training.name} (${training.type})`}
                    >
                      {training.name}
                    </Link>
                  </li>
                ))
              ) : (
                <li>
                  <span className="lllink" style={{ color: '#666', fontStyle: 'italic' }}>
                    No trainings available
                  </span>
                </li>
              )}
            </ul>
          </li>
          <li>
            <Link className="a" to={isEOHSPage ? "/eohs/data-entry" : "/data-entry"}>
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

export default Navbar;
