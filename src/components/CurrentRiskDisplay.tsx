
import { CircleCheck, CircleAlert, CircleX } from "lucide-react";
import { cn } from "@/lib/utils";

interface CurrentRiskDisplayProps {
  fireRisk: number;
  radiationRisk: number;
  soilRisk: number;
}

const RiskIndicator = ({ value, label }: { value: number; label: string }) => {
  const percentage = Math.round(value * 100);
  let Icon = CircleCheck;
  let colorClass = "text-green-500";
  let bgClass = "bg-green-50";

  if (percentage > 60) {
    Icon = CircleX;
    colorClass = "text-red-500";
    bgClass = "bg-red-50";
  } else if (percentage > 30) {
    Icon = CircleAlert;
    colorClass = "text-yellow-500";
    bgClass = "bg-yellow-50";
  }

  return (
    <div className={cn("p-4 rounded-lg", bgClass)}>
      <div className="flex items-center gap-2">
        <Icon className={colorClass} size={24} />
        <h3 className="text-lg font-semibold">{label}</h3>
      </div>
      <p className={cn("text-2xl font-bold mt-2", colorClass)}>{percentage}%</p>
    </div>
  );
};

const CurrentRiskDisplay = ({ fireRisk, radiationRisk, soilRisk }: CurrentRiskDisplayProps) => {
  return (
    <div className="mb-6">
      <h2 className="text-2xl font-semibold mb-4 text-gray-800">Current Risk Levels</h2>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <RiskIndicator value={fireRisk} label="Fire Risk" />
        <RiskIndicator value={radiationRisk} label="Radiation Risk" />
        <RiskIndicator value={soilRisk} label="Soil Risk" />
      </div>
    </div>
  );
};

export default CurrentRiskDisplay;
