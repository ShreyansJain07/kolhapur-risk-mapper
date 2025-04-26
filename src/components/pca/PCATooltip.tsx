
interface PCATooltipProps {
  active?: boolean;
  payload?: any[];
}

export const PCATooltip = ({ active, payload }: PCATooltipProps) => {
  if (active && payload && payload.length) {
    return (
      <div className="bg-white p-3 border border-gray-200 shadow-md rounded-md">
        <p className="font-semibold">{payload[0].name}</p>
        <p className="text-sm">
          Loading: <span className="font-medium">{payload[0].value.toFixed(4)}</span>
        </p>
        <p className="text-sm">
          Weight: <span className="font-medium">{(payload[0].value * 100).toFixed(1)}%</span>
        </p>
      </div>
    );
  }
  return null;
};
