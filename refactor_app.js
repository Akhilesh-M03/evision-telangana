const fs = require('fs');
const path = require('path');

const appPath = path.join(__dirname, 'frontend/src/App.jsx');
let content = fs.readFileSync(appPath, 'utf8');

// 1. Replace Dashboard
const dashStart = content.indexOf("{dbTab === 'dashboard' && (");
const expStart = content.indexOf("{dbTab === 'explorer' && (() => {");
if (dashStart !== -1 && expStart !== -1) {
  content = content.substring(0, dashStart) + 
    `{dbTab === 'dashboard' && (
      <DashboardTab 
        selectedDistrict={selectedDistrict}
        setSelectedDistrict={setSelectedDistrict}
        geojsonData={geojsonData}
        setDbTab={setDbTab}
      />
    )}
              ` + content.substring(expStart);
}

// 2. Replace Explorer
const newExpStart = content.indexOf("{dbTab === 'explorer' && (() => {");
const predStart = content.indexOf("{dbTab === 'predictions' && (() => {");
if (newExpStart !== -1 && predStart !== -1) {
  content = content.substring(0, newExpStart) + 
    `{dbTab === 'explorer' && (
      <ExplorerTab 
        selectedDistrict={selectedDistrict}
        setSelectedDistrict={setSelectedDistrict}
        geojsonData={geojsonData}
      />
    )}
              ` + content.substring(predStart);
}

// 3. Replace Analytics
const anaStart = content.indexOf("{dbTab === 'analytics' && (() => {");
const astStart = content.indexOf("{dbTab === 'assistant' && (");
if (anaStart !== -1 && astStart !== -1) {
  content = content.substring(0, anaStart) + 
    `{dbTab === 'analytics' && (
      <AnalyticsTab 
        selectedDistrict={selectedDistrict}
      />
    )}
              ` + content.substring(astStart);
}

// Write back
fs.writeFileSync(appPath, content, 'utf8');
console.log('App.jsx refactored successfully');
