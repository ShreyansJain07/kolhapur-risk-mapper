
import { PieChart, Pie, Cell, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { RiskDataPoint, COLORS, normalizeData } from '../../utils/pcaData';
import { PCATooltip } from './PCATooltip';
import { PCAPieSector } from './PCAPieSector';

interface RiskPieChartProps {
  data: RiskDataPoint[];
  title: string;
  activeIndex: number;
  onPieEnter: (_: any, index: number) => void;
}

export const RiskPieChart = ({ data, title, activeIndex, onPieEnter }: RiskPieChartProps) => {
  const normalizedData = normalizeData(data);

  return (
    <>
      <h3 className="text-lg font-medium mb-4 text-center">{title}</h3>
      <ResponsiveContainer width="100%" height="100%">
        <PieChart>
          <Pie
            data={normalizedData}
            cx="50%"
            cy="50%"
            labelLine={false}
            activeIndex={activeIndex}
            activeShape={PCAPieSector}
            innerRadius={70}
            outerRadius={120}
            fill="#8884d8"
            dataKey="value"
            onMouseEnter={onPieEnter}
          >
            {normalizedData.map((entry, index) => (
              <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
            ))}
          </Pie>
          <Tooltip content={<PCATooltip />} />
          <Legend layout="vertical" verticalAlign="middle" align="right" />
        </PieChart>
      </ResponsiveContainer>
    </>
  );
};
