import React from "react";
import { Link, useLocation } from "react-router-dom";
import "../Styles/SystemToggle.css";

const SystemToggle = () => {
  const location = useLocation();
  const isEOHSPage = location.pathname.startsWith('/eohs');

  return (
    <div className="system-toggle">
      <Link 
        to="/data-entry" 
        className={`toggle-btn ${!isEOHSPage ? 'active' : ''}`}
      >
        IATF
      </Link>
      <Link 
        to="/eohs/data-entry" 
        className={`toggle-btn ${isEOHSPage ? 'active' : ''}`}
      >
        EOHS
      </Link>
    </div>
  );
};

export default SystemToggle;
