const { DBActionC } = require('./backend/db');

async function fixTrainingAreaData() {
  console.log("=== FIXING TRAINING AREA DATA ===");
  
  try {
    const dbAction = new DBActionC();
    await dbAction.createConn(); // Wait for connection
    
    // Get all EOHS schedules
    const eohsSchedules = await dbAction.getTableData("eohs_trainingschedule");
    
    console.log(`\nFound ${eohsSchedules.length} EOHS schedules to fix`);
    
    let updateCount = 0;
    
    for (const schedule of eohsSchedules) {
      console.log(`\nProcessing EOHS Schedule ${schedule.id}:`);
      console.log(`  - Current training_area: "${schedule.training_area}"`);
      console.log(`  - Current venue: "${schedule.venue}"`);
      
      let newTrainingArea = schedule.training_area;
      
      // If training_area is "undefined" or empty, extract from venue
      if (schedule.training_area === "undefined" || !schedule.training_area || schedule.training_area.trim() === '') {
        if (schedule.venue && schedule.venue.startsWith('CODE:')) {
          // Extract the actual training area from the code
          const code = schedule.venue.replace('CODE:', '');
          // Remove "BATCH X" part to get the base training area
          newTrainingArea = code.replace(/\s+BATCH\s+\d+$/, '');
          console.log(`  - Extracted training area from code: "${newTrainingArea}"`);
        } else if (schedule.venue && schedule.venue.trim() !== '') {
          newTrainingArea = schedule.venue;
          console.log(`  - Using venue as training area: "${newTrainingArea}"`);
        } else {
          newTrainingArea = "TRAINING HALL";
          console.log(`  - Setting default training area: "${newTrainingArea}"`);
        }
      }
      
      // Update the database if training_area changed
      if (newTrainingArea !== schedule.training_area) {
        try {
          const updateQuery = `
            UPDATE eohs_trainingschedule 
            SET training_area = $1 
            WHERE id = $2
          `;
          
          await dbAction.client.query(updateQuery, [newTrainingArea, schedule.id]);
          console.log(`  - ✅ Updated training_area to: "${newTrainingArea}"`);
          updateCount++;
        } catch (error) {
          console.log(`  - ❌ Error updating schedule ${schedule.id}:`, error.message);
        }
      } else {
        console.log(`  - No update needed`);
      }
    }
    
    console.log(`\n=== SUMMARY ===`);
    console.log(`Updated ${updateCount} out of ${eohsSchedules.length} EOHS schedules`);
    
    // Verify the fix
    console.log(`\n=== VERIFICATION ===`);
    const updatedSchedules = await dbAction.getTableData("eohs_trainingschedule");
    const uniqueAreas = [...new Set(updatedSchedules.map(s => s.training_area))];
    console.log(`Unique training areas after fix: ${uniqueAreas.length}`);
    uniqueAreas.forEach(area => console.log(`  - "${area}"`));
    
  } catch (error) {
    console.error("Error fixing training area data:", error);
  }
}

fixTrainingAreaData();







