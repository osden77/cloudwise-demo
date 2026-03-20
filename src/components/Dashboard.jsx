import { useState } from 'react';
import { RefreshCw, CheckCircle, AlertTriangle, TrendingDown, Shield, Zap } from 'lucide-react';
import { wasteItems } from '../data/mockData';

function SeverityDot({ severity }) {
  const colors = {
    high: 'bg-red-500',
    medium: 'bg-amber-500',
    low: 'bg-green-500',
  };
  return <span className={`inline-block w-2.5 h-2.5 rounded-full ${colors[severity] || 'bg-gray-500'} flex-shrink-0`} />;
}

function SeverityBadge({ severity }) {
  const styles = {
    high: 'bg-red-500/20 text-red-400 border border-red-500/30',
    medium: 'bg-amber-500/20 text-amber-400 border border-amber-500/30',
    low: 'bg-green-500/20 text-green-400 border border-green-500/30',
  };
  const labels = { high: 'High', medium: 'Medium', low: 'Low' };
  return (
    <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${styles[severity]}`}>
      {labels[severity]}
    </span>
  );
}

export default function Dashboard() {
  const [showAll, setShowAll] = useState(false);
  const [scanning, setScanning] = useState(false);
  const [scanDone, setScanDone] = useState(false);

  const displayed = showAll ? wasteItems : wasteItems.slice(0, 5);
  const totalWaste = wasteItems.reduce((sum, i) => sum + i.cost, 0);

  function handleScan() {
    setScanning(true);
    setScanDone(false);
    setTimeout(() => {
      setScanning(false);
      setScanDone(true);
      setTimeout(() => setScanDone(false), 3000);
    }, 2000);
  }

  return (
    <div className="p-6 space-y-6">
      {/* Account Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-white">Waste Analysis Overview</h1>
          <p className="text-slate-400 text-sm mt-1">
            <span className="font-mono text-slate-300">acme-prod (123456789012)</span>
          </p>
        </div>
        <div className="flex items-center gap-3">
          <span className="text-slate-400 text-sm">Scanned 2 min ago</span>
          <span className="flex items-center gap-1.5 bg-green-500/10 text-green-400 border border-green-500/30 rounded-full px-3 py-1 text-sm font-medium">
            <span className="w-2 h-2 bg-green-400 rounded-full animate-pulse" />
            Live Scan
          </span>
        </div>
      </div>

      {/* Hero Metric Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-slate-800 border border-slate-700 rounded-xl p-5">
          <div className="flex items-center gap-2 mb-3">
            <AlertTriangle className="w-5 h-5 text-red-400" />
            <span className="text-slate-400 text-sm font-medium">Total Waste</span>
          </div>
          <div className="text-3xl font-bold text-red-400">$2,847</div>
          <div className="text-slate-500 text-sm mt-1">per month</div>
        </div>

        <div className="bg-slate-800 border border-slate-700 rounded-xl p-5">
          <div className="flex items-center gap-2 mb-3">
            <TrendingDown className="w-5 h-5 text-blue-400" />
            <span className="text-slate-400 text-sm font-medium">Potential Savings</span>
          </div>
          <div className="text-3xl font-bold text-blue-400">34%</div>
          <div className="text-slate-500 text-sm mt-1">of monthly bill</div>
        </div>

        <div className="bg-slate-800 border border-slate-700 rounded-xl p-5">
          <div className="flex items-center gap-2 mb-3">
            <Zap className="w-5 h-5 text-yellow-400" />
            <span className="text-slate-400 text-sm font-medium">Spike Detection</span>
          </div>
          <div className="text-3xl font-bold text-yellow-400">&lt;6hr</div>
          <div className="text-slate-500 text-sm mt-1">average response</div>
        </div>

        <div className="bg-slate-800 border border-slate-700 rounded-xl p-5">
          <div className="flex items-center gap-2 mb-3">
            <Shield className="w-5 h-5 text-green-400" />
            <span className="text-slate-400 text-sm font-medium">Waste Detectors</span>
          </div>
          <div className="text-3xl font-bold text-green-400">130+</div>
          <div className="text-slate-500 text-sm mt-1">active rules</div>
        </div>
      </div>

      {/* Waste Items Table */}
      <div className="bg-slate-800 border border-slate-700 rounded-xl overflow-hidden">
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-700">
          <h2 className="text-white font-semibold text-lg">Detected Waste Items</h2>
          <div className="flex items-center gap-3">
            <button
              onClick={handleScan}
              disabled={scanning}
              className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 disabled:opacity-60 text-white text-sm px-4 py-2 rounded-lg font-medium transition-colors"
            >
              {scanning ? (
                <RefreshCw className="w-4 h-4 animate-spin" />
              ) : scanDone ? (
                <CheckCircle className="w-4 h-4 text-green-300" />
              ) : (
                <RefreshCw className="w-4 h-4" />
              )}
              {scanning ? 'Scanning...' : scanDone ? 'Scan Complete' : 'Run New Scan'}
            </button>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-slate-700 bg-slate-800/50">
                <th className="text-left text-slate-400 text-xs font-medium uppercase tracking-wider px-6 py-3">Severity</th>
                <th className="text-left text-slate-400 text-xs font-medium uppercase tracking-wider px-4 py-3">Resource</th>
                <th className="text-left text-slate-400 text-xs font-medium uppercase tracking-wider px-4 py-3">Detail</th>
                <th className="text-left text-slate-400 text-xs font-medium uppercase tracking-wider px-4 py-3">Service</th>
                <th className="text-right text-slate-400 text-xs font-medium uppercase tracking-wider px-6 py-3">Cost/mo</th>
                <th className="text-center text-slate-400 text-xs font-medium uppercase tracking-wider px-4 py-3">Level</th>
              </tr>
            </thead>
            <tbody>
              {displayed.map((item, idx) => (
                <tr
                  key={item.id}
                  className={`border-b border-slate-700/50 hover:bg-slate-700/30 transition-colors ${idx % 2 === 0 ? '' : 'bg-slate-800/30'}`}
                >
                  <td className="px-6 py-4">
                    <SeverityDot severity={item.severity} />
                  </td>
                  <td className="px-4 py-4">
                    <span className="text-white font-medium text-sm">{item.label}</span>
                  </td>
                  <td className="px-4 py-4">
                    <span className="text-slate-400 text-sm">{item.detail}</span>
                  </td>
                  <td className="px-4 py-4">
                    <span className="text-slate-300 text-sm font-mono bg-slate-700 px-2 py-0.5 rounded">{item.service}</span>
                  </td>
                  <td className="px-6 py-4 text-right">
                    {item.cost > 0 ? (
                      <span className="text-red-400 font-semibold text-sm">${item.cost.toLocaleString()}</span>
                    ) : (
                      <span className="text-slate-500 text-sm">—</span>
                    )}
                  </td>
                  <td className="px-4 py-4 text-center">
                    <SeverityBadge severity={item.severity} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Footer */}
        <div className="px-6 py-4 border-t border-slate-700 flex items-center justify-between bg-slate-800/50">
          <div className="text-slate-400 text-sm">
            Total detected waste:{' '}
            <span className="text-red-400 font-bold text-base">${totalWaste.toLocaleString()}/mo</span>
          </div>
          <button
            onClick={() => setShowAll(!showAll)}
            className="text-blue-400 hover:text-blue-300 text-sm font-medium transition-colors"
          >
            {showAll ? 'Show Less ↑' : `View All ${wasteItems.length} ↓`}
          </button>
        </div>
      </div>
    </div>
  );
}
