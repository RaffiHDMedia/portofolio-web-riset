"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { IOT_DEMO_CONFIG } from "./config";
import {
  ACTIVE_HEATMAP_CELL,
  deriveNodeAlerts,
  INITIAL_IOT_STATE,
} from "./mock-data";
import type {
  ActuatorDevice,
  ActuatorKey,
  AutoThresholdConfig,
  EventLogEntry,
  EventLogSource,
  IotDemoState,
  NodeId,
  NodeState,
} from "./types";

function clamp(val: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, val));
}

function round1(val: number): number {
  return Math.round(val * 10) / 10;
}

function formatClock(date: Date): string {
  const hh = String(date.getHours()).padStart(2, "0");
  const mm = String(date.getMinutes()).padStart(2, "0");
  const ss = String(date.getSeconds()).padStart(2, "0");
  return `${hh}:${mm}:${ss}`;
}

function computePowerDraw(
  baseIdleWatt: number,
  actuators: Record<ActuatorKey, ActuatorDevice>,
  ripple = 0
): number {
  const activeLoad = Object.values(actuators).reduce(
    (sum, item) => sum + (item.isOn ? item.wattage : 0),
    0
  );
  return Math.max(18, Math.round(baseIdleWatt + activeLoad + ripple));
}

function incrementHeatmap(heatmap: number[][]): number[][] {
  return heatmap.map((row, rIdx) =>
    rIdx === ACTIVE_HEATMAP_CELL.row
      ? row.map((val, cIdx) =>
          cIdx === ACTIVE_HEATMAP_CELL.col ? Math.min(10, val + 1) : val
        )
      : row
  );
}

export function useIotSimulation() {
  const [state, setState] = useState<IotDemoState>(INITIAL_IOT_STATE);
  const [secondsSinceSync, setSecondsSinceSync] = useState<number>(0);
  const logSeqRef = useRef<number>(100);

  const createLog = useCallback(
    (
      nodeId: NodeId,
      source: EventLogSource,
      message: string,
      timestamp: string
    ): EventLogEntry => {
      logSeqRef.current += 1;
      return {
        id: `log-${logSeqRef.current}`,
        timestamp,
        nodeId,
        source,
        message,
      };
    },
    []
  );

  // 2.5s telemetry & physics loop for both nodes simultaneously
  useEffect(() => {
    const interval = window.setInterval(() => {
      const nowStr = formatClock(new Date());
      setSecondsSinceSync(0);

      setState((prev) => {
        const newLogs: EventLogEntry[] = [];
        const updatedNodes = { ...prev.nodes };

        (["NODE-01", "NODE-02"] as NodeId[]).forEach((nodeId) => {
          const node = prev.nodes[nodeId];
          const actuators = { ...node.actuators };
          let heatmap = node.heatmap;

          // Sensor physics coupled to actuator states
          const pumpOn = actuators.pump.isOn;
          const growlightOn = actuators.growlight.isOn;
          const exhaustOn = actuators.exhaust.isOn;
          const valveOn = actuators.valve.isOn;

          // 1) Soil moisture dynamics
          let moistureDelta = -0.55 + (Math.random() - 0.5) * 0.35; // natural evaporation
          if (pumpOn) moistureDelta += 2.8 + Math.random() * 0.8;
          if (valveOn) moistureDelta += 0.75;
          if (exhaustOn) moistureDelta -= 0.25;
          const nextMoisture = round1(
            clamp(node.sensors.soilMoisture + moistureDelta, 15, 95)
          );

          // 2) Temperature dynamics
          const ambientPull = (node.hardware.ambientTemp - node.sensors.temperature) * 0.12;
          let tempDelta = ambientPull + (Math.random() - 0.5) * 0.26;
          if (growlightOn) tempDelta += 0.22;
          if (exhaustOn) tempDelta -= 0.42;
          if (pumpOn) tempDelta -= 0.14;
          const nextTemp = round1(
            clamp(node.sensors.temperature + tempDelta, 19.5, 40.5)
          );

          // 3) Light intensity dynamics
          const targetLight =
            node.hardware.ambientLight + (growlightOn ? 5600 : 0);
          const lightApproach = (targetLight - node.sensors.lightIntensity) * 0.38;
          const nextLight = Math.round(
            clamp(
              node.sensors.lightIntensity +
                lightApproach +
                (Math.random() - 0.5) * 320,
              400,
              25000
            )
          );

          // 4) Auto-Threshold evaluation (with hysteresis)
          if (node.threshold.enabled) {
            if (!actuators.pump.isOn && nextMoisture < node.threshold.minMoisture) {
              const pump = actuators.pump;
              actuators.pump = {
                ...pump,
                isOn: true,
                remainingSec: pump.autoOffEnabled ? pump.autoOffDurationSec : null,
              };
              heatmap = incrementHeatmap(heatmap);
              newLogs.push(
                createLog(
                  nodeId,
                  "AUTO",
                  `Kelembapan ${nextMoisture.toFixed(1)}% < batas ${node.threshold.minMoisture}% → Pompa Irigasi ON.`,
                  nowStr
                )
              );
            } else if (
              actuators.pump.isOn &&
              node.manualPulseRemainingSec === null &&
              nextMoisture >= node.threshold.minMoisture + node.threshold.hysteresis
            ) {
              actuators.pump = {
                ...actuators.pump,
                isOn: false,
                remainingSec: null,
              };
              newLogs.push(
                createLog(
                  nodeId,
                  "AUTO",
                  `Target kelembapan ${nextMoisture.toFixed(1)}% tercapai → Pompa Irigasi OFF.`,
                  nowStr
                )
              );
            }
          }

          // 5) Power draw computed accurately from active relays + minor ripple
          const nextPower = computePowerDraw(
            node.hardware.baseIdleWatt,
            actuators,
            (Math.random() - 0.5) * 4
          );

          const nextSensors = {
            temperature: nextTemp,
            soilMoisture: nextMoisture,
            lightIntensity: nextLight,
            powerDraw: nextPower,
          };

          const nextHistory = [
            ...node.history.slice(-(IOT_DEMO_CONFIG.maxHistoryPoints - 1)),
            {
              time: nowStr,
              ...nextSensors,
            },
          ];

          const nextPing = Math.round(
            clamp(node.hardware.pingMs + (Math.random() - 0.5) * 6, 14, 52)
          );
          const nextRssi = Math.round(
            clamp(node.hardware.rssiDbm + (Math.random() - 0.5) * 2, -74, -46)
          );

          const nextNode: NodeState = {
            ...node,
            hardware: {
              ...node.hardware,
              pingMs: nextPing,
              rssiDbm: nextRssi,
            },
            previousSensors: node.sensors,
            sensors: nextSensors,
            history: nextHistory,
            actuators,
            heatmap,
            lastUpdated: nowStr,
            alerts: [],
          };

          nextNode.alerts = deriveNodeAlerts(nextNode);
          updatedNodes[nodeId] = nextNode;
        });

        return {
          ...prev,
          nodes: updatedNodes,
          logs:
            newLogs.length > 0
              ? [...newLogs, ...prev.logs].slice(0, IOT_DEMO_CONFIG.maxEventLogs)
              : prev.logs,
        };
      });
    }, IOT_DEMO_CONFIG.telemetryIntervalMs);

    return () => window.clearInterval(interval);
  }, [createLog]);

  // 1s timer loop for auto-off countdowns, manual irrigation burst, and sync counter
  useEffect(() => {
    const timer = window.setInterval(() => {
      setSecondsSinceSync((s) => (s >= 2 ? 2 : s + 1));

      const nowStr = formatClock(new Date());

      setState((prev) => {
        let changed = false;
        const newLogs: EventLogEntry[] = [];
        const updatedNodes = { ...prev.nodes };

        (["NODE-01", "NODE-02"] as NodeId[]).forEach((nodeId) => {
          const node = prev.nodes[nodeId];
          let nodeChanged = false;
          let manualPulseRemainingSec = node.manualPulseRemainingSec;
          const actuators = { ...node.actuators };

          // Manual irrigation burst countdown
          if (manualPulseRemainingSec !== null) {
            nodeChanged = true;
            if (manualPulseRemainingSec <= 1) {
              manualPulseRemainingSec = null;
              if (actuators.pump.isOn) {
                actuators.pump = {
                  ...actuators.pump,
                  isOn: false,
                  remainingSec: null,
                };
                newLogs.push(
                  createLog(
                    nodeId,
                    "TIMER",
                    "Siklus Siram Manual (20 dtk) selesai → Pompa Irigasi OFF.",
                    nowStr
                  )
                );
              }
            } else {
              manualPulseRemainingSec -= 1;
            }
          }

          // Per-actuator auto-off timer countdown
          (Object.keys(actuators) as ActuatorKey[]).forEach((key) => {
            const dev = actuators[key];
            if (dev.isOn && dev.autoOffEnabled && dev.remainingSec !== null) {
              nodeChanged = true;
              if (dev.remainingSec <= 1) {
                actuators[key] = {
                  ...dev,
                  isOn: false,
                  remainingSec: null,
                };
                if (key === "pump") {
                  manualPulseRemainingSec = null;
                }
                newLogs.push(
                  createLog(
                    nodeId,
                    "TIMER",
                    `Auto-Off Timer habis → ${dev.name} OFF (${dev.channel}).`,
                    nowStr
                  )
                );
              } else {
                actuators[key] = {
                  ...dev,
                  remainingSec: dev.remainingSec - 1,
                };
              }
            }
          });

          if (nodeChanged) {
            changed = true;
            const nextPower = computePowerDraw(
              node.hardware.baseIdleWatt,
              actuators
            );
            const nextNode: NodeState = {
              ...node,
              actuators,
              manualPulseRemainingSec,
              sensors: {
                ...node.sensors,
                powerDraw: nextPower,
              },
            };
            nextNode.alerts = deriveNodeAlerts(nextNode);
            updatedNodes[nodeId] = nextNode;
          }
        });

        if (!changed) return prev;

        return {
          ...prev,
          nodes: updatedNodes,
          logs:
            newLogs.length > 0
              ? [...newLogs, ...prev.logs].slice(0, IOT_DEMO_CONFIG.maxEventLogs)
              : prev.logs,
        };
      });
    }, IOT_DEMO_CONFIG.timerIntervalMs);

    return () => window.clearInterval(timer);
  }, [createLog]);

  const selectNode = useCallback((nodeId: NodeId) => {
    setState((prev) =>
      prev.activeNodeId === nodeId ? prev : { ...prev, activeNodeId: nodeId }
    );
  }, []);

  const selectActuator = useCallback((key: ActuatorKey) => {
    setState((prev) => {
      const node = prev.nodes[prev.activeNodeId];
      if (node.selectedActuator === key) return prev;
      return {
        ...prev,
        nodes: {
          ...prev.nodes,
          [prev.activeNodeId]: {
            ...node,
            selectedActuator: key,
          },
        },
      };
    });
  }, []);

  const toggleActuator = useCallback(
    (key: ActuatorKey, origin: "panel" | "3d" = "panel") => {
      const nowStr = formatClock(new Date());
      setState((prev) => {
        const nodeId = prev.activeNodeId;
        const node = prev.nodes[nodeId];
        const current = node.actuators[key];
        const nextIsOn = !current.isOn;

        const updatedDevice: ActuatorDevice = {
          ...current,
          isOn: nextIsOn,
          remainingSec:
            nextIsOn && current.autoOffEnabled
              ? current.autoOffDurationSec
              : null,
        };

        const actuators = {
          ...node.actuators,
          [key]: updatedDevice,
        };

        // Immediate tactile first-step sensor reaction
        const immediateMoisture =
          key === "pump" && nextIsOn
            ? round1(clamp(node.sensors.soilMoisture + 1.4, 15, 95))
            : key === "valve" && nextIsOn
            ? round1(clamp(node.sensors.soilMoisture + 0.5, 15, 95))
            : node.sensors.soilMoisture;

        const immediateLight =
          key === "growlight"
            ? Math.round(
                clamp(
                  node.sensors.lightIntensity + (nextIsOn ? 2800 : -2800),
                  400,
                  25000
                )
              )
            : node.sensors.lightIntensity;

        const immediateTemp =
          key === "exhaust" && nextIsOn
            ? round1(clamp(node.sensors.temperature - 0.2, 19.5, 40.5))
            : node.sensors.temperature;

        const nextPower = computePowerDraw(node.hardware.baseIdleWatt, actuators);

        const nextSensors = {
          temperature: immediateTemp,
          soilMoisture: immediateMoisture,
          lightIntensity: immediateLight,
          powerDraw: nextPower,
        };

        const heatmap =
          key === "pump" && nextIsOn
            ? incrementHeatmap(node.heatmap)
            : node.heatmap;

        const nextNode: NodeState = {
          ...node,
          actuators,
          selectedActuator: key,
          previousSensors: node.sensors,
          sensors: nextSensors,
          heatmap,
          manualPulseRemainingSec:
            key === "pump" && !nextIsOn ? null : node.manualPulseRemainingSec,
          lastUpdated: nowStr,
          alerts: [],
        };
        nextNode.alerts = deriveNodeAlerts(nextNode);

        const powerDeltaLabel = nextIsOn
          ? `+${current.wattage} W`
          : `-${current.wattage} W`;
        const originPrefix = origin === "3d" ? "3D Twin • " : "";
        const logEntry = createLog(
          nodeId,
          "MANUAL",
          `${current.name} → ${nextIsOn ? "ON" : "OFF"} (${originPrefix}${current.channel} • Daya ${powerDeltaLabel}).`,
          nowStr
        );

        return {
          ...prev,
          nodes: {
            ...prev.nodes,
            [nodeId]: nextNode,
          },
          logs: [logEntry, ...prev.logs].slice(0, IOT_DEMO_CONFIG.maxEventLogs),
        };
      });
    },
    [createLog]
  );

  const triggerManualIrrigation = useCallback(() => {
    const nowStr = formatClock(new Date());
    setState((prev) => {
      const nodeId = prev.activeNodeId;
      const node = prev.nodes[nodeId];
      const duration = IOT_DEMO_CONFIG.manualIrrigationDurationSec;

      const updatedPump: ActuatorDevice = {
        ...node.actuators.pump,
        isOn: true,
        remainingSec: node.actuators.pump.autoOffEnabled ? duration : null,
      };

      const actuators = {
        ...node.actuators,
        pump: updatedPump,
      };

      const nextMoisture = round1(clamp(node.sensors.soilMoisture + 2.2, 15, 95));
      const nextTemp = round1(clamp(node.sensors.temperature - 0.1, 19.5, 40.5));
      const nextPower = computePowerDraw(node.hardware.baseIdleWatt, actuators);

      const nextSensors = {
        ...node.sensors,
        temperature: nextTemp,
        soilMoisture: nextMoisture,
        powerDraw: nextPower,
      };

      const nextNode: NodeState = {
        ...node,
        actuators,
        selectedActuator: "pump",
        previousSensors: node.sensors,
        sensors: nextSensors,
        heatmap: incrementHeatmap(node.heatmap),
        manualPulseRemainingSec: duration,
        lastUpdated: nowStr,
        alerts: [],
      };
      nextNode.alerts = deriveNodeAlerts(nextNode);

      const logEntry = createLog(
        nodeId,
        "MANUAL",
        `Siram Manual dipicu (${duration} dtk) → Pompa Irigasi ON • Kelembapan naik ke ${nextMoisture.toFixed(1)}%.`,
        nowStr
      );

      return {
        ...prev,
        nodes: {
          ...prev.nodes,
          [nodeId]: nextNode,
        },
        logs: [logEntry, ...prev.logs].slice(0, IOT_DEMO_CONFIG.maxEventLogs),
      };
    });
  }, [createLog]);

  const updateThreshold = useCallback(
    (patch: Partial<AutoThresholdConfig>, shouldLog = false) => {
      const nowStr = formatClock(new Date());
      setState((prev) => {
        const nodeId = prev.activeNodeId;
        const node = prev.nodes[nodeId];
        const nextThreshold = { ...node.threshold, ...patch };

        const nextNode: NodeState = {
          ...node,
          threshold: nextThreshold,
          alerts: [],
        };
        nextNode.alerts = deriveNodeAlerts(nextNode);

        let nextLogs = prev.logs;
        if (shouldLog) {
          const msg =
            patch.enabled !== undefined
              ? `Auto-Threshold irigasi → ${nextThreshold.enabled ? "AKTIF" : "NONAKTIF"} (batas ${nextThreshold.minMoisture}%).`
              : `Batas Auto-Threshold diubah ke ${nextThreshold.minMoisture}% (histeresis +${nextThreshold.hysteresis}%).`;
          nextLogs = [createLog(nodeId, "AUTO", msg, nowStr), ...prev.logs].slice(
            0,
            IOT_DEMO_CONFIG.maxEventLogs
          );
        }

        return {
          ...prev,
          nodes: {
            ...prev.nodes,
            [nodeId]: nextNode,
          },
          logs: nextLogs,
        };
      });
    },
    [createLog]
  );

  const updateActuatorTimer = useCallback(
    (
      key: ActuatorKey,
      patch: Partial<Pick<ActuatorDevice, "autoOffEnabled" | "autoOffDurationSec">>
    ) => {
      const nowStr = formatClock(new Date());
      setState((prev) => {
        const nodeId = prev.activeNodeId;
        const node = prev.nodes[nodeId];
        const current = node.actuators[key];
        const nextAutoOffEnabled =
          patch.autoOffEnabled !== undefined
            ? patch.autoOffEnabled
            : current.autoOffEnabled;
        const nextDuration =
          patch.autoOffDurationSec !== undefined
            ? clamp(Math.round(patch.autoOffDurationSec), 10, 600)
            : current.autoOffDurationSec;

        const updatedDevice: ActuatorDevice = {
          ...current,
          autoOffEnabled: nextAutoOffEnabled,
          autoOffDurationSec: nextDuration,
          remainingSec:
            current.isOn && nextAutoOffEnabled ? nextDuration : null,
        };

        const logEntry = createLog(
          nodeId,
          "TIMER",
          `Auto-Off Timer ${current.name} → ${
            nextAutoOffEnabled ? `AKTIF (${nextDuration} dtk)` : "NONAKTIF"
          }.`,
          nowStr
        );

        return {
          ...prev,
          nodes: {
            ...prev.nodes,
            [nodeId]: {
              ...node,
              actuators: {
                ...node.actuators,
                [key]: updatedDevice,
              },
            },
          },
          logs: [logEntry, ...prev.logs].slice(0, IOT_DEMO_CONFIG.maxEventLogs),
        };
      });
    },
    [createLog]
  );

  const activeNode = state.nodes[state.activeNodeId];

  return {
    state,
    activeNode,
    secondsSinceSync,
    selectNode,
    selectActuator,
    toggleActuator,
    triggerManualIrrigation,
    updateThreshold,
    updateActuatorTimer,
  };
}
