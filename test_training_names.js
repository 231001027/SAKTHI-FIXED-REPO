// Test script to verify training names are being included in the API response
const axios = require('axios');

const API_BASE_URL = 'http://localhost:5000';

async function testTrainingNames() {
  try {
    console.log('Testing IATF endpoint...');
    const iatfResponse = await axios.get(`${API_BASE_URL}`);
    
    // Check first few schedules for training_name field
    const schedules = iatfResponse.data.schedule || [];
    console.log(`Found ${schedules.length} schedules in IATF`);
    
    if (schedules.length > 0) {
      const firstSchedule = schedules[0];
      console.log('First schedule:', {
        id: firstSchedule.id,
        has_training_name: !!firstSchedule.training_name,
        training_name: firstSchedule.training_name,
        name_id: firstSchedule.name_id
      });
      
      // Check if any schedules have training_name
      const schedulesWithTrainingName = schedules.filter(s => s.training_name);
      console.log(`Schedules with training_name: ${schedulesWithTrainingName.length}/${schedules.length}`);
      
      if (schedulesWithTrainingName.length === 0) {
        console.log('❌ NO schedules have training_name - backend needs restart!');
      } else {
        console.log('✅ Schedules have training_name field');
      }
    }
    
    console.log('\nTesting EOHS endpoint...');
    const eohsResponse = await axios.get(`${API_BASE_URL}/eohs`);
    const eohsSchedules = eohsResponse.data.schedule || [];
    console.log(`Found ${eohsSchedules.length} schedules in EOHS`);
    
    if (eohsSchedules.length > 0) {
      const firstEOHSSchedule = eohsSchedules[0];
      console.log('First EOHS schedule:', {
        id: firstEOHSSchedule.id,
        has_training_name: !!firstEOHSSchedule.training_name,
        training_name: firstEOHSSchedule.training_name,
        name_id: firstEOHSSchedule.name_id
      });
    }
    
  } catch (error) {
    if (error.code === 'ECONNREFUSED') {
      console.log('❌ Backend server is not running on port 5000');
      console.log('Please start the backend server first:');
      console.log('  cd backend && node index.js');
    } else {
      console.error('Error:', error.message);
    }
  }
}

testTrainingNames();
