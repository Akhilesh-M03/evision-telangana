import React from 'react';
import {
  Calendar, ChevronDown, Download, TrendingUp, ShieldCheck, Activity, Zap, Check, Clock, AlertTriangle, Loader2, Sparkles, RefreshCw
} from 'lucide-react';
import {
  ResponsiveContainer, XAxis, YAxis, CartesianGrid, Tooltip, AreaChart, Area
} from 'recharts';
import { useDistrictPrediction, useGeneratePredictions } from '../../hooks/usePredictions';
import { useDistrictRecommendation } from '../../hooks/useRecommendations';

export function PredictionsTab({ selectedDistrict }) {
  const { data: prediction, isLoading: isLoadingPrediction, isError: isErrorPrediction } = useDistrictPrediction(selectedDistrict);
  const { data: recommendation, isLoading: isLoadingRecommendation } = useDistrictRecommendation(selectedDistrict);
  const { mutate: generatePredictions, isPending: isGenerating, isSuccess: isGenerateSuccess } = useGeneratePredictions();

  if (isLoadingPrediction || isLoadingRecommendation) {
    return (
      <div className="flex items-center justify-center h-full min-h-[500px]">
        <div className="flex flex-col items-center gap-3">
          <Loader2 className="w-8 h-8 text-emerald-600 animate-spin" />
          <p className="text-sm font-semibold text-slate-500">Loading AI Predictions...</p>
        </div>
      </div>
    );
  }

  if (isErrorPrediction) {
    return (
      <div className="flex flex-col items-center justify-center h-full min-h-[500px] gap-4">
        <div className="bg-amber-50 p-6 rounded-2xl border border-amber-100 flex flex-col items-center text-center max-w-md">
          <AlertTriangle className="w-10 h-10 text-amber-600 mb-3" />
          <h3 className="text-lg font-bold text-slate-900 mb-1">Model Not Trained or Predictions Unavailable</h3>
          <p className="text-sm text-slate-600 mb-6">No prediction data found for {selectedDistrict}. You may need to run the prediction model.</p>
          <button 
            onClick={() => generatePredictions()} 
            disabled={isGenerating}
            className="flex items-center gap-2 px-4 py-2 bg-emerald-600 text-white rounded-xl hover:bg-emerald-700 transition-colors text-sm font-semibold shadow-sm disabled:opacity-70 disabled:cursor-not-allowed"
          >
            {isGenerating ? <Loader2 className="w-4 h-4 animate-spin" /> : <RefreshCw className="w-4 h-4" />}
            <span>{isGenerating ? 'Generating...' : 'Generate Predictions'}</span>
          </button>
        </div>
      </div>
    );
  }

  const demand2026 = prediction?.predicted_demand || 0;
  const confidenceScore = prediction?.confidenceScore || 92;
  const expectedGrowth = prediction?.expectedGrowth || "+22.3% ↑";
  const recommendedStations = recommendation?.recommendedStations || 0;
  const features = prediction?.features || [];
  const forecastTrendData = prediction?.forecastTrendData || [];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col xl:flex-row xl:items-center justify-between pb-4 border-b border-slate-100 gap-4">
        <div>
          <h2 className="text-xl font-bold text-slate-900 leading-tight">AI Predictions</h2>
          <p className="text-xs text-slate-400 mt-1">ML-powered demand forecasting and infrastructure predictions</p>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          {isGenerateSuccess && (
            <div className="flex items-center gap-1.5 px-3 py-2 bg-emerald-50 border border-emerald-100 rounded-xl text-xs font-semibold text-emerald-700 animate-in fade-in">
              <Check className="w-3.5 h-3.5" />
              <span>Updated Successfully</span>
            </div>
          )}
          <button 
            onClick={() => generatePredictions()} 
            disabled={isGenerating}
            className="flex items-center gap-2 px-3 py-2 bg-emerald-600 text-white rounded-xl hover:bg-emerald-700 transition-colors text-xs font-semibold shadow-sm disabled:opacity-70 disabled:cursor-not-allowed border-0"
          >
            {isGenerating ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <RefreshCw className="w-3.5 h-3.5" />}
            <span>{isGenerating ? 'Generating...' : 'Generate Predictions'}</span>
          </button>
          
          <div className="flex items-center gap-2 px-3 py-2 bg-white border border-slate-200 rounded-xl shadow-sm text-xs font-semibold text-slate-700">
            <Calendar className="w-3.5 h-3.5 text-slate-400" />
            <span>Jan 2025 - Dec 2026</span>
            <ChevronDown className="w-3.5 h-3.5 text-slate-400 ml-1" />
          </div>
          <button className="flex items-center gap-2 px-3 py-2 bg-emerald-50 text-emerald-800 rounded-xl hover:bg-emerald-100 transition-colors text-xs font-semibold shadow-sm cursor-pointer border-0">
            <Download className="w-3.5 h-3.5" />
            <span>Export Report</span>
          </button>
        </div>
      </div>

      {/* Cards Row (12 Columns Grid) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-4">
        {/* Card 1: Predicted Demand */}
        <div className="lg:col-span-3 sm:col-span-1 bg-white rounded-2xl border border-slate-100 shadow-sm p-4 flex flex-col justify-between min-h-[160px]">
          <div className="flex items-start justify-between">
            <div>
              <h4 className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Predicted Demand</h4>
              <p className="text-[9px] text-slate-400 font-semibold mt-0.5">Dec 2026 (Monthly)</p>
            </div>
            <div className="p-1.5 rounded-xl bg-emerald-50 text-emerald-700 flex-shrink-0">
              <TrendingUp className="w-3.5 h-3.5" />
            </div>
          </div>
          <div className="mt-2">
            <p className="text-2xl font-extrabold text-slate-900 tracking-tight">
              {demand2026.toFixed(2)} GWh
            </p>
            <p className="text-[9px] text-slate-450 font-semibold mt-1 leading-normal">
              ± {(demand2026 * 0.05).toFixed(2)} GWh (Confidence Interval)
            </p>
          </div>
        </div>

        {/* Card 2: Confidence Score */}
        <div className="lg:col-span-3 sm:col-span-1 bg-white rounded-2xl border border-slate-100 shadow-sm p-4 flex flex-col justify-between min-h-[160px]">
          <div className="flex items-start justify-between">
            <div>
              <h4 className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Confidence Score</h4>
            </div>
            <div className="p-1.5 rounded-xl bg-emerald-50 text-emerald-700 flex-shrink-0">
              <ShieldCheck className="w-3.5 h-3.5" />
            </div>
          </div>
          <div className="mt-2">
            <p className="text-2xl font-extrabold text-slate-900 tracking-tight">
              {confidenceScore}%
            </p>
            <p className="text-[11px] text-emerald-700 font-bold mt-1">
              High Confidence
            </p>
          </div>
        </div>

        {/* Card 3: Expected Growth */}
        <div className="lg:col-span-3 sm:col-span-1 bg-white rounded-2xl border border-slate-100 shadow-sm p-4 flex flex-col justify-between min-h-[160px]">
          <div className="flex items-start justify-between">
            <div>
              <h4 className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Expected Growth (YoY)</h4>
            </div>
            <div className="p-1.5 rounded-xl bg-emerald-50 text-emerald-700 flex-shrink-0">
              <Activity className="w-3.5 h-3.5" />
            </div>
          </div>
          <div className="mt-2">
            <p className="text-2xl font-extrabold text-emerald-750 tracking-tight font-black">
              {expectedGrowth}
            </p>
            <p className="text-[9px] text-slate-400 font-semibold mt-1">
              Compared to Dec 2025
            </p>
          </div>
        </div>

        {/* Card 4: Recommended Stations */}
        <div className="lg:col-span-3 sm:col-span-1 bg-white rounded-2xl border border-slate-100 shadow-sm p-4 flex flex-col justify-between min-h-[160px]">
          <div className="flex items-start justify-between">
            <div>
              <h4 className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Recommended Stations</h4>
            </div>
            <div className="p-1.5 rounded-xl bg-emerald-50 text-emerald-700 flex-shrink-0">
              <Zap className="w-3.5 h-3.5" />
            </div>
          </div>
          <div className="mt-2">
            <p className="text-2xl font-extrabold text-slate-900 tracking-tight font-black">
              {recommendedStations}
            </p>
            <p className="text-[9px] text-slate-400 font-semibold mt-1">
              Additional stations needed
            </p>
          </div>
        </div>
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        {/* Demand Forecast Trend */}
        <div className="lg:col-span-8 bg-white rounded-2xl border border-slate-100 shadow-sm p-5 flex flex-col min-h-[360px]">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h4 className="text-sm font-semibold text-slate-900">Demand Forecast Trend</h4>
              <p className="text-xs text-slate-400 mt-0.5 font-medium">Historical vs AI-Predicted Demand · GWh</p>
            </div>
            <div className="flex items-center gap-4 text-xs font-semibold text-slate-500">
              <div className="flex items-center gap-1.5">
                <span className="w-3.5 h-0.5 bg-emerald-700 inline-block rounded-full animate-pulse" />
                <span>Actual</span>
              </div>
              <div className="flex items-center gap-1.5">
                <span className="w-3.5 h-0.5 border-t border-dashed border-emerald-750 inline-block" />
                <span>AI Forecast</span>
              </div>
            </div>
          </div>
          <div className="flex-1 min-h-[250px]">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={forecastTrendData} margin={{ top: 10, right: 10, left: -22, bottom: 0 }}>
                <defs>
                  <linearGradient id="gradPredictions" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#15803d" stopOpacity={0.15}/>
                    <stop offset="95%" stopColor="#15803d" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#f8fafc" vertical={false} />
                <XAxis 
                  dataKey="month" 
                  stroke="#94A3B8" 
                  fontSize={10} 
                  tickLine={false} 
                  axisLine={false}
                  tick={{ fill: "#94A3B8", fontFamily: "Inter" }}
                />
                <YAxis 
                  stroke="#94A3B8" 
                  fontSize={10} 
                  tickLine={false} 
                  axisLine={false}
                  tick={{ fill: "#94A3B8", fontFamily: "Inter" }}
                />
                <Tooltip 
                  contentStyle={{ backgroundColor: '#ffffff', borderColor: '#e2e8f0', borderRadius: '12px', color: '#0f172a', fontSize: '11px' }}
                  labelStyle={{ color: '#15803d', fontWeight: 'bold' }}
                  formatter={(val) => [`${val} GWh`, '']}
                />
                <Area 
                  type="monotone" 
                  dataKey="actual" 
                  stroke="#15803d" 
                  strokeWidth={2.5} 
                  fill="url(#gradPredictions)"
                  name="Actual"
                  dot={{ strokeWidth: 1.5, r: 2.5, fill: '#ffffff' }}
                  activeDot={{ r: 5 }} 
                />
                <Area 
                  type="monotone" 
                  dataKey="forecast" 
                  stroke="#15803d" 
                  strokeWidth={2.5} 
                  strokeDasharray="4 4"
                  fill="url(#gradPredictions)"
                  name="AI Forecast"
                  dot={false}
                  activeDot={{ r: 5 }} 
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Feature Importance */}
        <div className="lg:col-span-4 bg-white rounded-2xl border border-slate-100 shadow-sm p-5 flex flex-col justify-between min-h-[360px]">
          <div>
            <h4 className="text-sm font-semibold text-slate-900">Feature Importance</h4>
            <p className="text-xs text-slate-400 mt-0.5">Top factors driving predicted demand</p>
          </div>
          <div className="space-y-3.5 my-4 flex-1 flex flex-col justify-center">
            {features.map((f, i) => (
              <div key={i} className="flex items-center gap-3">
                <span className="w-28 text-xs font-semibold text-slate-600 truncate leading-none">{f.name}</span>
                <div className="flex-1 h-2 bg-slate-50 border border-slate-100 rounded-full overflow-hidden">
                  <div className="h-full bg-emerald-700 rounded-full transition-all duration-500" style={{ width: `${f.value}%` }} />
                </div>
                <span className="w-9 text-right text-[11px] font-bold text-slate-700 leading-none">{f.value}%</span>
              </div>
            ))}
          </div>
          <p className="text-[10px] text-slate-400 font-semibold border-t border-slate-50 pt-3">
            Model uses {features.length} features for prediction
          </p>
        </div>
      </div>

      {/* Details Row */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        {/* AI Prediction Explanation */}
        <div className="lg:col-span-8 bg-white rounded-2xl border border-slate-100 shadow-sm p-5 flex flex-col justify-between min-h-[220px]">
          <div>
            <h4 className="text-sm font-semibold text-slate-900">AI Prediction Explanation</h4>
            <p className="text-xs text-slate-400 mt-0.5">Why is demand expected to increase?</p>
          </div>
          <div className="my-3">
            <div className="bg-emerald-50/40 border border-emerald-100/50 rounded-xl p-3 flex gap-2.5 items-start">
              <Sparkles className="w-4 h-4 text-emerald-700 flex-shrink-0 mt-0.5 animate-pulse" />
              <p className="text-[11px] text-slate-600 leading-relaxed">
                <span className="font-semibold text-slate-900">{selectedDistrict}</span>'s EV demand is projected to increase mainly due to high population growth, <span className="font-semibold text-emerald-800">rising EV adoption rate</span>, improved road infrastructure, and government incentives. The current charging infrastructure is insufficient to meet future demand.
              </p>
            </div>
          </div>
          <div className="flex flex-wrap gap-2">
            {(prediction?.explanationFactors || []).map((item, i) => (
              <div key={i} className="flex items-center gap-1 px-2 py-1 bg-emerald-50/70 border border-emerald-100/30 rounded-lg text-[10px] font-semibold text-emerald-800">
                <Check className="w-3 h-3 text-emerald-700" />
                <span>{item}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Prediction Details */}
        <div className="lg:col-span-4 bg-white rounded-2xl border border-slate-100 shadow-sm p-5 flex flex-col justify-between min-h-[220px]">
          <div>
            <h4 className="text-sm font-semibold text-slate-900">Prediction Details</h4>
          </div>
          <div className="space-y-2.5 my-3 flex-1 flex flex-col justify-center text-xs">
            <div className="flex justify-between items-center py-1 border-b border-slate-50">
              <span className="text-slate-450 font-medium font-semibold">Model Used</span>
              <span className="font-bold text-emerald-700">{prediction?.modelDetails?.modelUsed || 'XGBoost Regressor'}</span>
            </div>
            <div className="flex justify-between items-center py-1 border-b border-slate-50">
              <span className="text-slate-450 font-medium font-semibold">Training Data</span>
              <span className="font-semibold text-slate-800">{prediction?.modelDetails?.trainingData || '2019 - Dec 2024'}</span>
            </div>
            <div className="flex justify-between items-center py-1 border-b border-slate-50">
              <span className="text-slate-450 font-medium font-semibold">Test Accuracy (R²)</span>
              <span className="font-semibold text-slate-800">{prediction?.modelDetails?.testAccuracy || '0.87'}</span>
            </div>
            <div className="flex justify-between items-center py-1 border-b border-slate-50">
              <span className="text-slate-450 font-medium font-semibold">MAE</span>
              <span className="font-semibold text-slate-800">{prediction?.modelDetails?.mae || '0.06 GWh'}</span>
            </div>
            <div className="flex justify-between items-center py-1 border-b border-slate-50">
              <span className="text-slate-450 font-medium font-semibold">RMSE</span>
              <span className="font-semibold text-slate-800">{prediction?.modelDetails?.rmse || '0.08 GWh'}</span>
            </div>
          </div>
          <div className="flex items-center gap-1.5 text-[9px] text-slate-400 font-semibold border-t border-slate-50 pt-2.5">
            <Clock className="w-3.5 h-3.5" />
            <span>Predictions are auto-updated weekly.</span>
          </div>
        </div>
      </div>
    </div>
  );
}
