const fs = require('fs');
const path = require('path');

const explorerPath = path.join(__dirname, 'frontend/src/components/explorer/ExplorerTab.jsx');
let content = fs.readFileSync(explorerPath, 'utf8');

// 1. Add imports
const importToAdd = `import { useDistrictRecommendation, usePriorityScores } from '../../hooks/useRecommendations';\n`;
content = content.replace("import { getPriorityColor } from '../../utils/colors';", "import { getPriorityColor } from '../../utils/colors';\n" + importToAdd);

// 2. Add hooks to component body
const hooksToFind = `  const { data: districtDataResponse, isLoading, isError } = useDistrict(selectedDistrict);
  const { data: allDistrictsResponse, isLoading: isAllLoading } = useDistricts(1, 100);`;

const hooksToReplace = `  const { data: districtDataResponse, isLoading, isError } = useDistrict(selectedDistrict);
  const { data: allDistrictsResponse, isLoading: isAllLoading } = useDistricts(1, 100);
  const { data: recommendation, isLoading: isRecLoading } = useDistrictRecommendation(selectedDistrict);
  const { data: priorityScores, isLoading: isPriorityLoading } = usePriorityScores();`;

content = content.replace(hooksToFind, hooksToReplace);

// Update isLoading check
content = content.replace(`  if (isLoading || isAllLoading) {`, `  if (isLoading || isAllLoading || isRecLoading || isPriorityLoading) {`);

// Update priorityLevel mapping logic in styleDistrictFeature and onEachDistrictFeature
// The old logic was: const priorityLevel = dData ? dData.priorityLevel : 'low';
// Let's replace it with a lookup from priorityScores.

const dDataLogic1 = `    const dData = districtsList.find(d => d.name.toLowerCase() === normalizedName.toLowerCase());
    
    const priorityLevel = dData ? dData.priorityLevel : 'low';`;
    
const dDataReplacement1 = `    const dData = districtsList.find(d => d.name.toLowerCase() === normalizedName.toLowerCase());
    const pData = (priorityScores || []).find(p => p.district.toLowerCase() === normalizedName.toLowerCase());
    
    const priorityLevel = pData ? pData.priorityLevel.toLowerCase() : 'low';`;

// Update it in styleDistrictFeature
content = content.replace(dDataLogic1, dDataReplacement1);

// Update circle markers logic (which is in ExplorerTab? Wait, ExplorerTab uses GeoJSON, it doesn't use CircleMarkers for districts directly, but let's check).
// Wait, the CircleMarker in DashboardTab uses d.priorityLevel.
// In ExplorerTab, it's just the styleDistrictFeature.

// Update the AI Recommendations section
// Replacing activeData.recommendations with recommendation.recommendations
content = content.replace(/\(activeData\.recommendations \|\| \[\]\)\.map/g, '(recommendation?.recommendations || []).map');
content = content.replace(/!\activeData\.recommendations \|\| activeData\.recommendations\.length === 0/g, '!recommendation?.recommendations || recommendation.recommendations.length === 0');
content = content.replace(/activeData\.investmentRequired \|\| '0'/g, `recommendation?.investmentRequired || '0'`);
content = content.replace(/activeData\.recommendedStations \|\| 0/g, `recommendation?.recommendedStations || 0`);
content = content.replace(/activeData\.coveragePotential \|\| 90/g, `recommendation?.coveragePotential || 90`);

fs.writeFileSync(explorerPath, content, 'utf8');
console.log('ExplorerTab.jsx successfully refactored');
