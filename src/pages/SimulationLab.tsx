import { useState } from "react";
import { motion } from "framer-motion";
import { Cpu, ChevronDown } from "lucide-react";
import SystemVitalsChart from "@/components/SystemVitalsChart";
import CoreTaskCard from "@/components/CoreTaskCard";
import ConsoleOutput from "@/components/ConsoleOutput";

const mcuOptions = [
  { id: "stm32h7", name: "STM32H7 Dual Core", cores: ["Cortex-M7 @ 480MHz", "Cortex-M4 @ 240MHz"] },
  { id: "stm32f4", name: "STM32F4 Series", cores: ["Cortex-M4 @ 168MHz"] },
  { id: "esp32", name: "ESP32-S3", cores: ["Xtensa LX7 @ 240MHz", "Xtensa LX7 @ 240MHz"] },
  { id: "nrf52", name: "nRF52840", cores: ["Cortex-M4 @ 64MHz"] },
];

const SimulationLab = () => {
  const [selectedMcu, setSelectedMcu] = useState(mcuOptions[0]);
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);

  return (
    <div className="min-h-screen bg-background p-6">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex items-center justify-between mb-8"
        >
          <div>
            <h1 className="text-3xl font-bold text-foreground mb-2">Simulation Lab</h1>
            <p className="text-muted-foreground">Real-Time Hardware Twin Visualization</p>
          </div>

          {/* MCU Selector */}
          <div className="relative">
            <button
              onClick={() => setIsDropdownOpen(!isDropdownOpen)}
              className="flex items-center gap-3 px-4 py-3 bg-card border border-border rounded-lg hover:border-primary/50 transition-colors"
            >
              <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
                <Cpu className="w-5 h-5 text-primary" />
              </div>
              <div className="text-left">
                <p className="text-sm text-muted-foreground">Target MCU</p>
                <p className="font-medium text-foreground">{selectedMcu.name}</p>
              </div>
              <ChevronDown className={`w-5 h-5 text-muted-foreground transition-transform ${isDropdownOpen ? 'rotate-180' : ''}`} />
            </button>

            {isDropdownOpen && (
              <motion.div
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                className="absolute top-full left-0 right-0 mt-2 bg-card border border-border rounded-lg shadow-lg z-50 overflow-hidden"
              >
                {mcuOptions.map((mcu) => (
                  <button
                    key={mcu.id}
                    onClick={() => {
                      setSelectedMcu(mcu);
                      setIsDropdownOpen(false);
                    }}
                    className={`w-full px-4 py-3 text-left hover:bg-muted/50 transition-colors flex items-center gap-3 ${
                      selectedMcu.id === mcu.id ? 'bg-primary/5' : ''
                    }`}
                  >
                    <Cpu className={`w-5 h-5 ${selectedMcu.id === mcu.id ? 'text-primary' : 'text-muted-foreground'}`} />
                    <span className={selectedMcu.id === mcu.id ? 'text-foreground font-medium' : 'text-muted-foreground'}>
                      {mcu.name}
                    </span>
                  </button>
                ))}
              </motion.div>
            )}
          </div>
        </motion.div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Main Content - 2 columns */}
          <div className="lg:col-span-2 space-y-6">
            {/* System Vitals */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <SystemVitalsChart
                title="Total CPU Usage"
                icon="cpu"
                color="hsl(var(--primary))"
                initialValue={45}
              />
              <SystemVitalsChart
                title="RAM Usage"
                icon="ram"
                color="hsl(var(--info))"
                initialValue={62}
              />
            </div>

            {/* Core Task Allocation */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <CoreTaskCard
                coreId={0}
                coreName="Core 0"
                processor={selectedMcu.cores[0]}
              />
              {selectedMcu.cores.length > 1 && (
                <CoreTaskCard
                  coreId={1}
                  coreName="Core 1"
                  processor={selectedMcu.cores[1]}
                />
              )}
            </div>
          </div>

          {/* Console Output - 1 column */}
          <div className="lg:col-span-1 h-[600px]">
            <ConsoleOutput />
          </div>
        </div>
      </div>
    </div>
  );
};

export default SimulationLab;
