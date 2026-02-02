import { useState, useEffect } from "react";
import FormContainer from "../../form/FormContainer";
import SingleOptionInput from "../../form/inputs/SingleOptionInput";
import TextInput from "../../form/inputs/TextInput";
import DataOptionPanel from "./DataOptionPanel";
import "../../Styles/SchedulePanel.css";

const EnhancedSchedulePanel = (props) => {
  console.log("EnhancedSchedulePanel - Component rendered with props:", props);
  console.log("EnhancedSchedulePanel - props.apiPrefix:", props.apiPrefix);
  console.log("EnhancedSchedulePanel - props.apiPrefix type:", typeof props.apiPrefix);
  console.log("EnhancedSchedulePanel - props.apiPrefix value:", props.apiPrefix);
  
  const [currentEdit, setCurrentEdit] = useState(null);
  const [currentTraining, setCurrentTraining] = useState(null);
  const [currentSchedule, setCurrentSchedule] = useState(null);
  const [currentTrainer, setCurrentTrainer] = useState(null);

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

  // Initialize current trainer
  useEffect(() => {
    if (props.data.trainer && props.data.trainer.length > 0) {
      setCurrentTrainer(props.data.trainer[0]);
    }
  }, [props.data.trainer]);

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

  // Handle trainer selection
  const handleTrainerChange = (selectedTrainer) => {
    setCurrentTrainer(selectedTrainer);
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

  return (
    <DataOptionPanel dataLabel="Schedule">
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
          value={currentTrainer?.id || ''}
          options={props.data.trainer?.map(trainer => ({
            id: trainer.id,
            name: trainer.name
          })) || []}
          editChange={handleTrainerChange}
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
            value={currentTrainer?.id || ''}
            options={props.data.trainer?.map(trainer => ({
              id: trainer.id,
              name: trainer.name
            })) || []}
            editChange={handleTrainerChange}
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
    </DataOptionPanel>
  );
};

export default EnhancedSchedulePanel;
