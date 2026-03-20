import { useState } from 'react';
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  ReferenceLine, ReferenceArea, PieChart, Pie, Cell, Legend
} from 'recharts';
import { TrendingUp, TrendingDown, Calendar, Lock } from 'lucide-react';
import { costHistory, serviceBreakdown } from '../data/mockData';

const GRID_COLOR = '#334155';
const AXIS_COLOR = '#94a3b8';

function CustomTooltip({ active, payload, label }) {
  if (!active || !payload?.length) return null;
  return (
    <div className="bg-slate-800 border border-slate-600 rounded-lg px-3 py-2 shadow-xl">
      <p className="text-slate-400 text-xs mb-1">{label}</p>
      <p className="text-white font-semibold text-sm">${payload[0].value.toLocaleString()}/day</p>
      {payload[0]?.payload?.isSpike && (
        <p className="text-red-400 text-xs mt-1">⚠️ Spike period</p>
      )}
    </div>
  );
}

function CustomDot(props) {
  const { cx, cy, payload } = props;
  if (!payload.isSpike) return null;
  return <circle cx={cx} cy={cy} r={4} fill="#ef4444" stroke="#fee2e2" strokeWidth={2} />;
}

function renderCustomLegend(props) {
  const { payload } = props;
  return (
    <div className="space-y-2 ml-4">
      {payload.map((entry, i) => (
        <div key={i} className="flex items-center gap-2">
          <span className="w-3 h-3 rounded-full flex-shrink-0" style={{ backgroundColor: entry.color }} />
          <span className="text-slate-300 text-sm">{entry.value}</span>
          <span className="text-slate-400 text-sm ml-auto">
            ${serviceBreakdown.find(s => s.name === entry.value)?.value.toLocaleString()}
          </span>
        </div>
      ))}
    </div>
  );
}

export default function CostTrends() {
  const [range, setRange] = useState(90);

  const displayData = costHistory.slice(-range);
  // Show every 15th label
  const tickFormatter = (val, index) => {
    const item = displayData[index];
    if (!item) return '';
    if (index % 15 === 0) return item.date;
    return '';
  };

  const spikeDays = displayData.filter(d => d.isSpike);
  const firstSpike = spikeDays[0];
  const lastSpike = spikeDays[spikeDays.length - 1];
  const firstPostSpike = displayData.find(d => d.day > (lastSpike?.day || 0));

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-white">Cost Trends</h1>
        <div className="flex items-center gap-1 bg-slate-800 border border-slate-700 rounded-lg p-1">
          {[30, 90].map(d => (
            <button
              key={d}
              onClick={() => setRange(d)}
              className={`px-4 py-1.5 rounded-md text-sm font-medium transition-colors ${
                range === d
                  ? 'bg-blue-600 text-white'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              {d}d
            </button>
          ))}
          <button
            onClick={() => setRange(180)}
            className={`flex items-center gap-1.5 px-4 py-1.5 rounded-md text-sm font-medium transition-colors ${
              range === 180
                ? 'bg-blue-600 text-white'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            180d
            <span className="text-xs bg-amber-500/20 text-amber-400 border border-amber-500/30 rounded-full px-1.5 py-0.5 flex items-center gap-1">
              <Lock className="w-2.5 h-2.5" />
              Shield
            </span>
          </button>
        </div>
      </div>

      {/* Month-over-month cards */}
      <div className="grid grid-cols-3 gap-4">
        <div className="bg-slate-800 border border-slate-700 rounded-xl p-5">
          <div className="flex items-center justify-between mb-2">
            <span className="text-slate-400 text-sm">This Month</span>
            <span className="flex items-center gap-1 text-red-400 text-sm font-medium">
              <TrendingUp className="w-3.5 h-3.5" /> +34%
            </span>
          </div>
          <div className="text-3xl font-bold text-white">$8,350</div>
          <p className="text-red-400 text-xs mt-1">vs last month</p>
        </div>

        <div className="bg-slate-800 border border-slate-700 rounded-xl p-5">
          <div className="flex items-center justify-between mb-2">
            <span className="text-slate-400 text-sm">Last Month</span>
            <Calendar className="w-4 h-4 text-slate-500" />
          </div>
          <div className="text-3xl font-bold text-white">$6,210</div>
          <p className="text-slate-500 text-xs mt-1">February baseline</p>
        </div>

        <div className="bg-slate-800 border border-slate-700 rounded-xl p-5">
          <div className="flex items-center justify-between mb-2">
            <span className="text-slate-400 text-sm">Projected</span>
            <span className="flex items-center gap-1 text-green-400 text-sm font-medium">
              <TrendingDown className="w-3.5 h-3.5" /> -15%
            </span>
          </div>
          <div className="text-3xl font-bold text-white">$7,100</div>
          <p className="text-green-400 text-xs mt-1">with CloudWise active</p>
        </div>
      </div>

      {/* Line Chart */}
      <div className="bg-slate-800 border border-slate-700 rounded-xl p-5">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-white font-semibold">Daily Spend — Last {range} Days</h2>
          <div className="flex items-center gap-4 text-xs text-slate-400">
            <span className="flex items-center gap-1.5">
              <span className="w-8 h-0.5 bg-blue-500 inline-block" />
              Daily Spend
            </span>
            <span className="flex items-center gap-1.5">
              <span className="w-3 h-3 bg-red-500 rounded-full inline-block" />
              EC2 Spike
            </span>
            <span className="flex items-center gap-1.5">
              <span className="w-3 h-3 bg-green-500/40 rounded inline-block" />
              CloudWise Active
            </span>
          </div>
        </div>
        <ResponsiveContainer width="100%" height={280}>
          <LineChart data={displayData} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" stroke={GRID_COLOR} />
            <XAxis
              dataKey="date"
              tickFormatter={(val, i) => {
                if (i % 15 === 0) return val;
                return '';
              }}
              tick={{ fill: AXIS_COLOR, fontSize: 11 }}
              axisLine={{ stroke: GRID_COLOR }}
              tickLine={{ stroke: GRID_COLOR }}
            />
            <YAxis
              tick={{ fill: AXIS_COLOR, fontSize: 11 }}
              axisLine={{ stroke: GRID_COLOR }}
              tickLine={{ stroke: GRID_COLOR }}
              tickFormatter={v => `$${v}`}
            />
            <Tooltip content={<CustomTooltip />} />

            {/* Spike reference area */}
            {firstSpike && lastSpike && (
              <ReferenceArea
                x1={firstSpike.date}
                x2={lastSpike.date}
                fill="#ef4444"
                fillOpacity={0.1}
                stroke="#ef4444"
                strokeOpacity={0.4}
                strokeDasharray="4 2"
              />
            )}

            {/* Spike reference line */}
            {firstSpike && (
              <ReferenceLine
                x={firstSpike.date}
                stroke="#ef4444"
                strokeDasharray="4 2"
                label={{ value: '⚠️ EC2 Spike +52%', fill: '#f87171', fontSize: 11, position: 'top' }}
              />
            )}

            {/* CloudWise active shaded area */}
            {firstPostSpike && (
              <ReferenceArea
                x1={firstPostSpike.date}
                x2={displayData[displayData.length - 1]?.date}
                fill="#22c55e"
                fillOpacity={0.08}
                stroke="#22c55e"
                strokeOpacity={0.3}
              />
            )}

            {firstPostSpike && (
              <ReferenceLine
                x={firstPostSpike.date}
                stroke="#22c55e"
                strokeDasharray="4 2"
                label={{ value: 'CloudWise Active', fill: '#4ade80', fontSize: 11, position: 'top' }}
              />
            )}

            <Line
              type="monotone"
              dataKey="cost"
              stroke="#3b82f6"
              strokeWidth={2}
              dot={<CustomDot />}
              activeDot={{ r: 5, fill: '#3b82f6' }}
            />
          </LineChart>
        </ResponsiveContainer>
      </div>

      {/* Service Breakdown */}
      <div className="bg-slate-800 border border-slate-700 rounded-xl p-5">
        <h2 className="text-white font-semibold mb-4">Service Breakdown — This Month</h2>
        <div className="flex items-center gap-6">
          <div className="relative flex-shrink-0">
            <ResponsiveContainer width={220} height={220}>
              <PieChart>
                <Pie
                  data={serviceBreakdown}
                  cx="50%"
                  cy="50%"
                  innerRadius={70}
                  outerRadius={100}
                  paddingAngle={3}
                  dataKey="value"
                  startAngle={90}
                  endAngle={-270}
                >
                  {serviceBreakdown.map((entry, i) => (
                    <Cell key={i} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip
                  formatter={(value) => [`$${value.toLocaleString()}`, '']}
                  contentStyle={{ background: '#1e293b', border: '1px solid #334155', borderRadius: '8px', color: '#fff' }}
                />
              </PieChart>
            </ResponsiveContainer>
            <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
              <div className="text-center">
                <div className="text-white font-bold text-lg leading-none">$8,350</div>
                <div className="text-slate-400 text-xs mt-1">/mo</div>
              </div>
            </div>
          </div>

          <div className="flex-1 space-y-3">
            {serviceBreakdown.map((item, i) => (
              <div key={i} className="flex items-center gap-3">
                <span className="w-3 h-3 rounded-full flex-shrink-0" style={{ backgroundColor: item.color }} />
                <span className="text-slate-300 text-sm flex-1">{item.name}</span>
                <div className="flex items-center gap-3">
                  <div className="w-24 h-1.5 bg-slate-700 rounded-full overflow-hidden">
                    <div
                      className="h-full rounded-full"
                      style={{
                        width: `${(item.value / 8350) * 100}%`,
                        backgroundColor: item.color
                      }}
                    />
                  </div>
                  <span className="text-white font-medium text-sm w-16 text-right">
                    ${item.value.toLocaleString()}
                  </span>
                  <span className="text-slate-500 text-xs w-10 text-right">
                    {Math.round((item.value / 8350) * 100)}%
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
