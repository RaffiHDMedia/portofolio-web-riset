import type { ActuatorKey, NodeId, NodeState } from "../types";

export type CameraPreset = "iso" | "top" | "pipe";

export interface DigitalTwinCanvasProps {
  node: NodeState;
  activeNodeId: NodeId;
  isDark: boolean;
  cameraPreset: CameraPreset;
  resetToken: number;
  zoomStepSignal: { dir: -1 | 1; seq: number } | null;
  scrollZoomEnabled: boolean;
  onToggleActuator: (key: ActuatorKey, origin?: "panel" | "3d") => void;
}
