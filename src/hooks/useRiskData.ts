
import { useState } from 'react';

interface RiskDataPoint {
  predicted: boolean;
  quarter: number;
  time: string;
  value: number;
  year: number;
}

interface RiskData {
  fire_risk: RiskDataPoint[];
  radiation_risk: RiskDataPoint[];
  soil_risk: RiskDataPoint[];
}

const mockRiskData: RiskData = {
  fire_risk: [
    {"predicted":false,"quarter":1,"time":"2020 Q1","value":0.29,"year":2020},
    {"predicted":false,"quarter":2,"time":"2020 Q2","value":0.35,"year":2020},
    {"predicted":false,"quarter":3,"time":"2020 Q3","value":0.52,"year":2020},
    {"predicted":false,"quarter":4,"time":"2020 Q4","value":0.51,"year":2020},
    {"predicted":false,"quarter":1,"time":"2021 Q1","value":0.26,"year":2021},
    {"predicted":false,"quarter":2,"time":"2021 Q2","value":0.45,"year":2021},
    {"predicted":false,"quarter":3,"time":"2021 Q3","value":0.62,"year":2021},
    {"predicted":false,"quarter":4,"time":"2021 Q4","value":0.57,"year":2021},
    {"predicted":false,"quarter":1,"time":"2022 Q1","value":0.27,"year":2022},
    {"predicted":false,"quarter":2,"time":"2022 Q2","value":0.37,"year":2022},
    {"predicted":false,"quarter":3,"time":"2022 Q3","value":0.61,"year":2022},
    {"predicted":false,"quarter":4,"time":"2022 Q4","value":0.5,"year":2022},
    {"predicted":false,"quarter":1,"time":"2023 Q1","value":0.23,"year":2023},
    {"predicted":false,"quarter":2,"time":"2023 Q2","value":0.39,"year":2023},
    {"predicted":false,"quarter":3,"time":"2023 Q3","value":0.62,"year":2023},
    {"predicted":false,"quarter":4,"time":"2023 Q4","value":0.56,"year":2023},
    {"predicted":false,"quarter":1,"time":"2024 Q1","value":0.27,"year":2024},
    {"predicted":false,"quarter":2,"time":"2024 Q2","value":0.3,"year":2024},
    {"predicted":false,"quarter":3,"time":"2024 Q3","value":0.53,"year":2024},
    {"predicted":false,"quarter":4,"time":"2024 Q4","value":0.55,"year":2024},
    {"predicted":true,"quarter":1,"time":"2025 Q1","value":0.47,"year":2025},
    {"predicted":true,"quarter":2,"time":"2025 Q2","value":0.48,"year":2025}
  ],
  radiation_risk: [
    {"predicted":false,"quarter":1,"time":"2020 Q1","value":0.35,"year":2020},
    {"predicted":false,"quarter":2,"time":"2020 Q2","value":0.36,"year":2020},
    {"predicted":false,"quarter":3,"time":"2020 Q3","value":0.53,"year":2020},
    {"predicted":false,"quarter":4,"time":"2020 Q4","value":0.53,"year":2020},
    {"predicted":false,"quarter":1,"time":"2021 Q1","value":0.27,"year":2021},
    {"predicted":false,"quarter":2,"time":"2021 Q2","value":0.43,"year":2021},
    {"predicted":false,"quarter":3,"time":"2021 Q3","value":0.63,"year":2021},
    {"predicted":false,"quarter":4,"time":"2021 Q4","value":0.59,"year":2021},
    {"predicted":false,"quarter":1,"time":"2022 Q1","value":0.3,"year":2022},
    {"predicted":false,"quarter":2,"time":"2022 Q2","value":0.37,"year":2022},
    {"predicted":false,"quarter":3,"time":"2022 Q3","value":0.63,"year":2022},
    {"predicted":false,"quarter":4,"time":"2022 Q4","value":0.54,"year":2022},
    {"predicted":false,"quarter":1,"time":"2023 Q1","value":0.26,"year":2023},
    {"predicted":false,"quarter":2,"time":"2023 Q2","value":0.37,"year":2023},
    {"predicted":false,"quarter":3,"time":"2023 Q3","value":0.58,"year":2023},
    {"predicted":false,"quarter":4,"time":"2023 Q4","value":0.57,"year":2023},
    {"predicted":false,"quarter":1,"time":"2024 Q1","value":0.3,"year":2024},
    {"predicted":false,"quarter":2,"time":"2024 Q2","value":0.3,"year":2024},
    {"predicted":false,"quarter":3,"time":"2024 Q3","value":0.53,"year":2024},
    {"predicted":false,"quarter":4,"time":"2024 Q4","value":0.55,"year":2024},
    {"predicted":true,"quarter":1,"time":"2025 Q1","value":0.47,"year":2025},
    {"predicted":true,"quarter":2,"time":"2025 Q2","value":0.47,"year":2025}
  ],
  soil_risk: [
    {"predicted":false,"quarter":1,"time":"2020 Q1","value":0.64,"year":2020},
    {"predicted":false,"quarter":2,"time":"2020 Q2","value":0.6,"year":2020},
    {"predicted":false,"quarter":3,"time":"2020 Q3","value":0.48,"year":2020},
    {"predicted":false,"quarter":4,"time":"2020 Q4","value":0.46,"year":2020},
    {"predicted":false,"quarter":1,"time":"2021 Q1","value":0.71,"year":2021},
    {"predicted":false,"quarter":2,"time":"2021 Q2","value":0.55,"year":2021},
    {"predicted":false,"quarter":3,"time":"2021 Q3","value":0.38,"year":2021},
    {"predicted":false,"quarter":4,"time":"2021 Q4","value":0.41,"year":2021},
    {"predicted":false,"quarter":1,"time":"2022 Q1","value":0.69,"year":2022},
    {"predicted":false,"quarter":2,"time":"2022 Q2","value":0.61,"year":2022},
    {"predicted":false,"quarter":3,"time":"2022 Q3","value":0.38,"year":2022},
    {"predicted":false,"quarter":4,"time":"2022 Q4","value":0.46,"year":2022},
    {"predicted":false,"quarter":1,"time":"2023 Q1","value":0.73,"year":2023},
    {"predicted":false,"quarter":2,"time":"2023 Q2","value":0.59,"year":2023},
    {"predicted":false,"quarter":3,"time":"2023 Q3","value":0.42,"year":2023},
    {"predicted":false,"quarter":4,"time":"2023 Q4","value":0.42,"year":2023},
    {"predicted":false,"quarter":1,"time":"2024 Q1","value":0.69,"year":2024},
    {"predicted":false,"quarter":2,"time":"2024 Q2","value":0.67,"year":2024},
    {"predicted":false,"quarter":3,"time":"2024 Q3","value":0.48,"year":2024},
    {"predicted":false,"quarter":4,"time":"2024 Q4","value":0.45,"year":2024},
    {"predicted":true,"quarter":1,"time":"2025 Q1","value":0.52,"year":2025},
    {"predicted":true,"quarter":2,"time":"2025 Q2","value":0.52,"year":2025}
  ]
};

export const useRiskData = () => {
  const [isLoading, setIsLoading] = useState(false);
  const [riskData, setRiskData] = useState<RiskData | null>(null);
  const [isGenerated, setIsGenerated] = useState(false);

  const fetchRiskData = () => {
    setIsLoading(true);
    setIsGenerated(false);
    
    // Simulate API call with timeout
    return new Promise<RiskData>((resolve) => {
      setTimeout(() => {
        resolve(mockRiskData);
      }, 5000);
    }).then((data) => {
      setRiskData(data);
      setIsLoading(false);
      setIsGenerated(true);
    });
  };

  return { riskData, isLoading, isGenerated, fetchRiskData };
};
