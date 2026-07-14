const fs = require('fs');
const path = require('path');

const dashPath = path.join(__dirname, 'frontend/src/components/dashboard/DashboardTab.jsx');
let content = fs.readFileSync(dashPath, 'utf8');

// 1. Add imports
const importToAdd = `import { usePriorityScores } from '../../hooks/useRecommendations';\n`;
content = content.replace("import { getPriorityColor } from '../../utils/colors';", "import { getPriorityColor } from '../../utils/colors';\n" + importToAdd);

// 2. Add hooks to component body
const hooksToFind = `  const { data: trendsData, isLoading: isTrendsLoading } = useDashboardTrends();
  const { data: districtsData, isLoading: isDistrictsLoading } = useDistricts(1, 100);`;

const hooksToReplace = `  const { data: trendsData, isLoading: isTrendsLoading } = useDashboardTrends();
  const { data: districtsData, isLoading: isDistrictsLoading } = useDistricts(1, 100);
  const { data: priorityScores, isLoading: isPriorityLoading } = usePriorityScores();`;

content = content.replace(hooksToFind, hooksToReplace);

// Update isLoading check
content = content.replace(`  if (isOverviewLoading || isDistrictsLoading) {`, `  if (isOverviewLoading || isDistrictsLoading || isPriorityLoading) {`);

// 3. Update styleDistrictFeature
const dDataLogic1 = `    const dData = districtsList.find(d => d.name.toLowerCase() === normalizedName.toLowerCase());
    
    const priorityLevel = dData ? dData.priorityLevel : 'low';`;
    
const dDataReplacement1 = `    const dData = districtsList.find(d => d.name.toLowerCase() === normalizedName.toLowerCase());
    const pData = (priorityScores || []).find(p => p.district.toLowerCase() === normalizedName.toLowerCase());
    
    const priorityLevel = pData ? pData.priorityLevel.toLowerCase() : 'low';`;

content = content.replace(dDataLogic1, dDataReplacement1);

// 4. Update CircleMarker map logic
// It loops: districtsList.map((d) => ( ... fillColor={getPriorityColor(d.priorityLevel)} ... ))
// I need to change how d.priorityLevel is calculated there, but inside JSX map.
// I'll use a regex to replace `d.priorityLevel` with `((priorityScores || []).find(p => p.district === d.name)?.priorityLevel?.toLowerCase() || 'low')`

const pScoreLogic = `((priorityScores || []).find(p => p.district === d.name)?.priorityLevel?.toLowerCase() || 'low')`;
content = content.replace(/d\.priorityLevel/g, pScoreLogic);

// 5. Update AI Insights Card (Priority Score)
// Original: Priority scored at {activeData?.priorityScore || 'N/A'}/10 for {selectedDistrict}
// I will replace `activeData?.priorityScore` with `((priorityScores || []).find(p => p.district === selectedDistrict)?.priorityScore)`
content = content.replace(/activeData\?\.priorityScore/g, `((priorityScores || []).find(p => p.district === selectedDistrict)?.priorityScore)`);

fs.writeFileSync(dashPath, content, 'utf8');
console.log('DashboardTab.jsx successfully refactored');
