const fs = require('fs');
const path = require('path');

const appPath = path.join(__dirname, 'frontend/src/App.jsx');
let content = fs.readFileSync(appPath, 'utf8');

const districtDataStart = content.indexOf('// Realistic mock data for Telangana districts\nconst districtData = {');
const functionAppStart = content.indexOf('\nfunction App() {');

if (districtDataStart !== -1 && functionAppStart !== -1) {
  content = content.substring(0, districtDataStart) + content.substring(functionAppStart);
  fs.writeFileSync(appPath, content, 'utf8');
  console.log('Removed districtData and DEMAND_DATA from App.jsx');
} else {
  console.log('Could not find boundaries for districtData');
}
