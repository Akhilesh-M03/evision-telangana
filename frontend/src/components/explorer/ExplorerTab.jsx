import React from 'react';
import { 
  MapPin, 
  Zap, 
  Activity, 
  AlertTriangle,
  Target, 
  Layers, 
  Bot, 
  Map, 
  Clock, 
  ShieldCheck, 
  Download, 
  Compass,
  TrendingUp
} from 'lucide-react';
import { MapContainer, TileLayer, CircleMarker, GeoJSON } from 'react-leaflet';
import { useDistrict, useDistricts } from '../../hooks/useDistricts';
import { getPriorityColor } from '../../utils/colors';
import { useDistrictRecommendation, usePriorityScores } from '../../hooks/useRecommendations';


// Component to dynamically pan Leaflet Map
function ChangeView({ center }) {
  const { useMap } = require('react-leaflet');
  const map = useMap();
  React.useEffect(() => {
    if (center) {
      map.setView(center, map.getZoom(), { animate: true, duration: 0.8 });
    }
  }, [center, map]);
  return null;
}

export function ExplorerTab({ selectedDistrict, setSelectedDistrict, geojsonData }) {
  const { data: districtDataResponse, isLoading, isError } = useDistrict(selectedDistrict);
  const { data: allDistrictsResponse, isLoading: isAllLoading } = useDistricts(1, 100);

  if (isLoading || isAllLoading || isRecLoading || isPriorityLoading) {
    return (
      <div className="space-y-4 flex flex-col h-[calc(100vh-105px)] animate-pulse">
        <div className="flex justify-between pb-2.5">
          <div className="w-48 h-6 bg-slate-200 rounded"></div>
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 h-[178px]">
          <div className="lg:col-span-4 bg-white rounded-2xl border border-slate-100 shadow-sm p-3.5 py-3 h-full"></div>
          <div className="lg:col-span-5 bg-white rounded-2xl border border-slate-100 shadow-sm p-3.5 py-3 h-full"></div>
          <div className="lg:col-span-3 bg-white rounded-2xl border border-slate-100 shadow-sm p-3.5 py-3 h-full"></div>
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 flex-1">
          <div className="lg:col-span-7 bg-white rounded-2xl border border-slate-100 shadow-sm h-full"></div>
          <div className="lg:col-span-5 bg-white rounded-2xl border border-slate-100 shadow-sm h-full"></div>
        </div>
      </div>
    );
  }

  if (isError) {
    return (
      <div className="flex items-center justify-center h-full">
        <div className="bg-red-50 text-red-600 p-4 rounded-xl flex items-center gap-2">
          <AlertTriangle className="w-5 h-5" />
          <p className="font-semibold">Failed to load district data. Backend might be unavailable.</p>
        </div>
      </div>
    );
  }

  const activeData = districtDataResponse?.district || {};
  const districtsList = allDistrictsResponse?.districts || [];
  
  // Extract values from API response with fallbacks
  const populationVal = activeData.population || "N/A";
  const areaVal = activeData.area || "N/A";
  const urbanizationVal = activeData.urbanization || "N/A";
  const roadDensityVal = activeData.roadDensity || "N/A";
  const existingStationsVal = activeData.existingStations || 0;
  const fastChargersVal = activeData.fastChargers || 0;

  const currentDemandVal = activeData.currentDemandGWh || "0.00";
  const predictedDemandVal = activeData.predictedDemandGWh || "0.00";
  const growthRateVal = activeData.growthRate ? `+${activeData.growthRate}%` : "N/A";
  const chargingCapacityVal = activeData.chargingCapacityGWh || "0.00";
  const capacityGapVal = activeData.capacityGapGWh || "0.00";
  const utilizationRateVal = activeData.utilizationRate || 0;

  const riskScoreVal = activeData.riskScore || 0;
  const riskLevelVal = riskScoreVal >= 75 ? "High Risk" : riskScoreVal >= 50 ? "Medium Risk" : "Low Risk";
  const mapCenter = activeData.coordinates || [17.9784, 79.5941];

  const styleDistrictFeature = (feature) => {
    const districtName = feature.properties.D_NAME;
    let normalizedName = districtName;
    if (districtName === "Jayashankar") normalizedName = "Jayashankar Bhupalpally";
    else if (districtName === "Yadadri Badrari") normalizedName = "Yadadri Bhuvanagiri";
    else if (districtName === "Komaram Bheem") normalizedName = "Kumuram Bheem Asifabad";
    else if (districtName === "Medchal Malkajgiri") normalizedName = "Medchal-Malkajgiri";
    else if (districtName === "Warangal Urban") normalizedName = "Warangal Hanamkonda";
    else if (districtName === "Warangal Rural") normalizedName = "Warangal";
    
    const dData = districtsList.find(d => d.name.toLowerCase() === normalizedName.toLowerCase());
    
    const priorityLevel = dData ? dData.priorityLevel : 'low';
    const fillColor = getPriorityColor(priorityLevel);
    
    const isActive = selectedDistrict.toLowerCase() === normalizedName.toLowerCase() || 
                   (dData && dData.name === selectedDistrict);
    
    return {
      fillColor: fillColor,
      weight: isActive ? 2.5 : 1.2,
      opacity: 1,
      color: isActive ? '#0f172a' : '#ffffff',
      fillOpacity: isActive ? 0.8 : 0.55,
    };
  };

  const onEachDistrictFeature = (feature, layer) => {
    const districtName = feature.properties.D_NAME;
    let normalizedName = districtName;
    if (districtName === "Jayashankar") normalizedName = "Jayashankar Bhupalpally";
    else if (districtName === "Yadadri Badrari") normalizedName = "Yadadri Bhuvanagiri";
    else if (districtName === "Komaram Bheem") normalizedName = "Kumuram Bheem Asifabad";
    else if (districtName === "Medchal Malkajgiri") normalizedName = "Medchal-Malkajgiri";
    else if (districtName === "Warangal Urban") normalizedName = "Warangal Hanamkonda";
    else if (districtName === "Warangal Rural") normalizedName = "Warangal";
    
    const dData = districtsList.find(d => d.name.toLowerCase() === normalizedName.toLowerCase());
    
    const displayName = dData ? dData.name : districtName;

    layer.on({
      click: () => {
        setSelectedDistrict(displayName);
      },
      mouseover: (e) => {
        const l = e.target;
        l.setStyle({
          fillOpacity: 0.85,
          weight: 2.2
        });
      },
      mouseout: (e) => {
        const l = e.target;
        const isActive = displayName === selectedDistrict;
        l.setStyle({
          fillOpacity: isActive ? 0.8 : 0.55,
          weight: isActive ? 2.5 : 1.2
        });
      }
    });

    const majorDistricts = [
      "Adilabad", "Nizamabad", "Karimnagar", "Warangal", "Khammam", 
      "Nalgonda", "Mahabubnagar", "Sangareddy", "Rangareddy", 
      "Medchal-Malkajgiri", "Hyderabad"
    ];

    const isMajor = majorDistricts.some(md => md.toLowerCase() === displayName.toLowerCase());

    if (isMajor) {
      layer.bindTooltip(displayName, {
        permanent: true,
        direction: 'center',
        className: 'district-tooltip-label'
      });
    } else {
      layer.bindTooltip(displayName, {
        permanent: false,
        direction: 'top',
        className: 'district-tooltip-hover'
      });
    }
  };

  return (
    <div className="space-y-4 flex flex-col h-[calc(100vh-105px)] min-h-0">
      {/* Header */}
      <div className="flex flex-col xl:flex-row xl:items-center justify-between pb-2.5 border-b border-slate-100 gap-4 flex-shrink-0">
        <div>
          <h2 className="text-xl font-bold text-slate-900 leading-tight">District Explorer</h2>
          <p className="text-xs text-slate-400 mt-1 font-medium">Explore district-level EV infrastructure and demand insights</p>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <button className="flex items-center gap-2 px-3 py-2 bg-emerald-50 text-emerald-800 rounded-xl hover:bg-emerald-100 transition-colors text-xs font-semibold shadow-sm cursor-pointer border-0">
            <Download className="w-3.5 h-3.5" />
            <span>Export Report</span>
          </button>
        </div>
      </div>

      {/* Cards Row (District Info, EV Stats, Risk Score) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 flex-shrink-0 h-[178px]">
        {/* District Information (span 4) */}
        <div className="lg:col-span-4 bg-white rounded-2xl border border-slate-100 shadow-sm p-3.5 py-3 flex flex-col justify-between h-full">
          <div className="flex items-center justify-between pb-1.5 border-b border-slate-50">
            <h4 className="text-[11px] font-bold text-slate-900 uppercase tracking-wider">District Information</h4>
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-700 bg-emerald-50 rounded p-0.5" />
          </div>
          
          <div className="space-y-1 mt-2 text-[11px] font-semibold text-slate-500">
            {[
              { label: "Population", val: populationVal, icon: Bot },
              { label: "Area", val: areaVal, icon: Map },
              { label: "Urbanization", val: urbanizationVal, icon: Layers },
              { label: "Road Density", val: roadDensityVal, icon: Target },
              { label: "Existing Stations", val: existingStationsVal, icon: Zap },
              { label: "Fast Chargers", val: fastChargersVal, icon: Zap }
            ].map((item, i) => {
              const Icon = item.icon;
              return (
                <div key={i} className="flex justify-between items-center py-0.5">
                  <div className="flex items-center gap-1.5">
                    <Icon className="w-3 h-3 text-slate-400" />
                    <span>{item.label}</span>
                  </div>
                  <span className="font-bold text-slate-800">{item.val}</span>
                </div>
              );
            })}
          </div>
        </div>

        {/* EV Infrastructure & Demand (span 5) */}
        <div className="lg:col-span-5 bg-white rounded-2xl border border-slate-100 shadow-sm p-3.5 py-3 flex flex-col justify-between h-full">
          <div className="flex items-center justify-between pb-1.5 border-b border-slate-50">
            <h4 className="text-[11px] font-bold text-slate-900 uppercase tracking-wider">EV Infrastructure &amp; Demand</h4>
            <Zap className="w-3.5 h-3.5 text-emerald-700 bg-emerald-50 rounded p-0.5" />
          </div>
          
          <div className="space-y-1.5 mt-2 text-[11px] font-semibold text-slate-500">
            <div className="flex justify-between items-center py-0.2">
              <span className="flex items-center gap-1.5"><MapPin className="w-3 h-3 text-slate-400" />Current EV Demand (Monthly)</span>
              <span className="font-bold text-slate-800">{currentDemandVal} GWh</span>
            </div>
            <div className="flex justify-between items-center py-0.2">
              <span className="flex items-center gap-1.5"><TrendingUp className="w-3 h-3 text-slate-400" />Predicted Demand (FY2025)</span>
              <span className="font-bold text-slate-800">{predictedDemandVal} GWh</span>
            </div>
            <div className="flex justify-between items-center py-0.2">
              <span className="flex items-center gap-1.5"><Activity className="w-3 h-3 text-slate-400" />Growth Rate (YoY)</span>
              <span className="font-bold text-emerald-700">{growthRateVal} ↑</span>
            </div>
            <div className="flex justify-between items-center py-0.2">
              <span className="flex items-center gap-1.5"><Zap className="w-3 h-3 text-slate-400" />Charging Capacity</span>
              <span className="font-bold text-slate-800">{chargingCapacityVal} GWh</span>
            </div>
            <div className="flex justify-between items-center py-0.2">
              <span className="flex items-center gap-1.5"><AlertTriangle className="w-3 h-3 text-slate-400" />Capacity Gap</span>
              <span className="font-bold text-orange-600">{capacityGapVal} GWh</span>
            </div>
            
            {/* Utilization Rate Progress bar */}
            <div className="flex justify-between items-center pt-1 border-t border-slate-50">
              <span className="flex items-center gap-1.5"><Clock className="w-3 h-3 text-slate-400" />Utilization Rate</span>
              <div className="flex items-center gap-2.5 w-32">
                <div className="flex-grow h-1.5 bg-slate-50 border border-slate-100 rounded-full overflow-hidden">
                  <div className="h-full bg-emerald-700 rounded-full" style={{ width: `${utilizationRateVal}%` }} />
                </div>
                <span className="font-bold text-slate-800 w-6 text-right text-[10px]">{utilizationRateVal}%</span>
              </div>
            </div>
          </div>
        </div>

        {/* District Risk Score (span 3) */}
        <div className="lg:col-span-3 bg-white rounded-2xl border border-slate-100 shadow-sm p-3.5 py-3 flex flex-col justify-between h-full">
          <div className="flex items-center justify-between pb-1.5 border-b border-slate-50">
            <h4 className="text-[11px] font-bold text-slate-900 uppercase tracking-wider">District Risk Score</h4>
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-700 bg-emerald-50 rounded p-0.5" />
          </div>
          
          <div className="my-auto flex flex-col items-center justify-center pt-1">
            <div className="relative w-36 h-18 flex items-end justify-center">
              <svg className="w-full h-full" viewBox="0 0 100 50">
                <defs>
                  <linearGradient id="riskGradient" x1="0" y1="0" x2="1" y2="0">
                    <stop offset="0%" stopColor="#22c55e" />
                    <stop offset="50%" stopColor="#eab308" />
                    <stop offset="100%" stopColor="#ef4444" />
                  </linearGradient>
                </defs>
                <path
                  d="M 10 50 A 40 40 0 0 1 90 50"
                  fill="none"
                  stroke="#f8fafc"
                  strokeWidth="8"
                  strokeLinecap="round"
                />
                <path
                  d="M 10 50 A 40 40 0 0 1 90 50"
                  fill="none"
                  stroke="url(#riskGradient)"
                  strokeWidth="8"
                  strokeLinecap="round"
                  strokeDasharray="125.6"
                  strokeDashoffset={125.6 * (1 - riskScoreVal / 100)}
                />
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-end pb-0.5">
                <span className="text-xl font-extrabold text-slate-900 tracking-tight">{riskScoreVal}<span className="text-[9px] font-normal text-slate-400">/100</span></span>
                <span className={`text-[8px] font-bold mt-0.5 uppercase tracking-wide ${riskScoreVal >= 75 ? 'text-red-500' : riskScoreVal >= 50 ? 'text-orange-500' : 'text-emerald-700'}`}>
                  {riskLevelVal}
                </span>
              </div>
            </div>
          </div>
          <p className="text-[9.5px] text-slate-400 font-semibold text-center mt-2 leading-tight">
            High demand pressure and infrastructure gap indicate urgent attention.
          </p>
        </div>
      </div>

      {/* Bottom Row: Map and AI Recommendations */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 flex-1 min-h-0">
        {/* Left: Map & Infrastructure Overview (span 7) */}
        <div className="lg:col-span-7 bg-white rounded-2xl border border-slate-100 shadow-sm p-4 flex flex-col h-full min-h-0">
          <div className="flex justify-between items-center flex-shrink-0 pb-1.5">
            <div>
              <h4 className="text-xs font-bold text-slate-900 leading-tight">District Priority Heatmap</h4>
              <p className="text-[10px] text-slate-400 mt-0.5 font-medium leading-none">AI-Scored priority levels across Telangana</p>
            </div>
            <button className="flex items-center gap-1 px-2.5 py-1 bg-white border border-slate-200 text-slate-700 hover:bg-slate-50 transition-colors rounded-lg text-[10px] font-bold shadow-sm cursor-pointer">
              <Download className="w-3.5 h-3.5 text-slate-400" />
              <span>Export Map</span>
            </button>
          </div>
          
          <div className="flex-1 bg-slate-50 border border-slate-100 rounded-2xl overflow-hidden relative my-2 min-h-0">
            <MapContainer 
              center={[17.9784, 79.5941]} 
              zoom={7.2} 
              style={{ height: '100%', width: '100%' }}
              zoomControl={true}
            >
              <TileLayer
                url="https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png"
              />
              
              {geojsonData ? (
                <GeoJSON 
                  key={selectedDistrict + "_geojson"}
                  data={geojsonData} 
                  style={styleDistrictFeature} 
                  onEachFeature={onEachDistrictFeature} 
                />
              ) : (
                districtsList.map((d) => (
                  <CircleMarker
                    key={d.name}
                    center={d.coordinates || [17, 78]}
                    radius={d.name === selectedDistrict ? 22 : 14}
                    fillColor={getPriorityColor(d.priorityLevel)}
                    color={d.name === selectedDistrict ? '#ffffff' : getPriorityColor(d.priorityLevel)}
                    weight={d.name === selectedDistrict ? 3.5 : 1}
                    opacity={0.85}
                    fillOpacity={0.65}
                    eventHandlers={{
                      click: () => {
                        setSelectedDistrict(d.name);
                      },
                    }}
                  />
                ))
              )}

              <ChangeView center={mapCenter} />
            </MapContainer>

            {/* Legend Overlay */}
            <div className="absolute bottom-3 left-3 bg-white/95 backdrop-blur-sm border border-slate-100 rounded-xl p-2.5 text-[9px] font-semibold text-slate-600 shadow-md z-[999] flex flex-col gap-2 min-w-[90px]">
              <div className="flex items-center gap-2">
                <span className="w-2.5 h-2.5 bg-[#ef4444] rounded-full inline-block" />
                <span>Critical</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="w-2.5 h-2.5 bg-[#f97316] rounded-full inline-block" />
                <span>High</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="w-2.5 h-2.5 bg-[#fbbf24] rounded-full inline-block" />
                <span>Medium</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="w-2.5 h-2.5 bg-[#10b981] rounded-full inline-block" />
                <span>Low</span>
              </div>
            </div>
          </div>

          <p className="text-[9.5px] text-slate-400 font-semibold flex items-center gap-1 flex-shrink-0">
            <ShieldCheck className="w-3.5 h-3.5 text-slate-400" />
            <span>Click on any district on the map to inspect its information, risk score, and demand insights.</span>
          </p>
        </div>

        {/* Right: AI Recommendations (span 5) */}
        <div className="lg:col-span-5 bg-white rounded-2xl border border-slate-100 shadow-sm p-4 flex flex-col h-full min-h-0 justify-between">
          <div className="flex-shrink-0">
            <h4 className="text-xs font-bold text-slate-900 leading-tight">AI Recommendations</h4>
            <p className="text-[10px] text-slate-400 mt-0.5 font-medium leading-none">Priority actions for {activeData.name}</p>
          </div>
          
          {/* Recommendations Scrollable List */}
          <div className="flex-1 overflow-y-auto space-y-2 my-2.5 pr-1 min-h-0">
            {(recommendation?.recommendations || []).map((rec, i) => (
              <div key={i} className="bg-slate-50 border border-slate-100 hover:border-emerald-100 rounded-xl p-2.5 flex justify-between items-center transition-all group">
                <div className="flex gap-2.5 items-center min-w-0">
                  <div className="p-1.5 rounded-lg bg-emerald-50 text-emerald-700 flex-shrink-0 group-hover:bg-emerald-100/70">
                    <Zap className="w-3.5 h-3.5" />
                  </div>
                  <div className="min-w-0">
                    <p className="text-[11px] font-bold text-slate-800 leading-tight">{rec.title}</p>
                    <p className="text-[9.5px] text-slate-400 mt-0.5 leading-normal">{rec.description}</p>
                  </div>
                </div>
                <span className={`text-[8px] font-bold uppercase tracking-wider px-1.5 py-0.5 rounded flex-shrink-0 ml-2 ${rec.priority === 'High' ? 'text-emerald-800 bg-emerald-50' : 'text-orange-600 bg-orange-50'}`}>
                  {rec.priority} Priority
                </span>
              </div>
            ))}
            {(!recommendation?.recommendations || recommendation.recommendations.length === 0) && (
              <div className="text-center text-slate-400 text-xs py-4">No specific recommendations at this time.</div>
            )}
          </div>

          {/* Additional Info row */}
          <div className="bg-emerald-50 border border-emerald-100 rounded-xl p-3 flex flex-col justify-between gap-2.5 flex-shrink-0">
            <div className="flex justify-between items-center text-xs">
              <div>
                <p className="text-[8.5px] font-bold text-slate-400 uppercase tracking-wider leading-none">Estimated Additional Investment</p>
                <p className="text-base font-black text-emerald-800 mt-1.5 leading-none">₹ {recommendation?.investmentRequired || '0'} Cr</p>
              </div>
              <div className="text-right">
                <p className="text-[8.5px] font-bold text-slate-400 uppercase tracking-wider leading-none">Recommended Stations</p>
                <p className="text-base font-black text-emerald-800 mt-1.5 leading-none">{recommendation?.recommendedStations || 0}</p>
              </div>
            </div>
            
            <p className="text-[9.5px] text-emerald-800 font-bold border-t border-emerald-100/50 pt-2 text-center">
              Potential to meet {recommendation?.coveragePotential || 90}% of future demand by FY2026
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
