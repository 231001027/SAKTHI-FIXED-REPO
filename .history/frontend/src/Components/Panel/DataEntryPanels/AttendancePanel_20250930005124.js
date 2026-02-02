import { useState, useEffect } from "react";
import FormContainer from "../../form/FormContainer";
import DataOptionPanel from "./DataOptionPanel";
import SingleOptionInput from "../../form/inputs/SingleOptionInput";
import MultiFieldSelect from "../../form/inputs/MultiFieldSelect";
import TextInput from "../../form/inputs/TextInput";
import TextInputHint from "../../form/inputs/TextInputHint";
import FileUpload from "../../form/inputs/FileUpload";
import "../../Styles/AttendancePanel.css";

const AttendancePanel = (props) => {
  let [employeeHint, setEmployeeHint] = useState("");
  let [currentEdit, setCurrentEdit] = useState(props.data?.schedule?.[0] || {});
  const [currentTraining, setCurrentTraining] = useState(null);

  // Initialize current training
  useEffect(() => {
    if (props.data?.training && props.data.training.length > 0) {
      // Set first training as default, or find training from first schedule
      if (props.data?.schedule?.length > 0) {
        const firstSchedule = props.data.schedule[0];
        const training = props.data.training.find(t => t.id === firstSchedule.name_id);
        setCurrentTraining(training || props.data.training[0]);
      } else {
        setCurrentTraining(props.data.training[0]);
      }
    }
  }, [props.data?.training, props.data?.schedule]);

  // Handle training selection
  const handleTrainingChange = (selectedTraining) => {
    setCurrentTraining(selectedTraining);
    // Reset current edit when training changes
    const schedulesForTraining = props.data.schedule?.filter(s => s.name_id === selectedTraining.id) || [];
    if (schedulesForTraining.length > 0) {
      setCurrentEdit(schedulesForTraining[0]);
    }
  };

  // Add null checks for data
  if (!props.data || !props.data.schedule || !props.data.training || !currentTraining || !currentEdit) {
    return (
      <DataOptionPanel dataLabel="Training Attendance" childCount={1}>
        <div style={{ padding: "20px", textAlign: "center" }}>
          <p>Loading data...</p>
        </div>
      </DataOptionPanel>
    );
  }
  let scheduleMap = [];
  let option = [];
  if (props.data.schedule.length != 0) {
    scheduleMap = props.data.schedule.map((ele) => {
      let k = JSON.parse(JSON.stringify(ele));
      k["name"] = k["tp_code"];
      return k;
    });
    if (currentTraining && currentEdit.name_id != currentTraining.id) {
      let data = scheduleMap.filter((ele) => {
        return ele.name_id == currentTraining.id;
      });
      if (data.length == 0)
        setCurrentTraining(
          props.data.training.filter((ele) => ele.id == currentEdit.name_id)[0]
        );
      else setCurrentEdit(data[0]);
    }
    props.data.nominationtable.forEach((ele) => {
      if (ele.training_id == currentEdit.id) {
        let data = JSON.parse(
          JSON.stringify(
            props.data.employees.filter((el) => el.id == ele.employee_id)[0]
          )
        );
        data["department_name"] = props.data.department.filter(
          (el) => data["department_id"] == el.id
        )[0].name;
        option.push(data);
      }
    });
    option = option.filter((ele)=>{  
      return ele.name.toLowerCase().indexOf(employeeHint.toLowerCase()) !==
      -1
    }
  )
  }
  return (
    <DataOptionPanel dataLabel="Training Attendance" childCount={1}>
      <div style={{
        backgroundColor: '#1a1a2e',
        color: 'white',
        padding: '20px',
        borderRadius: '8px',
        minHeight: '100vh'
      }}>
        <FormContainer
          dataHandler={props.dataHandler}
          action="addAttendance" 
          apiPrefix={props.apiPrefix}
          key={Math.floor(Math.random() * 10000)}
          additionalData={[{ name: "id", value: currentEdit?.id || '' }]}
        >
          {/* Training Selection */}
          <div style={{ marginBottom: '20px', display: 'flex', alignItems: 'center', gap: '15px' }}>
            <label style={{ color: 'white', fontWeight: '500', minWidth: '200px' }}>Training :</label>
            <SingleOptionInput
              name="name_id"
              value={currentTraining?.id || ''}
              options={props.data.training?.map(training => ({
                id: training.id,
                name: training.name
              })) || []}
              editChange={handleTrainingChange}
            />
          </div>

          {/* Training Code Selection */}
          <div style={{ marginBottom: '20px', display: 'flex', alignItems: 'center', gap: '15px' }}>
            <label style={{ color: 'white', fontWeight: '500', minWidth: '200px' }}>Training Code :</label>
            <SingleOptionInput
              name="tp_code"
              value={currentEdit?.id || ''}
              options={scheduleMap.filter((ele) => {
                return ele.name_id == currentTraining?.id;
              })}
              editChange={setCurrentEdit}
            />
          </div>

          {/* Number of Days Attended */}
          <div style={{ marginBottom: '20px', display: 'flex', alignItems: 'center', gap: '15px' }}>
            <label style={{ color: 'white', fontWeight: '500', minWidth: '200px' }}>No of days attended :</label>
            <TextInput
              type="number"
              value={0}
              name="attended_days"
            />
          </div>

          {/* Employee Name Hint */}
          <div style={{ marginBottom: '20px', display: 'flex', alignItems: 'center', gap: '15px' }}>
            <label style={{ color: 'white', fontWeight: '500', minWidth: '200px' }}>Employee Name (Hint) :</label>
            <TextInputHint
              setHint={setEmployeeHint}
              value={employeeHint}
            />
          </div>

          {/* Employee List with Select All */}
          <div style={{ 
            margin: '30px 0', 
            backgroundColor: '#16213e', 
            padding: '20px', 
            borderRadius: '8px' 
          }}>
            <div style={{ 
              display: 'flex', 
              justifyContent: 'space-between', 
              alignItems: 'center', 
              marginBottom: '15px' 
            }}>
              <div style={{ display: 'flex', gap: '100px' }}>
                <div style={{ color: 'white', fontWeight: 'bold', fontSize: '14px' }}>NAME</div>
                <div style={{ color: 'white', fontWeight: 'bold', fontSize: '14px' }}>DEPARTMENT</div>
              </div>
              <button 
                type="button" 
                style={{
                  backgroundColor: '#6c757d',
                  color: 'white',
                  border: 'none',
                  padding: '8px 16px',
                  borderRadius: '4px',
                  cursor: 'pointer',
                  fontSize: '14px'
                }}
              >
                Select All
              </button>
            </div>
            <MultiFieldSelect name="name_id" options={option} />
          </div>

          {/* File Upload Sections */}
          <div style={{ marginTop: '30px', display: 'flex', flexDirection: 'column', gap: '20px' }}>
            <div style={{ 
              display: 'flex', 
              alignItems: 'center', 
              gap: '15px', 
              backgroundColor: '#16213e', 
              padding: '15px', 
              borderRadius: '6px' 
            }}>
              <label style={{ color: 'white', fontWeight: '500', minWidth: '100px' }}>Feedback :</label>
              <FileUpload 
                value="dummy" 
                label="Feedback" 
                name="Feedback" 
                scheduleID={currentEdit?.id || ''} 
              />
            </div>

            <div style={{ 
              display: 'flex', 
              alignItems: 'center', 
              gap: '15px', 
              backgroundColor: '#16213e', 
              padding: '15px', 
              borderRadius: '6px' 
            }}>
              <label style={{ color: 'white', fontWeight: '500', minWidth: '100px' }}>Content :</label>
              <FileUpload 
                value="dummy" 
                label="Content" 
                name="Content" 
                scheduleID={currentEdit?.id || ''} 
              />
            </div>

            <div style={{ 
              display: 'flex', 
              alignItems: 'center', 
              gap: '15px', 
              backgroundColor: '#16213e', 
              padding: '15px', 
              borderRadius: '6px' 
            }}>
              <label style={{ color: 'white', fontWeight: '500', minWidth: '100px' }}>Attendence :</label>
              <FileUpload 
                value="dummy" 
                label="Attendence" 
                name="Attendence" 
                scheduleID={currentEdit?.id || ''} 
              />
            </div>
          </div>

          {/* Submit Button */}
          <button 
            type="submit" 
            style={{
              backgroundColor: '#dc3545',
              color: 'white',
              border: 'none',
              padding: '12px 30px',
              borderRadius: '6px',
              cursor: 'pointer',
              fontSize: '16px',
              fontWeight: 'bold',
              marginTop: '30px',
              width: '100%'
            }}
          >
            Submit
          </button>
        </FormContainer>
      </div>
    </DataOptionPanel>
  );
};
export default AttendancePanel;
