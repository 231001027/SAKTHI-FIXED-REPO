import React, { useState, useEffect } from "react";
import { useLocation } from "react-router-dom";
import "../Styles/SystemToggle.css";

const SystemToggle = ({ onSystemChange }) => {
  const location = useLocation();
  const [activeSystem, setActiveSystem] = useState('EOHS'); // Default to EOHS

  useEffect(() => {
    // Determine initial system based on current route
    if (location.pathname === '/data-entry') {
      setActiveSystem('IATF');
      if (onSystemChange) {
        onSystemChange('IATF');
      }
    } else {
      setActiveSystem('EOHS');
      if (onSystemChange) {
        onSystemChange('EOHS');
      }
    }
  }, [location.pathname, onSystemChange]);

  const handleSystemChange = (system) => {
    setActiveSystem(system);
    if (onSystemChange) {
      onSystemChange(system);
    }
  };

  return (
    <div className="system-toggle">
      <button 
        onClick={() => handleSystemChange('IATF')}
        className={`toggle-btn ${activeSystem === 'IATF' ? 'active' : ''}`}
      >
        IATF
      </button>
      <button 
        onClick={() => handleSystemChange('EOHS')}
        className={`toggle-btn ${activeSystem === 'EOHS' ? 'active' : ''}`}
      >
        EOHS
      </button>
    </div>
  );
};

export default SystemToggle;
