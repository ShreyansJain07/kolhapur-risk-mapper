import React, { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "./ui/card";
import { Label } from "./ui/label";
import { Input } from "./ui/input";
import { Button } from "./ui/button";
import { Calendar } from "./ui/calendar";
import { format } from "date-fns";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { CalendarIcon } from "lucide-react";
import { cn } from "@/lib/utils";

interface IndexInputsProps {
  onAnalyze: (
    ndwi: number,
    cvi: number,
    ndvi: number,
    lst: number,
    agbd: number,
    evi: number,
    treecover: number
  ) => void;
  isLoading: boolean;
}

const IndexInputs = ({ onAnalyze, isLoading }: IndexInputsProps) => {
  const [date, setDate] = useState<Date | undefined>(new Date());

  // State for the 7 indices
  const [indices, setIndices] = useState({
    ndwi: 0.5,
    cvi: 0.6,
    ndvi: 0.4,
    lst: 0.5,
    agbd: 0.3,
    evi: 0.4,
    treecover: 0.5,
  });

  const handleInputChange = (index: keyof typeof indices, value: number) => {
    setIndices((prev) => ({
      ...prev,
      [index]: value,
    }));
  };

  return (
    <Card className="mb-6">
      <CardHeader>
        <CardTitle className="text-lg">Risk Analysis Parameters</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {/* Date Picker */}
          <div className="space-y-2">
            <Label htmlFor="date">Analysis Date</Label>
            <Popover>
              <PopoverTrigger asChild>
                <Button
                  id="date"
                  variant={"outline"}
                  className={cn(
                    "w-full justify-start text-left font-normal",
                    !date && "text-muted-foreground"
                  )}
                >
                  <CalendarIcon className="mr-2 h-4 w-4" />
                  {date ? format(date, "PPP") : <span>Pick a date</span>}
                </Button>
              </PopoverTrigger>
              <PopoverContent
                className="w-auto p-0 pointer-events-auto"
                align="start"
              >
                <Calendar
                  mode="single"
                  selected={date}
                  onSelect={setDate}
                  initialFocus
                  className={cn("p-3 pointer-events-auto")}
                />
              </PopoverContent>
            </Popover>
          </div>

          {/* NDWI Index */}
          <div className="space-y-2">
            <Label htmlFor="ndwi">NDWI Index</Label>
            <Input
              id="ndwi"
              type="number"
              min="0"
              max="1"
              step="0.1"
              value={indices.ndwi}
              onChange={(e) =>
                handleInputChange("ndwi", parseFloat(e.target.value))
              }
            />
          </div>

          {/* CVI Index */}
          <div className="space-y-2">
            <Label htmlFor="cvi">CVI Index</Label>
            <Input
              id="cvi"
              type="number"
              min="0"
              max="1"
              step="0.1"
              value={indices.cvi}
              onChange={(e) =>
                handleInputChange("cvi", parseFloat(e.target.value))
              }
            />
          </div>

          {/* NDVI Index */}
          <div className="space-y-2">
            <Label htmlFor="ndvi">NDVI Index</Label>
            <Input
              id="ndvi"
              type="number"
              min="0"
              max="1"
              step="0.1"
              value={indices.ndvi}
              onChange={(e) =>
                handleInputChange("ndvi", parseFloat(e.target.value))
              }
            />
          </div>

          {/* LST Index */}
          <div className="space-y-2">
            <Label htmlFor="lst">LST Index</Label>
            <Input
              id="lst"
              type="number"
              min="0"
              max="1"
              step="0.1"
              value={indices.lst}
              onChange={(e) =>
                handleInputChange("lst", parseFloat(e.target.value))
              }
            />
          </div>

          {/* AGBD Index */}
          <div className="space-y-2">
            <Label htmlFor="agbd">AGBD Index</Label>
            <Input
              id="agbd"
              type="number"
              min="0"
              max="1"
              step="0.1"
              value={indices.agbd}
              onChange={(e) =>
                handleInputChange("agbd", parseFloat(e.target.value))
              }
            />
          </div>

          {/* EVI Index */}
          <div className="space-y-2">
            <Label htmlFor="evi">EVI Index</Label>
            <Input
              id="evi"
              type="number"
              min="0"
              max="1"
              step="0.1"
              value={indices.evi}
              onChange={(e) =>
                handleInputChange("evi", parseFloat(e.target.value))
              }
            />
          </div>

          {/* Treecover Index */}
          <div className="space-y-2">
            <Label htmlFor="treecover">Treecover Index</Label>
            <Input
              id="treecover"
              type="number"
              min="0"
              max="1"
              step="0.1"
              value={indices.treecover}
              onChange={(e) =>
                handleInputChange("treecover", parseFloat(e.target.value))
              }
            />
          </div>
        </div>

        <div className="mt-6">
          <Button
            onClick={() =>
              onAnalyze(
                indices.ndwi,
                indices.cvi,
                indices.ndvi,
                indices.lst,
                indices.agbd,
                indices.evi,
                indices.treecover
              )
            }
            className="w-full"
            disabled={isLoading}
          >
            {isLoading ? "Analyzing..." : "Analyze Risk"}
          </Button>
        </div>
      </CardContent>
    </Card>
  );
};

export default IndexInputs;
