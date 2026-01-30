const express = require("express");
const cors = require("cors");
const fs = require("fs");

const app = express();
const PORT = 5000;

app.use(cors());

// Load data safely
let incidents = [];
try {
  const rawData = fs.readFileSync("./data.json", "utf-8");
  incidents = JSON.parse(rawData);
} catch (err) {
  console.error("Error loading JSON data:", err.message);
}

// Health check route
app.get("/", (req, res) => {
  res.send("Near Miss Backend is running");
});

// Data API
app.get("/api/incidents", (req, res) => {
  res.json(incidents);
});

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
