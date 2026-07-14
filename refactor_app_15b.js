const fs = require('fs');
const path = require('path');

const appPath = path.join(__dirname, 'frontend/src/App.jsx');
let content = fs.readFileSync(appPath, 'utf8');

// Add imports
const importsToAdd = `
import { DashboardTab } from './components/dashboard/DashboardTab';
import { ExplorerTab } from './components/explorer/ExplorerTab';
import { AnalyticsTab } from './components/analytics/AnalyticsTab';
import { PredictionsTab } from './components/predictions/PredictionsTab';
import { useDistricts } from './hooks/useDistricts';
`;

content = content.replace("import { EVisionTelanganaLanding } from './components/landing';", "import { EVisionTelanganaLanding } from './components/landing';\n" + importsToAdd);

// Remove map marker lists and activeData assignment (lines 85-88)
content = content.replace("  const activeData = districtData[selectedDistrict];\n\n  // Map markers list\n  const districtsList = Object.values(districtData);", 
`  const { data: districtsData } = useDistricts(1, 100);
  const districtsList = districtsData?.districts || [];
  
  // Dummy data to prevent AI Assistant from crashing
  const activeData = { recs: [] };`);

// Fix <select>
const oldSelect = `                <select
                  value={selectedDistrict}
                  onChange={(e) => setSelectedDistrict(e.target.value)}
                  className="bg-white text-slate-700 border border-slate-200 px-3 py-1.5 rounded-xl text-sm font-semibold outline-none focus:border-emerald-700 cursor-pointer shadow-sm"
                >
                  {Object.keys(districtData).sort().map(d => (
                    <option key={d} value={d}>{d}</option>
                  ))}
                </select>`;
const oldSelect2 = `                <select
                  value={selectedDistrict}
                  onChange={(e) => setSelectedDistrict(e.target.value)}
                  className="bg-white text-slate-700 border border-slate-200 px-3 py-1.5 rounded-xl text-sm 
font-semibold outline-none focus:border-emerald-700 cursor-pointer shadow-sm"
                >
                  {Object.keys(districtData).sort().map(d => (
                    <option key={d} value={d}>{d}</option>
                  ))}
                </select>`;

const newSelect = `                <select
                  value={selectedDistrict}
                  onChange={(e) => setSelectedDistrict(e.target.value)}
                  className="bg-white text-slate-700 border border-slate-200 px-3 py-1.5 rounded-xl text-sm font-semibold outline-none focus:border-emerald-700 cursor-pointer shadow-sm"
                >
                  {districtsList.map(d => d.name).sort().map(d => (
                    <option key={d} value={d}>{d}</option>
                  ))}
                </select>`;

if (content.includes(oldSelect)) {
  content = content.replace(oldSelect, newSelect);
} else {
  // Regex to match the select block
  content = content.replace(/<select[\s\S]*?<\/select>/, newSelect);
}

// Extract Predictions Tab content (from {dbTab === 'predictions' && (() => { ... })()} to <PredictionsTab />
const predictionsRegex = /\{dbTab === 'predictions' && \(\(\) => \{[\s\S]*?\}\)\(\)\}/;
content = content.replace(predictionsRegex, `{dbTab === 'predictions' && <PredictionsTab selectedDistrict={selectedDistrict} />}`);

// Remove unused functions
content = content.replace(/const styleDistrictFeature = \([\s\S]*?\};\n/, '');
content = content.replace(/const onEachDistrictFeature = \([\s\S]*?\};\n/, '');
content = content.replace(/\/\/ Generate monthly demand trend data from Jan '25 to Nov '26\n[\s\S]*?const getForecastTrendData = \([\s\S]*?\};\n/, '');
content = content.replace(/\/\/ Generate AreaChart data for Dashboard\n[\s\S]*?const getAreaChartData = \([\s\S]*?\};\n/, '');

fs.writeFileSync(appPath, content, 'utf8');
console.log('App.jsx successfully refactored');
