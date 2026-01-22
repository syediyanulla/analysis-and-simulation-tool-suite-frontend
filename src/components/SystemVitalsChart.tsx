import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { LineChart, Line, XAxis, YAxis, ResponsiveContainer, Tooltip, Area, AreaChart } from "recharts";
import { Cpu, HardDrive } from "lucide-react";

interface ChartData {
  time: string;
  value: number;
}

interface SystemVitalsChartProps {
  title: string;
  icon: "cpu" | "ram";
  color: string;
  initialValue: number;
}

const generateInitialData = (baseValue: number): ChartData[] => {
  const data: ChartData[] = [];
  for (let i = 20; i >= 0; i--) {
    data.push({
      time: `${i}s`,
      value: baseValue + (Math.random() - 0.5) * 20,
    });
  }
  return data;
};

const SystemVitalsChart = ({ title, icon, color, initialValue }: SystemVitalsChartProps) => {
  const [data, setData] = useState<ChartData[]>(() => generateInitialData(initialValue));
  const [currentValue, setCurrentValue] = useState(initialValue);

  useEffect(() => {
    const interval = setInterval(() => {
      setData((prevData) => {
        const newValue = Math.max(10, Math.min(95, currentValue + (Math.random() - 0.5) * 15));
        setCurrentValue(newValue);
        
        const newData = [...prevData.slice(1), { time: "0s", value: newValue }];
        return newData.map((d, i) => ({ ...d, time: `${20 - i}s` }));
      });
    }, 1000);

    return () => clearInterval(interval);
  }, [currentValue]);

  const IconComponent = icon === "cpu" ? Cpu : HardDrive;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="card-elevated p-4"
    >
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg flex items-center justify-center" style={{ backgroundColor: `${color}20` }}>
            <IconComponent className="w-4 h-4" style={{ color }} />
          </div>
          <span className="font-medium text-foreground">{title}</span>
        </div>
        <div className="flex items-center gap-2">
          <motion.span
            key={currentValue}
            initial={{ scale: 1.2 }}
            animate={{ scale: 1 }}
            className="text-2xl font-bold"
            style={{ color }}
          >
            {currentValue.toFixed(1)}%
          </motion.span>
        </div>
      </div>

      <div className="h-32">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={data}>
            <defs>
              <linearGradient id={`gradient-${title}`} x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor={color} stopOpacity={0.3} />
                <stop offset="100%" stopColor={color} stopOpacity={0} />
              </linearGradient>
            </defs>
            <XAxis 
              dataKey="time" 
              tick={{ fontSize: 10, fill: 'hsl(var(--muted-foreground))' }}
              axisLine={false}
              tickLine={false}
            />
            <YAxis 
              domain={[0, 100]} 
              tick={{ fontSize: 10, fill: 'hsl(var(--muted-foreground))' }}
              axisLine={false}
              tickLine={false}
              width={30}
            />
            <Tooltip
              contentStyle={{
                backgroundColor: 'hsl(var(--card))',
                border: '1px solid hsl(var(--border))',
                borderRadius: '8px',
                fontSize: '12px',
              }}
            />
            <Area
              type="monotone"
              dataKey="value"
              stroke={color}
              strokeWidth={2}
              fill={`url(#gradient-${title})`}
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </motion.div>
  );
};

export default SystemVitalsChart;
