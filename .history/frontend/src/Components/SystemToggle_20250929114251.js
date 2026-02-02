import React from "react";
import { Link, useLocation } from "react-router-dom";
import "../Styles/SystemToggle.css";

const SystemToggle = () => {
  const location = useLocation();
  const isEOHSPage = location.pathname.startsWith('/eohs');
  const isIATFDataEntry = location.pathname === '/data-entry';
  const isEOHSDataEntry = location.pathname === '/eohs-data-entry';

  return (
    <div className="system-toggle">
      <Link 
        to="/data-entry" 
        className={`toggle-btn ${isIATFDataEntry ? 'active' : ''}`}
      >
        IATF
      </Link>
      <Link 
        to="/eohs-data-entry" 
        className={`toggle-btn ${isEOHSDataEntry || isEOHSPage ? 'active' : ''}`}
      >
        EOHS
      </Link>
    </div>
  );
};

export default SystemToggle;
