var express = require("express");
const { DBActionC } = require("./db.js");
const e = require("express");
const multer = require("multer");
const path = require("path");

var router = express.Router();
// Configure multer for file uploads
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, "uploads/"); // Directory to save uploaded files
  },
  filename: (req, file, cb) => {
    cb(null, (req.filename || "default") + path.extname(file.originalname)); // Rename file with timestamp
  },
});

const upload = multer({ storage });

// Create 'uploads' folder if it doesn't exist
const fs = require("fs");
if (!fs.existsSync("uploads")) {
  fs.mkdirSync("uploads");
}

let DBAction = new DBActionC();
router.get("/", async (req, res) => {
  res.status(200);
  
  // Fetch from main training tables
  employees = await DBAction.getTableData("training_employee");
  designation = await DBAction.getTableData("training_designation");
  department = await DBAction.getTableData("training_department");
  trainingType = await DBAction.getTableData("training_trainingtype");
  nomination = await DBAction.getTableData("training_trainingnomination");
  trainingDepartment = await DBAction.getTableData("training_trainingtype_department");
  trainer = await DBAction.getTableData("training_trainer");
  attendees = await DBAction.getTableData("training_trainingattendance");
  attendence = await DBAction.getTableData("training_trainingattendance");
  schedule = await DBAction.getTableData("training_trainingschedule");
  
  // ALSO fetch from EOHS and IATF tables for Attendance Panel filtering
  const eohsTrainings = await DBAction.getTableData("eohs_trainingtype");
  const iatfTrainings = await DBAction.getTableData("iatf_trainingtype");
  const eohsSchedules = await DBAction.getTableData("eohs_trainingschedule");
  const iatfSchedules = await DBAction.getTableData("iatf_trainingschedule");
  const eohsDepartments = await DBAction.getTableData("eohs_department");
  const iatfDepartments = await DBAction.getTableData("iatf_department");
  const eohsTrainers = await DBAction.getTableData("eohs_trainer");
  const iatfTrainers = await DBAction.getTableData("iatf_trainer");
  const eohsEmployees = await DBAction.getTableData("eohs_employee");
  const iatfEmployees = await DBAction.getTableData("iatf_employee");
  const eohsDesignations = await DBAction.getTableData("eohs_designation");
  const iatfDesignations = await DBAction.getTableData("iatf_designation");
  
  // Merge all trainings, schedules, departments, trainers, employees, and designations
  trainingType = [...trainingType, ...eohsTrainings, ...iatfTrainings];
  schedule = [...schedule, ...eohsSchedules, ...iatfSchedules];
  department = [...department, ...eohsDepartments, ...iatfDepartments];
  trainer = [...trainer, ...eohsTrainers, ...iatfTrainers];
  employees = [...employees, ...eohsEmployees, ...iatfEmployees];
  designation = [...designation, ...eohsDesignations, ...iatfDesignations];
  
  console.log(`Main endpoint - Total trainings: ${trainingType.length} (main + eohs + iatf)`);
  console.log(`Main endpoint - Total schedules: ${schedule.length} (main + eohs + iatf)`);
  console.log(`Main endpoint - Total departments: ${department.length} (main + eohs + iatf)`);
  console.log(`Main endpoint - Total employees: ${employees.length} (main + eohs + iatf)`);
  console.log(`Main endpoint - Total designations: ${designation.length} (main + eohs + iatf)`);

  data = {
    training: trainingType,
    department: department,
    links: {},
    revlinks: {},
    linkWemp: {},
    trainingCount: {},
    departmentCount: {},
    departmentCount2: {},
    employeebyTraining: {},
    employeebyDept: {},
    trainer: trainer,
    schedule: schedule,
    employees: employees,
    designation: designation,
    nominationtable: nomination,
    empunderTrain: 0,
    trainingBySchedules: {},
    trainingBySchedules2: {},
    trainingAttendenceEmp: {},
    trainingDeptAttendence: {},
    deptSpecificAttendence: {},
    nominationByDateTraining: {},
    DbarGF: {},
    DbarGF2: {},
    filter: {
      training: trainingType,
      department: department,
    },
  };

  trainingType.forEach((element) => {
    data.nominationByDateTraining[element.id] = {};
  });

  schedule.forEach((element) => {
    // Safety check: Only initialize if the training type exists
    if (data.nominationByDateTraining[element.name_id]) {
      data.nominationByDateTraining[element.name_id][element.id] = [];
    } else {
      console.warn(`Schedule ${element.id} references non-existent training ${element.name_id} (main endpoint)`);
    }
  });

  nomination.forEach((element) => {
    let scheduleItem = schedule.filter((ele) => ele.id == element.training_id)[0];
    let training_id = scheduleItem ? scheduleItem.name_id : null;
    if (training_id && data.nominationByDateTraining[training_id] && data.nominationByDateTraining[training_id][element.training_id]) {
      data.nominationByDateTraining[training_id][element.training_id].push(
        element.employee_id
      );
    }
  });

  trainingDepartment.forEach((element) => {
    if (data.links[element.trainingtype_id]) {
      data.links[element.trainingtype_id].push(element.department_id);
    } else {
      data.links[element.trainingtype_id] = [element.department_id];
    }
  });
  trainingDepartment.forEach((element) => {
    if (data.revlinks[element.department_id]) {
      data.revlinks[element.department_id].push(element.trainingtype_id);
    } else {
      data.revlinks[element.department_id] = [element.trainingtype_id];
    }
  });

  nomination.forEach((element) => {
    if (data.trainingCount[element.training_id]) {
      data.trainingCount[element.training_id] += 1;
    } else {
      data.trainingCount[element.training_id] = 1;
    }
  });
  employees.forEach((element) => {
    if (data.departmentCount2[element.department_id]) {
      data.departmentCount2[element.department_id] += 1;
    } else {
      data.departmentCount2[element.department_id] = 1;
    }
  });

  nomination.forEach((element) => {
    if (data.linkWemp[element.trainingtype_id]) {
      data.linkWemp[element.trainingtype_id].push(element.employee_id);
    } else {
      data.linkWemp[element.trainingtype_id] = [element.employee_id];
    }
  });

  employees.forEach((element) => {
    if (data.employeebyDept[element.department_id]) {
      let k = DBAction.clone(element);
      k.training = [];
      delete k["created_at"];
      delete k["updated_at"];
      k["department_name"] = DBAction.getDataById(
        department,
        element.department_id
      ).name;
      delete k["department_id"];
      k["designation_name"] = DBAction.getDataById(
        designation,
        k["designation_id"]
      ).name;
      delete k["designation_id"];
      data.employeebyDept[element.department_id].push(k);
    } else {
      let k = DBAction.clone(element);
      k.training = [];
      delete k["created_at"];
      delete k["updated_at"];
      k["department_name"] = DBAction.getDataById(
        department,
        element.department_id
      ).name;
      delete k["department_id"];
      k["designation_name"] = DBAction.getDataById(
        designation,
        k["designation_id"]
      ).name;
      delete k["designation_id"];
      data.employeebyDept[element.department_id] = [k];
    }
  });

  nomination.forEach((element) => {
    let scheduleItem = schedule.filter((ele) => ele.id == element.training_id)[0];
    let trainingId = scheduleItem ? scheduleItem.name_id : null;
    if (trainingId && data.employeebyTraining[element.training_id] != null) {
      let k = DBAction.getDataById(employees, element.employee_id);

      data.employeebyDept[k.department_id]
        .filter((ele) => ele.id == k.id)[0]
        .training.push(trainingId);
      data.employeebyTraining[element.training_id].push(k);
    } else if (trainingId) {
      let k = DBAction.getDataById(employees, element.employee_id);
      data.employeebyDept[k.department_id]
        .filter((ele) => ele.id == k.id)[0]
        .training.push(trainingId);
      data.employeebyTraining[element.training_id] = [k];
    }
  });
  Object.keys(data.employeebyDept).forEach((key) => {
    data.employeebyDept[key].forEach((ele) => {
      if (ele.training.length != 0) {
        data.empunderTrain += 1;
        if (data.departmentCount[key] != null) {
          data.departmentCount[key] += 1;
        } else {
          data.departmentCount[key] = 1;
        }
      }
    });
  });

  trainingType.forEach((element) => {
    data.trainingBySchedules[element.id] = [];
    data.trainingBySchedules2[element.id] = [];
  });

  schedule.forEach((element) => {
    let ele = DBAction.clone(element);
    delete ele["name_id"];
    
    // Keep created_at for timestamp display
    const createdAtTimestamp = ele["created_at"];
    
    delete ele["created_at"];
    delete ele["updated_at"];
    delete ele["name_id"];
    
    // Safely get trainer name, handle missing trainer_id
    const trainerData = ele["trainer_id"] ? DBAction.getDataById(trainer, ele["trainer_id"]) : null;
    ele.TrainerName = trainerData ? trainerData.name : "N/A";
    delete ele["trainer_id"];

    let ele2 = {};
    ele2["id"] = ele.id;
    
    // Get schedule code from venue field (with CODE: prefix handling)
    let scheduleCode;
    if (ele.venue && ele.venue.startsWith('CODE:')) {
      // New schedule codes with CODE: prefix
      scheduleCode = ele.venue.replace('CODE:', '');
    } else if (ele.venue && ele.venue.trim() !== '') {
      // Existing venue names
      scheduleCode = ele.venue;
    } else if (ele.tp_code && ele.tp_code.trim() !== '') {
      // Fallback to tp_code if available
      scheduleCode = ele.tp_code;
    } else {
      // Final fallback
      scheduleCode = `Code-${ele.id}`;
    }
    
    // Format timestamp from created_at
    let timestamp = '';
    if (createdAtTimestamp) {
      const date = new Date(createdAtTimestamp);
      // Format: YYYY-MM-DD HH:MM:SS
      timestamp = date.toISOString().substring(0, 19).replace('T', ' ');
    } else {
      // Fallback to from_date if no created_at
      timestamp = ele.from_date.substring(0, 10);
    }
    
    // Format: Schedule Code -> Timestamp
    ele2["name"] = scheduleCode + " -> " + timestamp;
    console.log(ele2);
    
    // Safety check: Only push if the training type exists
    if (data.trainingBySchedules[element.name_id] && data.trainingBySchedules2[element.name_id]) {
      data.trainingBySchedules[element.name_id].push(ele);
      data.trainingBySchedules2[element.name_id].push(ele2);
    } else {
      console.warn(`Schedule ${element.id} references non-existent training ${element.name_id}`);
    }
  });

  schedule.forEach((element) => {
    let nominated = nomination.filter((ele) => ele.training_id == element.id);
    let out = [];
    nominated.forEach((nomin) => {
      let el = DBAction.clone(nomin);
      if (
        attendees.filter(
          (ele) =>
            ele.training_id == element.id &&
            ele.employee_id == nomin.employee_id
        ).length == 0
      ) {
        el.attended = false;
      } else {
        el.attended = true;
      }
      out.push(el);
    });
    data.trainingAttendenceEmp[element.id] = out;
  });

  trainingType.forEach((training) => {
    data.DbarGF[training.id] = { value: training.name };
    let su = 0;
    schedule.forEach((sch) => {
      if (sch.name_id == training.id) {
        su += sch.duration;
      }
    });
    data.DbarGF[training.id].total = su;
    data.DbarGF[training.id].emp = [];
  });

  trainingType.forEach((training) => {
    data.DbarGF2[training.id] = { value: training.name };
    let l = [];
    let currSchedules = schedule.filter((ele) => ele.name_id == training.id);
    let schId = currSchedules.map((ele) => ele.id);
    if (data.links[training.id])
      data.links[training.id].forEach((dept_id) => {
        let empDept = employees.filter((emp) => emp.department_id == dept_id);
        empDept.forEach((emp) => {
          let nomFil = nomination.filter(
            (nom) =>
              nom.employee_id == emp.id && schId.includes(nom.training_id)
          );
          let su1 = 0;
          nomFil.forEach((sch_i) => {
            let ddsch = currSchedules
              .filter((ele) => ele.id == sch_i.training_id)
              .map((ele) => ele.duration)
              .reduce((a, b) => a + b, 0);
            su1 += ddsch;
          });
          let attFil = attendence.filter(
            (nom) =>
              nom.employee_id == emp.id && schId.includes(nom.training_id)
          );
          let su2 = 0;
          attFil.forEach((sch_i) => {
            su2 += sch_i.attended_days;
          });
          if (su1 != 0) l.push(su2 / su1);
        });
      });

    data.DbarGF2[training.id].total = l.length;
    data.DbarGF2[training.id].emp = l;
  });

  trainingDepartment.forEach((element) => {
    let empl = employees.filter(
      (ele) => ele.department_id == element.department_id
    );
    let out = [];
    let schedul = schedule.filter(
      (ele) => ele.name_id == element.trainingtype_id
    );
    let schedules = [];
    schedul.forEach((ele) => {
      schedules.push(ele.id);
    });
    empl.forEach((emply) => {
      let k2 = attendees.filter((ele) => schedules.includes(ele.training_id));
      let k = attendees.filter(
        (ele) =>
          schedules.includes(ele.training_id) && ele.employee_id == emply.id
      );
      let su = 0;
      k.forEach((atd) => {
        su += atd.attended_days;
      });
      k = DBAction.clone(emply);
      k.attendedDays = su;
      out.push(k);
      data.DbarGF[element.trainingtype_id].emp.push(su);
    });
    if (data.trainingDeptAttendence[element.trainingtype_id]) {
      data.trainingDeptAttendence[element.trainingtype_id].push({
        dpt: element.department_id,
        emp: out,
      });
    } else {
      data.trainingDeptAttendence[element.trainingtype_id] = [
        { dpt: element.department_id, emp: out },
      ];
    }
  });
  department.forEach((dept) => {
    let empl = employees.filter((ele) => ele.department_id == dept.id);
    console.log(`Building deptSpecificAttendence for department ${dept.name} (ID: ${dept.id}): Found ${empl.length} employees`);
    let trainings = data.revlinks[dept.id];
    let schedules = [];
    if (trainings)
      trainings.forEach((training_id) => {
        schedules.push(schedule.filter((ele) => ele.name_id == training_id));
      });

    let out = [];
    empl.forEach((emp) => {
      if (trainings) {
        let smallout = [];
        schedules.forEach((schedul, index) => {
          let su = 0;
          schedul.forEach((ele) => {
            let k = attendees.filter(
              (att) => att.training_id == ele.id && att.employee_id == emp.id
            );
            if (k.length > 0) su += k[0].attended_days;
          });
          smallout.push({ training: trainings[index], attended_days: su });
        });
        out.push({
          emp_id: emp.emp_id,
          emp_name: emp.name,
          attendence_details: smallout,
        });
      } else {
        out.push({
          emp_id: emp.emp_id,
          emp_name: emp.name,
          attendence_details: [],
        });
      }
    });
    data.deptSpecificAttendence[dept.id] = out;
  });
  res.send(data);
  res.end();
});

// REMOVED: Old /addDept, /editDept, /delDept routes (lines 371-393)
// These routes are now handled by the system_type-aware versions below (around line 646+)
// Keeping these old routes would cause departments to always go to training_department table
router.post("/addTraining", async (req, res) => {
  console.log("=== Original addTraining START ===");
  console.log("Original addTraining - Received data:", req.body);
  
  let depts = JSON.parse(JSON.stringify(req.body.depts));
  console.log("Original addTraining - Extracted departments:", depts);
  delete req.body["depts"];
  
  // Remove system_type field as it doesn't exist in training_trainingtype table
  delete req.body["system_type"];
  
  // Set type field for original training table
  if (req.body.type === 'iat') {
    req.body.type = 'int'; // Convert IATF type to internal for original table
  }
  console.log("Original addTraining - Final req.body before DB insert:", req.body);
  
  let status = await DBAction.addToTable("training_trainingtype", req.body, [
    "description",
    "name",
    "type",
  ]);
  console.log("Original addTraining - DB insert status:", status);
  if (status != "Data Insertion Successfull") {
    res.send(status);
    return;
  }
  let id = await DBAction.getIDbyField(
    "training_trainingtype",
    "name",
    req.body.name
  );
  for (el in depts) {
    status = await DBAction.addToTable(
      "training_trainingtype_department",
      { trainingtype_id: id, department_id: depts[el] },
      ["trainingtype_id", "department_id"]
    );
    if (status != "Data Insertion Successfull") {
      res.send(status);
      return;
    }
  }
  res.send(status);
});

router.post("/editTraining", async (req, res) => {
  let depts = JSON.parse(JSON.stringify(req.body.depts));
  delete req.body["depts"];
  let id = req.body.id;
  let status = await DBAction.editFromTable("training_trainingtype", req.body);
  if (status != "Data Insertion Successfull") {
    res.send(status);
    return;
  }
  status = await DBAction.DeleteDatabyField(
    "training_trainingtype_department",
    "trainingtype_id",
    id
  );
  if (status != "data deleted successfully") {
    res.send("Error Editing Data");
    return;
  }
  for (el in depts) {
    status = await DBAction.addToTable(
      "training_trainingtype_department",
      { trainingtype_id: id, department_id: depts[el] },
      ["trainingtype_id", "department_id"]
    );
    if (status != "Data Insertion Successfull") {
      res.send(status);
      return;
    }
  }
  res.send(status);
});

router.post("/delTraining", async (req, res) => {
  let id = req.body.id;
  let status = await DBAction.DeleteDatabyField(
    "training_trainingtype_department",
    "trainingtype_id",
    id
  );
  status = await DBAction.deleteFromTable("training_trainingtype", req.body.id);
  res.send(status);
});

router.post("/addDsgn", async (req, res) => {
  let status = await DBAction.addToTable("training_designation", req.body, [
    "name",
  ]);
  if (status === "Data Insertion Successfull") {
    res.status(200).json({ status: "success", message: status });
  } else {
    res.status(400).json({ status: "error", message: status });
  }
});
router.post("/editDsgn", async (req, res) => {
  let status = await DBAction.editFromTable("training_designation", req.body);
  res.send(status);
});
router.post("/delDsgn", async (req, res) => {
  let status = await DBAction.deleteFromTable(
    "training_designation",
    req.body.id
  );
  res.send(status);
});

router.post("/addTrainer", async (req, res) => {
  let status = await DBAction.addToTable("training_trainer", req.body, [
    "name",
    "expertise",
    "designation_id",
    "category",
  ]);
  if (status === "Data Insertion Successfull") {
    res.status(200).json({ status: "success", message: status });
  } else {
    res.status(400).json({ status: "error", message: status });
  }
});
router.post("/editTrainer", async (req, res) => {
  let status = await DBAction.editFromTable("training_trainer", req.body);
  res.send(status);
});
router.post("/delTrainer", async (req, res) => {
  let status = await DBAction.deleteFromTable("training_trainer", req.body.id);
  res.send(status);
});

router.post("/addEmployee", async (req, res) => {
  let status = await DBAction.addToTable("training_employee", req.body, [
    "name",
    "designation_id",
    "department_id",
  ]);
  if (status === "Data Insertion Successfull") {
    res.status(200).json({ status: "success", message: status });
  } else {
    res.status(400).json({ status: "error", message: status });
  }
});
router.post("/editEmployee", async (req, res) => {
  let status = await DBAction.editFromTable("training_employee", req.body);
  res.send(status);
});
router.post("/delEmployee", async (req, res) => {
  let status = await DBAction.deleteFromTable("training_employee", req.body.id);
  res.send(status);
});

router.post("/addSchedule", async (req, res) => {
  function addDaysToDate(dateStr, days) {
    let date2 = new Date(
      new Date(dateStr).getTime() + days * 24 * 60 * 60 * 1000
    );
    return date2.toISOString().split("T")[0];
  }
  req.body["to_date"] = addDaysToDate(
    req.body.from_date,
    req.body.duration - 1
  );
  let status = await DBAction.addToTable(
    "training_trainingschedule",
    req.body,
    ["tp_code", "name_id", "duration", "from_date", "to_date", "training_area"]
  );
  
  if (status === "Data Insertion Successfull") {
    res.json({ status: "success", message: "Schedule added successfully" });
  } else {
    res.status(400).json({ status: "error", message: status });
  }
});
router.post("/editSchedule", async (req, res) => {
  function addDaysToDate(dateStr, days) {
    let date2 = new Date(
      new Date(dateStr).getTime() + days * 24 * 60 * 60 * 1000
    );
    return date2.toISOString().split("T")[0];
  }
  delete req.body["tp_code"];
  req.body["to_date"] = addDaysToDate(
    req.body.from_date,
    req.body.duration - 1
  );
  let status = await DBAction.editFromTable(
    "training_trainingschedule",
    req.body
  );
  res.send(status);
});
router.post("/delSchedule", async (req, res) => {
  let status = await DBAction.deleteFromTable(
    "training_trainingschedule",
    req.body.id
  );
  res.send(status);
});

router.post("/addNomination", async (req, res) => {
  try {
    DBAction.DeleteDatabyField(
      "training_trainingnomination",
      "training_id",
      req.body.id
    );
    let status;

    // Remove duplicates and convert to consistent format
    const uniqueEmployeeIds = [...new Set(req.body.name_id.map(id => String(id)))];
    
    for (let e in uniqueEmployeeIds) {
      let ele = uniqueEmployeeIds[e];
      let k = {};
      k["employee_id"] = ele;
      k["training_id"] = req.body.id;
      status = await DBAction.addToTable("training_trainingnomination", k, ["employee_id", "training_id"]);
    }
    
    if (status === "Data Insertion Successfull") {
      res.status(200).json({ status: "success", message: status });
    } else {
      res.status(400).json({ status: "error", message: status });
    }
  } catch (error) {
    res.status(500).json({ status: "error", message: "Error: " + error.message });
  }
});

router.post("/addAttendance", async (req, res) => {
  try {
    // Check if employees are selected
    if (!req.body.name_id || req.body.name_id.length === 0) {
      res.status(400).json({ status: "error", message: "Please select at least one employee" });
      return;
    }

    let status;
    for (let e in req.body.name_id) {
      let ele = req.body.name_id[e];
      DBAction.DeleteDatabyFields(
        "training_trainingattendance",
        "training_id",
        req.body.id,
        "employee_id",
        ele
      );

      let k = {};
      k["employee_id"] = ele;
      k["training_id"] = req.body.id;
      k["attended_days"] = req.body.attended_days;
      status = await DBAction.addToTable("training_trainingattendance", k, ["employee_id", "training_id", "attended_days"]);
    }
    
    if (status === "Data Insertion Successfull") {
      res.status(200).json({ status: "success", message: "Attendance recorded successfully" });
    } else {
      res.status(400).json({ status: "error", message: status });
    }
  } catch (error) {
    res.status(500).json({ status: "error", message: "Error: " + error.message });
  }
});

// Original Department Management
router.post("/addDept", async (req, res) => {
  console.log("=== Original addDept START ===");
  console.log("Original addDept - Received data:", req.body);
  
  try {
    // Determine which table to use based on system_type
    let tableName = "training_department"; // Default to original table
    let systemType = req.body.system_type || 'EOHS'; // Default to EOHS if not specified
    
    if (systemType === 'IATF') {
      tableName = "iatf_department";
    } else if (systemType === 'EOHS') {
      tableName = "eohs_department";
    }
    
    console.log("Original addDept - System Type:", systemType);
    console.log("Original addDept - Using table:", tableName);
    
    // Remove system_type from the data before inserting
    delete req.body.system_type;
    
    let status = await DBAction.addToTable(tableName, req.body, [
      "head",
      "name",
    ]);
    
    if (status === "Data Insertion Successfull") {
      res.status(200).json({ status: "success", message: status });
    } else {
      res.status(400).json({ status: "error", message: status });
    }
  } catch (error) {
    console.log("Original addDept - ERROR:", error);
    res.status(500).json({ status: "error", message: "Error: " + error.message });
  }
  console.log("=== Original addDept END ===");
});

router.post("/editDept", async (req, res) => {
  console.log("=== Original editDept START ===");
  console.log("Original editDept - Received data:", req.body);
  
  try {
    // Determine which table to use based on system_type
    let tableName = "training_department"; // Default to original table
    let systemType = req.body.system_type || 'EOHS'; // Default to EOHS if not specified
    
    if (systemType === 'IATF') {
      tableName = "iatf_department";
    } else if (systemType === 'EOHS') {
      tableName = "eohs_department";
    }
    
    console.log("Original editDept - System Type:", systemType);
    console.log("Original editDept - Using table:", tableName);
    
    // Remove system_type from the data before updating
    delete req.body.system_type;
    
    let status = await DBAction.editFromTable(tableName, req.body);
    res.send(status);
  } catch (error) {
    console.log("Original editDept - ERROR:", error);
    res.status(500).json({ status: "error", message: "Error: " + error.message });
  }
  console.log("=== Original editDept END ===");
});

router.post("/delDept", async (req, res) => {
  console.log("=== Original delDept START ===");
  console.log("Original delDept - Received data:", req.body);
  
  try {
    // Determine which table to use based on system_type
    let tableName = "training_department"; // Default to original table
    let systemType = req.body.system_type || 'EOHS'; // Default to EOHS if not specified
    
    if (systemType === 'IATF') {
      tableName = "iatf_department";
    } else if (systemType === 'EOHS') {
      tableName = "eohs_department";
    }
    
    console.log("Original delDept - System Type:", systemType);
    console.log("Original delDept - Using table:", tableName);
    
    // Remove system_type from the data before deleting
    delete req.body.system_type;
    
    let status = await DBAction.deleteFromTable(tableName, req.body.id);
    res.send(status);
  } catch (error) {
    console.log("Original delDept - ERROR:", error);
    res.status(500).json({ status: "error", message: "Error: " + error.message });
  }
  console.log("=== Original delDept END ===");
});

router.post(
  "/file/:name",
  async (req, res, next) => {
    req.filename = req.params.name;
    next();
  },
  upload.single("file"),
  async (req, res) => {
    if (!req.file) {
      return res.status(400).send("No file uploaded.");
    }
    res.send(`File uploaded as ${req.file.filename}`);
  }
);

// ==================== EOHS API ENDPOINTS ====================

// EOHS Main Data Endpoint
router.get("/eohs", async (req, res) => {
  res.status(200);
  employees = await DBAction.getTableData("eohs_employee");
  designation = await DBAction.getTableData("eohs_designation");
  department = await DBAction.getTableData("eohs_department");

  trainingType = await DBAction.getTableData("eohs_trainingtype");
  nomination = await DBAction.getTableData("eohs_trainingnomination");
  trainingDepartment = await DBAction.getTableData(
    "eohs_trainingtype_department"
  );

  trainer = await DBAction.getTableData("eohs_trainer");
  attendees = await DBAction.getTableData("eohs_trainingattendance");

  attendence = await DBAction.getTableData("eohs_trainingattendance");
  schedule = await DBAction.getTableData("eohs_trainingschedule");

  data = {
    training: trainingType,
    department: department,
    links: {},
    revlinks: {},
    linkWemp: {},
    trainingCount: {},
    departmentCount: {},
    departmentCount2: {},
    employeebyTraining: {},
    employeebyDept: {},
    trainer: trainer,
    schedule: schedule,
    employees: employees,
    designation: designation,
    nominationtable: nomination,
    empunderTrain: 0,
    trainingBySchedules: {},
    trainingBySchedules2: {},
    trainingAttendenceEmp: {},
    trainingDeptAttendence: {},
    deptSpecificAttendence: {},
    nominationByDateTraining: {},
    DbarGF: {},
    DbarGF2: {},
    filter: {
      training: trainingType,
      department: department,
    },
  };

  // Process data relationships (same logic as main endpoint)
  trainingType.forEach((element) => {
    data.nominationByDateTraining[element.id] = {};
    data.trainingBySchedules[element.id] = [];
    data.trainingBySchedules2[element.id] = [];
  });

  schedule.forEach((element) => {
    let ele = DBAction.clone(element);
    delete ele["name_id"];
    
    // Keep created_at for timestamp display
    const createdAtTimestamp = ele["created_at"];
    
    delete ele["created_at"];
    delete ele["updated_at"];
    delete ele["name_id"];
    
    // Safely get trainer name
    const trainerData = ele["trainer_id"] ? DBAction.getDataById(trainer, ele["trainer_id"]) : null;
    ele.TrainerName = trainerData ? trainerData.name : "N/A";
    delete ele["trainer_id"];

    let ele2 = {};
    ele2["id"] = ele.id;
    
    // Get schedule code from venue field (with CODE: prefix handling)
    let scheduleCode;
    if (ele.venue && ele.venue.startsWith('CODE:')) {
      scheduleCode = ele.venue.replace('CODE:', '');
    } else if (ele.venue && ele.venue.trim() !== '') {
      scheduleCode = ele.venue;
    } else if (ele.tp_code && ele.tp_code.trim() !== '') {
      scheduleCode = ele.tp_code;
    } else {
      scheduleCode = `Code-${ele.id}`;
    }
    
    // Format timestamp from created_at
    let timestamp = '';
    if (createdAtTimestamp) {
      const date = new Date(createdAtTimestamp);
      timestamp = date.toISOString().substring(0, 19).replace('T', ' ');
    } else {
      timestamp = ele.from_date.substring(0, 10);
    }
    
    // Format: Schedule Code -> Timestamp
    ele2["name"] = scheduleCode + " -> " + timestamp;
    console.log(ele2);
    // Safety check: Only push if the training type exists
    if (data.trainingBySchedules[element.name_id] && data.trainingBySchedules2[element.name_id]) {
      data.trainingBySchedules[element.name_id].push(ele);
      data.trainingBySchedules2[element.name_id].push(ele2);
      data.nominationByDateTraining[element.name_id][element.id] = [];
    } else {
      console.warn(`Schedule ${element.id} references non-existent training ${element.name_id}`);
    }
  });

  nomination.forEach((element) => {
    let scheduleItem = schedule.filter((ele) => ele.id == element.training_id)[0];
    let training_id = scheduleItem ? scheduleItem.name_id : null;
    if (training_id && data.nominationByDateTraining[training_id] && data.nominationByDateTraining[training_id][element.training_id]) {
      data.nominationByDateTraining[training_id][element.training_id].push(
        element.employee_id
      );
    }
  });

  trainingDepartment.forEach((element) => {
    if (data.links[element.trainingtype_id]) {
      data.links[element.trainingtype_id].push(element.department_id);
    } else {
      data.links[element.trainingtype_id] = [element.department_id];
    }
  });

  trainingDepartment.forEach((element) => {
    if (data.revlinks[element.department_id]) {
      data.revlinks[element.department_id].push(element.trainingtype_id);
    } else {
      data.revlinks[element.department_id] = [element.trainingtype_id];
    }
  });

  // Calculate training counts and employee statistics
  nomination.forEach((element) => {
    if (data.trainingCount[element.training_id]) {
      data.trainingCount[element.training_id] += 1;
    } else {
      data.trainingCount[element.training_id] = 1;
    }
  });

  employees.forEach((element) => {
    if (data.departmentCount2[element.department_id]) {
      data.departmentCount2[element.department_id] += 1;
    } else {
      data.departmentCount2[element.department_id] = 1;
    }
  });

  // Process employee data with department and designation names
  employees.forEach((element) => {
    if (data.employeebyDept[element.department_id]) {
      let k = DBAction.clone(element);
      k.training = [];
      delete k["created_at"];
      delete k["updated_at"];
      k["department_name"] = DBAction.getDataById(
        department,
        element.department_id
      ).name;
      delete k["department_id"];
      k["designation_name"] = DBAction.getDataById(
        designation,
        k["designation_id"]
      ).name;
      delete k["designation_id"];
      data.employeebyDept[element.department_id].push(k);
    } else {
      let k = DBAction.clone(element);
      k.training = [];
      delete k["created_at"];
      delete k["updated_at"];
      k["department_name"] = DBAction.getDataById(
        department,
        element.department_id
      ).name;
      delete k["department_id"];
      k["designation_name"] = DBAction.getDataById(
        designation,
        k["designation_id"]
      ).name;
      delete k["designation_id"];
      data.employeebyDept[element.department_id] = [k];
    }
  });

  res.send(data);
  res.end();
});

// EOHS Department Management
router.post("/eohs/addDept", async (req, res) => {
  let status = await DBAction.addToTable("eohs_department", req.body, [
    "head",
    "name",
  ]);
  if (status === "Data Insertion Successfull") {
    res.status(200).json({ status: "success", message: status });
  } else {
    res.status(400).json({ status: "error", message: status });
  }
});

router.post("/eohs/editDept", async (req, res) => {
  let status = await DBAction.editFromTable("eohs_department", req.body);
  res.send(status);
});

router.post("/eohs/delDept", async (req, res) => {
  let status = await DBAction.deleteFromTable(
    "eohs_department",
    req.body.id
  );
  res.send(status);
});

// EOHS Training Management
router.post("/eohs/addTraining", async (req, res) => {
  console.log("=== EOHS addTraining START ===");
  console.log("EOHS addTraining - Received data:", req.body);
  
  try {
    let depts = JSON.parse(JSON.stringify(req.body.depts));
    console.log("EOHS addTraining - Extracted departments:", depts);
    delete req.body["depts"];
    
    // Set system type for EOHS and remove system_type field
    // Override the type field regardless of what the frontend sends
    req.body.type = 'eoh'; // Always 'eoh' for EOHS system
    delete req.body.system_type; // Remove system_type field
    console.log("EOHS addTraining - Final req.body before DB insert:", req.body);
    
    let status = await DBAction.addToTable("eohs_trainingtype", req.body, [
      "description",
      "name",
      "type",
    ]);
    console.log("EOHS addTraining - DB insert status:", status);
    if (status != "Data Insertion Successfull") {
      console.log("EOHS addTraining - DB insert failed:", status);
      res.status(400).json({ status: "error", message: status });
      return;
    }
    console.log("EOHS addTraining - DB insert successful, getting training ID...");
    
    let id = await DBAction.getIDbyField(
      "eohs_trainingtype",
      "name",
      req.body.name
    );
    console.log("EOHS addTraining - Got training ID:", id);
    
    console.log("EOHS addTraining - Adding department links...");
    for (el in depts) {
      console.log(`EOHS addTraining - Adding department ${depts[el]} to training ${id}`);
      status = await DBAction.addToTable(
        "eohs_trainingtype_department",
        { trainingtype_id: id, department_id: depts[el] },
        ["trainingtype_id", "department_id"]
      );
      if (status != "Data Insertion Successfull") {
        console.log("EOHS addTraining - Department link failed:", status);
        res.status(400).json({ status: "error", message: status });
        return;
      }
    }
    console.log("EOHS addTraining - All department links added successfully");
    res.status(200).json({ status: "success", message: status });
  } catch (error) {
    console.log("EOHS addTraining - ERROR:", error);
    res.status(500).json({ status: "error", message: "Error: " + error.message });
  }
  console.log("=== EOHS addTraining END ===");
});

router.post("/eohs/editTraining", async (req, res) => {
  let depts = JSON.parse(JSON.stringify(req.body.depts));
  delete req.body["depts"];
  delete req.body["system_type"]; // Remove system_type if present
  let id = req.body.id;
  let status = await DBAction.editFromTable("eohs_trainingtype", req.body);
  if (status != "Data Insertion Successfull") {
    res.send(status);
    return;
  }
  status = await DBAction.DeleteDatabyField(
    "eohs_trainingtype_department",
    "trainingtype_id",
    id
  );
  if (status != "data deleted successfully") {
    res.send("Error Editing Data");
    return;
  }
  for (el in depts) {
    status = await DBAction.addToTable(
      "eohs_trainingtype_department",
      { trainingtype_id: id, department_id: depts[el] },
      ["trainingtype_id", "department_id"]
    );
    if (status != "Data Insertion Successfull") {
      res.send(status);
      return;
    }
  }
  res.send(status);
});

router.post("/eohs/delTraining", async (req, res) => {
  let id = req.body.id;
  let status = await DBAction.DeleteDatabyField(
    "eohs_trainingtype_department",
    "trainingtype_id",
    id
  );
  status = await DBAction.deleteFromTable("eohs_trainingtype", req.body.id);
  res.send(status);
});

// EOHS Employee Management
router.post("/eohs/addEmployee", async (req, res) => {
  let status = await DBAction.addToTable("eohs_employee", req.body, [
    "emp_id",
    "name",
    "designation_id",
    "department_id",
  ]);
  if (status === "Data Insertion Successfull") {
    res.status(200).json({ status: "success", message: status });
  } else {
    res.status(400).json({ status: "error", message: status });
  }
});

router.post("/eohs/editEmployee", async (req, res) => {
  let status = await DBAction.editFromTable("eohs_employee", req.body);
  res.send(status);
});

router.post("/eohs/delEmployee", async (req, res) => {
  let status = await DBAction.deleteFromTable("eohs_employee", req.body.id);
  res.send(status);
});

// EOHS Designation Management
router.post("/eohs/addDsgn", async (req, res) => {
  let status = await DBAction.addToTable("eohs_designation", req.body, [
    "name",
  ]);
  if (status === "Data Insertion Successfull") {
    res.status(200).json({ status: "success", message: status });
  } else {
    res.status(400).json({ status: "error", message: status });
  }
});

router.post("/eohs/editDsgn", async (req, res) => {
  let status = await DBAction.editFromTable("eohs_designation", req.body);
  res.send(status);
});

router.post("/eohs/delDsgn", async (req, res) => {
  let status = await DBAction.deleteFromTable(
    "eohs_designation",
    req.body.id
  );
  res.send(status);
});

// EOHS Trainer Management
router.post("/eohs/addTrainer", async (req, res) => {
  let status = await DBAction.addToTable("eohs_trainer", req.body, [
    "name",
    "expertise",
    "designation_id",
    "category",
  ]);
  if (status === "Data Insertion Successfull") {
    res.status(200).json({ status: "success", message: status });
  } else {
    res.status(400).json({ status: "error", message: status });
  }
});

router.post("/eohs/editTrainer", async (req, res) => {
  let status = await DBAction.editFromTable("eohs_trainer", req.body);
  res.send(status);
});

router.post("/eohs/delTrainer", async (req, res) => {
  let status = await DBAction.deleteFromTable("eohs_trainer", req.body.id);
  res.send(status);
});

// EOHS Schedule Management
router.post("/eohs/addSchedule", async (req, res) => {
  function addDaysToDate(dateStr, days) {
    let date2 = new Date(
      new Date(dateStr).getTime() + days * 24 * 60 * 60 * 1000
    );
    return date2.toISOString().split("T")[0];
  }
  req.body["to_date"] = addDaysToDate(
    req.body.from_date,
    req.body.duration - 1
  );
  
  // Debug: Log the incoming request body
  console.log("EOHS addSchedule - req.body:", req.body);
  console.log("EOHS addSchedule - req.body.tp_code:", req.body.tp_code);
  console.log("EOHS addSchedule - req.body.training_area:", req.body.training_area);
  
  // Store tp_code in venue field for EOHS table with prefix to distinguish from venue names
  if (req.body.tp_code) {
    console.log("EOHS addSchedule - Found tp_code:", req.body.tp_code);
    req.body.venue = `CODE:${req.body.tp_code}`; // Store schedule code with prefix
    delete req.body.tp_code;
    console.log("EOHS addSchedule - Set venue to:", req.body.venue);
  } else if (req.body.training_area) {
    console.log("EOHS addSchedule - Using training_area:", req.body.training_area);
    req.body.venue = req.body.training_area;
    delete req.body.training_area;
    console.log("EOHS addSchedule - Set venue to:", req.body.venue);
  } else {
    console.log("EOHS addSchedule - No tp_code or training_area found");
  }
  
  console.log("EOHS addSchedule - Final req.body:", req.body);
  console.log("EOHS addSchedule - Final venue:", req.body.venue);
  
  let status = await DBAction.addToTable(
    "eohs_trainingschedule",
    req.body,
    ["name_id", "duration", "from_date", "to_date", "venue"]
  );
  
  if (status === "Data Insertion Successfull") {
    res.json({ status: "success", message: "Schedule added successfully" });
  } else {
    res.status(400).json({ status: "error", message: status });
  }
});

router.post("/eohs/editSchedule", async (req, res) => {
  function addDaysToDate(dateStr, days) {
    let date2 = new Date(
      new Date(dateStr).getTime() + days * 24 * 60 * 60 * 1000
    );
    return date2.toISOString().split("T")[0];
  }
  // Store tp_code in venue field for EOHS table with prefix
  if (req.body.tp_code) {
    req.body.venue = `CODE:${req.body.tp_code}`; // Store schedule code with prefix
    delete req.body.tp_code;
  }
  req.body["to_date"] = addDaysToDate(
    req.body.from_date,
    req.body.duration - 1
  );
  let status = await DBAction.editFromTable(
    "eohs_trainingschedule",
    req.body
  );
  res.send(status);
});

router.post("/eohs/delSchedule", async (req, res) => {
  let status = await DBAction.deleteFromTable(
    "eohs_trainingschedule",
    req.body.id
  );
  res.send(status);
});

// EOHS Nomination Management
router.post("/eohs/addNomination", async (req, res) => {
  try {
    DBAction.DeleteDatabyField(
      "eohs_trainingnomination",
      "training_id",
      req.body.id
    );
    let status;

    // Remove duplicates and convert to consistent format
    const uniqueEmployeeIds = [...new Set(req.body.name_id.map(id => String(id)))];
    
    for (let e in uniqueEmployeeIds) {
      let ele = uniqueEmployeeIds[e];
      let k = {};
      k["employee_id"] = ele;
      k["training_id"] = req.body.id;
      status = await DBAction.addToTable("eohs_trainingnomination", k, ["employee_id", "training_id"]);
    }
    
    if (status === "Data Insertion Successfull") {
      res.status(200).json({ status: "success", message: status });
    } else {
      res.status(400).json({ status: "error", message: status });
    }
  } catch (error) {
    res.status(500).json({ status: "error", message: "Error: " + error.message });
  }
});

// EOHS Attendance Management
router.post("/eohs/addAttendance", async (req, res) => {
  try {
    // Check if employees are selected
    if (!req.body.name_id || req.body.name_id.length === 0) {
      res.status(400).json({ status: "error", message: "Please select at least one employee" });
      return;
    }

    let status;
    for (let e in req.body.name_id) {
      let ele = req.body.name_id[e];
      DBAction.DeleteDatabyFields(
        "eohs_trainingattendance",
        "training_id",
        req.body.id,
        "employee_id",
        ele
      );

      let k = {};
      k["employee_id"] = ele;
      k["training_id"] = req.body.id;
      k["attended_days"] = req.body.attended_days;
      status = await DBAction.addToTable("eohs_trainingattendance", k, ["employee_id", "training_id", "attended_days"]);
    }
    
    if (status === "Data Insertion Successfull") {
      res.status(200).json({ status: "success", message: "Attendance recorded successfully" });
    } else {
      res.status(400).json({ status: "error", message: status });
    }
  } catch (error) {
    res.status(500).json({ status: "error", message: "Error: " + error.message });
  }
});

// EOHS File Upload
router.post(
  "/eohs/file/:name",
  async (req, res, next) => {
    req.filename = req.params.name;
    next();
  },
  upload.single("file"),
  async (req, res) => {
    if (!req.file) {
      return res.status(400).send("No file uploaded.");
    }
    res.send(`File uploaded as ${req.file.filename}`);
  }
);

// ==================== IATF API ENDPOINTS ====================

// IATF Main Data Endpoint
router.get("/iatf", async (req, res) => {
  res.status(200);
  employees = await DBAction.getTableData("iatf_employee");
  designation = await DBAction.getTableData("iatf_designation");
  department = await DBAction.getTableData("iatf_department");

  trainingType = await DBAction.getTableData("iatf_trainingtype");
  nomination = await DBAction.getTableData("iatf_trainingnomination");
  trainingDepartment = await DBAction.getTableData(
    "iatf_trainingtype_department"
  );

  trainer = await DBAction.getTableData("iatf_trainer");
  attendees = await DBAction.getTableData("iatf_trainingattendance");

  attendence = await DBAction.getTableData("iatf_trainingattendance");
  schedule = await DBAction.getTableData("iatf_trainingschedule");

  data = {
    training: trainingType,
    department: department,
    links: {},
    revlinks: {},
    linkWemp: {},
    trainingCount: {},
    departmentCount: {},
    departmentCount2: {},
    employeebyTraining: {},
    employeebyDept: {},
    trainer: trainer,
    schedule: schedule,
    employees: employees,
    designation: designation,
    nominationtable: nomination,
    empunderTrain: 0,
    trainingBySchedules: {},
    trainingBySchedules2: {},
    trainingAttendenceEmp: {},
    trainingDeptAttendence: {},
    deptSpecificAttendence: {},
    nominationByDateTraining: {},
    DbarGF: {},
    DbarGF2: {},
    filter: {
      training: trainingType,
      department: department,
    },
  };

  // Process data relationships (same logic as main endpoint)
  trainingType.forEach((element) => {
    data.nominationByDateTraining[element.id] = {};
    data.trainingBySchedules[element.id] = [];
    data.trainingBySchedules2[element.id] = [];
  });

  schedule.forEach((element) => {
    let ele = DBAction.clone(element);
    delete ele["name_id"];
    
    // Keep created_at for timestamp display
    const createdAtTimestamp = ele["created_at"];
    
    delete ele["created_at"];
    delete ele["updated_at"];
    delete ele["name_id"];
    
    // Safely get trainer name
    const trainerData = ele["trainer_id"] ? DBAction.getDataById(trainer, ele["trainer_id"]) : null;
    ele.TrainerName = trainerData ? trainerData.name : "N/A";
    delete ele["trainer_id"];

    let ele2 = {};
    ele2["id"] = ele.id;
    
    // Get schedule code from venue field (with CODE: prefix handling)
    let scheduleCode;
    if (ele.venue && ele.venue.startsWith('CODE:')) {
      scheduleCode = ele.venue.replace('CODE:', '');
    } else if (ele.venue && ele.venue.trim() !== '') {
      scheduleCode = ele.venue;
    } else if (ele.tp_code && ele.tp_code.trim() !== '') {
      scheduleCode = ele.tp_code;
    } else {
      scheduleCode = `Code-${ele.id}`;
    }
    
    // Format timestamp from created_at
    let timestamp = '';
    if (createdAtTimestamp) {
      const date = new Date(createdAtTimestamp);
      timestamp = date.toISOString().substring(0, 19).replace('T', ' ');
    } else {
      timestamp = ele.from_date.substring(0, 10);
    }
    
    // Format: Schedule Code -> Timestamp
    ele2["name"] = scheduleCode + " -> " + timestamp;
    console.log(ele2);
    // Safety check: Only push if the training type exists
    if (data.trainingBySchedules[element.name_id] && data.trainingBySchedules2[element.name_id]) {
      data.trainingBySchedules[element.name_id].push(ele);
      data.trainingBySchedules2[element.name_id].push(ele2);
      data.nominationByDateTraining[element.name_id][element.id] = [];
    } else {
      console.warn(`Schedule ${element.id} references non-existent training ${element.name_id}`);
    }
  });

  nomination.forEach((element) => {
    let scheduleItem = schedule.filter((ele) => ele.id == element.training_id)[0];
    let training_id = scheduleItem ? scheduleItem.name_id : null;
    if (training_id && data.nominationByDateTraining[training_id] && data.nominationByDateTraining[training_id][element.training_id]) {
      data.nominationByDateTraining[training_id][element.training_id].push(
        element.employee_id
      );
    }
  });

  trainingDepartment.forEach((element) => {
    if (data.links[element.trainingtype_id]) {
      data.links[element.trainingtype_id].push(element.department_id);
    } else {
      data.links[element.trainingtype_id] = [element.department_id];
    }
  });

  trainingDepartment.forEach((element) => {
    if (data.revlinks[element.department_id]) {
      data.revlinks[element.department_id].push(element.trainingtype_id);
    } else {
      data.revlinks[element.department_id] = [element.trainingtype_id];
    }
  });

  // Calculate training counts and employee statistics
  nomination.forEach((element) => {
    if (data.trainingCount[element.training_id]) {
      data.trainingCount[element.training_id] += 1;
    } else {
      data.trainingCount[element.training_id] = 1;
    }
  });

  employees.forEach((element) => {
    if (data.departmentCount2[element.department_id]) {
      data.departmentCount2[element.department_id] += 1;
    } else {
      data.departmentCount2[element.department_id] = 1;
    }
  });

  // Process employee data with department and designation names
  employees.forEach((element) => {
    if (data.employeebyDept[element.department_id]) {
      let k = DBAction.clone(element);
      k.training = [];
      delete k["created_at"];
      delete k["updated_at"];
      k["department_name"] = DBAction.getDataById(
        department,
        element.department_id
      ).name;
      delete k["department_id"];
      k["designation_name"] = DBAction.getDataById(
        designation,
        k["designation_id"]
      ).name;
      delete k["designation_id"];
      data.employeebyDept[element.department_id].push(k);
    } else {
      let k = DBAction.clone(element);
      k.training = [];
      delete k["created_at"];
      delete k["updated_at"];
      k["department_name"] = DBAction.getDataById(
        department,
        element.department_id
      ).name;
      delete k["department_id"];
      k["designation_name"] = DBAction.getDataById(
        designation,
        k["designation_id"]
      ).name;
      delete k["designation_id"];
      data.employeebyDept[element.department_id] = [k];
    }
  });

  res.send(data);
  res.end();
});

// IATF Department Management
router.post("/iatf/addDept", async (req, res) => {
  let status = await DBAction.addToTable("iatf_department", req.body, [
    "head",
    "name",
  ]);
  if (status === "Data Insertion Successfull") {
    res.status(200).json({ status: "success", message: status });
  } else {
    res.status(400).json({ status: "error", message: status });
  }
});

router.post("/iatf/editDept", async (req, res) => {
  let status = await DBAction.editFromTable("iatf_department", req.body);
  res.send(status);
});

router.post("/iatf/delDept", async (req, res) => {
  let status = await DBAction.deleteFromTable(
    "iatf_department",
    req.body.id
  );
  res.send(status);
});

// IATF Training Management
router.post("/iatf/addTraining", async (req, res) => {
  console.log("=== IATF addTraining START ===");
  console.log("IATF addTraining - Received data:", req.body);
  
  try {
    let depts = JSON.parse(JSON.stringify(req.body.depts));
    console.log("IATF addTraining - Extracted departments:", depts);
    delete req.body["depts"];
    
    // Set system type for IATF and remove system_type field
    // Override the type field regardless of what the frontend sends
    req.body.type = 'iat'; // Always 'iat' for IATF system
    delete req.body.system_type; // Remove system_type field
    console.log("IATF addTraining - Final req.body before DB insert:", req.body);
    console.log("IATF addTraining - req.body keys:", Object.keys(req.body));
    console.log("IATF addTraining - req.body.system_type:", req.body.system_type);
    
    let status = await DBAction.addToTable("iatf_trainingtype", req.body, [
      "description",
      "name",
      "type",
    ]);
    console.log("IATF addTraining - DB insert status:", status);
    if (status != "Data Insertion Successfull") {
      console.log("IATF addTraining - DB insert failed:", status);
      res.status(400).json({ status: "error", message: status });
      return;
    }
    console.log("IATF addTraining - DB insert successful, getting training ID...");
    
    let id = await DBAction.getIDbyField(
      "iatf_trainingtype",
      "name",
      req.body.name
    );
    console.log("IATF addTraining - Got training ID:", id);
    
    console.log("IATF addTraining - Adding department links...");
    for (el in depts) {
      console.log(`IATF addTraining - Adding department ${depts[el]} to training ${id}`);
      status = await DBAction.addToTable(
        "iatf_trainingtype_department",
        { trainingtype_id: id, department_id: depts[el] },
        ["trainingtype_id", "department_id"]
      );
      if (status != "Data Insertion Successfull") {
        console.log("IATF addTraining - Department link failed:", status);
        res.status(400).json({ status: "error", message: status });
        return;
      }
    }
    console.log("IATF addTraining - All department links added successfully");
    res.status(200).json({ status: "success", message: status });
  } catch (error) {
    console.log("IATF addTraining - ERROR:", error);
    res.status(500).json({ status: "error", message: "Error: " + error.message });
  }
  console.log("=== IATF addTraining END ===");
});

router.post("/iatf/editTraining", async (req, res) => {
  let depts = JSON.parse(JSON.stringify(req.body.depts));
  delete req.body["depts"];
  delete req.body["system_type"]; // Remove system_type if present
  let id = req.body.id;
  let status = await DBAction.editFromTable("iatf_trainingtype", req.body);
  if (status != "Data Insertion Successfull") {
    res.send(status);
    return;
  }
  status = await DBAction.DeleteDatabyField(
    "iatf_trainingtype_department",
    "trainingtype_id",
    id
  );
  if (status != "data deleted successfully") {
    res.send("Error Editing Data");
    return;
  }
  for (el in depts) {
    status = await DBAction.addToTable(
      "iatf_trainingtype_department",
      { trainingtype_id: id, department_id: depts[el] },
      ["trainingtype_id", "department_id"]
    );
    if (status != "Data Insertion Successfull") {
      res.send(status);
      return;
    }
  }
  res.send(status);
});

router.post("/iatf/delTraining", async (req, res) => {
  let id = req.body.id;
  let status = await DBAction.DeleteDatabyField(
    "iatf_trainingtype_department",
    "trainingtype_id",
    id
  );
  status = await DBAction.deleteFromTable("iatf_trainingtype", req.body.id);
  res.send(status);
});

// IATF Employee Management
router.post("/iatf/addEmployee", async (req, res) => {
  let status = await DBAction.addToTable("iatf_employee", req.body, [
    "emp_id",
    "name",
    "designation_id",
    "department_id",
  ]);
  if (status === "Data Insertion Successfull") {
    res.status(200).json({ status: "success", message: status });
  } else {
    res.status(400).json({ status: "error", message: status });
  }
});

router.post("/iatf/editEmployee", async (req, res) => {
  let status = await DBAction.editFromTable("iatf_employee", req.body);
  res.send(status);
});

router.post("/iatf/delEmployee", async (req, res) => {
  let status = await DBAction.deleteFromTable("iatf_employee", req.body.id);
  res.send(status);
});

// IATF Designation Management
router.post("/iatf/addDsgn", async (req, res) => {
  let status = await DBAction.addToTable("iatf_designation", req.body, [
    "name",
  ]);
  if (status === "Data Insertion Successfull") {
    res.status(200).json({ status: "success", message: status });
  } else {
    res.status(400).json({ status: "error", message: status });
  }
});

router.post("/iatf/editDsgn", async (req, res) => {
  let status = await DBAction.editFromTable("iatf_designation", req.body);
  res.send(status);
});

router.post("/iatf/delDsgn", async (req, res) => {
  let status = await DBAction.deleteFromTable(
    "iatf_designation",
    req.body.id
  );
  res.send(status);
});

// IATF Trainer Management
router.post("/iatf/addTrainer", async (req, res) => {
  let status = await DBAction.addToTable("iatf_trainer", req.body, [
    "name",
    "expertise",
    "designation_id",
    "category",
  ]);
  if (status === "Data Insertion Successfull") {
    res.status(200).json({ status: "success", message: status });
  } else {
    res.status(400).json({ status: "error", message: status });
  }
});

router.post("/iatf/editTrainer", async (req, res) => {
  let status = await DBAction.editFromTable("iatf_trainer", req.body);
  res.send(status);
});

router.post("/iatf/delTrainer", async (req, res) => {
  let status = await DBAction.deleteFromTable("iatf_trainer", req.body.id);
  res.send(status);
});

// IATF Schedule Management
router.post("/iatf/addSchedule", async (req, res) => {
  function addDaysToDate(dateStr, days) {
    let date2 = new Date(
      new Date(dateStr).getTime() + days * 24 * 60 * 60 * 1000
    );
    return date2.toISOString().split("T")[0];
  }
  req.body["to_date"] = addDaysToDate(
    req.body.from_date,
    req.body.duration - 1
  );
  
  // Store tp_code in venue field for IATF table with prefix
  if (req.body.tp_code) {
    req.body.venue = `CODE:${req.body.tp_code}`; // Store schedule code with prefix
    delete req.body.tp_code;
  } else if (req.body.training_area) {
    req.body.venue = req.body.training_area;
    delete req.body.training_area;
  }
  
  let status = await DBAction.addToTable(
    "iatf_trainingschedule",
    req.body,
    ["name_id", "duration", "from_date", "to_date", "venue"]
  );
  
  if (status === "Data Insertion Successfull") {
    res.json({ status: "success", message: "Schedule added successfully" });
  } else {
    res.status(400).json({ status: "error", message: status });
  }
});

router.post("/iatf/editSchedule", async (req, res) => {
  function addDaysToDate(dateStr, days) {
    let date2 = new Date(
      new Date(dateStr).getTime() + days * 24 * 60 * 60 * 1000
    );
    return date2.toISOString().split("T")[0];
  }
  // Store tp_code in venue field for IATF table with prefix
  if (req.body.tp_code) {
    req.body.venue = `CODE:${req.body.tp_code}`; // Store schedule code with prefix
    delete req.body.tp_code;
  }
  req.body["to_date"] = addDaysToDate(
    req.body.from_date,
    req.body.duration - 1
  );
  let status = await DBAction.editFromTable(
    "iatf_trainingschedule",
    req.body
  );
  res.send(status);
});

router.post("/iatf/delSchedule", async (req, res) => {
  let status = await DBAction.deleteFromTable(
    "iatf_trainingschedule",
    req.body.id
  );
  res.send(status);
});

// IATF Nomination Management
router.post("/iatf/addNomination", async (req, res) => {
  try {
    DBAction.DeleteDatabyField(
      "iatf_trainingnomination",
      "training_id",
      req.body.id
    );
    let status;

    // Remove duplicates and convert to consistent format
    const uniqueEmployeeIds = [...new Set(req.body.name_id.map(id => String(id)))];
    
    for (let e in uniqueEmployeeIds) {
      let ele = uniqueEmployeeIds[e];
      let k = {};
      k["employee_id"] = ele;
      k["training_id"] = req.body.id;
      status = await DBAction.addToTable("iatf_trainingnomination", k, ["employee_id", "training_id"]);
    }
    
    if (status === "Data Insertion Successfull") {
      res.status(200).json({ status: "success", message: status });
    } else {
      res.status(400).json({ status: "error", message: status });
    }
  } catch (error) {
    res.status(500).json({ status: "error", message: "Error: " + error.message });
  }
});

// IATF Attendance Management
router.post("/iatf/addAttendance", async (req, res) => {
  try {
    // Check if employees are selected
    if (!req.body.name_id || req.body.name_id.length === 0) {
      res.status(400).json({ status: "error", message: "Please select at least one employee" });
      return;
    }

    let status;
    for (let e in req.body.name_id) {
      let ele = req.body.name_id[e];
      DBAction.DeleteDatabyFields(
        "iatf_trainingattendance",
        "training_id",
        req.body.id,
        "employee_id",
        ele
      );

      let k = {};
      k["employee_id"] = ele;
      k["training_id"] = req.body.id;
      k["attended_days"] = req.body.attended_days;
      status = await DBAction.addToTable("iatf_trainingattendance", k, ["employee_id", "training_id", "attended_days"]);
    }
    
    if (status === "Data Insertion Successfull") {
      res.status(200).json({ status: "success", message: "Attendance recorded successfully" });
    } else {
      res.status(400).json({ status: "error", message: status });
    }
  } catch (error) {
    res.status(500).json({ status: "error", message: "Error: " + error.message });
  }
});

// IATF File Upload
router.post(
  "/iatf/file/:name",
  async (req, res, next) => {
    req.filename = req.params.name;
    next();
  },
  upload.single("file"),
  async (req, res) => {
    if (!req.file) {
      return res.status(400).send("No file uploaded.");
    }
    res.send(`File uploaded as ${req.file.filename}`);
  }
);

module.exports = router;
