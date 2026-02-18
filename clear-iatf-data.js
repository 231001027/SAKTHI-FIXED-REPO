#!/usr/bin/env node
/**
 * Clears all data from IATF tables.
 * 1. Restart the backend (cd backend && node index.js) so it loads the /iatf/clearAll route.
 * 2. Then run: node clear-iatf-data.js
 */

const http = require("http");

const port = process.env.API_PORT || 8000;
const host = process.env.API_HOST || "127.0.0.1";

const options = {
  hostname: host,
  port,
  path: "/iatf/clearAll",
  method: "POST",
  headers: { "Content-Type": "application/json" },
};

const req = http.request(options, (res) => {
  let body = "";
  res.on("data", (chunk) => (body += chunk));
  res.on("end", () => {
    if (res.statusCode === 404 || (body && body.includes("Cannot POST"))) {
      console.error("Cannot POST /iatf/clearAll — backend may not have the route loaded.");
      console.error("Restart the backend (stop and run again: cd backend && node index.js), then run this script again.");
      process.exit(1);
    }
    try {
      const data = JSON.parse(body);
      if (data.status === "success") {
        console.log("Done. All IATF data has been cleared.");
      } else {
        console.error("Error:", data.message || body);
        process.exit(1);
      }
    } catch (e) {
      console.log(body || res.statusMessage);
      if (res.statusCode !== 200) process.exit(1);
    }
  });
});

req.on("error", (err) => {
  if (err.code === "ECONNREFUSED") {
    console.error("Backend is not running. Start it first:");
    console.error("  cd backend && node index.js");
    console.error("Then in another terminal run: node clear-iatf-data.js");
  } else {
    console.error("Request failed:", err.message);
  }
  process.exit(1);
});
req.end(JSON.stringify({}));
