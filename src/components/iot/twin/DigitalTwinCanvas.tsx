"use client";

import { Grid } from "@react-three/drei";
import { Canvas } from "@react-three/fiber";
import { ActuatorModels } from "./ActuatorModels";
import { CameraRig } from "./CameraRig";
import { GreenhouseStructure } from "./GreenhouseStructure";
import type { DigitalTwinCanvasProps } from "./types";

export function DigitalTwinCanvas({
  node,
  activeNodeId,
  isDark,
  cameraPreset,
  resetToken,
  zoomStepSignal,
  scrollZoomEnabled,
  onToggleActuator,
}: DigitalTwinCanvasProps) {
  const sceneBg = isDark ? "#0D0D10" : "#F8FAFC";
  const gridCellColor = isDark ? "#27272A" : "#E2E8F0";
  const gridSectionColor = isDark ? "#3F3F46" : "#CBD5E1";

  return (
    <Canvas
      shadows
      dpr={[1, 2]}
      camera={{ position: [5.4, 4.1, 5.9], fov: 36, near: 0.1, far: 60 }}
      gl={{ antialias: true, powerPreference: "high-performance" }}
      className="h-full w-full"
    >
      <color attach="background" args={[sceneBg]} />

      {/* Clean matte CAD studio lighting */}
      <ambientLight intensity={isDark ? 0.55 : 0.95} />
      <hemisphereLight
        args={[
          isDark ? "#E4E4E7" : "#FFFFFF",
          isDark ? "#18181B" : "#CBD5E1",
          isDark ? 0.45 : 0.65,
        ]}
      />
      <directionalLight
        position={[6.5, 9.5, 6.0]}
        intensity={isDark ? 0.95 : 1.15}
        castShadow
        shadow-mapSize={[1024, 1024]}
        shadow-camera-near={1}
        shadow-camera-far={25}
        shadow-camera-left={-6}
        shadow-camera-right={6}
        shadow-camera-top={6}
        shadow-camera-bottom={-6}
        shadow-bias={-0.0005}
      />
      <directionalLight
        position={[-6, 4.5, -5]}
        intensity={isDark ? 0.35 : 0.45}
      />

      {/* Technical CAD floor grid */}
      <Grid
        position={[0, -0.165, 0]}
        args={[18, 18]}
        cellSize={0.5}
        cellThickness={0.6}
        cellColor={gridCellColor}
        sectionSize={2.0}
        sectionThickness={1.0}
        sectionColor={gridSectionColor}
        fadeDistance={16}
        fadeStrength={1.2}
        infiniteGrid={false}
      />

      {/* Greenhouse CAD frame & grow beds */}
      <GreenhouseStructure
        isDark={isDark}
        soilMoisture={node.sensors.soilMoisture}
        activeNodeId={activeNodeId}
      />

      {/* 4 Interactive Actuator Assemblies */}
      <ActuatorModels
        actuators={node.actuators}
        selectedActuator={node.selectedActuator}
        isDark={isDark}
        onToggleActuator={onToggleActuator}
      />

      {/* Smooth Camera Transitions & Safe OrbitControls */}
      <CameraRig
        preset={cameraPreset}
        activeNodeId={activeNodeId}
        resetToken={resetToken}
        zoomStepSignal={zoomStepSignal}
        scrollZoomEnabled={scrollZoomEnabled}
      />
    </Canvas>
  );
}
