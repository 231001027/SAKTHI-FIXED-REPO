require("dotenv").config(); // Load environment variables from .env file
const express = require("express");

const app = express();
const cors = require("cors");
const path = require("path")

app.use(cors());
app.use(express.json());

const PORT = process.env.PORT || 9052;

app.use(require("./routes"));
app.use("/uploads", express.static(path.join(__dirname, "uploads")));
const HOST = process.env.HOST || '127.0.0.1';
app.listen(PORT, HOST, (error) => {
  if (!error)
    console.log(
      "Server is Successfully Running, and App is listening on port " + PORT + "\n" +
      "Local access: http://localhost:" + PORT + "\n" +
      (HOST === '0.0.0.0' ? "Network access: http://192.168.7.200:" + PORT + "\n" : "")
    );
  else console.log("Error occurred, server can't start", error);
});
