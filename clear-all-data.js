#!/usr/bin/env node
/**
 * Clears all data from IATF and EOHS tables via direct database connection.
 * No backend restart needed. Run from project root: node clear-all-data.js
 */

const path = require("path");

// Run from backend dir so dotenv loads backend/.env
process.chdir(path.join(__dirname, "backend"));
const { DBActionC } = require(path.join(__dirname, "backend", "db.js"));

const IATF_TABLES = [
  "iatf_trainingattendance",
  "iatf_trainingnomination",
  "iatf_trainingschedule",
  "iatf_trainingtype_department",
  "iatf_trainingtype",
  "iatf_employee",
  "iatf_trainer",
  "iatf_designation",
  "iatf_department",
];

const EOHS_TABLES = [
  "eohs_trainingattendance",
  "eohs_trainingnomination",
  "eohs_trainingschedule",
  "eohs_trainingtype_department",
  "eohs_trainingtype",
  "eohs_employee",
  "eohs_trainer",
  "eohs_designation",
  "eohs_department",
];

async function clearTables(tables, label) {
  const db = new DBActionC();
  await new Promise((r) => setTimeout(r, 2000));
  for (const table of tables) {
    const result = await db.deleteAllFromTable(table);
    if (!result.ok) {
      throw new Error(`${label} ${table}: ${result.message}`);
    }
    console.log(`  Cleared ${table}`);
  }
}

async function main() {
  try {
    console.log("Connecting to database...");
    console.log("Clearing IATF tables...");
    await clearTables(IATF_TABLES, "IATF");
    console.log("Clearing EOHS tables...");
    await clearTables(EOHS_TABLES, "EOHS");
    console.log("\nDone. All IATF and EOHS data has been cleared.");
    process.exit(0);
  } catch (err) {
    console.error("\nError:", err.message);
    if (err.message.includes("connect") || err.message.includes("ECONNREFUSED")) {
      console.error("Make sure SQL Server is running (e.g. Docker: docker compose up -d)");
    }
    process.exit(1);
  }
}

main();
