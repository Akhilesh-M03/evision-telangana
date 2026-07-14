import React from 'react';
import { 
  MapPin, 
  Zap, 
  Activity, 
  AlertTriangle,
  Sparkles,
  Bot
} from 'lucide-react';
import { MapContainer, TileLayer, CircleMarker, GeoJSON } from 'react-leaflet';
import { 
  ResponsiveContainer, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  AreaChart,
  Area
} from 'recharts';
import { useDashboardOverview, useDashboardTrends } from '../../hooks/useDashboard';
import { useDistricts } from '../../hooks/useDistricts';
import { getPriorityColor } from '../../utils/colors';
import { usePriorityScores } from '../../hooks/useRecommendations';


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

export function DashboardTab({ selectedDistrict, setSelectedDistrict, geojsonData, setDbTab }) {
  const { data: overviewData, isLoading: isOverviewLoading, isError: isOverviewError } = useDashboardOverview();
  const { data: trendsData, isLoading: isTrendsLoading } = useDashboardTrends();
  const { data: districtsData, isLoading: isDistrictsLoading } = useDistricts(1, 100);
  const { data: priorityScores, isLoading: isPriorityLoading } = usePriorityScores();

  if (isOverviewLoading || isDistrictsLoading || isPriorityLoading) {
    return (
      <div className="flex flex-col gap-4 h-full min-h-[500px] animate-pulse">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {[1, 2, 3, 4].map(i => (
            <div key={i} className="bg-white rounded-2xl border border-slate-100 shadow-sm p-4 h-24"></div>
          ))}
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 flex-1">
          <div className="bg-white rounded-2xl border border-slate-100 shadow-sm h-[350px]"></div>
          <div className="flex flex-col gap-4">
            <div className="bg-white rounded-2xl border border-slate-100 shadow-sm flex-1"></div>
            <div className="bg-white rounded-2xl border border-slate-100 shadow-sm h-[180px]"></div>
          </div>
        </div>
      </div>
    );
  }

  if (isOverviewError) {
    return (
      <div className="flex items-center justify-center h-full">
        <div className="bg-red-50 text-red-600 p-4 rounded-xl flex items-center gap-2">
          <AlertTriangle className="w-5 h-5" />
          <p className="font-semibold">Failed to load dashboard data. Backend might be unavailable.</p>
        </div>
      </div>
    );
  }

  // Fallback to overviewData or empty defaults
  const kpis = overviewData?.kpis || { totalDistricts: 33, totalStations: 0, predictedDemandGWh: 0, highPriorityCount: 0 };
  const districtsList = districtsData?.districts || [];
  
  // Find active district from backend data
  const activeData = districtsList.find(d => d.name === selectedDistrict) || districtsList[0] || {};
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
    <div className="flex flex-col gap-4 h-full min-h-[500px]">
      {/* KPI Cards Row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          {
            title: "Total Districts",
            value: kpis.totalDistricts,
            icon: MapPin,
            iconBg: "bg-emerald-50",
            iconColor: "text-emerald-700",
            borderClass: "border-emerald-100",
          },
          {
            title: "Charging Stations",
            value: kpis.totalStations,
            icon: Zap,
            iconBg: "bg-amber-50",
            iconColor: "text-amber-600",
            borderClass: "border-amber-100",
          },
          {
            title: "Predicted Demand",
            value: `${kpis.predictedDemandGWh} GWh`,
            icon: Activity,
            iconBg: "bg-purple-50",
            iconColor: "text-purple-600",
            borderClass: "border-purple-100",
          },
          {
            title: "High Priority Districts",
            value: kpis.highPriorityCount,
            icon: AlertTriangle,
            iconBg: "bg-red-50",
            iconColor: "text-red-600",
            borderClass: "border-red-100",
          },
        ].map((card, i) => {
          const Icon = card.icon;
          return (
            <div
              key={i}
              className={`bg-white rounded-2xl border ${card.borderClass} shadow-sm p-4 relative overflow-hidden transition-all duration-200`}
            >
              <div className="flex items-start justify-between mb-2">
                <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                  {card.title}
                </p>
                <div className={`p-1.5 rounded-xl ${card.iconBg}`}>
                  <Icon className={`w-4 h-4 ${card.iconColor}`} />
                </div>
              </div>
              <p className="text-2xl font-bold text-slate-950 tracking-tight">
                {card.value}
              </p>
            </div>
          );
        })}
      </div>

      {/* Main row: map left, forecast + AI insights right */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 flex-1">
        {/* Leaflet map styled as heatmap */}
        <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden flex flex-col min-h-[350px]">
          <div className="flex items-center justify-between px-5 py-3 border-b border-slate-100 flex-shrink-0">
            <div>
              <h2 className="text-sm font-semibold text-slate-900">District Priority Heatmap</h2>
              <p className="text-xs text-slate-400 mt-0.5">Telangana · {kpis.totalDistricts} Districts · Interactive Leaflet Map</p>
            </div>
          </div>
          <div className="relative flex-1 bg-slate-50 min-h-[300px]">
            <MapContainer 
              center={[17.9784, 79.5941]} 
              zoom={7.2} 
              style={{ height: '100%', width: '100%' }}
              zoomControl={true}
            >
              <TileLayer
                attribution='&copy; OpenStreetMap contributors &copy; CARTO'
                url="https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png"
              />
              
              {geojsonData ? (
                <GeoJSON 
                  key={selectedDistrict + "_geojson_dash"}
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
                      fillColor={getPriorityColor(((priorityScores || []).find(p => p.district === d.name)?.priorityLevel?.toLowerCase() || 'low'))}
                      color={d.name === selectedDistrict ? '#ffffff' : getPriorityColor(((priorityScores || []).find(p => p.district === d.name)?.priorityLevel?.toLowerCase() || 'low'))}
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
            <div className="absolute bottom-3 left-3 bg-white/95 backdrop-blur-sm border border-slate-100 rounded-xl p-2.5 text-[9px] font-semibold text-slate-655 shadow-md z-[999] flex flex-col gap-2 min-w-[90px]">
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
        </div>

        {/* Right column: demand forecast top, AI insights bottom */}
        <div className="flex flex-col gap-4">
          {/* AreaChart demand forecast trend */}
          <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-5 flex flex-col flex-1 min-h-[220px]">
            <div className="flex items-center justify-between mb-4 flex-shrink-0">
              <div>
                <h2 className="text-sm font-semibold text-slate-900">Demand Forecast Trend ({selectedDistrict})</h2>
                <p className="text-xs text-slate-400 mt-0.5">Actual vs AI-predicted · GWh</p>
              </div>
              <div className="flex items-center gap-4">
                <div className="flex items-center gap-1.5">
                  <span className="w-4 h-0.5 bg-emerald-700 rounded-full inline-block" />
                  <span className="text-xs text-slate-500 font-medium">Actual</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <span className="w-4 h-0.5 border-t-2 border-dashed border-[#064e3b] inline-block" />
                  <span className="text-xs text-slate-500 font-medium">Forecast</span>
                </div>
              </div>
            </div>
            <div className="flex-1 min-h-[140px]">
              {isTrendsLoading ? (
                <div className="w-full h-full bg-slate-50 animate-pulse rounded-xl"></div>
              ) : (
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={trendsData?.trends || []} margin={{ top: 4, right: 4, bottom: 0, left: -22 }}>
                    <defs>
                      <linearGradient id="gradActual" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%"  stopColor="#047857" stopOpacity={0.18} />
                        <stop offset="95%" stopColor="#047857" stopOpacity={0} />
                      </linearGradient>
                      <linearGradient id="gradForecast" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%"  stopColor="#064e3b" stopOpacity={0.1} />
                        <stop offset="95%" stopColor="#064e3b" stopOpacity={0} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="#F1F5F9" vertical={false} />
                    <XAxis
                      dataKey="month"
                      tick={{ fontSize: 10, fill: "#94A3B8", fontFamily: "Inter" }}
                      axisLine={false}
                      tickLine={false}
                    />
                    <YAxis
                      tick={{ fontSize: 10, fill: "#94A3B8", fontFamily: "Inter" }}
                      axisLine={false}
                      tickLine={false}
                      domain={['auto', 'auto']}
                    />
                    <Tooltip content={({ active, payload, label }) => {
                      if (!active || !payload?.length) return null;
                      return (
                        <div className="bg-white border border-slate-200 rounded-xl shadow-lg p-3 text-xs">
                          <p className="font-bold text-slate-700 mb-2">{label}</p>
                          {payload.map((p, i) => (
                            p.value != null && (
                              <div key={i} className="flex items-center gap-2 mb-1 last:mb-0">
                                <span className="w-2 h-2 rounded-full flex-shrink-0" style={{ background: p.color }} />
                                <span className="text-slate-500">{p.name}:</span>
                                <span className="font-bold text-slate-900">{p.value} GWh</span>
                              </div>
                            )
                          ))}
                        </div>
                      );
                    }} />
                    <Area
                      type="monotone"
                      dataKey="actual"
                      stroke="#047857"
                      strokeWidth={2.5}
                      fill="url(#gradActual)"
                      name="Actual"
                      dot={false}
                        activeDot={{ r: 4, fill: "#047857", strokeWidth: 0 }}
                    />
                    <Area
                      type="monotone"
                      dataKey="forecast"
                      stroke="#064e3b"
                      strokeWidth={2}
                      strokeDasharray="5 4"
                      fill="url(#gradForecast)"
                      name="Forecast"
                      dot={false}
                      activeDot={{ r: 4, fill: "#064e3b", strokeWidth: 0 }}
                    />
                  </AreaChart>
                </ResponsiveContainer>
              )}
            </div>
          </div>

          {/* AI Insights Card */}
          <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-4 flex flex-col h-[180px] flex-shrink-0 justify-between">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-emerald-600 to-teal-500 flex items-center justify-center flex-shrink-0 shadow-sm">
                <Sparkles className="w-4 h-4 text-white" />
              </div>
              <div>
                <p className="text-sm font-semibold text-slate-900 leading-tight">AI Insights</p>
                <p className="text-[11px] text-slate-400 leading-tight">Statewide Analysis Summary</p>
              </div>
              <button
                onClick={() => setDbTab('assistant')}
                className="ml-auto px-2.5 py-1.5 text-xs font-semibold text-emerald-800 bg-emerald-50 rounded-xl hover:bg-emerald-100 transition-colors flex items-center gap-1.5 whitespace-nowrap"
              >
                <Bot className="w-3.5 h-3.5" />
                Open Assistant
              </button>
            </div>
            <div className="border-t border-slate-100 pt-3 flex-1 flex flex-col justify-between">
              <p className="text-xs text-slate-600 leading-relaxed">
                <span className="font-semibold text-slate-900">{overviewData?.aiInsights?.summary || 'Hyderabad, Rangareddy & Medchal-Malkajgiri'}</span> are flagged as Critical zones. Priority scored at {((priorityScores || []).find(p => p.district === selectedDistrict)?.priorityScore) || 'N/A'}/10 for {selectedDistrict}. Strong demand correlates with urbanization.
              </p>
              <div className="grid grid-cols-3 gap-2 mt-2">
                {[
                  { label: "High Risk Zones", val: overviewData?.aiInsights?.highRiskCount || "10 districts", color: "text-red-600", bg: "bg-red-50" },
                  { label: "State Capacity", val: overviewData?.aiInsights?.stateCapacity || "412 stations", color: "text-amber-700", bg: "bg-amber-50" },
                  { label: "ML Projects", val: overviewData?.aiInsights?.mlProjects || "Demand up 2.4x", color: "text-emerald-700", bg: "bg-emerald-50" },
                ].map((insight, i) => (
                  <div key={i} className={`rounded-xl px-2 py-1.5 text-center ${insight.bg}`}>
                    <p className="text-[9px] text-slate-500 mb-0.5 leading-none">{insight.label}</p>
                    <p className={`text-xs font-bold ${insight.color}`}>{insight.val}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
