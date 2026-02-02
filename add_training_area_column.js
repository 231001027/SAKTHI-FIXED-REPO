const { DBActionC } = require('./backend/db');

async function addTrainingAreaColumn() {
  console.log("=== ADDING TRAINING_AREA COLUMN TO DATABASE ===");
  
  try {
    const dbAction = new DBActionC();
    await dbAction.createConn(); // Wait for connection
    
    // Add training_area column to eohs_trainingschedule table
    console.log("Adding training_area column to eohs_trainingschedule table...");
    try {
      await dbAction.client.query(`
        ALTER TABLE eohs_trainingschedule 
        ADD COLUMN training_area VARCHAR(255) DEFAULT 'TRAINING HALL'
      `);
      console.log("✅ Successfully added training_area column to eohs_trainingschedule");
    } catch (error) {
      if (error.message.includes('already exists')) {
        console.log("⚠️ training_area column already exists in eohs_trainingschedule");
      } else {
        console.log("❌ Error adding training_area column to eohs_trainingschedule:", error.message);
      }
    }
    
    // Add training_area column to iatf_trainingschedule table
    console.log("Adding training_area column to iatf_trainingschedule table...");
    try {
      await dbAction.client.query(`
        ALTER TABLE iatf_trainingschedule 
        ADD COLUMN training_area VARCHAR(255) DEFAULT 'TRAINING HALL'
      `);
      console.log("✅ Successfully added training_area column to iatf_trainingschedule");
    } catch (error) {
      if (error.message.includes('already exists')) {
        console.log("⚠️ training_area column already exists in iatf_trainingschedule");
      } else {
        console.log("❌ Error adding training_area column to iatf_trainingschedule:", error.message);
      }
    }
    
    // Verify the columns exist
    console.log("\n=== VERIFYING COLUMNS ===");
    
    // Check eohs_trainingschedule columns
    const eohsColumns = await dbAction.client.query(`
      SELECT column_name, data_type, is_nullable, column_default 
      FROM information_schema.columns 
      WHERE table_name = 'eohs_trainingschedule' 
      ORDER BY ordinal_position
    `);
    
    console.log("eohs_trainingschedule columns:");
    eohsColumns.rows.forEach(col => {
      console.log(`  - ${col.column_name}: ${col.data_type} (nullable: ${col.is_nullable}, default: ${col.column_default})`);
    });
    
    // Check iatf_trainingschedule columns
    const iatfColumns = await dbAction.client.query(`
      SELECT column_name, data_type, is_nullable, column_default 
      FROM information_schema.columns 
      WHERE table_name = 'iatf_trainingschedule' 
      ORDER BY ordinal_position
    `);
    
    console.log("\niatf_trainingschedule columns:");
    iatfColumns.rows.forEach(col => {
      console.log(`  - ${col.column_name}: ${col.data_type} (nullable: ${col.is_nullable}, default: ${col.column_default})`);
    });
    
  } catch (error) {
    console.error("Error adding training_area column:", error);
  }
}

addTrainingAreaColumn();







