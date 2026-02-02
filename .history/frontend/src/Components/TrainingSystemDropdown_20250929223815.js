import React, { useState } from "react";
import {
  MDBDropdown,
  MDBDropdownMenu,
  MDBDropdownToggle,
  MDBDropdownItem,
} from "mdb-react-ui-kit";
import "../Styles/table.css";

const TrainingSystemDropdown = ({ onSystemSelect, onTrainingSelect, currentSystem, data, dataHandler }) => {
  const [isExpanded, setIsExpanded] = useState(false);
  const [selectedSystem, setSelectedSystem] = useState(null);

  const handleSystemClick = (system) => {
    setSelectedSystem(system);
    setIsExpanded(true);
    onSystemSelect(system);
  };

  const handleTrainingClick = (trainingId) => {
    // Handle individual training selection
    if (onTrainingSelect) {
      onTrainingSelect(trainingId);
    }
  };

  // Filter trainings based on selected system
  const getFilteredTrainings = () => {
    if (!selectedSystem || !data?.training) return [];
    
    return data.training.filter(training => {
      if (selectedSystem === 'IATF') {
        return training.type === 'iatf' || training.type === 'in' || training.type === 'ex';
      } else if (selectedSystem === 'EOHS') {
        return training.type === 'eoh' || training.type === 'eohs';
      }
      return false;
    });
  };

  const filteredTrainings = getFilteredTrainings();

  return (
    <div style={{ width: "100%" }}>
      <MDBDropdown
        className="custom-dropdown"
        dropright
        group
        bsStyle="default"
        style={{ width: "100%" }}
      >
        <MDBDropdownToggle
          bsStyle="default"
          style={{
            backgroundColor: selectedSystem ? "#1560BD" : "#223343",
            width: "100%",
            color: "white",
            border: "none",
            padding: "10px 15px",
            textAlign: "left"
          }}
        >
          Training {selectedSystem ? `(${selectedSystem})` : ''}
        </MDBDropdownToggle>
        <MDBDropdownMenu
          bsStyle="default"
          style={{ width: "100%", color: "white", maxHeight: "400px", overflowY: "auto" }}
        >
          {!selectedSystem ? (
            // Show system selection first
            <>
              <MDBDropdownItem
                onClick={() => handleSystemClick('IATF')}
                style={{ color: "white", backgroundColor: "#223343" }}
              >
                IATF
              </MDBDropdownItem>
              <MDBDropdownItem
                onClick={() => handleSystemClick('EOHS')}
                style={{ color: "white", backgroundColor: "#223343" }}
              >
                EOHS
              </MDBDropdownItem>
            </>
          ) : (
            // Show trainings for selected system
            <>
              <MDBDropdownItem
                onClick={() => {
                  setSelectedSystem(null);
                  setIsExpanded(false);
                  onSystemSelect(null);
                }}
                style={{ color: "white", backgroundColor: "#1560BD", fontWeight: "bold" }}
              >
                ← Back to Systems
              </MDBDropdownItem>
              <MDBDropdownItem divider />
              {filteredTrainings.length > 0 ? (
                filteredTrainings.map((training) => (
                  <MDBDropdownItem
                    key={training.id}
                    onClick={() => handleTrainingClick(training.id)}
                    style={{ color: "white", backgroundColor: "#223343" }}
                  >
                    {training.name}
                  </MDBDropdownItem>
                ))
              ) : (
                <MDBDropdownItem
                  style={{ color: "white", backgroundColor: "#223343", fontStyle: "italic" }}
                >
                  No trainings found for {selectedSystem}
                </MDBDropdownItem>
              )}
            </>
          )}
        </MDBDropdownMenu>
      </MDBDropdown>
    </div>
  );
};

export default TrainingSystemDropdown;
