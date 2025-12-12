import React from 'react';
import { ResponsiveContainer, AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip } from 'recharts';

const data = Array.from({ length: 50 }).map((_, i) => ({
  time: i,
  price: 2020 + Math.random() * 10 + Math.sin(i / 5) * 5
}));

export const LiveChartView: React.FC = () => {
  return (
    <div className="h-full flex flex-col p-4">
      <h2 className="text-xl font-bold mb-4 text-gold">XAUUSD Live Chart</h2>
      <div className="flex-1 bg-neutral-900 border border-neutral-800 rounded p-4">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={data}>
            <defs>
              <linearGradient id="colorPrice" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#FFD700" stopOpacity={0.3}/>
                <stop offset="95%" stopColor="#FFD700" stopOpacity={0}/>
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="#333" />
            <XAxis dataKey="time" hide />
            <YAxis domain={['auto', 'auto']} orientation="right" tick={{fill: '#888'}} />
            <Tooltip 
                contentStyle={{ backgroundColor: '#111', border: '1px solid #333' }}
                itemStyle={{ color: '#FFD700' }}
            />
            <Area type="monotone" dataKey="price" stroke="#FFD700" fillOpacity={1} fill="url(#colorPrice)" />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
};
