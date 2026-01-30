let allData = [];
let charts = [];

fetch("http://localhost:5000/api/incidents")
  .then(res => res.json())
  .then(data => {
    allData = data.map(item => ({
      primary_category: item.primary_category && item.primary_category.trim() !== ""
        ? item.primary_category
        : "Not Reported",

      behavior_type: item.behavior_type || "Undetermined",

      severity_level: mapSeverity(item.severity_level),

      region: item.region || "Unknown",

      incident_month: getMonth(item.incident_date)
    }));

    populateRegionFilter();
    renderDashboard(allData);
  });

/* ---------------- HELPERS ---------------- */

function mapSeverity(level) {
  if (level === 0) return "Low";
  if (level === 1) return "Medium";
  if (level === 2) return "High";
  return "Unknown";
}

function getMonth(timestamp) {
  if (!timestamp) return "Unknown";
  const date = new Date(timestamp);
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}`;
}

function countByKey(data, key) {
  const result = {};
  data.forEach(item => {
    result[item[key]] = (result[item[key]] || 0) + 1;
  });
  return result;
}

/* ---------------- CHART RENDERING ---------------- */

function createChart(id, type, labels, values, label) {
  const chart = new Chart(document.getElementById(id), {
    type,
    data: {
      labels,
      datasets: [{
        label,
        data: values
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: { position: "bottom" }
      }
    }
  });
  charts.push(chart);
}

function renderDashboard(data) {
  charts.forEach(c => c.destroy());
  charts = [];

  createChart(
    "categoryChart",
    "bar",
    Object.keys(countByKey(data, "primary_category")),
    Object.values(countByKey(data, "primary_category")),
    "Near Miss by Category"
  );

  createChart(
    "behaviorChart",
    "pie",
    Object.keys(countByKey(data, "behavior_type")),
    Object.values(countByKey(data, "behavior_type")),
    "Behavior Type"
  );

  createChart(
    "severityChart",
    "bar",
    Object.keys(countByKey(data, "severity_level")),
    Object.values(countByKey(data, "severity_level")),
    "Severity Level"
  );

  createChart(
    "regionChart",
    "bar",
    Object.keys(countByKey(data, "region")),
    Object.values(countByKey(data, "region")),
    "Region Wise Incidents"
  );

  createChart(
    "trendChart",
    "line",
    Object.keys(countByKey(data, "incident_month")),
    Object.values(countByKey(data, "incident_month")),
    "Monthly Trend"
  );
}

/* ---------------- FILTER ---------------- */

function populateRegionFilter() {
  const regions = [...new Set(allData.map(d => d.region))];
  const select = document.getElementById("regionFilter");

  regions.forEach(region => {
    const option = document.createElement("option");
    option.value = region;
    option.textContent = region;
    select.appendChild(option);
  });

  select.addEventListener("change", () => {
    const value = select.value;
    const filtered =
      value === "All" ? allData : allData.filter(d => d.region === value);
    renderDashboard(filtered);
  });
}
