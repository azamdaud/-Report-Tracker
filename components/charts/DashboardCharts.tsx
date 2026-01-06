import React from 'react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Legend
} from 'recharts';
import { SiteStats, Status } from '../../types';
import { STATUS_COLORS } from '../../constants';

interface TrendsChartProps {
  data: SiteStats[];
}

export const TrendsChart: React.FC<TrendsChartProps> = ({ data }) => {
  return (
    <ResponsiveContainer width="100%" height={250}>
      <BarChart data={data} margin={{ top: 10, right: 30, left: 0, bottom: 0 }}>
        <CartesianGrid strokeDasharray="3 3" stroke="#333" vertical={false} />
        <XAxis 
          dataKey="site" 
          stroke="#9E9E9E" 
          tick={{ fill: '#9E9E9E', fontSize: 12 }} 
          axisLine={false}
          tickLine={false}
        />
        <YAxis 
          stroke="#9E9E9E" 
          tick={{ fill: '#9E9E9E', fontSize: 12 }} 
          axisLine={false}
          tickLine={false}
        />
        <Tooltip 
          contentStyle={{ backgroundColor: '#1E1E1E', borderColor: '#333', color: '#E0E0E0' }}
          cursor={{ fill: '#ffffff10' }}
        />
        <Bar dataKey="totalUploads" name="Total Reports" fill="#4B5563" radius={[4, 4, 0, 0]} barSize={30} />
        <Bar dataKey="pending" name="Pending" fill="#FFD600" radius={[4, 4, 0, 0]} barSize={30} />
      </BarChart>
    </ResponsiveContainer>
  );
};

interface DonutChartProps {
  statusCounts: { name: string; value: number }[];
}

export const ApprovalRing: React.FC<DonutChartProps> = ({ statusCounts }) => {
  return (
    <ResponsiveContainer width="100%" height={250}>
      <PieChart>
        <Pie
          data={statusCounts}
          cx="50%"
          cy="50%"
          innerRadius="70%"
          outerRadius="90%"
          paddingAngle={5}
          dataKey="value"
          stroke="none"
        >
          {statusCounts.map((entry, index) => (
            <Cell 
              key={`cell-${index}`} 
              fill={STATUS_COLORS[entry.name as Status] || '#9E9E9E'} 
            />
          ))}
        </Pie>
        <Tooltip 
           contentStyle={{ backgroundColor: '#1E1E1E', borderColor: '#333', color: '#E0E0E0' }}
        />
        <Legend 
          verticalAlign="bottom" 
          height={36} 
          iconType="circle"
          wrapperStyle={{ paddingTop: '20px' }}
        />
      </PieChart>
    </ResponsiveContainer>
  );
};