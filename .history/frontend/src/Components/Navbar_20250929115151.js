import React from "react";
import "../Styles/nav.css";
import logo from "../images/logo.jpeg";
import SystemToggle from "./SystemToggle";

import { Link, useLocation } from "react-router-dom";
const Navbar = () => {
  const location = useLocation();
  const isEOHSPage = location.pathname.startsWith('/eohs');

  return (
    <div>
      <nav>
        <label className="logo" style={{ letterSpacing: "3px" }}>
          T MAP
        </label>
        <ul className="nav-menu">
          <li>
            <Link className="a" to="/">
              HOME
            </Link>
          </li>
          <li className="drpliup">
            <Link className="a repbtn" to={isEOHSPage ? "/eohs/filter" : "/filter"}>
              REPORTS
            </Link>
            <ul className="drpdown">
              <li>
                <Link className="lllink" to={isEOHSPage ? "/eohs/filter-internal" : "/filter-internal"}>
                  Internal
                </Link>
              </li>
              <li>
                <Link className="lllink" to={isEOHSPage ? "/eohs/filter-external" : "/filter-external"}>
                  External
                </Link>
              </li>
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
          <li className="system-toggle-nav">
            <SystemToggle />
          </li>
        </ul>
      </nav>
    </div>
  );
};

export default Navbar;
