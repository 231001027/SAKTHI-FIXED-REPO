require("dotenv").config(); // Load environment variables from .env file
const sql = require("mssql");

// MS SQL Server Configuration
// For local SQL Server (not Docker):
//   server: "localhost" or your server name/IP
//   port: 1433
// For Azure SQL Database:
//   server: "your-server.database.windows.net"
//   port: 1433
//   encrypt: true
// For remote SQL Server:
//   server: "your-server-ip-or-hostname"
//   port: 1433 (or custom port)

const config = {
  user: process.env.DB_USER || "sa",
  password: process.env.DB_PASSWORD || "YourPassword123!",
  server: process.env.DB_SERVER || "localhost",
  database: process.env.DB_NAME || "sakthi_project_db2",
  port: parseInt(process.env.DB_PORT || "1433"),
  options: {
    encrypt: process.env.DB_ENCRYPT === "true", // Use true for Azure SQL
    trustServerCertificate: process.env.DB_ENCRYPT !== "true", // For local/remote development
    enableArithAbort: true,
  },
  pool: {
    max: 10,
    min: 0,
    idleTimeoutMillis: 30000,
  },
  connectionTimeout: 15000, // 15 seconds
  requestTimeout: 15000, // 15 seconds
};

class DBAction {
  constructor() {
    this.pool = null;
    this.connected = false;
    // Auto-connect on instantiation (handle promise to avoid unhandled rejections)
    this.createConn().catch(err => {
      // Error already logged in createConn, just prevent unhandled rejection
    });
  }

  async createConn() {
    const maxRetries = 5;
    const retryDelayMs = 4000;

    for (let attempt = 1; attempt <= maxRetries; attempt++) {
      try {
        if (!this.pool) {
          this.pool = await sql.connect(config);
          this.connected = true;
          console.log("✅ Connected to MS SQL Server!");
          console.log(`   Database: ${config.database} on ${config.server}:${config.port}`);
        }
        return this.pool;
      } catch (err) {
        this.pool = null;
        this.connected = false;
        console.error(`❌ Database connection failed (attempt ${attempt}/${maxRetries}):`, err.message);

        if (attempt < maxRetries) {
          console.log(`   Retrying in ${retryDelayMs / 1000}s... (ensure Docker SQL Server is running: docker compose up -d)`);
          await new Promise((r) => setTimeout(r, retryDelayMs));
          continue;
        }

        if (err.code === "ECONNREFUSED" || err.message.includes("Could not connect")) {
          console.log("⚠️  SQL Server not reachable. Start Docker: docker compose up -d");
          console.log("   Then restart backend: node index.js");
        } else if (err.code === "ELOGIN" || err.message.includes("Login failed")) {
          console.log("⚠️  Check DB_USER / DB_PASSWORD in backend/.env");
        } else if (err.code === "ETIMEOUT") {
          console.log("⚠️  Connection timeout - is SQL Server up? (Docker can take ~30s to be ready)");
        }
        return null;
      }
    }
    return null;
  }

  async ensureConnection() {
    if (!this.connected || !this.pool) {
      await this.createConn();
    }
    return this.connected && this.pool;
  }

  async showTable() {
    try {
      if (!(await this.ensureConnection())) {
        return [];
      }
      const request = this.pool.request();
      const result = await request.query(`
        SELECT TABLE_NAME 
        FROM INFORMATION_SCHEMA.TABLES 
        WHERE TABLE_TYPE = 'BASE TABLE'
        ORDER BY TABLE_NAME
      `);
      return result.recordset.map((row) => row.TABLE_NAME);
    } catch (err) {
      console.error("Error in showTable:", err.message);
      return [];
    }
  }

  async getTableData(tablename) {
    try {
      if (!(await this.ensureConnection())) {
        return [];
      }
      const request = this.pool.request();
      const result = await request.query(`SELECT * FROM ${this.escapeTableName(tablename)}`);
      return result.recordset || [];
    } catch (err) {
      console.error(`Error in getTableData(${tablename}):`, err.message);
      return [];
    }
  }

  // Helper method to safely escape table names (prevent SQL injection)
  escapeTableName(name) {
    // Remove any characters that aren't alphanumeric or underscore
    // This is a basic sanitization - table names should be trusted
    return name.replace(/[^a-zA-Z0-9_]/g, "");
  }

  // Helper method to determine SQL type based on value and field name
  getSqlType(fieldName, value) {
    if (value === null || value === undefined) {
      return sql.NVarChar;
    }

    // Fields ending with _id are typically foreign keys (BigInt)
    if (fieldName.endsWith('_id') || fieldName === 'id') {
      const numValue = parseInt(value);
      if (!isNaN(numValue)) {
        return sql.BigInt;
      }
    }

    // Check if value is a number
    const numValue = Number(value);
    if (!isNaN(numValue) && value.toString().trim() !== '') {
      // If it's an integer, use BigInt for IDs or Int for other numbers
      if (Number.isInteger(numValue)) {
        return fieldName.includes('id') ? sql.BigInt : sql.Int;
      }
      // For floats, use Float
      return sql.Float;
    }

    // Default to NVarChar for strings
    return sql.NVarChar;
  }

  // Helper method to convert value to appropriate type
  convertValue(sqlType, value) {
    if (value === null || value === undefined) {
      return null;
    }

    if (sqlType === sql.BigInt || sqlType === sql.Int) {
      const num = parseInt(value);
      return isNaN(num) ? null : num;
    }

    if (sqlType === sql.Float) {
      const num = parseFloat(value);
      return isNaN(num) ? null : num;
    }

    return value.toString();
  }

  getDataById(arr, id) {
    if (!Array.isArray(arr)) return undefined;
    let out;
    arr.forEach((element) => {
      if (element.id == id) out = element;
    });
    return out;
  }

  getDataByTrainId(arr, id) {
    if (!Array.isArray(arr)) return undefined;
    let out;
    arr.forEach((element) => {
      if (element.training_id == id) out = element;
    });
    return out;
  }

  clone(data) {
    return JSON.parse(JSON.stringify(data));
  }

  validateJsonKeys(jsonData, keyList) {
    for (const key of keyList) {
      if (!(key in jsonData)) return false;
      if (typeof jsonData[key] === "string" && jsonData[key].trim() === "")
        return false;
    }
    return true;
  }

  async addToTable(tableName, jsonData, requiredList) {
    try {
      if (!(await this.ensureConnection())) {
        return "Database connection is disabled";
      }

      // Strip UI-only keys (iatf_employee/eohs_employee have no emp_id column)
      ["emp_id", "system_type"].forEach((k) => delete jsonData[k]);

      // Validate required fields
      if (requiredList && !this.validateJsonKeys(jsonData, requiredList)) {
        return "Required fields are missing or empty";
      }

      const table = this.escapeTableName(tableName);
      const columns = Object.keys(jsonData).filter((key) => key !== "id");
      const values = columns.map((col, index) => `@param${index + 1}`);

      // Build parameterized query (MS SQL Server uses @param1, @param2, etc.)
      const insertQuery = `
        INSERT INTO ${table} (${columns.join(", ")})
        OUTPUT INSERTED.*
        VALUES (${values.join(", ")})
      `;

      const request = this.pool.request();
      
      // Add parameters with proper type detection
      columns.forEach((col, index) => {
        const value = jsonData[col];
        const sqlType = this.getSqlType(col, value);
        const convertedValue = this.convertValue(sqlType, value);
        request.input(`param${index + 1}`, sqlType, convertedValue);
      });

      const result = await request.query(insertQuery);
      
      if (result.recordset && result.recordset.length > 0) {
        return "Data Insertion Successfull";
      }
      return "Failed to insert data";
    } catch (err) {
      console.error(`Error in addToTable(${tableName}):`, err.message);
      return `Error: ${err.message}`;
    }
  }

  async editFromTable(tableName, updateData) {
    try {
      if (!(await this.ensureConnection())) {
        return "Database connection is disabled";
      }

      if (!updateData.id) {
        return "ID is required for update";
      }

      const table = this.escapeTableName(tableName);
      const id = updateData.id;
      delete updateData.id; // Remove id from update data
      // Strip UI-only keys so they never reach the DB (avoid "Invalid column name")
      const uiOnlyKeys = ['schedule_id', 'schedule_selector', 'emp_id', 'system_type', 'dsgn'];
      uiOnlyKeys.forEach((k) => delete updateData[k]);

      const columns = Object.keys(updateData);
      if (columns.length === 0) {
        return "No fields to update";
      }

      // Build SET clause with parameters
      const setClause = columns
        .map((col, index) => `${col} = @param${index + 1}`)
        .join(", ");

      const updateQuery = `
        UPDATE ${table}
        SET ${setClause}
        OUTPUT INSERTED.*
        WHERE id = @id
      `;

      const request = this.pool.request();
      request.input("id", sql.BigInt, id);

      // Add parameters for SET clause with proper type detection
      columns.forEach((col, index) => {
        const value = updateData[col];
        const sqlType = this.getSqlType(col, value);
        const convertedValue = this.convertValue(sqlType, value);
        request.input(`param${index + 1}`, sqlType, convertedValue);
      });

      const result = await request.query(updateQuery);

      if (result.recordset && result.recordset.length > 0) {
        return "Data Insertion Successfull";
      }
      return "No rows updated";
    } catch (err) {
      console.error(`Error in editFromTable(${tableName}):`, err.message);
      return `Error: ${err.message}`;
    }
  }

  async deleteFromTable(tableName, id) {
    try {
      if (!(await this.ensureConnection())) {
        return "Database connection is disabled";
      }

      const table = this.escapeTableName(tableName);
      const deleteQuery = `
        DELETE FROM ${table}
        OUTPUT DELETED.*
        WHERE id = @id
      `;

      const request = this.pool.request();
      request.input("id", sql.BigInt, id);

      const result = await request.query(deleteQuery);

      if (result.recordset && result.recordset.length > 0) {
        return "data deleted successfully";
      }
      return "No rows deleted";
    } catch (err) {
      console.error(`Error in deleteFromTable(${tableName}):`, err.message);
      return `Error: ${err.message}`;
    }
  }

  /** Delete all rows from a table (e.g. for clearing IATF/EOHS data). Use with care. */
  async deleteAllFromTable(tableName) {
    try {
      if (!(await this.ensureConnection())) {
        return { ok: false, message: "Database connection is disabled" };
      }
      const table = this.escapeTableName(tableName);
      await this.pool.request().query(`DELETE FROM ${table}`);
      return { ok: true };
    } catch (err) {
      console.error(`Error in deleteAllFromTable(${tableName}):`, err.message);
      return { ok: false, message: err.message };
    }
  }

  async getIDbyField(tableName, fieldName, value) {
    try {
      if (!(await this.ensureConnection())) {
        return null;
      }

      const table = this.escapeTableName(tableName);
      const field = this.escapeTableName(fieldName);
      const query = `SELECT id FROM ${table} WHERE ${field} = @value`;

      const request = this.pool.request();
      const sqlType = this.getSqlType(fieldName, value);
      const convertedValue = this.convertValue(sqlType, value);
      request.input("value", sqlType, convertedValue);

      const result = await request.query(query);

      if (result.recordset && result.recordset.length > 0) {
        return result.recordset[0].id;
      }
      return null;
    } catch (err) {
      console.error(`Error in getIDbyField(${tableName}, ${fieldName}):`, err.message);
      return null;
    }
  }

  async DeleteDatabyField(tableName, fieldName, value) {
    try {
      if (!(await this.ensureConnection())) {
        return "Database connection is disabled";
      }

      const table = this.escapeTableName(tableName);
      const field = this.escapeTableName(fieldName);
      const deleteQuery = `
        DELETE FROM ${table}
        OUTPUT DELETED.*
        WHERE ${field} = @value
      `;

      const request = this.pool.request();
      const sqlType = this.getSqlType(fieldName, value);
      const convertedValue = this.convertValue(sqlType, value);
      request.input("value", sqlType, convertedValue);

      const result = await request.query(deleteQuery);

      return "data deleted successfully";
    } catch (err) {
      console.error(`Error in DeleteDatabyField(${tableName}, ${fieldName}):`, err.message);
      return `Error: ${err.message}`;
    }
  }

  async DeleteDatabyFields(tableName, fieldName1, value1, fieldName2, value2) {
    try {
      if (!(await this.ensureConnection())) {
        return "Database connection is disabled";
      }

      const table = this.escapeTableName(tableName);
      const field1 = this.escapeTableName(fieldName1);
      const field2 = this.escapeTableName(fieldName2);
      const deleteQuery = `
        DELETE FROM ${table}
        OUTPUT DELETED.*
        WHERE ${field1} = @value1 AND ${field2} = @value2
      `;

      const request = this.pool.request();
      const sqlType1 = this.getSqlType(fieldName1, value1);
      const sqlType2 = this.getSqlType(fieldName2, value2);
      const convertedValue1 = this.convertValue(sqlType1, value1);
      const convertedValue2 = this.convertValue(sqlType2, value2);
      request.input("value1", sqlType1, convertedValue1);
      request.input("value2", sqlType2, convertedValue2);

      const result = await request.query(deleteQuery);

      return "data deleted successfully";
    } catch (err) {
      console.error(`Error in DeleteDatabyFields(${tableName}):`, err.message);
      return `Error: ${err.message}`;
    }
  }

  async UpdateDatabyField(tableName, fieldName, value, setField, setValue) {
    try {
      if (!(await this.ensureConnection())) {
        return "Database connection is disabled";
      }

      const table = this.escapeTableName(tableName);
      const whereField = this.escapeTableName(fieldName);
      const updateField = this.escapeTableName(setField);
      const updateQuery = `
        UPDATE ${table}
        SET ${updateField} = @setValue
        OUTPUT INSERTED.*
        WHERE ${whereField} = @value
      `;

      const request = this.pool.request();
      const sqlTypeValue = this.getSqlType(fieldName, value);
      const sqlTypeSet = this.getSqlType(setField, setValue);
      const convertedValue = this.convertValue(sqlTypeValue, value);
      const convertedSetValue = this.convertValue(sqlTypeSet, setValue);
      request.input("value", sqlTypeValue, convertedValue);
      request.input("setValue", sqlTypeSet, convertedSetValue);

      const result = await request.query(updateQuery);

      if (result.recordset && result.recordset.length > 0) {
        return "Data Insertion Successfull";
      }
      return "No rows updated";
    } catch (err) {
      console.error(`Error in UpdateDatabyField(${tableName}):`, err.message);
      return `Error: ${err.message}`;
    }
  }
}

module.exports = { DBActionC: DBAction };
