const { DBActionC } = require('./backend/db');

async function debugTrainingArea() {
  console.log("=== DEBUGGING TRAINING AREA DATA ===");
  
  try {
    // Get all schedule data from both IATF and EOHS tables
    const dbAction = new DBActionC();
    await dbAction.createConn(); // Wait for connection
    
    const iatfSchedule = await dbAction.getTableData("iatf_trainingschedule");
    const eohsSchedule = await dbAction.getTableData("eohs_trainingschedule");
    
    console.log("\n=== IATF SCHEDULE TRAINING AREA DATA ===");
    console.log(`Total IATF schedules: ${iatfSchedule.length}`);
    
    // Sample first 10 IATF schedules
    iatfSchedule.slice(0, 10).forEach((schedule, index) => {
      console.log(`\nIATF Schedule ${index + 1} (ID: ${schedule.id}):`);
      console.log(`  - training_area: "${schedule.training_area}"`);
      console.log(`  - venue: "${schedule.venue}"`);
      console.log(`  - tp_code: "${schedule.tp_code}"`);
      console.log(`  - name_id: ${schedule.name_id}`);
      console.log(`  - from_date: ${schedule.from_date}`);
      console.log(`  - to_date: ${schedule.to_date}`);
    });
    
    console.log("\n=== EOHS SCHEDULE TRAINING AREA DATA ===");
    console.log(`Total EOHS schedules: ${eohsSchedule.length}`);
    
    // Sample first 10 EOHS schedules
    eohsSchedule.slice(0, 10).forEach((schedule, index) => {
      console.log(`\nEOHS Schedule ${index + 1} (ID: ${schedule.id}):`);
      console.log(`  - training_area: "${schedule.training_area}"`);
      console.log(`  - venue: "${schedule.venue}"`);
      console.log(`  - tp_code: "${schedule.tp_code}"`);
      console.log(`  - name_id: ${schedule.name_id}`);
      console.log(`  - from_date: ${schedule.from_date}`);
      console.log(`  - to_date: ${schedule.to_date}`);
    });
    
    // Check for unique training_area values
    const iatfUniqueAreas = [...new Set(iatfSchedule.map(s => s.training_area))];
    const eohsUniqueAreas = [...new Set(eohsSchedule.map(s => s.training_area))];
    
    console.log("\n=== UNIQUE TRAINING AREAS ===");
    console.log(`IATF unique training areas: ${iatfUniqueAreas.length}`);
    iatfUniqueAreas.forEach(area => console.log(`  - "${area}"`));
    
    console.log(`\nEOHS unique training areas: ${eohsUniqueAreas.length}`);
    eohsUniqueAreas.forEach(area => console.log(`  - "${area}"`));
    
    // Check venue values
    const iatfUniqueVenues = [...new Set(iatfSchedule.map(s => s.venue))];
    const eohsUniqueVenues = [...new Set(eohsSchedule.map(s => s.venue))];
    
    console.log("\n=== UNIQUE VENUE VALUES ===");
    console.log(`IATF unique venues: ${iatfUniqueVenues.length}`);
    iatfUniqueVenues.slice(0, 20).forEach(venue => console.log(`  - "${venue}"`));
    
    console.log(`\nEOHS unique venues: ${eohsUniqueVenues.length}`);
    eohsUniqueVenues.slice(0, 20).forEach(venue => console.log(`  - "${venue}"`));
    
  } catch (error) {
    console.error("Error debugging training area:", error);
  }
}

debugTrainingArea();
