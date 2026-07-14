import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Zap, 
  ArrowRight,
  TrendingUp, 
  Target, 
  Bot, 
  MapPin, 
  Layers, 
  MessageSquare, 
  ArrowLeft, 
  Send, 
  Activity, 
  ShieldCheck,
  Compass,
  LayoutDashboard,
  Map,
  BarChart2,
  ChevronLeft,
  ChevronRight,
  Search,
  AlertTriangle,
  Sparkles,
  Calendar,
  ChevronDown,
  Download,
  Check,
  Clock
} from 'lucide-react';
import { MapContainer, TileLayer, CircleMarker, useMap, GeoJSON } from 'react-leaflet';
import { 
  ResponsiveContainer, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  Legend,
  AreaChart,
  Area,
  Cell,
  PieChart,
  Pie,
  BarChart,
  Bar
} from 'recharts';

import 'leaflet/dist/leaflet.css';
import { EVisionTelanganaLanding } from './components/landing';

import { DashboardTab } from './components/dashboard/DashboardTab';
import { ExplorerTab } from './components/explorer/ExplorerTab';
import { AnalyticsTab } from './components/analytics/AnalyticsTab';
import { PredictionsTab } from './components/predictions/PredictionsTab';
import { useDistricts } from './hooks/useDistricts';


function App() {
  const [view, setView] = useState('landing'); // 'landing' or 'dashboard'
  const [dbTab, setDbTab] = useState('dashboard'); // 'dashboard', 'explorer', 'predictions', 'analytics', 'assistant'
  const [selectedDistrict, setSelectedDistrict] = useState('Hyderabad');
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  
  // Chat state
  const [chatHistory, setChatHistory] = useState([
    {
      sender: 'bot',
      text: "Greeting",
      isGreeting: true
    },
    {
      sender: 'user',
      text: "Which districts should be prioritized for new charging stations?",
      timestamp: "10:24 AM"
    },
    {
      sender: 'bot',
      text: "Based on AI analysis of demand, capacity gap, growth potential, and infrastructure readiness, the top priority districts for new charging stations are:",
      showTable: true,
      subtext: "These districts show high future demand and significant infrastructure gaps. Would you like me to show detailed insights for any of these districts?",
      timestamp: "10:24 AM"
    }
  ]);
  const [chatInput, setChatInput] = useState('');
  const chatEndRef = useRef(null);

  // Auto-scroll chat history
  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [chatHistory]);

  const activeData = districtData[selectedDistrict];

  // Map markers list
  const districtsList = Object.values(districtData);

  const [geojsonData, setGeojsonData] = useState(null);

  useEffect(() => {
    fetch('/telangana.geojson')
      .then(res => res.json())
      .then(data => {
        setGeojsonData(data);
      })
      .catch(err => console.error("Error loading Telangana GeoJSON:", err));
  }, []);


  const styleDistrictFeature = (feature) => {
    const districtName = feature.properties.D_NAME;
    let normalizedName = districtName;
    if (districtName === "Jayashankar") normalizedName = "Jayashankar Bhupalpally";
    else if (districtName === "Yadadri Badrari") normalizedName = "Yadadri Bhuvanagiri";
    else if (districtName === "Komaram Bheem") normalizedName = "Kumuram Bheem Asifabad";
    else if (districtName === "Medchal Malkajgiri") normalizedName = "Medchal-Malkajgiri";
    else if (districtName === "Warangal Urban") normalizedName = "Warangal Hanamkonda";
    else if (districtName === "Warangal Rural") normalizedName = "Warangal";
    
    const dData = districtData[normalizedName] || 
                  Object.values(districtData).find(d => d.name.toLowerCase() === normalizedName.toLowerCase());
    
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
    
    const dData = districtData[normalizedName] || 
                  Object.values(districtData).find(d => d.name.toLowerCase() === normalizedName.toLowerCase());
    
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

  // Generate monthly demand trend data from Jan '25 to Nov '26
  const getForecastTrendData = () => {
    const baseVal = activeData.demand2026 / 35;
    const months = [
      "Jan '25", "Mar '25", "May '25", "Jul '25", "Sep '25", "Nov '25",
      "Jan '26", "Mar '26", "May '26", "Jul '26", "Sep '26", "Nov '26"
    ];
    return months.map((month, idx) => {
      const growthFactor = 0.5 + idx * 0.08;
      const val = baseVal * growthFactor * (0.95 + Math.sin(idx * 0.8) * 0.03);
      let actual = null;
      let forecast = null;
      if (idx <= 4) {
        actual = parseFloat(val.toFixed(2));
        if (idx === 4) {
          forecast = actual;
        }
      } else {
        forecast = parseFloat(val.toFixed(2));
      }
      return { month, actual, forecast };
    });
  };

  // Generate AreaChart data for Dashboard
  const getAreaChartData = () => {
    const factor = activeData.demand2030 / 120.0;
    return DEMAND_DATA.map(d => ({
      ...d,
      actual: d.actual ? parseFloat((d.actual * factor * 10).toFixed(1)) : null,
      forecast: d.forecast ? parseFloat((d.forecast * factor * 10).toFixed(1)) : null,
    }));
  };

  // Chat message submission
  const handleSendChat = (textToSend) => {
    const query = textToSend || chatInput;
    if (!query.trim()) return;

    // Get current formatted time
    const now = new Date();
    const formattedTime = now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

    const newHistory = [...chatHistory, { sender: 'user', text: query, timestamp: formattedTime }];
    setChatHistory(newHistory);
    if (!textToSend) setChatInput('');

    // Simulate smart bot response based on selected district
    setTimeout(() => {
      let botResponse = "";
      let showTable = false;
      let subtext = "";
      const lowerQuery = query.toLowerCase();

      if (lowerQuery.includes('priorit') && lowerQuery.includes('station')) {
        botResponse = "Based on AI analysis of demand, capacity gap, growth potential, and infrastructure readiness, the top priority districts for new charging stations are:";
        showTable = true;
        subtext = "These districts show high future demand and significant infrastructure gaps. Would you like me to show detailed insights for any of these districts?";
      } else if (lowerQuery.includes('hyderabad insights')) {
        botResponse = "Hyderabad is the highest priority district in Telangana with a priority score of 9.6/10. It has over 24,500 active EVs and a projected 2026 demand of 42 GWh. We recommend deploying 45x DC Ultra-Fast (150kW), 105x DC Fast (50kW), and 300x AC Type 2 (22kW) chargers in high-traffic zones like IT corridors and metro stations.";
      } else if (lowerQuery.includes('compare the top 3') || lowerQuery.includes('compare top 3')) {
        botResponse = "Comparing the top 3 priority districts:\n\n1. Hyderabad: Priority 9.6/10, EV Count: 24,500, 2026 Demand: 42 GWh, Recommended Stations: 450.\n2. Rangareddy: Priority 9.1/10, EV Count: 18,200, 2026 Demand: 36 GWh, Recommended Stations: 330.\n3. Medchal-Malkajgiri: Priority 8.8/10, EV Count: 12,800, 2026 Demand: 25 GWh, Recommended Stations: 230.\n\nAll three districts show critical capacity gaps and require immediate grid reinforcements and fast-charging deployments.";
      } else if (lowerQuery.includes('why is rangareddy critical')) {
        botResponse = "Rangareddy is classified as critical priority (score: 9.1/10) because of its massive EV adoption growth (currently 18,200 EVs) combined with its strategic location wrapping around Hyderabad. It contains major highway arterial routes like the Outer Ring Road (ORR) and transit plazas, where high-power fast charging is essential to support commuter and logistics traffic.";
      } else if (lowerQuery.includes('highest demand')) {
        botResponse = "According to our demand models, the districts with the highest projected EV demand in 2026 are Hyderabad (42 GWh), Rangareddy (36 GWh), and Medchal-Malkajgiri (25 GWh). Together, these three districts account for over 60% of the state's total charging demand.";
      } else if (lowerQuery.includes('capacity gap')) {
        botResponse = "The districts with the highest grid capacity gaps are Hyderabad (0.18 GWh shortage), Rangareddy (0.12 GWh shortage), and Medchal-Malkajgiri (0.08 GWh shortage). We recommend reinforcing substation grids in these areas before Q3 2025 to avoid peak load overruns.";
      } else if (lowerQuery.includes('low coverage') || lowerQuery.includes('areas have low coverage')) {
        botResponse = "Low coverage zones are primarily rural and peripheral districts such as Adilabad, Komaram Bheem, and Narayanpet. Although their current EV demand is low, establishing basic AC charging corridors is recommended to support inter-district travel connectivity.";
      } else if (lowerQuery.includes('priority') || lowerQuery.includes('score')) {
        botResponse = `The priority score for ${selectedDistrict} is currently ${activeData.priorityScore}/10. ${activeData.details} Its feasibility score is ${activeData.feasibility}.`;
      } else if (lowerQuery.includes('forecast') || lowerQuery.includes('future') || lowerQuery.includes('demand') || lowerQuery.includes('2030')) {
        botResponse = `Based on our machine learning models, EV charging demand in ${selectedDistrict} is projected to grow from ${activeData.demand2026} MWh in 2026 to ${activeData.demand2030} MWh by 2030. This represents a significant upward trend that warrants rapid infrastructure deployment.`;
      } else if (lowerQuery.includes('recommend') || lowerQuery.includes('place') || lowerQuery.includes('charger') || lowerQuery.includes('station')) {
        const recDetails = activeData.recs.map(r => `${r.count}x ${r.type} near ${r.area}`).join(', ');
        botResponse = `For ${selectedDistrict}, we recommend installing: ${recDetails}. Feasibility score is estimated at ${activeData.feasibility} based on grid capacity and road network metrics.`;
      } else {
        botResponse = `${selectedDistrict} currently has around ${activeData.evCount.toLocaleString()} active EVs. Our models recommend prioritizing ${activeData.recs[0]?.type || 'charging facilities'} in high-density sectors. Let me know if you would like details on priority scores, feasibility, or charging recommendations!`;
      }

      setChatHistory(prev => [...prev, { sender: 'bot', text: botResponse, timestamp: formattedTime, showTable, subtext }]);
    }, 600);
  };

  // Helper to color markers based on priority score
  const getPriorityColor = (level) => {
    switch (level) {
      case 'critical': return '#ef4444'; // Red
      case 'high': return '#f97316';     // Orange
      case 'medium': return '#fbbf24';   // Yellow
      case 'low': return '#10b981';      // Green
      default: return '#15803d';
    }
  };

  // Sidebar navigation items
  const NAV_ITEMS = [
    { id: 'dashboard', icon: LayoutDashboard, label: "Dashboard" },
    { id: 'explorer', icon: Map, label: "District Explorer" },
    { id: 'predictions', icon: TrendingUp, label: "Predictions" },
    { id: 'analytics', icon: BarChart2, label: "Analytics" },
    { id: 'assistant', icon: Bot, label: "AI Assistant" },
  ];

  return (
    <AnimatePresence mode="wait">
      {view === 'landing' ? (
        <motion.div
          key="landing"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.5 }}
        >
          <EVisionTelanganaLanding onExploreDashboard={() => setView('dashboard')} />
        </motion.div>
      ) : (
        <motion.div
          key="dashboard"
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -15 }}
          transition={{ duration: 0.4 }}
          className="flex h-screen bg-slate-50 overflow-hidden"
          style={{ fontFamily: "'Inter', system-ui, sans-serif" }}
        >
          {/* Dashboard Sidebar */}
          <aside
            className="flex-shrink-0 bg-white border-r border-slate-100 flex flex-col transition-all duration-300 ease-in-out py-4 px-3"
            style={{ width: sidebarCollapsed ? 76 : 260 }}
          >
            {/* Logo */}
            <div className="h-16 flex items-center px-2 gap-3 overflow-hidden mb-6 border-b border-slate-100 pb-4">
              <div className="w-9 h-9 rounded-xl bg-emerald-700 flex items-center justify-center flex-shrink-0 shadow-sm">
                <Zap className="w-5 h-5 text-white" />
              </div>
              {!sidebarCollapsed && (
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-bold text-slate-900 leading-tight">EVision</p>
                  <p className="text-xs text-emerald-700 font-semibold leading-tight mt-0.5">Telangana</p>
                </div>
              )}
              <button
                onClick={() => setSidebarCollapsed(!sidebarCollapsed)}
                className={`p-1.5 rounded-lg hover:bg-slate-100 text-slate-400 hover:text-slate-600 transition-colors flex-shrink-0 ${sidebarCollapsed ? "mx-auto" : ""}`}
              >
                {sidebarCollapsed ? <ChevronRight className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />}
              </button>
            </div>

            {/* Nav */}
            <nav className="flex-1 space-y-1 overflow-hidden">
              {NAV_ITEMS.map((item) => {
                const Icon = item.icon;
                const active = dbTab === item.id;
                return (
                  <button
                    key={item.id}
                    onClick={() => setDbTab(item.id)}
                    title={sidebarCollapsed ? item.label : undefined}
                    className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all group whitespace-nowrap overflow-hidden ${
                      active
                        ? "bg-emerald-50 text-emerald-800"
                        : "text-slate-500 hover:bg-slate-50 hover:text-slate-800"
                    } ${sidebarCollapsed ? "justify-center" : ""}`}
                  >
                    <Icon
                      className={`w-4 h-4 flex-shrink-0 ${
                        active ? "text-emerald-700" : "text-slate-400 group-hover:text-slate-600"
                      }`}
                    />
                    {!sidebarCollapsed && <span className="truncate">{item.label}</span>}
                    {!sidebarCollapsed && active && (
                      <span className="ml-auto w-1.5 h-1.5 rounded-full bg-emerald-700 flex-shrink-0" />
                    )}
                  </button>
                );
              })}
            </nav>

            {/* Sidebar Footer */}
            <div className="pt-4 border-t border-slate-100">
              <button
                onClick={() => setView('landing')}
                className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium text-slate-500 hover:bg-emerald-50 hover:text-emerald-700 transition-all group ${
                  sidebarCollapsed ? "justify-center" : ""
                }`}
                title={sidebarCollapsed ? "Back to Landing Page" : undefined}
              >
                <ArrowLeft className="w-4 h-4 flex-shrink-0 text-slate-400 group-hover:text-emerald-700 transition-colors" />
                {!sidebarCollapsed && <span className="truncate font-semibold">Back to Landing</span>}
              </button>
            </div>
          </aside>

          {/* Main Window */}
          <div className="flex-1 flex flex-col min-w-0">
            {/* TopBar */}
            <header className="h-16 bg-white border-b border-slate-100 flex items-center px-6 gap-4 flex-shrink-0 justify-between">
              <div>
                <h1 className="text-base font-bold text-slate-900 leading-tight">
                  {NAV_ITEMS.find(n => n.id === dbTab)?.label || "Dashboard"}
                </h1>
                <p className="text-xs text-slate-400 leading-tight mt-0.5">
                  Telangana EV Infrastructure Planning
                </p>
              </div>

              {/* Centered wide search */}
              <div className="hidden md:flex flex-1 justify-center max-w-lg px-4">
                <div className="relative w-full">
                  <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                  <input
                    placeholder="Search districts, metrics, reports..."
                    className="w-full pl-11 pr-4 py-2 text-sm bg-slate-50 border border-slate-200 rounded-xl outline-none focus:ring-2 focus:ring-emerald-100 focus:border-emerald-700 transition-all placeholder:text-slate-400 text-slate-700"
                  />
                </div>
              </div>

              {/* District Dropdown Selector */}
              <div className="flex items-center gap-3">
                <span className="text-xs font-semibold text-slate-400">Active District:</span>
                                <select
                  value={selectedDistrict}
                  onChange={(e) => setSelectedDistrict(e.target.value)}
                  className="bg-white text-slate-700 border border-slate-200 px-3 py-1.5 rounded-xl text-sm font-semibold outline-none focus:border-emerald-700 cursor-pointer shadow-sm"
                >
                  {districtsList.map(d => d.name).sort().map(d => (
                    <option key={d} value={d}>{d}</option>
                  ))}
                </select>
              </div>
            </header>

            {/* Dashboard Content Area */}
            <main className="flex-1 overflow-y-auto p-5 box-border">
              {dbTab === 'dashboard' && (
      <DashboardTab 
        selectedDistrict={selectedDistrict}
        setSelectedDistrict={setSelectedDistrict}
        geojsonData={geojsonData}
        setDbTab={setDbTab}
      />
    )}
              {dbTab === 'explorer' && (
      <ExplorerTab 
        selectedDistrict={selectedDistrict}
        setSelectedDistrict={setSelectedDistrict}
        geojsonData={geojsonData}
      />
    )}
              {dbTab === 'predictions' && <PredictionsTab selectedDistrict={selectedDistrict} />}

              {dbTab === 'analytics' && (
      <AnalyticsTab 
        selectedDistrict={selectedDistrict}
      />
    )}
              {dbTab === 'assistant' && (
                <div className="space-y-6 flex flex-col h-[calc(100vh-110px)]">
                  {/* Header */}
                  <div className="flex flex-col xl:flex-row xl:items-center justify-between pb-4 border-b border-slate-100 gap-4 flex-shrink-0">
                    <div>
                      <h2 className="text-xl font-bold text-slate-900 leading-tight">AI Assistant</h2>
                      <p className="text-xs text-slate-400 mt-1 font-medium">Your intelligent partner for EV infrastructure insights</p>
                    </div>
                    <div className="flex flex-wrap items-center gap-3">
                      <div className="flex items-center gap-2 px-3 py-2 bg-white border border-slate-200 rounded-xl shadow-sm text-xs font-semibold text-slate-700">
                        <Calendar className="w-3.5 h-3.5 text-slate-400" />
                        <span>Jan 2024 - Dec 2026</span>
                        <ChevronDown className="w-3.5 h-3.5 text-slate-400 ml-1" />
                      </div>
                    </div>
                  </div>

                  {/* Body Grid */}
                  <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 flex-1 min-h-0">
                    {/* Left Column: Chat Area (span 8) */}
                    <div className="lg:col-span-8 bg-white rounded-2xl border border-slate-100 shadow-sm p-4 flex flex-col justify-between h-full min-h-0">
                      {/* Messages Container */}
                      <div className="flex-1 overflow-y-auto pr-1 space-y-4 mb-3">
                        {chatHistory.map((msg, index) => {
                          if (msg.isGreeting) {
                            return (
                              <div key={index} className="flex gap-4 p-5 bg-slate-50/40 border border-slate-100 rounded-2xl mb-4 items-center">
                                <div className="w-12 h-12 rounded-full bg-emerald-50 text-emerald-700 flex items-center justify-center flex-shrink-0 shadow-sm border border-emerald-100/50">
                                  <Bot className="w-6 h-6" />
                                </div>
                                <div className="min-w-0">
                                  <h4 className="text-sm font-bold text-slate-800">Hello! I'm <span className="text-emerald-700 font-extrabold">EVision</span> AI Assistant</h4>
                                  <p className="text-[11px] text-slate-500 mt-1 leading-relaxed">
                                    Ask me anything about EV infrastructure in Telangana. I can help you analyze data, generate insights, and support better decision-making.
                                  </p>
                                </div>
                              </div>
                            );
                          }

                          const isUser = msg.sender === 'user';
                          return (
                            <div key={index} className={`flex ${isUser ? 'justify-end' : 'justify-start'} gap-3 items-start`}>
                              {!isUser && (
                                <div className="w-8 h-8 rounded-full bg-emerald-50 text-emerald-700 flex items-center justify-center flex-shrink-0 border border-emerald-100 shadow-sm">
                                  <Bot className="w-4 h-4" />
                                </div>
                              )}
                              <div className="max-w-[85%] flex flex-col">
                                <div className={`rounded-2xl px-4 py-3 text-xs leading-relaxed border ${
                                  isUser 
                                    ? 'bg-slate-50/80 border-slate-200/50 text-slate-800 rounded-tr-none shadow-sm' 
                                    : 'bg-white border-slate-150 text-slate-800 shadow-sm rounded-tl-none'
                                }`}>
                                  <p className="font-medium whitespace-pre-wrap">{msg.text}</p>
                                  
                                  {/* Render Table in Chat if required */}
                                  {!isUser && msg.showTable && (
                                    <div className="overflow-x-auto my-3 border border-slate-100 rounded-xl p-2 bg-slate-50/50">
                                      <table className="w-full text-left text-[10px] border-collapse">
                                        <thead>
                                          <tr className="text-slate-400 font-bold border-b border-slate-100">
                                            <th className="py-1.5 px-1 text-center">Rank</th>
                                            <th className="py-1.5 px-2">District</th>
                                            <th className="py-1.5 px-2 text-center">Priority</th>
                                            <th className="py-1.5 px-2 text-right">Demand (2026)</th>
                                            <th className="py-1.5 px-2 text-right">Capacity Gap</th>
                                            <th className="py-1.5 px-2 text-center">Growth Potential</th>
                                          </tr>
                                        </thead>
                                        <tbody>
                                          {[
                                            { rank: 1, name: "Hyderabad", priority: "critical", demand: "0.35 GWh", gap: "0.18 GWh", growth: "High" },
                                            { rank: 2, name: "Rangareddy", priority: "critical", demand: "0.22 GWh", gap: "0.12 GWh", growth: "High" },
                                            { rank: 3, name: "Medchal-Malkajgiri", priority: "high", demand: "0.16 GWh", gap: "0.08 GWh", growth: "High" },
                                            { rank: 4, name: "Sangareddy", priority: "high", demand: "0.12 GWh", gap: "0.07 GWh", growth: "High" },
                                            { rank: 5, name: "Warangal Urban", priority: "medium", demand: "0.09 GWh", gap: "0.05 GWh", growth: "Medium" }
                                          ].map((row, idx) => (
                                            <tr key={idx} className="border-b border-slate-100/55 last:border-0">
                                              <td className="py-1 text-center font-bold text-slate-400">{row.rank}</td>
                                              <td className="py-1 font-semibold text-slate-800">{row.name}</td>
                                              <td className="py-1 text-center">
                                                <span className={`inline-block px-1.5 py-0.5 rounded text-[8px] font-bold uppercase tracking-wide ${
                                                  row.priority === 'critical' ? 'bg-red-50 text-red-650' :
                                                  row.priority === 'high' ? 'bg-orange-50 text-orange-600' :
                                                  'bg-amber-50 text-amber-700'
                                                }`}>
                                                  {row.priority}
                                                </span>
                                              </td>
                                              <td className="py-1 text-right font-semibold text-slate-800">{row.demand}</td>
                                              <td className="py-1 text-right text-slate-500">{row.gap}</td>
                                              <td className="py-1 text-center font-bold text-emerald-800">{row.growth}</td>
                                            </tr>
                                          ))}
                                        </tbody>
                                      </table>
                                    </div>
                                  )}
                                  
                                  {/* Subtext under table if any */}
                                  {!isUser && msg.subtext && (
                                    <p className="text-[11px] text-slate-500 mt-2 font-medium leading-relaxed">{msg.subtext}</p>
                                  )}
                                </div>
                                {msg.timestamp && (
                                  <span className={`text-[9px] text-slate-400 font-semibold mt-1 flex items-center gap-0.5 ${isUser ? 'self-end' : 'self-start'}`}>
                                    {isUser && <Check className="w-2.5 h-2.5 text-emerald-600" />}
                                    <span>{msg.timestamp}</span>
                                  </span>
                                )}
                              </div>
                            </div>
                          );
                        })}
                        <div ref={chatEndRef} />
                      </div>

                      {/* Chat Footer Wrapper */}
                      <div className="flex-shrink-0 pt-2 border-t border-slate-100">
                        {/* Suggestion Chips */}
                        <div className="flex flex-wrap gap-2 mb-3">
                          {[
                            { text: "Show Hyderabad insights", query: "Show Hyderabad insights", icon: MapPin },
                            { text: "Compare top 3 districts", query: "Compare the top 3 priority districts", icon: BarChart2 },
                            { text: "Why is Rangareddy critical?", query: "Why is Rangareddy ranked as critical priority?", icon: AlertTriangle }
                          ].map((chip, i) => {
                            const Icon = chip.icon;
                            return (
                              <button
                                key={i}
                                onClick={() => handleSendChat(chip.query)}
                                className="flex items-center gap-1 px-2.5 py-1 bg-emerald-50/50 text-emerald-800 border border-emerald-100/40 hover:bg-emerald-100 hover:border-emerald-200 transition-all rounded-xl text-[10px] font-semibold cursor-pointer shadow-sm"
                              >
                                <Icon className="w-3 h-3 text-emerald-700" />
                                <span>{chip.text}</span>
                              </button>
                            );
                          })}
                        </div>

                        {/* Input Area */}
                        <div className="flex items-center gap-2 relative bg-slate-50 border border-slate-200 rounded-xl px-4 py-1.5 focus-within:ring-2 focus-within:ring-emerald-100 focus-within:border-emerald-750 transition-all">
                          <input
                            type="text"
                            value={chatInput}
                            onChange={(e) => setChatInput(e.target.value)}
                            onKeyDown={(e) => e.key === 'Enter' && handleSendChat()}
                            placeholder="Ask a question about EV infrastructure, demand, districts..."
                            className="flex-grow bg-transparent border-0 outline-none text-xs text-slate-700 placeholder:text-slate-400 py-1.5"
                          />
                          <button 
                            onClick={() => handleSendChat()}
                            className="w-8 h-8 rounded-full bg-emerald-700 hover:bg-emerald-800 text-white flex items-center justify-center transition-colors shadow-sm cursor-pointer"
                          >
                            <Send className="w-3.5 h-3.5" />
                          </button>
                        </div>
                        
                        {/* Info Caption */}
                        <p className="text-[9px] text-slate-400 font-semibold mt-2 flex items-center gap-1">
                          <ShieldCheck className="w-3.5 h-3.5 text-slate-400" />
                          <span>AI responses are generated based on data and models. Please verify critical decisions.</span>
                        </p>
                      </div>
                    </div>

                    {/* Right Column: Sidebar (span 4) */}
                    <div className="lg:col-span-4 flex flex-col gap-4 h-full min-h-0 overflow-y-auto">
                      {/* Suggested Questions */}
                      <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-4 flex flex-col justify-between">
                        <div className="mb-3 flex items-center gap-2">
                          <div className="p-1 rounded bg-emerald-50 text-emerald-700">
                            <MessageSquare className="w-3.5 h-3.5" />
                          </div>
                          <h4 className="text-xs font-bold text-slate-900 uppercase tracking-wider">Suggested Questions</h4>
                        </div>
                        
                        <div className="space-y-2.5">
                          {[
                            { text: "Which districts have the highest demand?", icon: TrendingUp },
                            { text: "Show districts with highest capacity gap", icon: Target },
                            { text: "What is the demand forecast for Hyderabad?", icon: BarChart2 },
                            { text: "Compare Warangal and Nizamabad", icon: Activity },
                            { text: "Which areas have low coverage?", icon: Layers },
                          ].map((q, idx) => {
                            const Icon = q.icon;
                            return (
                              <button
                                key={idx}
                                onClick={() => handleSendChat(q.text)}
                                className="w-full flex items-center justify-between p-2.5 bg-slate-50 border border-slate-100 hover:border-emerald-200 hover:bg-emerald-50/30 text-left rounded-xl transition-all group cursor-pointer"
                              >
                                <div className="flex items-center gap-2 min-w-0">
                                  <Icon className="w-3.5 h-3.5 text-emerald-700 flex-shrink-0" />
                                  <span className="text-[11px] font-semibold text-slate-655 truncate group-hover:text-emerald-950">{q.text}</span>
                                </div>
                                <ArrowRight className="w-3 h-3 text-emerald-700 transition-transform group-hover:translate-x-0.5 flex-shrink-0 ml-2" />
                              </button>
                            );
                          })}
                        </div>
                        
                        <button className="w-full text-center text-[10px] font-bold text-emerald-750 hover:text-emerald-800 transition-colors pt-3 border-t border-slate-50 mt-3.5 bg-transparent border-0 cursor-pointer">
                          View all questions
                        </button>
                      </div>

                      {/* Quick Actions */}
                      <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-4 flex flex-col justify-between">
                        <div className="mb-3 flex items-center gap-2">
                          <div className="p-1 rounded bg-emerald-50 text-emerald-700">
                            <Zap className="w-3.5 h-3.5" />
                          </div>
                          <h4 className="text-xs font-bold text-slate-900 uppercase tracking-wider">Quick Actions</h4>
                        </div>
                        
                        <div className="grid grid-cols-2 gap-2 text-[10px]">
                          {[
                            { title: "Forecast Demand", desc: "Get future demand forecasts", query: "Show demand forecasts for all districts", icon: TrendingUp },
                            { title: "District Comparison", desc: "Compare districts side by side", query: "Compare the top districts by EV demand and capacity", icon: BarChart2 },
                            { title: "Investment Insights", desc: "Identify high ROI opportunities", query: "Which districts offer the highest investment ROI?", icon: Target },
                            { title: "Find Optimal Locations", desc: "Get AI-recommended locations", query: "What are the recommended deployment areas for charging stations?", icon: MapPin },
                          ].map((action, i) => {
                            const Icon = action.icon;
                            return (
                              <button
                                key={i}
                                onClick={() => handleSendChat(action.query)}
                                className="p-2.5 bg-emerald-50/20 border border-emerald-100/50 hover:bg-emerald-50/70 hover:border-emerald-200 transition-all rounded-xl text-left flex flex-col justify-between min-h-[75px] group cursor-pointer"
                              >
                                <div className="p-1 rounded bg-white text-emerald-700 w-fit shadow-xs">
                                  <Icon className="w-3.5 h-3.5" />
                                </div>
                                <div className="mt-2.5">
                                  <p className="font-bold text-slate-800 leading-tight group-hover:text-emerald-950">{action.title}</p>
                                  <p className="text-[8px] text-slate-400 mt-0.5 leading-none">{action.desc}</p>
                                </div>
                              </button>
                            );
                          })}
                        </div>
                      </div>

                    </div>
                  </div>
                </div>
              )}
            </main>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

export default App;
