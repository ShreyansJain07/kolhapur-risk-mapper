
import { Sector } from 'recharts';

interface PCAPieSectorProps {
  cx: number;
  cy: number;
  midAngle: number;
  innerRadius: number;
  outerRadius: number;
  startAngle: number;
  endAngle: number;
  fill: string;
  payload: {
    name: string;
    value: number;
  };
  percent: number;
  value: number;
}

export const PCAPieSector = (props: PCAPieSectorProps) => {
  const { 
    cx, cy, innerRadius, outerRadius, startAngle, endAngle,
    fill, payload, value 
  } = props;
  
  return (
    <g>
      <Sector
        cx={cx}
        cy={cy}
        innerRadius={innerRadius}
        outerRadius={outerRadius + 10}
        startAngle={startAngle}
        endAngle={endAngle}
        fill={fill}
      />
      <text x={cx} y={cy - 18} textAnchor="middle" fill="#888">
        {payload.name}
      </text>
      <text x={cx} y={cy + 5} textAnchor="middle" fill="#333" fontSize={14}>
        {`${(value * 100).toFixed(1)}%`}
      </text>
      <text x={cx} y={cy + 25} textAnchor="middle" fill="#999" fontSize={12}>
        (Weight: {payload.value.toFixed(2)})
      </text>
    </g>
  );
};
