const fs = require('fs');
const path = require('path');

const appPath = path.join(__dirname, 'frontend/src/App.jsx');
let content = fs.readFileSync(appPath, 'utf8');

// Replace the District Dropdown Selector wrapper with the one that includes Health Status
const toReplace = `              {/* District Dropdown Selector */}
              <div className="flex items-center gap-3">
                <span className="text-xs font-semibold text-slate-400">Active District:</span>`;

const replacement = `              {/* Health Indicator & District Dropdown Selector */}
              <div className="flex items-center gap-4">
                {/* Health Status */}
                {healthData && (
                  <div className="hidden sm:flex items-center gap-3 px-3 py-1.5 bg-slate-50 border border-slate-100 rounded-xl">
                    <div className="flex items-center gap-1.5" title="API Status">
                      <span className={\`w-2 h-2 rounded-full \${healthData.status === 'ok' ? 'bg-emerald-500' : 'bg-red-500'}\`} />
                      <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">API</span>
                    </div>
                    <div className="w-px h-3 bg-slate-200" />
                    <div className="flex items-center gap-1.5" title="Database Status">
                      <span className={\`w-2 h-2 rounded-full \${healthData.dbState === 'connected' ? 'bg-emerald-500' : 'bg-red-500'}\`} />
                      <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">DB</span>
                    </div>
                  </div>
                )}
                
                <div className="flex items-center gap-3">
                  <span className="text-xs font-semibold text-slate-400">Active District:</span>`;
                  
content = content.replace(toReplace, replacement);

fs.writeFileSync(appPath, content, 'utf8');
console.log('App.jsx health indicator added successfully');
