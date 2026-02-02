import React, { useState, useEffect } from "react";
import { useLocation } from "react-router-dom";
import "../Styles/SystemToggle.css";

const SystemToggle = ({ onSystemChange }) => {
  const [activeSystem, setActiveSystem] = useState('EOHS'); // Default to EOHS

  useEffect(() => {
    // Notify parent of initial state
    console.log("SystemToggle - useEffect triggered, notifying parent with EOHS");
    if (onSystemChange) {
      onSystemChange('EOHS');
    }
  }, [onSystemChange]);

  const handleSystemChange = (system) => {
    console.log("SystemToggle - handleSystemChange called with:", system);
    setActiveSystem(system);
    if (onSystemChange) {
      console.log("SystemToggle - notifying parent with:", system);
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
