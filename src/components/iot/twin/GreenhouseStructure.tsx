"use client";

import { Edges } from "@react-three/drei";
import type { NodeId } from "../types";

interface GreenhouseStructureProps {
  isDark: boolean;
  soilMoisture: number;
  activeNodeId: NodeId;
}

const CHANNEL_Z_POSITIONS = [-0.58, 0, 0.58] as const;
const PLANT_X_POSITIONS = [0.22, 0.84, 1.46, 2.08] as const;

export function GreenhouseStructure({
  isDark,
  soilMoisture,
  activeNodeId,
}: GreenhouseStructureProps) {
  // Matte CAD industrial palette
  const baseColor = isDark ? "#18181B" : "#E2E8F0";
  const frameColor = isDark ? "#27272A" : "#CBD5E1";
  const trayColor = isDark ? "#1F2024" : "#F1F5F9";
  const edgeColor = isDark ? "#52525B" : "#94A3B8";
  const subtleEdgeColor = isDark ? "#3F3F46" : "#CBD5E1";

  // Soil/rockwool tone shifts subtly with real-time soil moisture
  const isWet = soilMoisture >= 55;
  const isDry = soilMoisture < 42;
  const substrateColor = isDark
    ? isWet
      ? "#1F332E"
      : isDry
      ? "#3B312B"
      : "#292D2E"
    : isWet
    ? "#476259"
    : isDry
    ? "#8B7765"
    : "#64746B";

  const plantColor = isDark ? "#15803D" : "#16A34A";
  const plantEdge = isDark ? "#22C55E" : "#15803D";

  const highlightGreenhouse = activeNodeId === "NODE-01";
  const highlightSkid = activeNodeId === "NODE-02";

  return (
    <group>
      {/* Main CAD Baseplate */}
      <mesh position={[0.05, -0.08, 0]} receiveShadow>
        <boxGeometry args={[6.4, 0.16, 3.5]} />
        <meshStandardMaterial
          color={baseColor}
          roughness={0.92}
          metalness={0.08}
        />
        <Edges threshold={15} color={edgeColor} />
      </mesh>

      {/* Zone demarcation strips on baseplate */}
      <mesh position={[1.15, 0.006, 0]}>
        <boxGeometry args={[3.3, 0.012, 2.85]} />
        <meshStandardMaterial
          color={
            highlightGreenhouse
              ? isDark
                ? "#1E293B"
                : "#EFF6FF"
              : isDark
              ? "#141417"
              : "#F8FAFC"
          }
          roughness={0.95}
          metalness={0.04}
        />
        <Edges
          threshold={15}
          color={
            highlightGreenhouse
              ? isDark
                ? "#3B82F6"
                : "#2563EB"
              : subtleEdgeColor
          }
        />
      </mesh>

      <mesh position={[-1.88, 0.006, 0]}>
        <boxGeometry args={[2.15, 0.012, 2.85]} />
        <meshStandardMaterial
          color={
            highlightSkid
              ? isDark
                ? "#1E293B"
                : "#EFF6FF"
              : isDark
              ? "#141417"
              : "#F8FAFC"
          }
          roughness={0.95}
          metalness={0.04}
        />
        <Edges
          threshold={15}
          color={
            highlightSkid
              ? isDark
                ? "#3B82F6"
                : "#2563EB"
              : subtleEdgeColor
          }
        />
      </mesh>

      {/* Greenhouse Aluminum Structural Columns (4 corners) */}
      {(
        [
          [-0.35, 1.32, -1.25],
          [-0.35, 1.32, 1.25],
          [2.65, 1.32, -1.25],
          [2.65, 1.32, 1.25],
        ] as [number, number, number][]
      ).map((pos, idx) => (
        <mesh key={`col-${idx}`} position={pos} castShadow>
          <boxGeometry args={[0.085, 2.64, 0.085]} />
          <meshStandardMaterial
            color={frameColor}
            roughness={0.82}
            metalness={0.2}
          />
          <Edges threshold={15} color={edgeColor} />
        </mesh>
      ))}

      {/* Top Perimeter Beams */}
      <mesh position={[1.15, 2.62, -1.25]}>
        <boxGeometry args={[3.08, 0.08, 0.08]} />
        <meshStandardMaterial color={frameColor} roughness={0.82} metalness={0.2} />
        <Edges threshold={15} color={edgeColor} />
      </mesh>
      <mesh position={[1.15, 2.62, 1.25]}>
        <boxGeometry args={[3.08, 0.08, 0.08]} />
        <meshStandardMaterial color={frameColor} roughness={0.82} metalness={0.2} />
        <Edges threshold={15} color={edgeColor} />
      </mesh>
      <mesh position={[-0.35, 2.62, 0]}>
        <boxGeometry args={[0.08, 0.08, 2.58]} />
        <meshStandardMaterial color={frameColor} roughness={0.82} metalness={0.2} />
        <Edges threshold={15} color={edgeColor} />
      </mesh>
      <mesh position={[2.65, 2.62, 0]}>
        <boxGeometry args={[0.08, 0.08, 2.58]} />
        <meshStandardMaterial color={frameColor} roughness={0.82} metalness={0.2} />
        <Edges threshold={15} color={edgeColor} />
      </mesh>

      {/* Center Roof Ridge Beam & Pitched Trusses */}
      <mesh position={[1.15, 2.98, 0]}>
        <boxGeometry args={[3.08, 0.07, 0.07]} />
        <meshStandardMaterial color={frameColor} roughness={0.82} metalness={0.2} />
        <Edges threshold={15} color={edgeColor} />
      </mesh>
      {([-0.35, 1.15, 2.65] as const).map((xPos) => (
        <group key={`truss-${xPos}`} position={[xPos, 2.8, 0]}>
          <mesh position={[0, 0, -0.62]} rotation={[0.28, 0, 0]}>
            <boxGeometry args={[0.06, 0.06, 1.32]} />
            <meshStandardMaterial color={frameColor} roughness={0.82} metalness={0.2} />
            <Edges threshold={15} color={subtleEdgeColor} />
          </mesh>
          <mesh position={[0, 0, 0.62]} rotation={[-0.28, 0, 0]}>
            <boxGeometry args={[0.06, 0.06, 1.32]} />
            <meshStandardMaterial color={frameColor} roughness={0.82} metalness={0.2} />
            <Edges threshold={15} color={subtleEdgeColor} />
          </mesh>
        </group>
      ))}

      {/* Raised Hydroponic Grow Bed Stand & Legs */}
      {(
        [
          [0.02, 0.34, -0.88],
          [0.02, 0.34, 0.88],
          [2.28, 0.34, -0.88],
          [2.28, 0.34, 0.88],
        ] as [number, number, number][]
      ).map((pos, idx) => (
        <mesh key={`leg-${idx}`} position={pos}>
          <boxGeometry args={[0.07, 0.68, 0.07]} />
          <meshStandardMaterial color={frameColor} roughness={0.85} metalness={0.18} />
          <Edges threshold={15} color={edgeColor} />
        </mesh>
      ))}

      {/* Grow Bed Deck */}
      <mesh position={[1.15, 0.72, 0]} receiveShadow castShadow>
        <boxGeometry args={[2.46, 0.14, 1.96]} />
        <meshStandardMaterial color={trayColor} roughness={0.88} metalness={0.08} />
        <Edges threshold={15} color={edgeColor} />
      </mesh>

      {/* 3 Hydroponic NFT Channels + Media + Geometric Plant Pods */}
      {CHANNEL_Z_POSITIONS.map((zPos, cIdx) => (
        <group key={`channel-${cIdx}`} position={[1.15, 0.87, zPos]}>
          {/* Channel trough */}
          <mesh castShadow receiveShadow>
            <boxGeometry args={[2.3, 0.16, 0.38]} />
            <meshStandardMaterial color={trayColor} roughness={0.84} metalness={0.08} />
            <Edges threshold={15} color={edgeColor} />
          </mesh>

          {/* Substrate media bed */}
          <mesh position={[0, 0.075, 0]} receiveShadow>
            <boxGeometry args={[2.22, 0.04, 0.3]} />
            <meshStandardMaterial
              color={substrateColor}
              roughness={0.95}
              metalness={0.02}
            />
          </mesh>

          {/* 4 Stylized CAD Plant Nodes per channel */}
          {PLANT_X_POSITIONS.map((px, pIdx) => (
            <group key={`plant-${cIdx}-${pIdx}`} position={[px - 1.15, 0.15, 0]}>
              <mesh position={[0, 0.05, 0]} castShadow>
                <cylinderGeometry args={[0.07, 0.055, 0.08, 8]} />
                <meshStandardMaterial
                  color={isDark ? "#27272A" : "#CBD5E1"}
                  roughness={0.9}
                />
                <Edges threshold={15} color={subtleEdgeColor} />
              </mesh>
              <mesh position={[0, 0.19, 0]} castShadow>
                <octahedronGeometry args={[0.13, 0]} />
                <meshStandardMaterial
                  color={plantColor}
                  roughness={0.86}
                  metalness={0.04}
                />
                <Edges threshold={15} color={plantEdge} />
              </mesh>
            </group>
          ))}
        </group>
      ))}
    </group>
  );
}
