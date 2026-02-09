import React from 'react';
import { Memory } from '../types';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from 'recharts';
import { Globe } from 'lucide-react';

interface StatsViewProps {
  memories: Memory[];
}

const StatsView: React.FC<StatsViewProps> = ({ memories }) => {
  // Simple aggregation by "country" (simulated by extracting last part of location name if not explicit)
  // In a real app, reverse geocoding would provide country codes.
  const countryCounts: Record<string, number> = {};

  memories.forEach(mem => {
    // Hacky extraction for demo purposes assuming "City, Country" format or simplified
    const parts = mem.location.name.split(',');
    const country = parts.length > 1 ? parts[parts.length - 1].trim() : 'Unknown';
    countryCounts[country] = (countryCounts[country] || 0) + 1;
  });

  const data = Object.entries(countryCounts)
    .map(([name, count]) => ({ name, count }))
    .sort((a, b) => b.count - a.count);

  const colors = ['#6366f1', '#8b5cf6', '#d946ef', '#ec4899', '#f43f5e'];

  return (
    <div className="p-6 space-y-8">
      <div className="flex items-center space-x-3 mb-6">
        <div className="p-3 bg-indigo-100 rounded-full text-indigo-600">
          <Globe size={24} />
        </div>
        <div>
          <h2 className="text-2xl font-bold text-slate-800">Travel Stats</h2>
          <p className="text-slate-500">Your journey in numbers</p>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div className="bg-white p-4 rounded-xl shadow-sm border border-slate-100 text-center">
          <div className="text-3xl font-bold text-indigo-600">{memories.length}</div>
          <div className="text-sm text-slate-500 uppercase tracking-wide font-medium">Check-ins</div>
        </div>
        <div className="bg-white p-4 rounded-xl shadow-sm border border-slate-100 text-center">
          <div className="text-3xl font-bold text-fuchsia-600">{Object.keys(countryCounts).length}</div>
          <div className="text-sm text-slate-500 uppercase tracking-wide font-medium">Regions</div>
        </div>
      </div>

      <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-100 h-80">
        <h3 className="font-semibold text-slate-700 mb-4">Top Regions Visited</h3>
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data} layout="vertical" margin={{ top: 5, right: 30, left: 40, bottom: 5 }}>
            <XAxis type="number" hide />
            <YAxis type="category" dataKey="name" width={80} tick={{fontSize: 12}} />
            <Tooltip 
              contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
              cursor={{fill: '#f1f5f9'}}
            />
            <Bar dataKey="count" radius={[0, 4, 4, 0]}>
              {data.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={colors[index % colors.length]} />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
};

export default StatsView;
