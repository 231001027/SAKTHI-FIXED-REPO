var express = require("express");
const { DBActionC } = require("./db.js");
const e = require("express");
const multer = require("multer");
const path = require("path");

var router = express.Router();
// Configure multer for file uploads
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, path.join(__dirname, "uploads")); // Directory to save uploaded files (cross-platform)
  },
  filename: (req, file, cb) => {
    cb(null, (req.filename || "default") + path.extname(file.originalname)); // Rename file with timestamp
  },
});

const upload = multer({ storage });

// Create 'uploads' folder if it doesn't exist
const fs = require("fs");
const uploadsDir = path.join(__dirname, "uploads");
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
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
  
  console.log(`Main endpoint - Total trainings: ${trainingType.length} (main system only)`);
  console.log(`Main endpoint - Total schedules: ${schedule.length} (main system only)`);
  console.log(`Main endpoint - Total departments: ${department.length} (main system only)`);
  console.log(`Main endpoint - Total employees: ${employees.length} (main system only)`);
  console.log(`Main endpoint - Total designations: ${designation.length} (main system only)`);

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
      )?.name || "Unknown";
      delete k["department_id"];
      k["designation_name"] = DBAction.getDataById(
        designation,
        k["designation_id"]
      )?.name || "Unknown";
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
      )?.name || "Unknown";
      delete k["department_id"];
      k["designation_name"] = DBAction.getDataById(
        designation,
        k["designation_id"]
      )?.name || "Unknown";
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

  // Create a new processed schedule array
  let processedSchedule = [];
  
  schedule.forEach((element) => {
    let ele = DBAction.clone(element);
    
    // Keep created_at for timestamp display
    const createdAtTimestamp = ele["created_at"];
    
    // Get training name BEFORE deleting name_id
    const trainingData = DBAction.getDataById(trainingType, element.name_id);
    const trainingName = trainingData ? trainingData.name : "Unknown Training";
    
    delete ele["created_at"];
    delete ele["updated_at"];
    
    // Safely get trainer name, handle missing trainer_id
    const trainerData = ele["trainer_id"] ? DBAction.getDataById(trainer, ele["trainer_id"]) : null;
    ele.TrainerName = trainerData ? trainerData.name : "N/A";
    delete ele["trainer_id"];
    
    // Add training name to schedule object for frontend
    ele.training_name = trainingName;
    // Keep name_id for frontend lookups
    ele.name_id = element.name_id;
    
    // Fix venue field - use training_area if venue is empty
    if (!ele.venue || ele.venue.trim() === '') {
      if (ele.training_area && ele.training_area.trim() !== '') {
        ele.venue = ele.training_area;
      } else if (ele.tp_code && ele.tp_code.trim() !== '') {
        ele.venue = ele.tp_code;
      } else {
        ele.venue = "N/A";
      }
    }
    
    // Add to processed schedule array
    processedSchedule.push(ele);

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
      console.warn(`Schedule ${element.id} references non-existent training ${element.name_id} (Training: ${trainingName})`);
    }
  });
  
  // Replace the raw schedule data with processed schedule data
  data.schedule = processedSchedule;

  schedule.forEach((element) => {
    let nominated = nomination.filter((ele) => ele.training_id == element.id);
    let out = [];
    
    console.log(`Backend - Schedule ${element.id}: Found ${nominated.length} nominations`);
    console.log(`Backend - Schedule ${element.id}: Total attendees records: ${attendees.length}`);
    
    nominated.forEach((nomin) => {
      let el = DBAction.clone(nomin);
      let attendanceRecord = attendees.filter(
        (ele) =>
          ele.training_id == element.id &&
          ele.employee_id == nomin.employee_id
      );
      
      console.log(`Backend - Schedule ${element.id}, Employee ${nomin.employee_id}: Found ${attendanceRecord.length} attendance records`);
      
      if (attendanceRecord.length == 0) {
        el.attended = false;
      } else {
        el.attended = true;
      }
      out.push(el);
    });
    
    console.log(`Backend - Schedule ${element.id}: Final attendance data: ${out.length} records`);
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
    ["tp_code", "name_id", "trainer_id", "duration", "from_date", "to_date", "training_area"]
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
  // schedule_id is UI-only; DB column is id
  if (req.body.schedule_id != null) {
    req.body.id = req.body.id || req.body.schedule_id;
    delete req.body.schedule_id;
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
    console.log("=== Original addNomination START ===");
    console.log("Original addNomination - Received data:", req.body);
    console.log("Original addNomination - name_id:", req.body.name_id);
    console.log("Original addNomination - id:", req.body.id);
    
    // Check if name_id exists and is an array
    if (!req.body.name_id || !Array.isArray(req.body.name_id) || req.body.name_id.length === 0) {
      console.log("Original addNomination - No employees selected");
      res.status(400).json({ status: "error", message: "Please select at least one employee" });
      return;
    }
    
    DBAction.DeleteDatabyField(
      "training_trainingnomination",
      "training_id",
      req.body.id
    );
    let status;

    // Remove duplicates and convert to consistent format
    const uniqueEmployeeIds = [...new Set(req.body.name_id.map(id => String(id)))];
    console.log("Original addNomination - Unique employee IDs:", uniqueEmployeeIds);
    
    for (let e in uniqueEmployeeIds) {
      let ele = uniqueEmployeeIds[e];
      let k = {};
      k["employee_id"] = ele;
      k["training_id"] = req.body.id;
      console.log("Original addNomination - Adding nomination:", k);
      status = await DBAction.addToTable("training_trainingnomination", k, ["employee_id", "training_id"]);
    }
    
    console.log("Original addNomination - Final status:", status);
    if (status === "Data Insertion Successfull") {
      res.status(200).json({ status: "success", message: status });
    } else {
      res.status(400).json({ status: "error", message: status });
    }
  } catch (error) {
    console.log("Original addNomination - ERROR:", error);
    res.status(500).json({ status: "error", message: "Error: " + error.message });
  }
  console.log("=== Original addNomination END ===");
});

router.post("/addAttendance", async (req, res) => {
  try {
    console.log("=== Original addAttendance START ===");
    console.log("Original addAttendance - Received data:", req.body);
    console.log("Original addAttendance - name_id:", req.body.name_id);
    console.log("Original addAttendance - id:", req.body.id);
    console.log("Original addAttendance - attended_days:", req.body.attended_days);
    
    // Check if employees are selected
    if (!req.body.name_id || !Array.isArray(req.body.name_id) || req.body.name_id.length === 0) {
      console.log("Original addAttendance - No employees selected");
      res.status(400).json({ status: "error", message: "Please select at least one employee" });
      return;
    }

    let status;
    for (let e in req.body.name_id) {
      let ele = req.body.name_id[e];
      console.log("Original addAttendance - Processing employee:", ele);
      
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
      console.log("Original addAttendance - Adding attendance:", k);
      status = await DBAction.addToTable("training_trainingattendance", k, ["employee_id", "training_id", "attended_days"]);
    }
    
    console.log("Original addAttendance - Final status:", status);
    if (status === "Data Insertion Successfull") {
      res.status(200).json({ status: "success", message: "Attendance recorded successfully" });
    } else {
      res.status(400).json({ status: "error", message: status });
    }
  } catch (error) {
    console.log("Original addAttendance - ERROR:", error);
    res.status(500).json({ status: "error", message: "Error: " + error.message });
  }
  console.log("=== Original addAttendance END ===");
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

// EOHS Main Data Endpoint - use local variables so only EOHS data is returned (no mixing with IATF/main)
router.get("/eohs", async (req, res) => {
  res.status(200);
  const eohsEmployees = await DBAction.getTableData("eohs_employee");
  const iatfEmployees = await DBAction.getTableData("iatf_employee");
  let employees = [...(eohsEmployees || []), ...(iatfEmployees || [])];
  const eohsDsgn = await DBAction.getTableData("eohs_designation");
  const iatfDsgn = await DBAction.getTableData("iatf_designation");
  const seen = new Set();
  const designation = [];
  [...eohsDsgn, ...iatfDsgn].forEach((d) => {
    const n = (d && d.name != null) ? String(d.name).trim() : "";
    if (n && !seen.has(n.toLowerCase())) {
      seen.add(n.toLowerCase());
      designation.push(d);
    }
  });
  const eohsDept = await DBAction.getTableData("eohs_department");
  const iatfDept = await DBAction.getTableData("iatf_department");
  let department = [...(eohsDept || []), ...(iatfDept || [])];

  const eohsTrainingType = await DBAction.getTableData("eohs_trainingtype");
  const iatfTrainingType = await DBAction.getTableData("iatf_trainingtype");
  const seenTrainingId = new Set();
  const trainingType = [];
  for (const t of eohsTrainingType) {
    if (t && t.id != null && !seenTrainingId.has(Number(t.id))) {
      seenTrainingId.add(Number(t.id));
      trainingType.push(t);
    }
  }
  for (const t of iatfTrainingType) {
    if (t && t.id != null && !seenTrainingId.has(Number(t.id))) {
      seenTrainingId.add(Number(t.id));
      trainingType.push(t);
    }
  }
  let eohsNom = await DBAction.getTableData("eohs_trainingnomination");
  let iatfNom = await DBAction.getTableData("iatf_trainingnomination");
  let nomination = [...(eohsNom || []), ...(iatfNom || [])];
  let trainingDepartment = await DBAction.getTableData(
    "eohs_trainingtype_department"
  );
  const iatfTrainingDept = await DBAction.getTableData("iatf_trainingtype_department");
  trainingDepartment = [...(trainingDepartment || []), ...(iatfTrainingDept || [])];

  const eohsTrainer = await DBAction.getTableData("eohs_trainer");
  const iatfTrainer = await DBAction.getTableData("iatf_trainer");
  const seenTrainer = new Set();
  const trainer = [];
  for (const t of eohsTrainer) {
    const n = (t && t.name != null) ? String(t.name).trim() : "";
    if (n && !seenTrainer.has(n.toLowerCase())) { seenTrainer.add(n.toLowerCase()); trainer.push(t); }
  }
  for (const t of iatfTrainer) {
    const n = (t && t.name != null) ? String(t.name).trim() : "";
    if (n && !seenTrainer.has(n.toLowerCase())) { seenTrainer.add(n.toLowerCase()); trainer.push(t); }
  }
  let attendees = await DBAction.getTableData("eohs_trainingattendance");

  let attendence = await DBAction.getTableData("eohs_trainingattendance");
  const eohsSchedule = await DBAction.getTableData("eohs_trainingschedule");
  const iatfSchedule = await DBAction.getTableData("iatf_trainingschedule");
  let schedule = [...(eohsSchedule || []), ...(iatfSchedule || [])];

  let data = {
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
      designation: designation,
    },
  };

  // Process data relationships - include schedule name_ids that may not be in trainingType
  trainingType.forEach((element) => {
    data.nominationByDateTraining[element.id] = {};
    data.trainingBySchedules[element.id] = [];
    data.trainingBySchedules2[element.id] = [];
  });
  schedule.forEach((element) => {
    if (element.name_id != null && !data.trainingBySchedules[element.name_id]) {
      data.nominationByDateTraining[element.name_id] = {};
      data.trainingBySchedules[element.name_id] = [];
      data.trainingBySchedules2[element.name_id] = [];
    }
  });

  // Initialize employeebyTraining for each schedule
  schedule.forEach((element) => {
    data.employeebyTraining[element.id] = [];
  });

  // Create a new processed schedule array for EOHS
  let processedScheduleEOHS = [];
  
  schedule.forEach((element) => {
    let ele = DBAction.clone(element);
    
    // Keep created_at for timestamp display
    const createdAtTimestamp = ele["created_at"];
    
    // Get training name BEFORE deleting name_id
    const trainingData = DBAction.getDataById(trainingType, element.name_id);
    const trainingName = trainingData ? trainingData.name : "Unknown Training";
    
    delete ele["created_at"];
    delete ele["updated_at"];
    // name_id will be kept for frontend
    
    // Safely get trainer name (keep trainer_id for Edit Schedule form)
    const trainerData = ele["trainer_id"] ? DBAction.getDataById(trainer, ele["trainer_id"]) : null;
    ele.TrainerName = trainerData ? trainerData.name : "N/A";
    
    // Add training name to schedule object for frontend
    ele.training_name = trainingName;
    // Keep name_id for frontend lookups
    ele.name_id = element.name_id;
    
    // Fix venue field - use training_area if venue is empty
    if (!ele.venue || ele.venue.trim() === '') {
      if (ele.training_area && ele.training_area.trim() !== '') {
        ele.venue = ele.training_area;
      } else if (ele.tp_code && ele.tp_code.trim() !== '') {
        ele.venue = ele.tp_code;
      } else {
        ele.venue = "N/A";
      }
    }
    
    // Add to processed schedule array
    processedScheduleEOHS.push(ele);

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

  // Replace the raw schedule data with processed schedule data
  data.schedule = processedScheduleEOHS;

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
      )?.name || "Unknown";
      delete k["department_id"];
      k["designation_name"] = DBAction.getDataById(
        designation,
        k["designation_id"]
      )?.name || "Unknown";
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
      )?.name || "Unknown";
      delete k["department_id"];
      k["designation_name"] = DBAction.getDataById(
        designation,
        k["designation_id"]
      )?.name || "Unknown";
      delete k["designation_id"];
      data.employeebyDept[element.department_id] = [k];
    }
  });

  // Process employee nominations to track which trainings each employee has
  nomination.forEach((element) => {
    let scheduleItem = schedule.filter((ele) => ele.id == element.training_id)[0];
    let trainingId = scheduleItem ? scheduleItem.name_id : null;
    if (trainingId && data.employeebyTraining[element.training_id] != null) {
      let k = DBAction.getDataById(employees, element.employee_id);
      if (k && data.employeebyDept[k.department_id]) {
        let empInDept = data.employeebyDept[k.department_id].filter((ele) => ele.id == k.id)[0];
        if (empInDept) {
          empInDept.training.push(trainingId);
        }
        data.employeebyTraining[element.training_id].push(k);
      }
    } else if (trainingId) {
      let k = DBAction.getDataById(employees, element.employee_id);
      if (k && data.employeebyDept[k.department_id]) {
        let empInDept = data.employeebyDept[k.department_id].filter((ele) => ele.id == k.id)[0];
        if (empInDept) {
          empInDept.training.push(trainingId);
        }
        data.employeebyTraining[element.training_id] = [k];
      }
    }
  });

  // Calculate employees trained count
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

  // Add attendance processing (missing from EOHS endpoint)
  schedule.forEach((element) => {
    let nominated = nomination.filter((ele) => ele.training_id == element.id);
    let out = [];
    
    console.log(`EOHS Backend - Schedule ${element.id}: Found ${nominated.length} nominations`);
    console.log(`EOHS Backend - Schedule ${element.id}: Total attendees records: ${attendees.length}`);
    
    nominated.forEach((nomin) => {
      let el = DBAction.clone(nomin);
      let attendanceRecord = attendees.filter(
        (ele) =>
          ele.training_id == element.id &&
          ele.employee_id == nomin.employee_id
      );
      
      console.log(`EOHS Backend - Schedule ${element.id}, Employee ${nomin.employee_id}: Found ${attendanceRecord.length} attendance records`);
      
      if (attendanceRecord.length == 0) {
        el.attended = false;
      } else {
        el.attended = true;
      }
      out.push(el);
    });
    
    console.log(`EOHS Backend - Schedule ${element.id}: Final attendance data: ${out.length} records`);
    data.trainingAttendenceEmp[element.id] = out;
  });

  res.send(data);
  res.end();
});

// EOHS Department Management
router.post("/eohs/addDept", async (req, res) => {
  delete req.body.system_type; // not a DB column, UI-only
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
  delete req.body.system_type; // not a DB column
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

// EOHS Employee Management (eohs_employee table has no emp_id column)
router.post("/eohs/addEmployee", async (req, res) => {
  delete req.body.system_type;
  delete req.body.emp_id;
  let status = await DBAction.addToTable("eohs_employee", req.body, [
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
  delete req.body.system_type; // not a DB column
  delete req.body.emp_id; // eohs_employee table has no emp_id column
  let status = await DBAction.editFromTable("eohs_employee", req.body);
  res.send(status);
});

router.post("/eohs/delEmployee", async (req, res) => {
  let status = await DBAction.deleteFromTable("eohs_employee", req.body.id);
  res.send(status);
});

// EOHS Designation Management - add to BOTH tables so designation is selectable in IATF and EOHS
router.post("/eohs/addDsgn", async (req, res) => {
  console.log("=== EOHS addDsgn START ===");
  console.log("EOHS addDsgn - Received:", req.body);
  const status1 = await DBAction.addToTable("eohs_designation", req.body, ["name"]);
  const status2 = await DBAction.addToTable("iatf_designation", req.body, ["name"]);
  const ok = status1 === "Data Insertion Successfull" && status2 === "Data Insertion Successfull";
  console.log("EOHS addDsgn - Status:", ok ? "success (both tables)" : status1);
  if (ok) {
    res.status(200).json({ status: "success", message: "Data Insertion Successfull" });
  } else {
    res.status(400).json({ status: "error", message: status1 });
  }
});

router.post("/eohs/editDsgn", async (req, res) => {
  let status = await DBAction.editFromTable("eohs_designation", req.body);
  if (status === "No rows updated" && req.body.id) {
    status = await DBAction.editFromTable("iatf_designation", req.body);
  }
  res.send(status);
});

router.post("/eohs/delDsgn", async (req, res) => {
  let status = await DBAction.deleteFromTable("eohs_designation", req.body.id);
  if (status === "No rows deleted" && req.body.id) {
    status = await DBAction.deleteFromTable("iatf_designation", req.body.id);
  }
  res.send(status);
});

// EOHS Trainer Management
router.post("/eohs/addTrainer", async (req, res) => {
  const cols = ["name", "expertise", "designation_id", "category"];
  const status1 = await DBAction.addToTable("eohs_trainer", req.body, cols);
  const status2 = await DBAction.addToTable("iatf_trainer", req.body, cols);
  const ok = status1 === "Data Insertion Successfull" && status2 === "Data Insertion Successfull";
  if (ok) {
    res.status(200).json({ status: "success", message: status1 });
  } else {
    res.status(400).json({ status: "error", message: status1 });
  }
});

router.post("/eohs/editTrainer", async (req, res) => {
  let status = await DBAction.editFromTable("eohs_trainer", req.body);
  if (status === "No rows updated" && req.body.id) {
    status = await DBAction.editFromTable("iatf_trainer", req.body);
  }
  res.send(status);
});

router.post("/eohs/delTrainer", async (req, res) => {
  let status = await DBAction.deleteFromTable("eohs_trainer", req.body.id);
  if (status === "No rows deleted" && req.body.id) {
    status = await DBAction.deleteFromTable("iatf_trainer", req.body.id);
  }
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
  // Normalize: empty string to null for optional trainer (trainer_id is nullable in DB)
  if (req.body.trainer_id === "" || req.body.trainer_id === undefined) req.body.trainer_id = null;
  // Ensure duration is a number for to_date calculation
  const durationNum = parseInt(req.body.duration, 10);
  if (isNaN(durationNum) || durationNum < 0) {
    return res.status(400).json({ status: "error", message: "Duration must be a valid number." });
  }
  req.body.duration = durationNum;
  req.body["to_date"] = addDaysToDate(
    req.body.from_date,
    req.body.duration - 1
  );
  
  // Store tp_code in venue field for EOHS table with prefix
  if (req.body.tp_code && String(req.body.tp_code).trim()) {
    req.body.venue = `CODE:${String(req.body.tp_code).trim()}`;
    if (!req.body.training_area || !String(req.body.training_area).trim()) {
      req.body.training_area = String(req.body.tp_code).trim();
    }
    delete req.body.tp_code;
  } else if (req.body.training_area && String(req.body.training_area).trim()) {
    req.body.venue = String(req.body.training_area).trim();
  } else {
    req.body.training_area = "TRAINING HALL";
    req.body.venue = "TRAINING HALL";
  }
  delete req.body.system_type;
  const required = ["name_id", "duration", "from_date", "to_date", "venue", "training_area"];
  for (const key of required) {
    if (!(key in req.body)) {
      return res.status(400).json({ status: "error", message: `Required fields are missing or empty (missing: ${key}).` });
    }
    const v = req.body[key];
    if (v === undefined || v === null || (typeof v === "string" && v.trim() === "")) {
      return res.status(400).json({ status: "error", message: `Required fields are missing or empty (empty: ${key}).` });
    }
  }
  let status = await DBAction.addToTable(
    "eohs_trainingschedule",
    req.body,
    null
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
  // Strip UI-only field so it never reaches the DB
  if (req.body.schedule_id != null && req.body.id == null) req.body.id = req.body.schedule_id;
  delete req.body.schedule_id;
  delete req.body.schedule_selector;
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
    console.log("=== EOHS addNomination START ===");
    console.log("EOHS addNomination - Received data:", req.body);
    console.log("EOHS addNomination - name_id:", req.body.name_id);
    console.log("EOHS addNomination - id:", req.body.id);
    
    // Check if name_id exists and is an array
    if (!req.body.name_id || !Array.isArray(req.body.name_id) || req.body.name_id.length === 0) {
      console.log("EOHS addNomination - No employees selected");
      res.status(400).json({ status: "error", message: "Please select at least one employee" });
      return;
    }
    
    DBAction.DeleteDatabyField(
      "eohs_trainingnomination",
      "training_id",
      req.body.id
    );
    let status;

    // Remove duplicates and convert to consistent format
    const uniqueEmployeeIds = [...new Set(req.body.name_id.map(id => String(id)))];
    console.log("EOHS addNomination - Unique employee IDs:", uniqueEmployeeIds);
    
    for (let e in uniqueEmployeeIds) {
      let ele = uniqueEmployeeIds[e];
      let k = {};
      k["employee_id"] = ele;
      k["training_id"] = req.body.id;
      console.log("EOHS addNomination - Adding nomination:", k);
      status = await DBAction.addToTable("eohs_trainingnomination", k, ["employee_id", "training_id"]);
    }
    
    console.log("EOHS addNomination - Final status:", status);
    if (status === "Data Insertion Successfull") {
      res.status(200).json({ status: "success", message: status });
    } else {
      res.status(400).json({ status: "error", message: status });
    }
  } catch (error) {
    console.log("EOHS addNomination - ERROR:", error);
    res.status(500).json({ status: "error", message: "Error: " + error.message });
  }
  console.log("=== EOHS addNomination END ===");
});

// EOHS Attendance Management
router.post("/eohs/addAttendance", async (req, res) => {
  try {
    console.log("=== EOHS addAttendance START ===");
    console.log("EOHS addAttendance - Received data:", req.body);
    console.log("EOHS addAttendance - name_id:", req.body.name_id);
    console.log("EOHS addAttendance - id:", req.body.id);
    console.log("EOHS addAttendance - attended_days:", req.body.attended_days);
    
    // Check if employees are selected
    if (!req.body.name_id || !Array.isArray(req.body.name_id) || req.body.name_id.length === 0) {
      console.log("EOHS addAttendance - No employees selected");
      res.status(400).json({ status: "error", message: "Please select at least one employee" });
      return;
    }

    let status;
    for (let e in req.body.name_id) {
      let ele = req.body.name_id[e];
      console.log("EOHS addAttendance - Processing employee:", ele);
      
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
      console.log("EOHS addAttendance - Adding attendance:", k);
      status = await DBAction.addToTable("eohs_trainingattendance", k, ["employee_id", "training_id", "attended_days"]);
    }
    
    console.log("EOHS addAttendance - Final status:", status);
    if (status === "Data Insertion Successfull") {
      res.status(200).json({ status: "success", message: "Attendance recorded successfully" });
    } else {
      res.status(400).json({ status: "error", message: status });
    }
  } catch (error) {
    console.log("EOHS addAttendance - ERROR:", error);
    res.status(500).json({ status: "error", message: "Error: " + error.message });
  }
  console.log("=== EOHS addAttendance END ===");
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

// IATF Main Data Endpoint - use local variables so only IATF data is returned (no mixing with EOHS/main)
router.get("/iatf", async (req, res) => {
  res.status(200);
  const iatfEmployees = await DBAction.getTableData("iatf_employee");
  const eohsEmployees = await DBAction.getTableData("eohs_employee");
  let employees = [...(iatfEmployees || []), ...(eohsEmployees || [])];
  const iatfDsgn = await DBAction.getTableData("iatf_designation");
  const eohsDsgn = await DBAction.getTableData("eohs_designation");
  const seen = new Set();
  const designation = [];
  for (const d of iatfDsgn) {
    const n = (d && d.name != null) ? String(d.name).trim() : "";
    if (n && !seen.has(n.toLowerCase())) { seen.add(n.toLowerCase()); designation.push(d); }
  }
  for (const d of eohsDsgn) {
    const n = (d && d.name != null) ? String(d.name).trim() : "";
    if (n && !seen.has(n.toLowerCase())) { seen.add(n.toLowerCase()); designation.push(d); }
  }
  const iatfDept = await DBAction.getTableData("iatf_department");
  const eohsDept = await DBAction.getTableData("eohs_department");
  let department = [...(iatfDept || []), ...(eohsDept || [])];

  const iatfTrainingType = await DBAction.getTableData("iatf_trainingtype");
  const eohsTrainingType = await DBAction.getTableData("eohs_trainingtype");
  const seenTrainingId = new Set();
  const trainingType = [];
  for (const t of iatfTrainingType) {
    if (t && t.id != null && !seenTrainingId.has(Number(t.id))) {
      seenTrainingId.add(Number(t.id));
      trainingType.push(t);
    }
  }
  for (const t of eohsTrainingType) {
    if (t && t.id != null && !seenTrainingId.has(Number(t.id))) {
      seenTrainingId.add(Number(t.id));
      trainingType.push(t);
    }
  }
  let iatfNom = await DBAction.getTableData("iatf_trainingnomination");
  let eohsNom = await DBAction.getTableData("eohs_trainingnomination");
  let nomination = [...(iatfNom || []), ...(eohsNom || [])];
  let trainingDepartment = await DBAction.getTableData(
    "iatf_trainingtype_department"
  );
  const eohsTrainingDept = await DBAction.getTableData("eohs_trainingtype_department");
  trainingDepartment = [...(trainingDepartment || []), ...(eohsTrainingDept || [])];

  const iatfTrainer = await DBAction.getTableData("iatf_trainer");
  const eohsTrainer = await DBAction.getTableData("eohs_trainer");
  const seenTrainer = new Set();
  const trainer = [];
  for (const t of iatfTrainer) {
    const n = (t && t.name != null) ? String(t.name).trim() : "";
    if (n && !seenTrainer.has(n.toLowerCase())) { seenTrainer.add(n.toLowerCase()); trainer.push(t); }
  }
  for (const t of eohsTrainer) {
    const n = (t && t.name != null) ? String(t.name).trim() : "";
    if (n && !seenTrainer.has(n.toLowerCase())) { seenTrainer.add(n.toLowerCase()); trainer.push(t); }
  }
  let attendees = await DBAction.getTableData("iatf_trainingattendance");

  let attendence = await DBAction.getTableData("iatf_trainingattendance");
  const iatfSchedule = await DBAction.getTableData("iatf_trainingschedule");
  const eohsSchedule = await DBAction.getTableData("eohs_trainingschedule");
  let schedule = [...(iatfSchedule || []), ...(eohsSchedule || [])];

  let data = {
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
      designation: designation,
    },
  };

  // Process data relationships - include schedule name_ids that may not be in trainingType
  trainingType.forEach((element) => {
    data.nominationByDateTraining[element.id] = {};
    data.trainingBySchedules[element.id] = [];
    data.trainingBySchedules2[element.id] = [];
  });
  schedule.forEach((element) => {
    if (element.name_id != null && !data.trainingBySchedules[element.name_id]) {
      data.nominationByDateTraining[element.name_id] = {};
      data.trainingBySchedules[element.name_id] = [];
      data.trainingBySchedules2[element.name_id] = [];
    }
  });

  // Initialize employeebyTraining for each schedule
  schedule.forEach((element) => {
    data.employeebyTraining[element.id] = [];
  });

  // Create a new processed schedule array for IATF
  let processedScheduleIATF = [];
  
  schedule.forEach((element) => {
    let ele = DBAction.clone(element);
    
    // Keep created_at for timestamp display
    const createdAtTimestamp = ele["created_at"];
    
    // Get training name BEFORE deleting name_id
    const trainingData = DBAction.getDataById(trainingType, element.name_id);
    const trainingName = trainingData ? trainingData.name : "Unknown Training";
    
    delete ele["created_at"];
    delete ele["updated_at"];
    // name_id will be kept for frontend
    
    // Safely get trainer name (keep trainer_id for Edit Schedule form)
    const trainerData = ele["trainer_id"] ? DBAction.getDataById(trainer, ele["trainer_id"]) : null;
    ele.TrainerName = trainerData ? trainerData.name : "N/A";
    // Keep trainer_id so frontend Edit form can show and change trainer selection

    // Add training name to schedule object for frontend
    ele.training_name = trainingName;
    // Keep name_id for frontend lookups
    ele.name_id = element.name_id;
    
    // Fix venue field - use training_area if venue is empty
    if (!ele.venue || ele.venue.trim() === '') {
      if (ele.training_area && ele.training_area.trim() !== '') {
        ele.venue = ele.training_area;
      } else if (ele.tp_code && ele.tp_code.trim() !== '') {
        ele.venue = ele.tp_code;
      } else {
        ele.venue = "N/A";
      }
    }
    
    // Add to processed schedule array
    processedScheduleIATF.push(ele);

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

  // Replace the raw schedule data with processed schedule data
  data.schedule = processedScheduleIATF;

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
      )?.name || "Unknown";
      delete k["department_id"];
      k["designation_name"] = DBAction.getDataById(
        designation,
        k["designation_id"]
      )?.name || "Unknown";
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
      )?.name || "Unknown";
      delete k["department_id"];
      k["designation_name"] = DBAction.getDataById(
        designation,
        k["designation_id"]
      )?.name || "Unknown";
      delete k["designation_id"];
      data.employeebyDept[element.department_id] = [k];
    }
  });

  // Process employee nominations to track which trainings each employee has
  nomination.forEach((element) => {
    let scheduleItem = schedule.filter((ele) => ele.id == element.training_id)[0];
    let trainingId = scheduleItem ? scheduleItem.name_id : null;
    if (trainingId && data.employeebyTraining[element.training_id] != null) {
      let k = DBAction.getDataById(employees, element.employee_id);
      if (k && data.employeebyDept[k.department_id]) {
        let empInDept = data.employeebyDept[k.department_id].filter((ele) => ele.id == k.id)[0];
        if (empInDept) {
          empInDept.training.push(trainingId);
        }
        data.employeebyTraining[element.training_id].push(k);
      }
    } else if (trainingId) {
      let k = DBAction.getDataById(employees, element.employee_id);
      if (k && data.employeebyDept[k.department_id]) {
        let empInDept = data.employeebyDept[k.department_id].filter((ele) => ele.id == k.id)[0];
        if (empInDept) {
          empInDept.training.push(trainingId);
        }
        data.employeebyTraining[element.training_id] = [k];
      }
    }
  });

  // Calculate employees trained count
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

  // Add attendance processing (missing from IATF endpoint)
  schedule.forEach((element) => {
    let nominated = nomination.filter((ele) => ele.training_id == element.id);
    let out = [];
    
    console.log(`IATF Backend - Schedule ${element.id}: Found ${nominated.length} nominations`);
    console.log(`IATF Backend - Schedule ${element.id}: Total attendees records: ${attendees.length}`);
    
    nominated.forEach((nomin) => {
      let el = DBAction.clone(nomin);
      let attendanceRecord = attendees.filter(
        (ele) =>
          ele.training_id == element.id &&
          ele.employee_id == nomin.employee_id
      );
      
      console.log(`IATF Backend - Schedule ${element.id}, Employee ${nomin.employee_id}: Found ${attendanceRecord.length} attendance records`);
      
      if (attendanceRecord.length == 0) {
        el.attended = false;
      } else {
        el.attended = true;
      }
      out.push(el);
    });
    
    console.log(`IATF Backend - Schedule ${element.id}: Final attendance data: ${out.length} records`);
    data.trainingAttendenceEmp[element.id] = out;
  });

  res.send(data);
  res.end();
});

// IATF Department Management
router.post("/iatf/addDept", async (req, res) => {
  delete req.body.system_type; // not a DB column, UI-only for routing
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
  delete req.body.system_type; // not a DB column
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

// IATF Employee Management (iatf_employee table has no emp_id column)
router.post("/iatf/addEmployee", async (req, res) => {
  delete req.body.system_type;
  delete req.body.emp_id;
  let status = await DBAction.addToTable("iatf_employee", req.body, [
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
  delete req.body.system_type; // not a DB column
  delete req.body.emp_id; // iatf_employee table has no emp_id column
  let status = await DBAction.editFromTable("iatf_employee", req.body);
  res.send(status);
});

router.post("/iatf/delEmployee", async (req, res) => {
  let status = await DBAction.deleteFromTable("iatf_employee", req.body.id);
  res.send(status);
});

// IATF Designation Management - add to BOTH tables so designation is selectable in IATF and EOHS
router.post("/iatf/addDsgn", async (req, res) => {
  console.log("=== IATF addDsgn START ===");
  console.log("IATF addDsgn - Received:", req.body);
  const status1 = await DBAction.addToTable("iatf_designation", req.body, ["name"]);
  const status2 = await DBAction.addToTable("eohs_designation", req.body, ["name"]);
  const ok = status1 === "Data Insertion Successfull" && status2 === "Data Insertion Successfull";
  console.log("IATF addDsgn - Status:", ok ? "success (both tables)" : status1);
  if (ok) {
    res.status(200).json({ status: "success", message: "Data Insertion Successfull" });
  } else {
    res.status(400).json({ status: "error", message: status1 });
  }
});

router.post("/iatf/editDsgn", async (req, res) => {
  let status = await DBAction.editFromTable("iatf_designation", req.body);
  if (status === "No rows updated" && req.body.id) {
    status = await DBAction.editFromTable("eohs_designation", req.body);
  }
  res.send(status);
});

router.post("/iatf/delDsgn", async (req, res) => {
  let status = await DBAction.deleteFromTable("iatf_designation", req.body.id);
  if (status === "No rows deleted" && req.body.id) {
    status = await DBAction.deleteFromTable("eohs_designation", req.body.id);
  }
  res.send(status);
});

// IATF Trainer Management
router.post("/iatf/addTrainer", async (req, res) => {
  const cols = ["name", "expertise", "designation_id", "category"];
  const status1 = await DBAction.addToTable("iatf_trainer", req.body, cols);
  const status2 = await DBAction.addToTable("eohs_trainer", req.body, cols);
  const ok = status1 === "Data Insertion Successfull" && status2 === "Data Insertion Successfull";
  if (ok) {
    res.status(200).json({ status: "success", message: status1 });
  } else {
    res.status(400).json({ status: "error", message: status1 });
  }
});

router.post("/iatf/editTrainer", async (req, res) => {
  delete req.body.oname;   // UI-only: "Select Trainer" dropdown, not a DB column
  delete req.body.system_type;
  let status = await DBAction.editFromTable("iatf_trainer", req.body);
  if (status === "No rows updated" && req.body.id) {
    status = await DBAction.editFromTable("eohs_trainer", req.body);
  }
  res.send(status);
});

router.post("/iatf/delTrainer", async (req, res) => {
  delete req.body.oname;   // UI-only: not a DB column
  const id = req.body.id;
  if (id == null || id === '') {
    return res.status(400).send("ID is required for delete");
  }
  let status = await DBAction.deleteFromTable("iatf_trainer", id);
  if (status === "No rows deleted") {
    status = await DBAction.deleteFromTable("eohs_trainer", id);
  }
  res.send(status);
});

// IATF Schedule Management (mirrors EOHS addSchedule)
router.post("/iatf/addSchedule", async (req, res) => {
  function addDaysToDate(dateStr, days) {
    let date2 = new Date(
      new Date(dateStr).getTime() + days * 24 * 60 * 60 * 1000
    );
    return date2.toISOString().split("T")[0];
  }
  // Normalize: empty string to null for optional trainer (trainer_id is nullable in DB)
  if (req.body.trainer_id === "" || req.body.trainer_id === undefined) req.body.trainer_id = null;
  // Ensure duration is a number for to_date calculation
  const durationNum = parseInt(req.body.duration, 10);
  if (isNaN(durationNum) || durationNum < 0) {
    return res.status(400).json({ status: "error", message: "Duration must be a valid number." });
  }
  req.body.duration = durationNum;
  req.body["to_date"] = addDaysToDate(
    req.body.from_date,
    req.body.duration - 1
  );
  // Store tp_code in venue field for IATF table with prefix (same as EOHS)
  if (req.body.tp_code && String(req.body.tp_code).trim()) {
    req.body.venue = `CODE:${String(req.body.tp_code).trim()}`;
    if (!req.body.training_area || !String(req.body.training_area).trim()) {
      req.body.training_area = String(req.body.tp_code).trim();
    }
    delete req.body.tp_code;
  } else if (req.body.training_area && String(req.body.training_area).trim()) {
    req.body.venue = String(req.body.training_area).trim();
  } else {
    req.body.training_area = "TRAINING HALL";
    req.body.venue = "TRAINING HALL";
  }
  delete req.body.system_type;
  const required = ["name_id", "duration", "from_date", "to_date", "venue", "training_area"];
  for (const key of required) {
    if (!(key in req.body)) {
      return res.status(400).json({ status: "error", message: `Required fields are missing or empty (missing: ${key}).` });
    }
    const v = req.body[key];
    if (v === undefined || v === null || (typeof v === "string" && v.trim() === "")) {
      return res.status(400).json({ status: "error", message: `Required fields are missing or empty (empty: ${key}).` });
    }
  }
  let status = await DBAction.addToTable(
    "iatf_trainingschedule",
    req.body,
    null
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
  if (req.body.schedule_id != null && req.body.id == null) req.body.id = req.body.schedule_id;
  delete req.body.schedule_id;
  delete req.body.schedule_selector;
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

// IATF Clear All Data
router.post("/iatf/clearAll", async (req, res) => {
  const tables = [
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
  try {
    for (const table of tables) {
      const result = await DBAction.deleteAllFromTable(table);
      if (!result.ok) {
        return res.status(500).json({ status: "error", message: result.message });
      }
    }
    res.status(200).json({ status: "success", message: "All IATF data cleared" });
  } catch (err) {
    console.error("iatf/clearAll error:", err);
    res.status(500).json({ status: "error", message: err.message });
  }
});

// EOHS Clear All Data
router.post("/eohs/clearAll", async (req, res) => {
  const tables = [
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
  try {
    for (const table of tables) {
      const result = await DBAction.deleteAllFromTable(table);
      if (!result.ok) {
        return res.status(500).json({ status: "error", message: result.message });
      }
    }
    res.status(200).json({ status: "success", message: "All EOHS data cleared" });
  } catch (err) {
    console.error("eohs/clearAll error:", err);
    res.status(500).json({ status: "error", message: err.message });
  }
});

// IATF Nomination Management
router.post("/iatf/addNomination", async (req, res) => {
  try {
    console.log("=== IATF addNomination START ===");
    console.log("IATF addNomination - Received data:", req.body);
    console.log("IATF addNomination - name_id:", req.body.name_id);
    console.log("IATF addNomination - id:", req.body.id);
    
    // Check if name_id exists and is an array
    if (!req.body.name_id || !Array.isArray(req.body.name_id) || req.body.name_id.length === 0) {
      console.log("IATF addNomination - No employees selected");
      res.status(400).json({ status: "error", message: "Please select at least one employee" });
      return;
    }
    
    DBAction.DeleteDatabyField(
      "iatf_trainingnomination",
      "training_id",
      req.body.id
    );
    let status;

    // Remove duplicates and convert to consistent format
    const uniqueEmployeeIds = [...new Set(req.body.name_id.map(id => String(id)))];
    console.log("IATF addNomination - Unique employee IDs:", uniqueEmployeeIds);
    
    for (let e in uniqueEmployeeIds) {
      let ele = uniqueEmployeeIds[e];
      let k = {};
      k["employee_id"] = ele;
      k["training_id"] = req.body.id;
      console.log("IATF addNomination - Adding nomination:", k);
      status = await DBAction.addToTable("iatf_trainingnomination", k, ["employee_id", "training_id"]);
    }
    
    console.log("IATF addNomination - Final status:", status);
    if (status === "Data Insertion Successfull") {
      res.status(200).json({ status: "success", message: status });
    } else {
      res.status(400).json({ status: "error", message: status });
    }
  } catch (error) {
    console.log("IATF addNomination - ERROR:", error);
    res.status(500).json({ status: "error", message: "Error: " + error.message });
  }
  console.log("=== IATF addNomination END ===");
});

// IATF Attendance Management
router.post("/iatf/addAttendance", async (req, res) => {
  try {
    console.log("=== IATF addAttendance START ===");
    console.log("IATF addAttendance - Received data:", req.body);
    console.log("IATF addAttendance - name_id:", req.body.name_id);
    console.log("IATF addAttendance - id:", req.body.id);
    console.log("IATF addAttendance - attended_days:", req.body.attended_days);
    
    // Check if employees are selected
    if (!req.body.name_id || !Array.isArray(req.body.name_id) || req.body.name_id.length === 0) {
      console.log("IATF addAttendance - No employees selected");
      res.status(400).json({ status: "error", message: "Please select at least one employee" });
      return;
    }

    let status;
    for (let e in req.body.name_id) {
      let ele = req.body.name_id[e];
      console.log("IATF addAttendance - Processing employee:", ele);
      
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
      console.log("IATF addAttendance - Adding attendance:", k);
      status = await DBAction.addToTable("iatf_trainingattendance", k, ["employee_id", "training_id", "attended_days"]);
    }
    
    console.log("IATF addAttendance - Final status:", status);
    if (status === "Data Insertion Successfull") {
      res.status(200).json({ status: "success", message: "Attendance recorded successfully" });
    } else {
      res.status(400).json({ status: "error", message: status });
    }
  } catch (error) {
    console.log("IATF addAttendance - ERROR:", error);
    res.status(500).json({ status: "error", message: "Error: " + error.message });
  }
  console.log("=== IATF addAttendance END ===");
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

// Debug endpoint to list all files in uploads directory
router.get("/list-uploads", async (req, res) => {
  try {
    const fs = require('fs');
    const path = require('path');
    const uploadsPath = path.join(__dirname, 'uploads');
    
    fs.readdir(uploadsPath, (err, files) => {
      if (err) {
        return res.status(500).json({ error: 'Unable to scan directory', details: err.message });
      }
      
      // Filter and format file list
      const fileList = files.map(file => ({
        filename: file,
        encodedFilename: encodeURIComponent(file),
        url: `/uploads/${encodeURIComponent(file)}`,
        directUrl: `/uploads/${file}`
      }));
      
      res.json({
        totalFiles: files.length,
        files: fileList
      });
    });
  } catch (error) {
    res.status(500).json({ error: 'Server error', details: error.message });
  }
});

// Check if specific file exists
router.get("/check-file/:filename", async (req, res) => {
  try {
    const fs = require('fs');
    const path = require('path');
    const filename = req.params.filename;
    const filePath = path.join(__dirname, 'uploads', filename);
    
    fs.access(filePath, fs.constants.F_OK, (err) => {
      if (err) {
        return res.json({
          exists: false,
          filename: filename,
          message: 'File not found',
          encodedUrl: `/uploads/${encodeURIComponent(filename)}`,
          directUrl: `/uploads/${filename}`
        });
      }
      
      res.json({
        exists: true,
        filename: filename,
        message: 'File exists',
        encodedUrl: `/uploads/${encodeURIComponent(filename)}`,
        directUrl: `/uploads/${filename}`,
        accessUrl: `http://localhost:9052/uploads/${encodeURIComponent(filename)}`
      });
    });
  } catch (error) {
    res.status(500).json({ error: 'Server error', details: error.message });
  }
});

module.exports = router;
