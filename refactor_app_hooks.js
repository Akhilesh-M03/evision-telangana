const fs = require('fs');
const path = require('path');

const appPath = path.join(__dirname, 'frontend/src/App.jsx');
let content = fs.readFileSync(appPath, 'utf8');

// 1. Replace the activeData / districtData definition in App
const toReplace1 = `  const activeData = districtData[selectedDistrict];

  // Map markers list
  const districtsList = Object.values(districtData);`;

const replacement1 = `  const { data: allDistrictsData } = useDistricts(1, 100);
  const districtsList = allDistrictsData?.districts || [];
  
  const { data: healthData } = useHealthStatus();`;

content = content.replace(toReplace1, replacement1);

// 2. Replace the select dropdown
const toReplace2 = `                <select
                  value={selectedDistrict}
                  onChange={(e) => setSelectedDistrict(e.target.value)}
                  className="bg-white text-slate-700 border border-slate-200 px-3 py-1.5 rounded-xl text-sm font-semibold outline-none focus:border-emerald-700 cursor-pointer shadow-sm"
                >
                  {Object.keys(districtData).sort().map(d => (
                    <option key={d} value={d}>{d}</option>
                  ))}
                </select>`;

const replacement2 = `                <select
                  value={selectedDistrict}
                  onChange={(e) => setSelectedDistrict(e.target.value)}
                  className="bg-white text-slate-700 border border-slate-200 px-3 py-1.5 rounded-xl text-sm font-semibold outline-none focus:border-emerald-700 cursor-pointer shadow-sm"
                >
                  {districtsList.map(d => d.name).sort().map(d => (
                    <option key={d} value={d}>{d}</option>
                  ))}
                </select>`;
                
content = content.replace(toReplace2, replacement2);

// Write back
fs.writeFileSync(appPath, content, 'utf8');
console.log('App.jsx hooks and dropdown refactored successfully');
