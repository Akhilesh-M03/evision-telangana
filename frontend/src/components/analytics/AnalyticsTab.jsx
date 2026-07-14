import React from 'react';
import { 
  Zap, 
  Layers, 
  Activity, 
  Target, 
  AlertTriangle, 
  Calendar, 
  ChevronDown, 
  Search, 
  Download,
  TrendingUp
} from 'lucide-react';
import { 
  ResponsiveContainer, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  BarChart, 
  Bar, 
  PieChart, 
  Pie, 
  Cell 
} from 'recharts';
import { useAnalyticsStatistics, useAnalyticsTrends } from '../../hooks/useAnalytics';

export function AnalyticsTab({ selectedDistrict }) {
  const { data: statsData, isLoading: isStatsLoading, isError: isStatsError } = useAnalyticsStatistics();
  const { data: trendsData, isLoading: isTrendsLoading } = useAnalyticsTrends();

  if (isStatsLoading || isTrendsLoading) {
    return (
      <div className="space-y-6 animate-pulse h-full min-h-[500px]">
        <div className="flex flex-col xl:flex-row xl:items-center justify-between pb-4 border-b border-slate-100 gap-4">
          <div className="w-48 h-6 bg-slate-200 rounded"></div>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
          {[1, 2, 3, 4, 5].map(i => (
            <div key={i} className="bg-white rounded-2xl border border-slate-100 shadow-sm h-[120px]"></div>
          ))}
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 bg-white rounded-2xl border border-slate-100 shadow-sm h-[400px]"></div>
          <div className="bg-white rounded-2xl border border-slate-100 shadow-sm h-[400px]"></div>
        </div>
      </div>
    );
  }

  if (isStatsError) {
    return (
      <div className="flex items-center justify-center h-full">
        <div className="bg-red-50 text-red-600 p-4 rounded-xl flex items-center gap-2">
          <AlertTriangle className="w-5 h-5" />
          <p className="font-semibold">Failed to load analytics data. Backend might be unavailable.</p>
        </div>
      </div>
    );
  }

  const stats = statsData?.statistics || {};
  const recommendedDistricts = statsData?.recommendedDistricts || [];
  const topDistrictsBarData = statsData?.topDistrictsBarData || [];
  const distributionData = statsData?.distributionData || [];
  const demandDrivers = statsData?.demandDrivers || [];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col xl:flex-row xl:items-center justify-between pb-4 border-b border-slate-100 gap-4">
        <div>
          <h2 className="text-xl font-bold text-slate-900 leading-tight">Analytics</h2>
          <p className="text-xs text-slate-400 mt-1 font-medium">In-depth insights and data analytics for EV infrastructure planning</p>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-2 px-3 py-2 bg-white border border-slate-200 rounded-xl shadow-sm text-xs font-semibold text-slate-700">
            <Calendar className="w-3.5 h-3.5 text-slate-400" />
            <span>Jan 2024 - Dec 2026</span>
            <ChevronDown className="w-3.5 h-3.5 text-slate-400 ml-1" />
          </div>
          <div className="flex items-center gap-2 px-3 py-2 bg-white border border-slate-200 rounded-xl shadow-sm text-xs font-semibold text-slate-700 cursor-pointer">
            <Search className="w-3.5 h-3.5 text-slate-400" />
            <span>Filters</span>
          </div>
          <button className="flex items-center gap-2 px-3 py-2 bg-emerald-50 text-emerald-800 rounded-xl hover:bg-emerald-100 transition-colors text-xs font-semibold shadow-sm cursor-pointer border-0">
            <Download className="w-3.5 h-3.5" />
            <span>Export Report</span>
          </button>
        </div>
      </div>

      {/* KPI Cards Row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
        {/* Card 1: Total EV Demand */}
        <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-4 flex flex-col justify-between min-h-[120px]">
          <div className="flex items-start justify-between">
            <div className="p-2 rounded-xl bg-emerald-50 text-emerald-700">
              <Zap className="w-4 h-4" />
            </div>
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider text-right">Total EV Demand (2026)</span>
          </div>
          <div className="flex justify-between items-end mt-4">
            <div>
              <p className="text-xl font-extrabold text-slate-900 tracking-tight">{stats.totalEVDemand || "0.00"} GWh</p>
              <p className="text-[10px] text-emerald-700 font-bold mt-1">{stats.demandGrowth || "+0%"} vs 2025 ↑</p>
            </div>
          </div>
        </div>

        {/* Card 2: Total Charging Stations */}
        <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-4 flex flex-col justify-between min-h-[120px]">
          <div className="flex items-start justify-between">
            <div className="p-2 rounded-xl bg-emerald-50 text-emerald-700">
              <Layers className="w-4 h-4" />
            </div>
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider text-right">Total Charging Stations</span>
          </div>
          <div className="flex justify-between items-end mt-4">
            <div>
              <p className="text-xl font-extrabold text-slate-900 tracking-tight">{stats.totalChargingStations || 0}</p>
              <p className="text-[10px] text-emerald-700 font-bold mt-1">{stats.stationsGrowth || "+0"} this year ↑</p>
            </div>
          </div>
        </div>

        {/* Card 3: Average Utilization Rate */}
        <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-4 flex flex-col justify-between min-h-[120px]">
          <div className="flex items-start justify-between">
            <div className="p-2 rounded-xl bg-emerald-50 text-emerald-700">
              <Activity className="w-4 h-4" />
            </div>
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider text-right">Avg Utilization Rate</span>
          </div>
          <div className="flex justify-between items-end mt-4">
            <div>
              <p className="text-xl font-extrabold text-slate-900 tracking-tight">{stats.avgUtilizationRate || 0}%</p>
              <p className="text-[10px] text-emerald-700 font-bold mt-1">{stats.utilizationGrowth || "+0%"} vs last year ↑</p>
            </div>
          </div>
        </div>

        {/* Card 4: Capacity Gap (2026) */}
        <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-4 flex flex-col justify-between min-h-[120px]">
          <div className="flex items-start justify-between">
            <div className="p-2 rounded-xl bg-orange-50 text-orange-600">
              <Target className="w-4 h-4" />
            </div>
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider text-right">Capacity Gap (2026)</span>
          </div>
          <div className="flex justify-between items-end mt-4">
            <div>
              <p className="text-xl font-extrabold text-slate-900 tracking-tight">{stats.capacityGap || "0.00"} GWh</p>
              <p className="text-[10px] text-orange-600 font-bold mt-1">{stats.capacityGapGrowth || "-0%"} vs 2025 ↓</p>
            </div>
          </div>
        </div>

        {/* Card 5: High Priority Districts */}
        <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-4 flex flex-col justify-between min-h-[120px]">
          <div className="flex items-start justify-between">
            <div className="p-2 rounded-xl bg-red-50 text-red-600">
              <AlertTriangle className="w-4 h-4" />
            </div>
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider text-right">High Priority Districts</span>
          </div>
          <div className="mt-4">
            <p className="text-xl font-extrabold text-slate-900 tracking-tight">{stats.highPriorityCount || 0}</p>
            <div className="flex -space-x-2 mt-1">
              <div className="w-5 h-5 rounded-full bg-red-100 border border-white flex items-center justify-center text-[8px] font-bold text-red-700">HYD</div>
              <div className="w-5 h-5 rounded-full bg-red-100 border border-white flex items-center justify-center text-[8px] font-bold text-red-700">RAN</div>
              <div className="w-5 h-5 rounded-full bg-red-100 border border-white flex items-center justify-center text-[8px] font-bold text-red-700">MED</div>
            </div>
          </div>
        </div>
      </div>

      {/* Main Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* District Demand vs Capacity Gap Chart */}
        <div className="lg:col-span-2 bg-white rounded-2xl border border-slate-100 shadow-sm p-5 flex flex-col">
          <div className="flex items-center justify-between mb-6 flex-shrink-0">
            <div>
              <h3 className="text-sm font-bold text-slate-900">District Demand vs Capacity Gap</h3>
              <p className="text-xs text-slate-400 mt-0.5">Top 10 districts by projected 2026 demand (GWh)</p>
            </div>
            <div className="flex items-center gap-4">
              <div className="flex items-center gap-1.5">
                <span className="w-3 h-3 rounded-full bg-emerald-500 inline-block" />
                <span className="text-xs font-semibold text-slate-500">Projected Demand</span>
              </div>
              <div className="flex items-center gap-1.5">
                <span className="w-3 h-3 rounded-full bg-orange-400 inline-block" />
                <span className="text-xs font-semibold text-slate-500">Capacity Gap</span>
              </div>
            </div>
          </div>
          
          <div className="flex-1 min-h-[300px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={topDistrictsBarData} margin={{ top: 0, right: 0, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis 
                  dataKey="name" 
                  axisLine={false} 
                  tickLine={false} 
                  tick={{ fontSize: 10, fill: '#64748b', fontWeight: 600 }} 
                  dy={10}
                />
                <YAxis 
                  axisLine={false} 
                  tickLine={false} 
                  tick={{ fontSize: 10, fill: '#94a3b8' }} 
                />
                <Tooltip 
                  cursor={{ fill: '#f8fafc' }}
                  content={({ active, payload, label }) => {
                    if (!active || !payload || !payload.length) return null;
                    return (
                      <div className="bg-white border border-slate-200 shadow-lg rounded-xl p-3 text-xs">
                        <p className="font-bold text-slate-900 mb-2 border-b border-slate-100 pb-1">{label}</p>
                        {payload.map((entry, index) => (
                          <div key={index} className="flex justify-between items-center gap-4 py-0.5">
                            <div className="flex items-center gap-1.5">
                              <span className="w-2 h-2 rounded-full" style={{ backgroundColor: entry.color }} />
                              <span className="text-slate-500 font-medium">{entry.name}</span>
                            </div>
                            <span className="font-bold text-slate-800">{entry.value} GWh</span>
                          </div>
                        ))}
                      </div>
                    );
                  }}
                />
                <Bar dataKey="demand" name="Projected Demand" fill="#10b981" radius={[4, 4, 0, 0]} maxBarSize={40} />
                <Bar dataKey="gap" name="Capacity Gap" fill="#fb923c" radius={[4, 4, 0, 0]} maxBarSize={40} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Demand Distribution & Drivers */}
        <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-5 flex flex-col gap-6">
          {/* Pie Chart */}
          <div>
            <h3 className="text-sm font-bold text-slate-900 mb-4">Demand Distribution (2026)</h3>
            <div className="h-[180px] relative">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={distributionData}
                    cx="50%"
                    cy="50%"
                    innerRadius={55}
                    outerRadius={80}
                    paddingAngle={2}
                    dataKey="value"
                    stroke="none"
                  >
                    {distributionData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.fill} />
                    ))}
                  </Pie>
                  <Tooltip 
                    content={({ active, payload }) => {
                      if (!active || !payload || !payload.length) return null;
                      const data = payload[0].payload;
                      return (
                        <div className="bg-white border border-slate-200 shadow-lg rounded-lg p-2 text-xs font-semibold">
                          <span className="text-slate-500">{data.name}: </span>
                          <span className="text-slate-900">{data.value}%</span>
                        </div>
                      );
                    }}
                  />
                </PieChart>
              </ResponsiveContainer>
              <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Top 3</span>
                <span className="text-xl font-black text-emerald-800 leading-none mt-0.5">56%</span>
              </div>
            </div>
          </div>

          {/* Demand Drivers Progress Bars */}
          <div className="flex-1">
            <h3 className="text-sm font-bold text-slate-900 mb-3">Key Demand Drivers</h3>
            <div className="space-y-3">
              {demandDrivers.map((driver, index) => (
                <div key={index}>
                  <div className="flex justify-between items-end mb-1">
                    <span className="text-[10px] font-bold text-slate-600">{driver.name}</span>
                    <span className="text-[10px] font-extrabold text-emerald-700">{driver.value}%</span>
                  </div>
                  <div className="w-full bg-slate-100 rounded-full h-1.5 overflow-hidden">
                    <div 
                      className="bg-emerald-500 h-1.5 rounded-full" 
                      style={{ width: `${driver.value}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
      
      {/* Table: Priority Action Plan */}
      <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-100 flex justify-between items-center">
          <div>
            <h3 className="text-sm font-bold text-slate-900">Priority Action Plan</h3>
            <p className="text-xs text-slate-400 mt-0.5">AI-recommended districts for immediate infrastructure investment</p>
          </div>
          <button className="text-xs font-semibold text-emerald-700 hover:text-emerald-800 transition-colors">View All 33 Districts</button>
        </div>
        
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50/50 border-b border-slate-100">
                <th className="px-5 py-3 text-[10px] font-bold text-slate-400 uppercase tracking-wider">Rank &amp; District</th>
                <th className="px-5 py-3 text-[10px] font-bold text-slate-400 uppercase tracking-wider text-center">Priority</th>
                <th className="px-5 py-3 text-[10px] font-bold text-slate-400 uppercase tracking-wider text-right">Proj. Demand</th>
                <th className="px-5 py-3 text-[10px] font-bold text-slate-400 uppercase tracking-wider text-right">Capacity Gap</th>
                <th className="px-5 py-3 text-[10px] font-bold text-slate-400 uppercase tracking-wider text-right">Est. Growth</th>
                <th className="px-5 py-3 text-[10px] font-bold text-slate-400 uppercase tracking-wider text-right">Required Inv.</th>
                <th className="px-5 py-3 text-[10px] font-bold text-slate-400 uppercase tracking-wider text-right">Proj. ROI</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {recommendedDistricts.map((item, idx) => (
                <tr key={idx} className="hover:bg-slate-50/50 transition-colors">
                  <td className="px-5 py-3">
                    <div className="flex items-center gap-3">
                      <span className={`flex items-center justify-center w-5 h-5 rounded-full text-[10px] font-bold ${
                        idx === 0 ? 'bg-amber-100 text-amber-700' :
                        idx === 1 ? 'bg-slate-200 text-slate-600' :
                        idx === 2 ? 'bg-orange-100 text-orange-700' : 'bg-slate-100 text-slate-500'
                      }`}>
                        {item.rank}
                      </span>
                      <span className="text-xs font-bold text-slate-800">{item.name}</span>
                    </div>
                  </td>
                  <td className="px-5 py-3 text-center">
                    <span className={`inline-flex items-center justify-center px-2 py-0.5 rounded text-[9px] font-bold uppercase tracking-wider ${
                      item.priority === 'critical' ? 'bg-red-50 text-red-700 border border-red-100' :
                      item.priority === 'high' ? 'bg-orange-50 text-orange-700 border border-orange-100' :
                      'bg-amber-50 text-amber-700 border border-amber-100'
                    }`}>
                      {item.priority}
                    </span>
                  </td>
                  <td className="px-5 py-3 text-right text-xs font-bold text-slate-700">{item.demand}</td>
                  <td className="px-5 py-3 text-right text-xs font-bold text-orange-600">{item.gap}</td>
                  <td className="px-5 py-3 text-right text-xs font-bold text-emerald-600">{item.growth}</td>
                  <td className="px-5 py-3 text-right text-xs font-semibold text-slate-600">₹ {item.investment}</td>
                  <td className="px-5 py-3 text-right">
                    <span className="inline-flex items-center gap-1 text-xs font-bold text-emerald-700">
                      {item.roi} <TrendingUp className="w-3 h-3" />
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
