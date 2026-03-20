import { useState } from 'react';
import { AlertTriangle, CheckCircle, Info, Bell, BellOff, Mail, MessageSquare, Save } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { alerts } from '../data/mockData';

const GRID_COLOR = '#334155';
const AXIS_COLOR = '#94a3b8';

const alertHistoryData = [
  { day: 'Mon', count: 2 },
  { day: 'Tue', count: 5 },
  { day: 'Wed', count: 3 },
  { day: 'Thu', count: 8 },
  { day: 'Fri', count: 4 },
  { day: 'Sat', count: 1 },
  { day: 'Sun', count: 2 },
];

function AlertIcon({ icon }) {
  if (icon === 'red') return <AlertTriangle className="w-5 h-5 text-red-400 flex-shrink-0" />;
  if (icon === 'yellow') return <AlertTriangle className="w-5 h-5 text-amber-400 flex-shrink-0" />;
  if (icon === 'green') return <CheckCircle className="w-5 h-5 text-green-400 flex-shrink-0" />;
  return <Info className="w-5 h-5 text-blue-400 flex-shrink-0" />;
}

function borderColor(level) {
  if (level === 'high') return 'border-red-500';
  if (level === 'medium') return 'border-amber-500';
  if (level === 'success') return 'border-green-500';
  return 'border-slate-500';
}

function Toggle({ checked, onChange }) {
  return (
    <button
      onClick={() => onChange(!checked)}
      className={`w-11 h-6 rounded-full transition-colors flex-shrink-0 relative ${checked ? 'bg-blue-600' : 'bg-slate-600'}`}
    >
      <span
        className={`absolute top-1 w-4 h-4 rounded-full bg-white transition-transform ${checked ? 'translate-x-6' : 'translate-x-1'}`}
      />
    </button>
  );
}

export default function Alerts() {
  const [alertList, setAlertList] = useState(alerts.map(a => ({ ...a, read: false })));
  const [emailEnabled, setEmailEnabled] = useState(true);
  const [slackEnabled, setSlackEnabled] = useState(true);
  const [emailAddress, setEmailAddress] = useState('cto@acmecorp.com');
  const [slackChannel, setSlackChannel] = useState('#aws-alerts');
  const [spikePercent, setSpikePercent] = useState(20);
  const [spikeAbsolute, setSpikeAbsolute] = useState(500);
  const [saved, setSaved] = useState(false);

  function markAllRead() {
    setAlertList(prev => prev.map(a => ({ ...a, read: true })));
  }

  function handleSave() {
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  }

  const unreadCount = alertList.filter(a => !a.read).length;

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-white">Alerts & Notifications</h1>
        {unreadCount > 0 && (
          <span className="bg-red-500 text-white text-xs font-bold rounded-full px-2 py-1">
            {unreadCount} unread
          </span>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
        {/* Left panel — notification feed */}
        <div className="lg:col-span-3 bg-slate-800 border border-slate-700 rounded-xl overflow-hidden">
          <div className="flex items-center justify-between px-5 py-4 border-b border-slate-700">
            <h2 className="text-white font-semibold">Notification Feed</h2>
            <button
              onClick={markAllRead}
              className="text-blue-400 hover:text-blue-300 text-sm font-medium transition-colors"
            >
              Mark all read
            </button>
          </div>

          <div className="divide-y divide-slate-700/50">
            {alertList.map(alert => (
              <div
                key={alert.id}
                className={`flex gap-4 px-5 py-4 border-l-4 transition-colors ${borderColor(alert.level)} ${alert.read ? 'opacity-50' : 'hover:bg-slate-700/30'}`}
              >
                <AlertIcon icon={alert.icon} />
                <div className="flex-1 min-w-0">
                  <p className="text-slate-200 text-sm leading-snug">{alert.message}</p>
                  <p className="text-slate-500 text-xs mt-1">{alert.time}</p>
                </div>
                {!alert.read && (
                  <span className="w-2 h-2 bg-blue-400 rounded-full flex-shrink-0 mt-1.5" />
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Right panel — settings */}
        <div className="lg:col-span-2 bg-slate-800 border border-slate-700 rounded-xl overflow-hidden">
          <div className="px-5 py-4 border-b border-slate-700">
            <h2 className="text-white font-semibold">Alert Settings</h2>
          </div>

          <div className="px-5 py-4 space-y-5">
            {/* Email */}
            <div>
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center gap-2">
                  <Mail className="w-4 h-4 text-slate-400" />
                  <span className="text-slate-300 text-sm font-medium">Email Notifications</span>
                </div>
                <Toggle checked={emailEnabled} onChange={setEmailEnabled} />
              </div>
              {emailEnabled && (
                <input
                  type="email"
                  value={emailAddress}
                  onChange={e => setEmailAddress(e.target.value)}
                  className="w-full bg-slate-700 border border-slate-600 text-slate-300 rounded-lg px-3 py-2 text-sm outline-none focus:border-blue-500 transition-colors"
                />
              )}
            </div>

            {/* Slack */}
            <div>
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center gap-2">
                  <MessageSquare className="w-4 h-4 text-slate-400" />
                  <span className="text-slate-300 text-sm font-medium">Slack Notifications</span>
                </div>
                <Toggle checked={slackEnabled} onChange={setSlackEnabled} />
              </div>
              {slackEnabled && (
                <input
                  type="text"
                  value={slackChannel}
                  onChange={e => setSlackChannel(e.target.value)}
                  className="w-full bg-slate-700 border border-slate-600 text-slate-300 rounded-lg px-3 py-2 text-sm outline-none focus:border-blue-500 transition-colors"
                />
              )}
            </div>

            {/* Thresholds */}
            <div className="pt-2 border-t border-slate-700">
              <p className="text-slate-400 text-xs uppercase tracking-wider font-medium mb-3">Alert Thresholds</p>

              <div className="space-y-3">
                <div>
                  <label className="text-slate-400 text-xs mb-1 block">Cost Spike %</label>
                  <div className="flex items-center gap-2">
                    <input
                      type="range"
                      min={5}
                      max={100}
                      value={spikePercent}
                      onChange={e => setSpikePercent(Number(e.target.value))}
                      className="flex-1 accent-blue-500"
                    />
                    <span className="text-white text-sm font-semibold w-10 text-right">{spikePercent}%</span>
                  </div>
                </div>

                <div>
                  <label className="text-slate-400 text-xs mb-1 block">Absolute Spike Threshold</label>
                  <div className="flex items-center gap-2">
                    <span className="text-slate-400 text-sm">$</span>
                    <input
                      type="number"
                      value={spikeAbsolute}
                      onChange={e => setSpikeAbsolute(Number(e.target.value))}
                      className="flex-1 bg-slate-700 border border-slate-600 text-slate-300 rounded-lg px-3 py-2 text-sm outline-none focus:border-blue-500 transition-colors"
                    />
                  </div>
                </div>
              </div>
            </div>

            <button
              onClick={handleSave}
              className="w-full flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg py-2.5 text-sm font-semibold transition-colors"
            >
              {saved ? (
                <>
                  <CheckCircle className="w-4 h-4 text-green-300" />
                  Saved ✓
                </>
              ) : (
                <>
                  <Save className="w-4 h-4" />
                  Save Settings
                </>
              )}
            </button>
          </div>
        </div>
      </div>

      {/* Alert History bar chart */}
      <div className="bg-slate-800 border border-slate-700 rounded-xl p-5">
        <h2 className="text-white font-semibold mb-4">Alert History — Last 7 Days</h2>
        <ResponsiveContainer width="100%" height={160}>
          <BarChart data={alertHistoryData} margin={{ top: 5, right: 10, left: 0, bottom: 5 }}>
            <CartesianGrid strokeDasharray="3 3" stroke={GRID_COLOR} vertical={false} />
            <XAxis
              dataKey="day"
              tick={{ fill: AXIS_COLOR, fontSize: 12 }}
              axisLine={{ stroke: GRID_COLOR }}
              tickLine={false}
            />
            <YAxis
              tick={{ fill: AXIS_COLOR, fontSize: 12 }}
              axisLine={false}
              tickLine={false}
              allowDecimals={false}
            />
            <Tooltip
              contentStyle={{
                background: '#1e293b',
                border: '1px solid #334155',
                borderRadius: '8px',
                color: '#fff',
                fontSize: '12px'
              }}
              formatter={(val) => [val, 'Alerts']}
              cursor={{ fill: 'rgba(100,116,139,0.15)' }}
            />
            <Bar dataKey="count" fill="#3b82f6" radius={[4, 4, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
