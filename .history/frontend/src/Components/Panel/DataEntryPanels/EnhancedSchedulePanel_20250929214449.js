import { useState, useEffect } from "react";
import FormContainer from "../../form/FormContainer";
import SingleOptionInput from "../../form/inputs/SingleOptionInput";
import TextInput from "../../form/inputs/TextInput";
import DataOptionPanel from "./DataOptionPanel";
import "../../Styles/SchedulePanel.css";

const EnhancedSchedulePanel = (props) => {
  const [currentEdit, setCurrentEdit] = useState(null);
  const [currentTraining, setCurrentTraining] = useState(null);
  const [currentSchedule, setCurrentSchedule] = useState(null);
  const [viewMode, setViewMode] = useState('form'); // 'form' or 'table'
  const [searchTerm, setSearchTerm] = useState('');
  const [sortBy, setSortBy] = useState('from_date');
  const [sortOrder, setSortOrder] = useState('asc');
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;

  // Initialize current training
  useEffect(() => {
    if (props.data.training && props.data.training.length > 0) {
      setCurrentTraining(props.data.training[0]);
    }
  }, [props.data.training]);

  // Initialize current schedule
  useEffect(() => {
    if (props.data.schedule && props.data.schedule.length > 0) {
      setCurrentSchedule(props.data.schedule[0]);
    }
  }, [props.data.schedule]);

  // Calculate end date based on duration
  const addDaysToDate = (dateStr, days) => {
    const date2 = new Date(new Date(dateStr).getTime() + days * 24 * 60 * 60 * 1000);
    return date2.toISOString().split("T")[0];
  };

  // Handle training selection
  const handleTrainingChange = (selectedTraining) => {
    setCurrentTraining(selectedTraining);
    setCurrentSchedule(null);
  };

  // Handle schedule selection
  const handleScheduleChange = (selectedSchedule) => {
    setCurrentSchedule(selectedSchedule);
  };

  // Format date for display
  const formatDate = (dateStr) => {
    if (!dateStr) return '';
    return new Date(dateStr).toLocaleDateString();
  };

  // Get schedule status
  const getScheduleStatus = (schedule) => {
    const today = new Date();
    const startDate = new Date(schedule.from_date);
    const endDate = new Date(schedule.to_date);
    
    if (startDate > today) return 'upcoming';
    if (endDate < today) return 'completed';
    return 'ongoing';
  };

  // Filter and sort schedules
  const getFilteredSchedules = () => {
    let filtered = props.data.schedule || [];
    
    // Filter by search term
    if (searchTerm) {
      filtered = filtered.filter(schedule => 
        schedule.tp_code?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        schedule.training_area?.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }
    
    // Filter by training type if selected
    if (currentTraining) {
      filtered = filtered.filter(schedule => schedule.name_id === currentTraining.id);
    }
    
    // Sort
    filtered.sort((a, b) => {
      let aVal = a[sortBy];
      let bVal = b[sortBy];
      
      if (sortBy === 'from_date' || sortBy === 'to_date') {
        aVal = new Date(aVal);
        bVal = new Date(bVal);
      }
      
      if (sortOrder === 'asc') {
        return aVal > bVal ? 1 : -1;
      } else {
        return aVal < bVal ? 1 : -1;
      }
    });
    
    return filtered;
  };

  // Get paginated data
  const getPaginatedData = () => {
    const filtered = getFilteredSchedules();
    const startIndex = (currentPage - 1) * itemsPerPage;
    return filtered.slice(startIndex, startIndex + itemsPerPage);
  };

  // Get training name by ID
  const getTrainingName = (trainingId) => {
    const training = props.data.training?.find(t => t.id === trainingId);
    return training?.name || 'Unknown Training';
  };

  // Get trainer name by ID
  const getTrainerName = (trainerId) => {
    const trainer = props.data.trainer?.find(t => t.id === trainerId);
    return trainer?.name || 'Unknown Trainer';
  };

  const filteredSchedules = getFilteredSchedules();
  const paginatedSchedules = getPaginatedData();
  const totalPages = Math.ceil(filteredSchedules.length / itemsPerPage);

  return (
    <DataOptionPanel dataLabel="Schedule">
      {/* View Toggle */}
      <div style={{ marginBottom: '20px', display: 'flex', gap: '10px' }}>
        <button
          onClick={() => setViewMode('form')}
          style={{
            padding: '8px 16px',
            backgroundColor: viewMode === 'form' ? '#6a1b9a' : '#f0f0f0',
            color: viewMode === 'form' ? 'white' : 'black',
            border: 'none',
            borderRadius: '4px',
            cursor: 'pointer'
          }}
        >
          Form View
        </button>
        <button
          onClick={() => setViewMode('table')}
          style={{
            padding: '8px 16px',
            backgroundColor: viewMode === 'table' ? '#6a1b9a' : '#f0f0f0',
            color: viewMode === 'table' ? 'white' : 'black',
            border: 'none',
            borderRadius: '4px',
            cursor: 'pointer'
          }}
        >
          Table View
        </button>
      </div>

      {viewMode === 'form' ? (
        <>
          {/* Add New Schedule Form */}
          <FormContainer
            dataHandler={props.dataHandler}
            action="addSchedule"
            apiPrefix={props.apiPrefix || '/eohs'}
          >
            <h3 style={{ color: '#6a1b9a', marginBottom: '15px' }}>Add New Schedule</h3>
            <TextInput label="Schedule Code" name="tp_code" />
            <SingleOptionInput
              label="Training Type"
              name="name_id"
              value={currentTraining?.id || ''}
              options={props.data.training?.map(training => ({
                id: training.id,
                name: training.name
              })) || []}
              editChange={handleTrainingChange}
            />
            <TextInput type="number" label="Duration (Days)" name="duration" />
            <TextInput type="date" label="Start Date" name="from_date" />
            <TextInput label="Training Venue" name="training_area" />
            <SingleOptionInput
              label="Trainer"
              name="trainer_id"
              value=""
              options={props.data.trainer || []}
            />
          </FormContainer>

          {/* Edit Schedule Form */}
          {props.data.schedule && props.data.schedule.length > 0 && (
            <FormContainer
              dataHandler={props.dataHandler}
              action="editSchedule"
              apiPrefix={props.apiPrefix || '/eohs'}
              additionalData={[{ name: "id", value: currentSchedule?.id || '' }]}
            >
              <h3 style={{ color: '#6a1b9a', marginBottom: '15px' }}>Edit Schedule</h3>
              <SingleOptionInput
                label="Training Type"
                name="name_id"
                value={currentTraining?.id || ''}
                options={props.data.training?.map(training => ({
                  id: training.id,
                  name: training.name
                })) || []}
                editChange={handleTrainingChange}
              />
              <SingleOptionInput
                label="Schedule Code"
                name="id"
                value={currentSchedule?.id || ''}
                options={props.data.schedule?.map(schedule => ({
                  id: schedule.id,
                  name: schedule.tp_code
                })) || []}
                editChange={handleScheduleChange}
              />
              <TextInput type="number" label="Duration (Days)" name="duration" />
              <TextInput type="date" label="Start Date" name="from_date" />
              <TextInput label="Training Venue" name="training_area" />
              <SingleOptionInput
                label="Trainer"
                name="trainer_id"
                value=""
                options={props.data.trainer || []}
              />
            </FormContainer>
          )}

          {/* Delete Schedule Form */}
          {props.data.schedule && props.data.schedule.length > 0 && (
            <FormContainer
              dataHandler={props.dataHandler}
              action="delSchedule"
              apiPrefix={props.apiPrefix || '/eohs'}
              additionalData={[{ name: "id", value: currentSchedule?.id || '' }]}
            >
              <h3 style={{ color: '#6a1b9a', marginBottom: '15px' }}>Delete Schedule</h3>
              <SingleOptionInput
                label="Training Type"
                name="name_id"
                value={currentTraining?.id || ''}
                options={props.data.training?.map(training => ({
                  id: training.id,
                  name: training.name
                })) || []}
                editChange={handleTrainingChange}
              />
              <SingleOptionInput
                label="Schedule Code"
                name="id"
                value={currentSchedule?.id || ''}
                options={props.data.schedule?.map(schedule => ({
                  id: schedule.id,
                  name: schedule.tp_code
                })) || []}
                editChange={handleScheduleChange}
              />
            </FormContainer>
          )}
        </>
      ) : (
        <>
          {/* Search and Filter */}
          <div style={{ marginBottom: '20px', display: 'flex', gap: '10px', alignItems: 'center' }}>
            <input
              type="text"
              placeholder="Search schedules..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              style={{
                padding: '8px 12px',
                border: '1px solid #ddd',
                borderRadius: '4px',
                flex: 1
              }}
            />
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              style={{
                padding: '8px 12px',
                border: '1px solid #ddd',
                borderRadius: '4px'
              }}
            >
              <option value="from_date">Sort by Date</option>
              <option value="tp_code">Sort by Code</option>
              <option value="training_area">Sort by Venue</option>
              <option value="duration">Sort by Duration</option>
            </select>
            <button
              onClick={() => setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc')}
              style={{
                padding: '8px 12px',
                backgroundColor: '#6a1b9a',
                color: 'white',
                border: 'none',
                borderRadius: '4px',
                cursor: 'pointer'
              }}
            >
              {sortOrder === 'asc' ? '↑' : '↓'}
            </button>
          </div>

          {/* Schedule Table */}
          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', marginBottom: '20px' }}>
              <thead>
                <tr style={{ backgroundColor: '#f5f5f5' }}>
                  <th style={{ padding: '12px', textAlign: 'left', border: '1px solid #ddd' }}>Code</th>
                  <th style={{ padding: '12px', textAlign: 'left', border: '1px solid #ddd' }}>Training</th>
                  <th style={{ padding: '12px', textAlign: 'left', border: '1px solid #ddd' }}>Start Date</th>
                  <th style={{ padding: '12px', textAlign: 'left', border: '1px solid #ddd' }}>End Date</th>
                  <th style={{ padding: '12px', textAlign: 'left', border: '1px solid #ddd' }}>Duration</th>
                  <th style={{ padding: '12px', textAlign: 'left', border: '1px solid #ddd' }}>Venue</th>
                  <th style={{ padding: '12px', textAlign: 'left', border: '1px solid #ddd' }}>Trainer</th>
                  <th style={{ padding: '12px', textAlign: 'left', border: '1px solid #ddd' }}>Status</th>
                  <th style={{ padding: '12px', textAlign: 'left', border: '1px solid #ddd' }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {paginatedSchedules.map((schedule) => (
                  <tr key={schedule.id} style={{ borderBottom: '1px solid #ddd' }}>
                    <td style={{ padding: '12px', border: '1px solid #ddd' }}>{schedule.tp_code}</td>
                    <td style={{ padding: '12px', border: '1px solid #ddd' }}>
                      {getTrainingName(schedule.name_id)}
                    </td>
                    <td style={{ padding: '12px', border: '1px solid #ddd' }}>
                      {formatDate(schedule.from_date)}
                    </td>
                    <td style={{ padding: '12px', border: '1px solid #ddd' }}>
                      {formatDate(schedule.to_date)}
                    </td>
                    <td style={{ padding: '12px', border: '1px solid #ddd' }}>{schedule.duration} days</td>
                    <td style={{ padding: '12px', border: '1px solid #ddd' }}>{schedule.training_area}</td>
                    <td style={{ padding: '12px', border: '1px solid #ddd' }}>
                      {getTrainerName(schedule.trainer_id)}
                    </td>
                    <td style={{ padding: '12px', border: '1px solid #ddd' }}>
                      <span style={{
                        padding: '4px 8px',
                        borderRadius: '12px',
                        fontSize: '12px',
                        backgroundColor: getScheduleStatus(schedule) === 'upcoming' ? '#e3f2fd' : 
                                       getScheduleStatus(schedule) === 'ongoing' ? '#fff3e0' : '#f3e5f5',
                        color: getScheduleStatus(schedule) === 'upcoming' ? '#1976d2' : 
                               getScheduleStatus(schedule) === 'ongoing' ? '#f57c00' : '#7b1fa2'
                      }}>
                        {getScheduleStatus(schedule)}
                      </span>
                    </td>
                    <td style={{ padding: '12px', border: '1px solid #ddd' }}>
                      <div style={{ display: 'flex', gap: '5px' }}>
                        <button
                          onClick={() => window.open(`http://localhost:8001/uploads/${schedule.id}f@jContent.pdf`, '_blank')}
                          style={{
                            padding: '4px 8px',
                            backgroundColor: '#4caf50',
                            color: 'white',
                            border: 'none',
                            borderRadius: '4px',
                            cursor: 'pointer',
                            fontSize: '12px'
                          }}
                        >
                          Content
                        </button>
                        <button
                          onClick={() => window.open(`http://localhost:8001/uploads/${schedule.id}f@jAttendence.pdf`, '_blank')}
                          style={{
                            padding: '4px 8px',
                            backgroundColor: '#ff9800',
                            color: 'white',
                            border: 'none',
                            borderRadius: '4px',
                            cursor: 'pointer',
                            fontSize: '12px'
                          }}
                        >
                          Attendance
                        </button>
                        <button
                          onClick={() => window.open(`http://localhost:8001/uploads/${schedule.id}f@jFeedback.pdf`, '_blank')}
                          style={{
                            padding: '4px 8px',
                            backgroundColor: '#9c27b0',
                            color: 'white',
                            border: 'none',
                            borderRadius: '4px',
                            cursor: 'pointer',
                            fontSize: '12px'
                          }}
                        >
                          Feedback
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Pagination */}
          {totalPages > 1 && (
            <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '10px' }}>
              <button
                onClick={() => setCurrentPage(Math.max(1, currentPage - 1))}
                disabled={currentPage === 1}
                style={{
                  padding: '8px 12px',
                  backgroundColor: currentPage === 1 ? '#ccc' : '#6a1b9a',
                  color: 'white',
                  border: 'none',
                  borderRadius: '4px',
                  cursor: currentPage === 1 ? 'not-allowed' : 'pointer'
                }}
              >
                Previous
              </button>
              <span>
                Page {currentPage} of {totalPages}
              </span>
              <button
                onClick={() => setCurrentPage(Math.min(totalPages, currentPage + 1))}
                disabled={currentPage === totalPages}
                style={{
                  padding: '8px 12px',
                  backgroundColor: currentPage === totalPages ? '#ccc' : '#6a1b9a',
                  color: 'white',
                  border: 'none',
                  borderRadius: '4px',
                  cursor: currentPage === totalPages ? 'not-allowed' : 'pointer'
                }}
              >
                Next
              </button>
            </div>
          )}

          {/* Statistics */}
          <div style={{ marginTop: '20px', display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '15px' }}>
            <div style={{ padding: '15px', backgroundColor: '#f5f5f5', borderRadius: '8px', textAlign: 'center' }}>
              <h4 style={{ margin: '0 0 5px 0', color: '#6a1b9a' }}>Total Schedules</h4>
              <p style={{ margin: '0', fontSize: '24px', fontWeight: 'bold' }}>{filteredSchedules.length}</p>
            </div>
            <div style={{ padding: '15px', backgroundColor: '#e3f2fd', borderRadius: '8px', textAlign: 'center' }}>
              <h4 style={{ margin: '0 0 5px 0', color: '#1976d2' }}>Upcoming</h4>
              <p style={{ margin: '0', fontSize: '24px', fontWeight: 'bold' }}>
                {filteredSchedules.filter(s => getScheduleStatus(s) === 'upcoming').length}
              </p>
            </div>
            <div style={{ padding: '15px', backgroundColor: '#fff3e0', borderRadius: '8px', textAlign: 'center' }}>
              <h4 style={{ margin: '0 0 5px 0', color: '#f57c00' }}>Ongoing</h4>
              <p style={{ margin: '0', fontSize: '24px', fontWeight: 'bold' }}>
                {filteredSchedules.filter(s => getScheduleStatus(s) === 'ongoing').length}
              </p>
            </div>
            <div style={{ padding: '15px', backgroundColor: '#f3e5f5', borderRadius: '8px', textAlign: 'center' }}>
              <h4 style={{ margin: '0 0 5px 0', color: '#7b1fa2' }}>Completed</h4>
              <p style={{ margin: '0', fontSize: '24px', fontWeight: 'bold' }}>
                {filteredSchedules.filter(s => getScheduleStatus(s) === 'completed').length}
              </p>
            </div>
          </div>
        </>
      )}
    </DataOptionPanel>
  );
};

export default EnhancedSchedulePanel;
