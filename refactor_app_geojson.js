const fs = require('fs');
const path = require('path');

const appPath = path.join(__dirname, 'frontend/src/App.jsx');
let content = fs.readFileSync(appPath, 'utf8');

// Add the import
const importTarget = `import { useDistricts } from './hooks/useDistricts';
import { useHealthStatus } from './hooks/useHealth';`;
const newImport = `import { useDistricts } from './hooks/useDistricts';
import { useHealthStatus } from './hooks/useHealth';
import { useGeojson } from './hooks/useGeojson';`;

if(content.includes(importTarget)) {
    content = content.replace(importTarget, newImport);
}

// Replace the fetch
const fetchTarget = `  const [geojsonData, setGeojsonData] = useState(null);

  useEffect(() => {
    fetch('/telangana.geojson')
      .then(res => res.json())
      .then(data => {
        setGeojsonData(data);
      })
      .catch(err => console.error("Error loading Telangana GeoJSON:", err));
  }, []);`;
  
const newFetch = `  const { data: geojsonData } = useGeojson();`;

if(content.includes(fetchTarget)) {
    content = content.replace(fetchTarget, newFetch);
} else {
    console.log("Could not find the fetch geojson target");
}

fs.writeFileSync(appPath, content, 'utf8');
console.log('App.jsx geojson fetch refactored successfully');
