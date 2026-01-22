import { useEffect, useState, useRef } from "react";
import { motion } from "framer-motion";
import { Terminal } from "lucide-react";

interface LogEntry {
  timestamp: string;
  level: "INFO" | "WARN" | "ERROR" | "DEBUG";
  message: string;
}

const initialLogs: LogEntry[] = [
  { timestamp: "00:00:01.234", level: "INFO", message: "Booting kernel v4.2.1..." },
  { timestamp: "00:00:01.456", level: "INFO", message: "Initializing HAL layer" },
  { timestamp: "00:00:01.789", level: "INFO", message: "Clock configuration: HSE 25MHz -> SYSCLK 480MHz" },
  { timestamp: "00:00:02.012", level: "INFO", message: "Enabling FPU co-processor" },
  { timestamp: "00:00:02.234", level: "INFO", message: "Configuring MPU regions" },
  { timestamp: "00:00:02.567", level: "DEBUG", message: "UART1 initialized at 115200 baud" },
  { timestamp: "00:00:02.789", level: "INFO", message: "Starting RTOS scheduler" },
];

const possibleLogs: LogEntry[] = [
  { timestamp: "", level: "INFO", message: "Sensor task: Reading ADC channel 0" },
  { timestamp: "", level: "DEBUG", message: "WiFi: Signal strength -65 dBm" },
  { timestamp: "", level: "INFO", message: "Data logger: Buffer 45% full" },
  { timestamp: "", level: "WARN", message: "Temperature sensor: Value out of range (85°C)" },
  { timestamp: "", level: "INFO", message: "CAN: Message ID 0x123 received" },
  { timestamp: "", level: "DEBUG", message: "PWM: Duty cycle updated to 75%" },
  { timestamp: "", level: "INFO", message: "USB: Device enumerated successfully" },
  { timestamp: "", level: "ERROR", message: "I2C: NACK received from device 0x48" },
  { timestamp: "", level: "INFO", message: "Task switch: Sensor_Acq -> WiFi_Stack" },
  { timestamp: "", level: "DEBUG", message: "Heap usage: 24.5KB / 64KB" },
  { timestamp: "", level: "INFO", message: "DMA transfer complete: 256 bytes" },
  { timestamp: "", level: "WARN", message: "Watchdog: Timer reset pending" },
];

const ConsoleOutput = () => {
  const [logs, setLogs] = useState<LogEntry[]>(initialLogs);
  const consoleRef = useRef<HTMLDivElement>(null);
  const timeRef = useRef(2.789);

  useEffect(() => {
    const interval = setInterval(() => {
      timeRef.current += Math.random() * 0.5 + 0.1;
      const timestamp = formatTime(timeRef.current);
      const randomLog = possibleLogs[Math.floor(Math.random() * possibleLogs.length)];
      
      setLogs((prev) => {
        const newLogs = [...prev, { ...randomLog, timestamp }];
        if (newLogs.length > 20) {
          return newLogs.slice(-20);
        }
        return newLogs;
      });
    }, 1500);

    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    if (consoleRef.current) {
      consoleRef.current.scrollTop = consoleRef.current.scrollHeight;
    }
  }, [logs]);

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `00:${mins.toString().padStart(2, "0")}:${secs.toFixed(3).padStart(6, "0")}`;
  };

  const getLevelColor = (level: string) => {
    switch (level) {
      case "ERROR":
        return "text-destructive";
      case "WARN":
        return "text-warning";
      case "DEBUG":
        return "text-info";
      default:
        return "text-success";
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="card-elevated overflow-hidden h-full flex flex-col"
    >
      <div className="flex items-center gap-2 px-4 py-3 border-b border-border bg-muted/30">
        <Terminal className="w-4 h-4 text-muted-foreground" />
        <span className="font-medium text-foreground text-sm">Console Output</span>
        <div className="ml-auto flex items-center gap-2">
          <div className="w-2 h-2 rounded-full bg-success animate-pulse" />
          <span className="text-xs text-muted-foreground">Live</span>
        </div>
      </div>

      <div
        ref={consoleRef}
        className="console-output flex-1 overflow-y-auto scrollbar-thin"
      >
        {logs.map((log, index) => (
          <motion.div
            key={`${log.timestamp}-${index}`}
            initial={{ opacity: 0, x: -10 }}
            animate={{ opacity: 1, x: 0 }}
            className="flex gap-2 py-0.5"
          >
            <span className="text-muted-foreground shrink-0">[{log.timestamp}]</span>
            <span className={`shrink-0 font-semibold ${getLevelColor(log.level)}`}>
              [{log.level}]
            </span>
            <span className="text-background/90">{log.message}</span>
          </motion.div>
        ))}
        <div className="flex items-center gap-1 mt-2">
          <span className="text-success">$</span>
          <span className="w-2 h-4 bg-success/80 animate-pulse" />
        </div>
      </div>
    </motion.div>
  );
};

export default ConsoleOutput;
