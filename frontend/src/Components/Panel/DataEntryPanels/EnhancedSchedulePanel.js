import { useState, useEffect } from "react";
import FormContainer from "../../form/FormContainer";
import SingleOptionInput from "../../form/inputs/SingleOptionInput";
import TextInput from "../../form/inputs/TextInput";
import DataOptionPanel from "./DataOptionPanel";
import "../../Styles/SchedulePanel.css";

const SYSTEM_OPTIONS = [
  { id: "IATF", name: "IATF" },
  { id: "EOHS", name: "EOHS" },
];

const EnhancedSchedulePanel = (props) => {
  const [currentEdit, setCurrentEdit] = useState(null);
  const [currentTraining, setCurrentTraining] = useState(null);
  const [currentSchedule, setCurrentSchedule] = useState(null);
  const [currentTrainer, setCurrentTrainer] = useState(null);
  const [systemType, setSystemType] = useState(
    props.apiPrefix === "/iatf" ? "IATF" : "EOHS"
  );

  useEffect(() => {
    setSystemType(props.apiPrefix === "/iatf" ? "IATF" : "EOHS");
  }, [props.apiPrefix]);

  useEffect(() => {
    if (props.dataHandler && typeof props.dataHandler.updateData === "function") {
      props.dataHandler.updateData();
    }
  }, [props.apiPrefix]);

  // Initialize current training
  useEffect(() => {
    const list = props.data?.training || props.data?.filter?.training;
    if (Array.isArray(list) && list.length > 0) {
      setCurrentTraining(list[0]);
    }
  }, [props.data?.training, props.data?.filter?.training]);

  // Initialize current schedule and sync training/trainer from it
  useEffect(() => {
    if (props.data.schedule && props.data.schedule.length > 0) {
      const first = props.data.schedule[0];
      setCurrentSchedule(first);
      const training = props.data.training?.find((t) => t.id == first.name_id);
      if (training) setCurrentTraining(training);
      const trainer = props.data.trainer?.find((t) => t.id == first.trainer_id);
      if (trainer) setCurrentTrainer(trainer);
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

  // Handle schedule selection (selectedSchedule is option { id, name } from dropdown)
  const handleScheduleChange = (selectedOption) => {
    const schedule = props.data.schedule?.find((s) => s.id == selectedOption?.id);
    if (schedule) {
      setCurrentSchedule(schedule);
      const training = props.data.training?.find((t) => t.id == schedule.name_id);
      if (training) setCurrentTraining(training);
      const trainer = props.data.trainer?.find((t) => t.id == schedule.trainer_id);
      if (trainer) setCurrentTrainer(trainer);
    }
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

  // Format date for input[type="date"] (yyyy-mm-dd)
  const formatDateForInput = (dateStr) => {
    if (!dateStr) return '';
    const d = new Date(dateStr);
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${y}-${m}-${day}`;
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

  const trainingList = Array.isArray(props.data?.training)
    ? props.data.training
    : Array.isArray(props.data?.filter?.training)
    ? props.data.filter.training
    : [];
  const trainingOptions = (trainingList || []).map((training) => ({
    id: training.id != null ? Number(training.id) : training.id,
    name: training.name != null ? String(training.name) : "",
  }));

  if (!props.data) {
    return (
      <div style={{ padding: "20px", textAlign: "center", color: "#fff" }}>
        <p>Loading schedule data...</p>
      </div>
    );
  }

  return (
    <DataOptionPanel dataLabel="Schedule">
      {/* Add New Schedule Form */}
      <FormContainer
        key="add-schedule-form"
        dataHandler={props.dataHandler}
        action="addSchedule"
        apiPrefix={systemType === "IATF" ? "/iatf" : "/eohs"}
      >
        <h3 style={{ color: '#6a1b9a', marginBottom: '15px' }}>Add New Schedule</h3>
        <SingleOptionInput
          label="System Type"
          name="system_type"
          value={systemType}
          options={SYSTEM_OPTIONS}
          editChange={(opt) => opt && opt.id && setSystemType(opt.id)}
        />
        <TextInput label="Schedule Code" name="tp_code" />
        {trainingOptions.length === 0 && (
          <div style={{ color: "#ffa726", fontSize: "13px", marginBottom: "8px" }}>
            No trainings yet. Add trainings in the <strong>Training</strong> section first.
          </div>
        )}
        <SingleOptionInput
          label="Training Type"
          name="name_id"
          value={currentTraining?.id || ''}
          options={trainingOptions}
          placeholder={trainingOptions.length === 0 ? "Add trainings first" : "Select an option..."}
          editChange={handleTrainingChange}
        />
        <TextInput type="number" label="Duration (Days)" name="duration" />
        <TextInput type="date" label="Start Date" name="from_date" />
        <TextInput label="Training Venue" name="training_area" />
        {(!props.data.trainer || props.data.trainer.length === 0) && (
          <div style={{ color: "#ffa726", fontSize: "13px", marginBottom: "8px" }}>
            No trainers yet. Add trainers in the <strong>Trainer</strong> section first.
          </div>
        )}
        <SingleOptionInput
          label="Trainer"
          name="trainer_id"
          value={currentTrainer?.id || ''}
          options={(props.data.trainer || []).map(trainer => ({
            id: trainer.id,
            name: trainer.name != null ? String(trainer.name) : ""
          }))}
          placeholder={(!props.data.trainer || props.data.trainer.length === 0) ? "Add trainers first" : "Select an option..."}
          editChange={handleTrainerChange}
        />
      </FormContainer>

      {/* Edit Schedule Form - key so form re-initializes when selected schedule changes */}
      {props.data.schedule && props.data.schedule.length > 0 && (
        <FormContainer
          key={`edit-schedule-${currentSchedule?.id ?? 'none'}`}
          dataHandler={props.dataHandler}
          action="editSchedule"
          apiPrefix={props.apiPrefix || '/eohs'}
          additionalData={[{ name: "id", value: currentSchedule?.id || '' }]}
        >
          <h3 style={{ color: '#6a1b9a', marginBottom: '15px' }}>Edit Schedule</h3>
          <SingleOptionInput
            label="Training Type"
            name="name_id"
            value={currentSchedule?.name_id ?? currentTraining?.id ?? ''}
            options={trainingOptions}
            editChange={handleTrainingChange}
          />
          <SingleOptionInput
            label="Schedule"
            name="schedule_selector"
            value={currentSchedule?.id || ''}
            options={props.data.schedule?.map(schedule => ({
              id: schedule.id,
              name: schedule.tp_code || schedule.venue || schedule.training_name || `Schedule ${schedule.id}`
            })) || []}
            editChange={handleScheduleChange}
          />
          <TextInput type="number" label="Duration (Days)" name="duration" value={currentSchedule?.duration ?? ''} />
          <TextInput type="date" label="Start Date" name="from_date" value={formatDateForInput(currentSchedule?.from_date)} />
          <TextInput label="Training Venue" name="training_area" value={currentSchedule?.training_area || currentSchedule?.venue || ''} />
          <SingleOptionInput
            label="Trainer"
            name="trainer_id"
            value={currentTrainer?.id ?? currentSchedule?.trainer_id ?? ''}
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
            options={trainingOptions}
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
