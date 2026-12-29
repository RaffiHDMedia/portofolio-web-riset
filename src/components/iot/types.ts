export type NodeId = "NODE-01" | "NODE-02";

export type ActuatorKey = "pump" | "growlight" | "exhaust" | "valve";

export type EventLogSource = "MANUAL" | "AUTO" | "TIMER" | "ALERT" | "SYSTEM";

export interface SensorSnapshot {
  temperature: number; // °C
  soilMoisture: number; // %
  lightIntensity: number; // lux
  powerDraw: number; // W
}

export interface TelemetryPoint {
  time: string; // HH:MM:SS
  temperature: number;
  soilMoisture: number;
  lightIntensity: number;
  powerDraw: number;
}

export interface ActuatorDevice {
  key: ActuatorKey;
  name: string;
  shortDesc: string;
  channel: string;
  gpio: string;
  wattage: number;
  isOn: boolean;
  autoOffEnabled: boolean;
  autoOffDurationSec: number;
  remainingSec: number | null;
}

export interface AutoThresholdConfig {
  enabled: boolean;
  minMoisture: number; // % slider range 25..80
  hysteresis: number; // % offset to auto-stop pump
}

export interface AlertItem {
  id: string;
  severity: "warning" | "critical";
  title: string;
  currentText: string;
  recommendedText: string;
  recommendation: string;
  timestamp: string;
}

export interface EventLogEntry {
  id: string;
  timestamp: string; // HH:MM:SS
  nodeId: NodeId;
  source: EventLogSource;
  message: string;
}

export interface NodeHardwareInfo {
  mcu: string;
  ip: string;
  broker: string;
  firmware: string;
  rssiDbm: number;
  pingMs: number;
  uptimeHours: number;
  baseIdleWatt: number;
  ambientTemp: number;
  ambientLight: number;
}

export interface NodeState {
  id: NodeId;
  code: string;
  name: string;
  subtitle: string;
  zoneLabel: string;
  hardware: NodeHardwareInfo;
  sensors: SensorSnapshot;
  previousSensors: SensorSnapshot;
  history: TelemetryPoint[];
  actuators: Record<ActuatorKey, ActuatorDevice>;
  selectedActuator: ActuatorKey;
  threshold: AutoThresholdConfig;
  /** 6 time rows (22:00..07:00) x 7 days (Sen..Min), value 0..10 cycles/hr */
  heatmap: number[][];
  alerts: AlertItem[];
  manualPulseRemainingSec: number | null;
  lastUpdated: string;
}

export interface IotDemoState {
  activeNodeId: NodeId;
  nodes: Record<NodeId, NodeState>;
  logs: EventLogEntry[];
}
