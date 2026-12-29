import type {
  AlertItem,
  IotDemoState,
  NodeState,
  SensorSnapshot,
  TelemetryPoint,
} from "./types";

export const HEATMAP_TIME_LABELS = [
  "22:00",
  "19:00",
  "16:00",
  "13:00",
  "10:00",
  "07:00",
] as const;

export const HEATMAP_DAY_LABELS = [
  "Sen",
  "Sel",
  "Rab",
  "Kam",
  "Jum",
  "Sab",
  "Min",
] as const;

/** Active slot index (19:00 row = index 1, today col = index 3) incremented on live irrigation */
export const ACTIVE_HEATMAP_CELL = { row: 1, col: 3 } as const;

export function deriveNodeAlerts(
  node: Pick<NodeState, "id" | "sensors" | "threshold" | "lastUpdated">
): AlertItem[] {
  const alerts: AlertItem[] = [];
  const { soilMoisture, temperature, powerDraw } = node.sensors;

  if (soilMoisture < node.threshold.minMoisture) {
    const isCritical = soilMoisture < node.threshold.minMoisture - 8;
    alerts.push({
      id: `${node.id}-moisture-low`,
      severity: isCritical ? "critical" : "warning",
      title: isCritical
        ? "Kelembapan Tanah Kritis"
        : "Kelembapan di Bawah Ambang",
      currentText: `Kelembapan Saat Ini: ${soilMoisture.toFixed(1)}%`,
      recommendedText: `Target Minimum: ${node.threshold.minMoisture}% – ${Math.min(
        85,
        node.threshold.minMoisture + 20
      )}%`,
      recommendation: node.threshold.enabled
        ? "Mode Auto-Threshold aktif. Pompa irigasi memulihkan media tanam."
        : "Aktifkan Pompa Irigasi atau klik Siram Manual untuk menaikkan kelembapan.",
      timestamp: node.lastUpdated,
    });
  }

  if (temperature >= 30.2) {
    alerts.push({
      id: `${node.id}-temp-high`,
      severity: temperature >= 33 ? "critical" : "warning",
      title: "Suhu Kanopi Meningkat",
      currentText: `Suhu Terbaca: ${temperature.toFixed(1)} °C`,
      recommendedText: "Rentang Ideal: 24.0 °C – 29.5 °C",
      recommendation:
        "Nyalakan Kipas Exhaust untuk menjaga sirkulasi udara dan mencegah stres termal.",
      timestamp: node.lastUpdated,
    });
  }

  if (powerDraw >= 185) {
    alerts.push({
      id: `${node.id}-power-peak`,
      severity: "warning",
      title: "Beban Daya Relai Tinggi",
      currentText: `Konsumsi Daya: ${Math.round(powerDraw)} W`,
      recommendedText: "Batas Efisien Kontinu: < 185 W",
      recommendation:
        "Aktifkan Auto-Off Timer pada aktuator daya besar untuk efisiensi PSU 24V.",
      timestamp: node.lastUpdated,
    });
  }

  if (alerts.length === 0) {
    alerts.push({
      id: `${node.id}-preventive`,
      severity: "warning",
      title: "Pengawasan Fluktuasi Evapotranspirasi",
      currentText: `Kelembapan Stabil: ${soilMoisture.toFixed(1)}% • Suhu ${temperature.toFixed(1)} °C`,
      recommendedText: `Batas Auto-Irigasi: ${node.threshold.minMoisture}%`,
      recommendation:
        "Seluruh sensor berada dalam batas aman. Kalibrasi probe kapasitif terjadwal 4 hari lagi.",
      timestamp: node.lastUpdated,
    });
  }

  return alerts.slice(0, 2);
}

const NODE_01_HISTORY: TelemetryPoint[] = [
  { time: "18:29:22", temperature: 28.6, soilMoisture: 58.1, lightIntensity: 14680, powerDraw: 112 },
  { time: "18:29:25", temperature: 28.5, soilMoisture: 57.8, lightIntensity: 14740, powerDraw: 113 },
  { time: "18:29:27", temperature: 28.6, soilMoisture: 57.4, lightIntensity: 14820, powerDraw: 111 },
  { time: "18:29:30", temperature: 28.7, soilMoisture: 57.1, lightIntensity: 14910, powerDraw: 112 },
  { time: "18:29:32", temperature: 28.5, soilMoisture: 56.8, lightIntensity: 14790, powerDraw: 114 },
  { time: "18:29:35", temperature: 28.4, soilMoisture: 56.5, lightIntensity: 14860, powerDraw: 112 },
  { time: "18:29:37", temperature: 28.5, soilMoisture: 56.2, lightIntensity: 14920, powerDraw: 111 },
  { time: "18:29:40", temperature: 28.4, soilMoisture: 55.9, lightIntensity: 14880, powerDraw: 112 },
  { time: "18:29:42", temperature: 28.6, soilMoisture: 55.7, lightIntensity: 14750, powerDraw: 113 },
  { time: "18:29:45", temperature: 28.5, soilMoisture: 55.4, lightIntensity: 14840, powerDraw: 112 },
  { time: "18:29:47", temperature: 28.4, soilMoisture: 55.1, lightIntensity: 14900, powerDraw: 111 },
  { time: "18:29:50", temperature: 28.5, soilMoisture: 54.9, lightIntensity: 14810, powerDraw: 112 },
  { time: "18:29:52", temperature: 28.4, soilMoisture: 54.8, lightIntensity: 14870, powerDraw: 113 },
  { time: "18:29:55", temperature: 28.3, soilMoisture: 54.7, lightIntensity: 14830, powerDraw: 112 },
  { time: "18:29:57", temperature: 28.4, soilMoisture: 54.6, lightIntensity: 14890, powerDraw: 112 },
  { time: "18:30:00", temperature: 28.4, soilMoisture: 54.6, lightIntensity: 14850, powerDraw: 112 },
];

const NODE_02_HISTORY: TelemetryPoint[] = [
  { time: "18:29:22", temperature: 31.4, soilMoisture: 36.2, lightIntensity: 4120, powerDraw: 140 },
  { time: "18:29:25", temperature: 31.3, soilMoisture: 36.6, lightIntensity: 4180, powerDraw: 142 },
  { time: "18:29:27", temperature: 31.3, soilMoisture: 37.0, lightIntensity: 4150, powerDraw: 141 },
  { time: "18:29:30", temperature: 31.2, soilMoisture: 37.5, lightIntensity: 4210, powerDraw: 141 },
  { time: "18:29:32", temperature: 31.2, soilMoisture: 37.9, lightIntensity: 4190, powerDraw: 143 },
  { time: "18:29:35", temperature: 31.1, soilMoisture: 38.3, lightIntensity: 4230, powerDraw: 141 },
  { time: "18:29:37", temperature: 31.1, soilMoisture: 38.7, lightIntensity: 4260, powerDraw: 140 },
  { time: "18:29:40", temperature: 31.0, soilMoisture: 39.1, lightIntensity: 4210, powerDraw: 141 },
  { time: "18:29:42", temperature: 31.0, soilMoisture: 39.4, lightIntensity: 4240, powerDraw: 142 },
  { time: "18:29:45", temperature: 30.9, soilMoisture: 39.8, lightIntensity: 4270, powerDraw: 141 },
  { time: "18:29:47", temperature: 30.9, soilMoisture: 40.1, lightIntensity: 4220, powerDraw: 141 },
  { time: "18:29:50", temperature: 30.8, soilMoisture: 40.4, lightIntensity: 4250, powerDraw: 142 },
  { time: "18:29:52", temperature: 30.9, soilMoisture: 40.6, lightIntensity: 4260, powerDraw: 140 },
  { time: "18:29:55", temperature: 30.8, soilMoisture: 40.8, lightIntensity: 4230, powerDraw: 141 },
  { time: "18:29:57", temperature: 30.8, soilMoisture: 41.0, lightIntensity: 4240, powerDraw: 141 },
  { time: "18:30:00", temperature: 30.8, soilMoisture: 41.2, lightIntensity: 4250, powerDraw: 141 },
];

const NODE_01_SENSORS: SensorSnapshot = {
  temperature: 28.4,
  soilMoisture: 54.6,
  lightIntensity: 14850,
  powerDraw: 112,
};

const NODE_02_SENSORS: SensorSnapshot = {
  temperature: 30.8,
  soilMoisture: 41.2,
  lightIntensity: 4250,
  powerDraw: 141,
};

const NODE_01_INITIAL: NodeState = {
  id: "NODE-01",
  code: "01",
  name: "Greenhouse A",
  subtitle: "Zona Hidroponik NFT • Blok Timur",
  zoneLabel: "NODE-01 Greenhouse A",
  hardware: {
    mcu: "ESP32-S3 DevKit",
    ip: "192.168.10.41",
    broker: "mqtt://192.168.10.5:1883",
    firmware: "v2.4.1-esp32",
    rssiDbm: -56,
    pingMs: 22,
    uptimeHours: 1860,
    baseIdleWatt: 27,
    ambientTemp: 29.0,
    ambientLight: 9300,
  },
  sensors: NODE_01_SENSORS,
  previousSensors: {
    temperature: 28.4,
    soilMoisture: 54.8,
    lightIntensity: 14890,
    powerDraw: 112,
  },
  history: NODE_01_HISTORY,
  actuators: {
    pump: {
      key: "pump",
      name: "Pompa Irigasi",
      shortDesc: "Drip 12V • 4.2 L/mnt",
      channel: "Relay CH-01",
      gpio: "GPIO 26",
      wattage: 65,
      isOn: false,
      autoOffEnabled: true,
      autoOffDurationSec: 30,
      remainingSec: null,
    },
    growlight: {
      key: "growlight",
      name: "Lampu Growlight",
      shortDesc: "LED Spektrum 4000K",
      channel: "Relay CH-02",
      gpio: "GPIO 27",
      wattage: 85,
      isOn: true,
      autoOffEnabled: false,
      autoOffDurationSec: 120,
      remainingSec: null,
    },
    exhaust: {
      key: "exhaust",
      name: "Kipas Exhaust",
      shortDesc: "Inline Fan 150mm PWM",
      channel: "Relay CH-03",
      gpio: "GPIO 14",
      wattage: 32,
      isOn: false,
      autoOffEnabled: true,
      autoOffDurationSec: 60,
      remainingSec: null,
    },
    valve: {
      key: "valve",
      name: "Valve Nutrisi",
      shortDesc: "Solenoid AB-Mix 1/2\"",
      channel: "Relay CH-04",
      gpio: "GPIO 12",
      wattage: 18,
      isOn: false,
      autoOffEnabled: true,
      autoOffDurationSec: 45,
      remainingSec: null,
    },
  },
  selectedActuator: "pump",
  threshold: {
    enabled: true,
    minMoisture: 48,
    hysteresis: 10,
  },
  heatmap: [
    [2, 3, 1, 4, 2, 1, 2], // 22:00
    [4, 5, 6, 4, 5, 3, 4], // 19:00
    [7, 6, 8, 7, 8, 5, 6], // 16:00
    [8, 9, 7, 9, 8, 6, 7], // 13:00
    [5, 6, 5, 7, 6, 4, 5], // 10:00
    [3, 4, 2, 3, 4, 2, 3], // 07:00
  ],
  alerts: [],
  manualPulseRemainingSec: null,
  lastUpdated: "18:30:00",
};

const NODE_02_INITIAL: NodeState = {
  id: "NODE-02",
  code: "02",
  name: "Ruang Pompa",
  subtitle: "Tandon Utama & Fertigasi • Blok Barat",
  zoneLabel: "NODE-02 Ruang Pompa",
  hardware: {
    mcu: "ESP32-WROOM-32D",
    ip: "192.168.10.42",
    broker: "mqtt://192.168.10.5:1883",
    firmware: "v2.4.1-esp32",
    rssiDbm: -63,
    pingMs: 31,
    uptimeHours: 2140,
    baseIdleWatt: 26,
    ambientTemp: 31.6,
    ambientLight: 4200,
  },
  sensors: NODE_02_SENSORS,
  previousSensors: {
    temperature: 30.8,
    soilMoisture: 41.0,
    lightIntensity: 4240,
    powerDraw: 141,
  },
  history: NODE_02_HISTORY,
  actuators: {
    pump: {
      key: "pump",
      name: "Pompa Irigasi",
      shortDesc: "Booster Tekanan 2.4 Bar",
      channel: "Relay CH-01",
      gpio: "GPIO 26",
      wattage: 65,
      isOn: true,
      autoOffEnabled: true,
      autoOffDurationSec: 45,
      remainingSec: 34,
    },
    growlight: {
      key: "growlight",
      name: "Lampu Growlight",
      shortDesc: "Lampu Inspeksi & Semai",
      channel: "Relay CH-02",
      gpio: "GPIO 27",
      wattage: 85,
      isOn: false,
      autoOffEnabled: false,
      autoOffDurationSec: 120,
      remainingSec: null,
    },
    exhaust: {
      key: "exhaust",
      name: "Kipas Exhaust",
      shortDesc: "Blower Pendingin Panel",
      channel: "Relay CH-03",
      gpio: "GPIO 14",
      wattage: 32,
      isOn: true,
      autoOffEnabled: false,
      autoOffDurationSec: 90,
      remainingSec: null,
    },
    valve: {
      key: "valve",
      name: "Valve Nutrisi",
      shortDesc: "Injektor Venturi EC 1.8",
      channel: "Relay CH-04",
      gpio: "GPIO 12",
      wattage: 18,
      isOn: true,
      autoOffEnabled: true,
      autoOffDurationSec: 60,
      remainingSec: 48,
    },
  },
  selectedActuator: "pump",
  threshold: {
    enabled: true,
    minMoisture: 45,
    hysteresis: 12,
  },
  heatmap: [
    [1, 2, 1, 2, 2, 1, 1], // 22:00
    [3, 4, 3, 5, 4, 2, 3], // 19:00
    [6, 7, 5, 6, 7, 4, 5], // 16:00
    [9, 8, 9, 8, 7, 5, 6], // 13:00
    [6, 5, 7, 6, 5, 3, 4], // 10:00
    [4, 3, 4, 5, 3, 2, 2], // 07:00
  ],
  alerts: [],
  manualPulseRemainingSec: null,
  lastUpdated: "18:30:00",
};

NODE_01_INITIAL.alerts = deriveNodeAlerts(NODE_01_INITIAL);
NODE_02_INITIAL.alerts = deriveNodeAlerts(NODE_02_INITIAL);

export const INITIAL_IOT_STATE: IotDemoState = {
  activeNodeId: "NODE-01",
  nodes: {
    "NODE-01": NODE_01_INITIAL,
    "NODE-02": NODE_02_INITIAL,
  },
  logs: [
    {
      id: "log-init-5",
      timestamp: "18:30:00",
      nodeId: "NODE-01",
      source: "SYSTEM",
      message: "Sinkronisasi MQTT aktif (broker 192.168.10.5:1883 • QoS 1).",
    },
    {
      id: "log-init-4",
      timestamp: "18:29:54",
      nodeId: "NODE-02",
      source: "AUTO",
      message: "Kelembapan 41.2% < batas 45% → Pompa Irigasi & Valve Nutrisi ON.",
    },
    {
      id: "log-init-3",
      timestamp: "18:29:40",
      nodeId: "NODE-01",
      source: "MANUAL",
      message: "Lampu Growlight → ON (Relay CH-02 • Beban +85 W).",
    },
    {
      id: "log-init-2",
      timestamp: "18:29:18",
      nodeId: "NODE-02",
      source: "ALERT",
      message: "Suhu panel mencapai 30.8 °C → Kipas Exhaust aktif stabil.",
    },
    {
      id: "log-init-1",
      timestamp: "18:28:50",
      nodeId: "NODE-01",
      source: "SYSTEM",
      message: "ESP32-S3 boot OK • 4 kanal sensor & 4 relai terkalibrasi.",
    },
  ],
};
