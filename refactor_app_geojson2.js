const fs = require('fs');
const path = require('path');

const appPath = path.join(__dirname, 'frontend/src/App.jsx');
let content = fs.readFileSync(appPath, 'utf8');

const target = `const { data: healthData } = useHealthStatus();`;
const replaceTarget = `const { data: healthData } = useHealthStatus();
  const { data: geojsonData } = useGeojson();`;

if(!content.includes('const { data: geojsonData }')) {
  content = content.replace(target, replaceTarget);
  fs.writeFileSync(appPath, content, 'utf8');
}
console.log('App.jsx geojson variable injected successfully');
