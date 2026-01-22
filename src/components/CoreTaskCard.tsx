import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Cpu, Activity } from "lucide-react";

interface Task {
  id: string;
  name: string;
  priority: "high" | "med" | "low";
}

interface CoreTaskCardProps {
  coreId: number;
  coreName: string;
  processor: string;
}

const allTasks: Task[] = [
  { id: "1", name: "WiFi_Stack", priority: "high" },
  { id: "2", name: "Sensor_Acq", priority: "med" },
  { id: "3", name: "Data_Logger", priority: "med" },
  { id: "4", name: "LED_Blink", priority: "low" },
  { id: "5", name: "USB_Handler", priority: "high" },
  { id: "6", name: "ADC_Sample", priority: "med" },
  { id: "7", name: "PWM_Control", priority: "low" },
  { id: "8", name: "CAN_Bus", priority: "high" },
  { id: "9", name: "Timer_ISR", priority: "high" },
  { id: "10", name: "RTOS_Idle", priority: "low" },
];

const CoreTaskCard = ({ coreId, coreName, processor }: CoreTaskCardProps) => {
  const [tasks, setTasks] = useState<Task[]>(() => {
    if (coreId === 0) {
      return [allTasks[0], allTasks[1], allTasks[2]];
    }
    return [allTasks[3]];
  });

  useEffect(() => {
    const interval = setInterval(() => {
      setTasks((prevTasks) => {
        // Random chance to add or remove a task
        const action = Math.random();
        
        if (action < 0.3 && prevTasks.length > 1) {
          // Remove random task
          const removeIndex = Math.floor(Math.random() * prevTasks.length);
          return prevTasks.filter((_, i) => i !== removeIndex);
        } else if (action > 0.7 && prevTasks.length < 5) {
          // Add random task
          const availableTasks = allTasks.filter(t => !prevTasks.find(pt => pt.id === t.id));
          if (availableTasks.length > 0) {
            const newTask = availableTasks[Math.floor(Math.random() * availableTasks.length)];
            return [...prevTasks, newTask];
          }
        }
        return prevTasks;
      });
    }, 3000);

    return () => clearInterval(interval);
  }, []);

  const getPriorityBadge = (priority: string) => {
    switch (priority) {
      case "high":
        return "task-badge-high";
      case "med":
        return "task-badge-med";
      default:
        return "task-badge-low";
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="card-elevated p-4"
    >
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
            <Cpu className="w-5 h-5 text-primary" />
          </div>
          <div>
            <h4 className="font-semibold text-foreground">{coreName}</h4>
            <p className="text-xs text-muted-foreground">{processor}</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <Activity className="w-4 h-4 text-success animate-pulse" />
          <span className="text-sm font-medium text-foreground">Active Tasks: {tasks.length}</span>
        </div>
      </div>

      <div className="space-y-2">
        <AnimatePresence mode="popLayout">
          {tasks.map((task) => (
            <motion.div
              key={task.id}
              initial={{ opacity: 0, x: -20, height: 0 }}
              animate={{ opacity: 1, x: 0, height: "auto" }}
              exit={{ opacity: 0, x: 20, height: 0 }}
              layout
              className="flex items-center justify-between p-2 rounded-lg bg-muted/50"
            >
              <div className="flex items-center gap-2">
                <span className={getPriorityBadge(task.priority)}>
                  {task.priority.toUpperCase()}
                </span>
                <span className="text-sm font-mono text-foreground">{task.name}</span>
              </div>
              <div className="w-2 h-2 rounded-full bg-success animate-pulse" />
            </motion.div>
          ))}
        </AnimatePresence>
      </div>
    </motion.div>
  );
};

export default CoreTaskCard;
