const fs = require('fs');
const path = require('path');

const appPath = path.join(__dirname, 'frontend/src/App.jsx');
let content = fs.readFileSync(appPath, 'utf8');

// Use regex to remove everything from // Realistic mock data down to just before function App() {
const newContent = content.replace(/\/\/ Realistic mock data[\s\S]*?(?=function App\(\) \{)/, '');

fs.writeFileSync(appPath, newContent, 'utf8');
console.log('Removed districtData and DEMAND_DATA using regex');
