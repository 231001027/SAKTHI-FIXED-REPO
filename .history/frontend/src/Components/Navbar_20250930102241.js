import React from "react";
import "../Styles/nav.css";
import logo from "../images/logo.jpeg";

import { Link, useLocation } from "react-router-dom";
const Navbar = () => {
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
            <Link className="a repbtn" to="/filter">
              REPORTS
            </Link>
            <ul className="drpdown">
              <li>
                <Link className="lllink" to="/filter-internal">
                  Internal
                </Link>
              </li>
              <li>
                <Link className="lllink" to="/filter-external">
                  External
                </Link>
              </li>
            </ul>
          </li>
          <li>
            <Link className="a" to="/data-entry">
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
