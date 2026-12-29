"use client";

import { useEffect, useRef, useState } from "react";
import { Edges, Html } from "@react-three/drei";
import { useFrame, type ThreeEvent } from "@react-three/fiber";
import * as THREE from "three";
import type { ActuatorDevice, ActuatorKey } from "../types";

interface ActuatorModelsProps {
  actuators: Record<ActuatorKey, ActuatorDevice>;
  selectedActuator: ActuatorKey;
  isDark: boolean;
  onToggleActuator: (key: ActuatorKey, origin?: "panel" | "3d") => void;
}

interface TooltipBubbleProps {
  device: ActuatorDevice;
  position: [number, number, number];
  isDark: boolean;
}

function DeviceTooltip({ device, position, isDark }: TooltipBubbleProps) {
  return (
    <Html position={position} center style={{ pointerEvents: "none" }} zIndexRange={[20, 0]}>
      <div
        className={`whitespace-nowrap rounded-xl border px-3 py-2 text-xs ${
          isDark
            ? "border-[#27272A] bg-[#111113]/95 text-[#FAFAFA]"
            : "border-[#CBD5E1] bg-white/95 text-[#0F172A]"
        }`}
      >
        <div className="flex items-center gap-2">
          <span className="font-semibold">{device.name}</span>
          <span
            className={`rounded-full px-1.5 py-0.5 font-mono text-[10px] font-semibold ${
              device.isOn
                ? isDark
                  ? "bg-[#FAFAFA] text-[#09090B]"
                  : "bg-[#0F172A] text-white"
                : isDark
                ? "border border-[#27272A] bg-[#18181B] text-[#A1A1AA]"
                : "border border-[#E2E8F0] bg-[#F1F5F9] text-[#64748B]"
            }`}
          >
            {device.isOn ? "ON" : "OFF"}
          </span>
        </div>
        <div
          className={`mt-1 flex items-center justify-between gap-3 font-mono text-[10px] tabular-nums ${
            isDark ? "text-[#A1A1AA]" : "text-[#64748B]"
          }`}
        >
          <span>{device.wattage} W</span>
          <span>Klik untuk toggle</span>
        </div>
      </div>
    </Html>
  );
}

// Interpolates a point along a piecewise linear 3D pipe path (t in [0, 1])
function samplePolyline(
  points: [number, number, number][],
  t: number,
  outPos: THREE.Vector3
) {
  const segCount = points.length - 1;
  const scaled = (((t % 1) + 1) % 1) * segCount;
  const idx = Math.min(segCount - 1, Math.floor(scaled));
  const localT = scaled - idx;
  const a = points[idx];
  const b = points[idx + 1];
  outPos.set(
    a[0] + (b[0] - a[0]) * localT,
    a[1] + (b[1] - a[1]) * localT,
    a[2] + (b[2] - a[2]) * localT
  );
}

const MAIN_PIPE_PATH: [number, number, number][] = [
  [-1.9, 0.3, -0.48],
  [-1.2, 0.3, -0.48],
  [-1.02, 0.3, -0.82],
  [-1.02, 1.08, -0.82],
  [0.05, 1.08, -0.82],
  [2.25, 1.08, -0.82],
];

const NUTRIENT_BRANCH_PATH: [number, number, number][] = [
  [-2.25, 0.56, 0.78],
  [-1.55, 0.56, 0.78],
  [-1.02, 0.56, 0.78],
  [-1.02, 0.56, -0.82],
  [-1.02, 1.08, -0.82],
];

const MAIN_FLOW_SLOTS = Array.from({ length: 12 }, (_, i) => i / 12);
const BRANCH_FLOW_SLOTS = Array.from({ length: 6 }, (_, i) => i / 6);
const AIRFLOW_STREAKS = [-0.26, -0.09, 0.09, 0.26] as const;

export function ActuatorModels({
  actuators,
  selectedActuator,
  isDark,
  onToggleActuator,
}: ActuatorModelsProps) {
  const [hovered, setHovered] = useState<ActuatorKey | null>(null);

  // Refs for procedural animations
  const pumpMotorRef = useRef<THREE.Group>(null);
  const mainFlowRefs = useRef<(THREE.Mesh | null)[]>([]);
  const branchFlowRefs = useRef<(THREE.Mesh | null)[]>([]);
  const valveLeverRef = useRef<THREE.Group>(null);
  const fanBladesRef = useRef<THREE.Group>(null);
  const fanVelocityRef = useRef<number>(actuators.exhaust.isOn ? 10 : 0);
  const airflowRefs = useRef<(THREE.Mesh | null)[]>([]);
  const growlightPointRef = useRef<THREE.PointLight>(null);

  const flowProgressRef = useRef(0);
  const tempVec = useRef(new THREE.Vector3());

  // Pointer cursor management
  useEffect(() => {
    document.body.style.cursor = hovered ? "pointer" : "auto";
    return () => {
      document.body.style.cursor = "auto";
    };
  }, [hovered]);

  const handleOver = (key: ActuatorKey) => (e: ThreeEvent<PointerEvent>) => {
    e.stopPropagation();
    setHovered(key);
  };

  const handleOut = (key: ActuatorKey) => (e: ThreeEvent<PointerEvent>) => {
    e.stopPropagation();
    setHovered((prev) => (prev === key ? null : prev));
  };

  const handleClick = (key: ActuatorKey) => (e: ThreeEvent<MouseEvent>) => {
    e.stopPropagation();
    onToggleActuator(key, "3d");
  };

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    const t = state.clock.elapsedTime;

    // 1. Pompa Irigasi: subtle mechanical vibration + water particle stream
    if (pumpMotorRef.current) {
      if (actuators.pump.isOn) {
        pumpMotorRef.current.position.x = -1.42 + Math.sin(t * 48) * 0.007;
        pumpMotorRef.current.position.z = -0.48 + Math.cos(t * 44) * 0.007;
      } else {
        pumpMotorRef.current.position.x = THREE.MathUtils.lerp(
          pumpMotorRef.current.position.x,
          -1.42,
          dt * 12
        );
        pumpMotorRef.current.position.z = THREE.MathUtils.lerp(
          pumpMotorRef.current.position.z,
          -0.48,
          dt * 12
        );
      }
    }

    flowProgressRef.current = (flowProgressRef.current + dt * 0.28) % 1;

    mainFlowRefs.current.forEach((mesh, idx) => {
      if (!mesh) return;
      mesh.visible = actuators.pump.isOn;
      if (actuators.pump.isOn) {
        samplePolyline(
          MAIN_PIPE_PATH,
          flowProgressRef.current + MAIN_FLOW_SLOTS[idx],
          tempVec.current
        );
        mesh.position.copy(tempVec.current);
      }
    });

    // 2. Valve Nutrisi: 90 deg handle rotation + branch particle stream
    if (valveLeverRef.current) {
      const targetRotY = actuators.valve.isOn ? Math.PI / 2 : 0;
      valveLeverRef.current.rotation.y = THREE.MathUtils.lerp(
        valveLeverRef.current.rotation.y,
        targetRotY,
        1 - Math.exp(-8 * dt)
      );
    }

    branchFlowRefs.current.forEach((mesh, idx) => {
      if (!mesh) return;
      mesh.visible = actuators.valve.isOn;
      if (actuators.valve.isOn) {
        samplePolyline(
          NUTRIENT_BRANCH_PATH,
          flowProgressRef.current * 1.15 + BRANCH_FLOW_SLOTS[idx],
          tempVec.current
        );
        mesh.position.copy(tempVec.current);
      }
    });

    // 3. Kipas Exhaust: smooth blade rotation with inertial coast-down + airflow streaks
    const targetFanVel = actuators.exhaust.isOn ? 11.5 : 0;
    const accelRate = actuators.exhaust.isOn ? 3.8 : 1.6;
    fanVelocityRef.current = THREE.MathUtils.lerp(
      fanVelocityRef.current,
      targetFanVel,
      1 - Math.exp(-accelRate * dt)
    );
    if (fanVelocityRef.current < 0.02 && !actuators.exhaust.isOn) {
      fanVelocityRef.current = 0;
    }
    if (fanBladesRef.current) {
      fanBladesRef.current.rotation.x += fanVelocityRef.current * dt;
    }

    const fanRatio = Math.min(1, fanVelocityRef.current / 10);
    airflowRefs.current.forEach((mesh, idx) => {
      if (!mesh) return;
      mesh.visible = fanRatio > 0.08;
      if (mesh.visible) {
        const phase = (t * 1.45 + idx * 0.27) % 1;
        mesh.position.x = 2.86 + phase * 0.72;
        mesh.scale.x = 0.65 + Math.sin(phase * Math.PI) * 0.55;
      }
    });

    // 4. Lampu Growlight: smooth warm pointLight intensity transition
    if (growlightPointRef.current) {
      const targetIntensity = actuators.growlight.isOn
        ? isDark
          ? 3.8
          : 2.6
        : 0;
      growlightPointRef.current.intensity = THREE.MathUtils.lerp(
        growlightPointRef.current.intensity,
        targetIntensity,
        1 - Math.exp(-7 * dt)
      );
    }
  });

  // Matte CAD colors
  const bodyNeutral = isDark ? "#27272A" : "#E2E8F0";
  const bodySecondary = isDark ? "#323238" : "#CBD5E1";
  const pipeColor = isDark ? "#3F3F46" : "#CBD5E1";
  const edgeNeutral = isDark ? "#52525B" : "#94A3B8";
  const accentBlue = isDark ? "#3B82F6" : "#2563EB";
  const emeraldColor = "#10B981";

  const edgeFor = (key: ActuatorKey) => {
    if (hovered === key || selectedActuator === key) return accentBlue;
    return edgeNeutral;
  };

  return (
    <group>
      {/* ================================================================
          1. POMPA IRIGASI (Tandon + Motor Pompa + Pipa Utama + Aliran Air)
         ================================================================ */}
      <group
        onPointerOver={handleOver("pump")}
        onPointerOut={handleOut("pump")}
        onClick={handleClick("pump")}
      >
        {/* Main Water Reservoir Tank */}
        <group position={[-2.35, 0.76, -0.48]}>
          {/* Outer matte tank shell */}
          <mesh castShadow receiveShadow>
            <cylinderGeometry args={[0.52, 0.52, 1.5, 24]} />
            <meshStandardMaterial
              color={isDark ? "#1F2024" : "#F1F5F9"}
              roughness={0.86}
              metalness={0.08}
              transparent
              opacity={0.78}
            />
            <Edges threshold={20} color={edgeFor("pump")} />
          </mesh>
          {/* Internal water column */}
          <mesh position={[0, -0.14, 0]}>
            <cylinderGeometry args={[0.46, 0.46, 1.1, 20]} />
            <meshStandardMaterial
              color={actuators.pump.isOn ? accentBlue : isDark ? "#1E3A5F" : "#93C5FD"}
              roughness={0.7}
              metalness={0.05}
              transparent
              opacity={0.72}
            />
          </mesh>
          {/* Top tank collar / lid */}
          <mesh position={[0, 0.78, 0]} castShadow>
            <cylinderGeometry args={[0.55, 0.55, 0.08, 24]} />
            <meshStandardMaterial color={bodySecondary} roughness={0.85} metalness={0.15} />
            <Edges threshold={20} color={edgeFor("pump")} />
          </mesh>
          {/* Status Indicator Ring on Tank Top */}
          <mesh position={[0, 0.84, 0]} rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[0.24, 0.025, 10, 24]} />
            <meshStandardMaterial
              color={actuators.pump.isOn ? accentBlue : bodyNeutral}
              emissive={actuators.pump.isOn ? accentBlue : "#000000"}
              emissiveIntensity={actuators.pump.isOn ? 1.1 : 0}
              roughness={0.5}
            />
          </mesh>
        </group>

        {/* Booster Motor Pump Assembly (vibrates subtly when ON) */}
        <group ref={pumpMotorRef} position={[-1.42, 0.3, -0.48]}>
          {/* Base mounting block */}
          <mesh position={[0, -0.22, 0]} castShadow>
            <boxGeometry args={[0.62, 0.14, 0.42]} />
            <meshStandardMaterial color={bodySecondary} roughness={0.88} metalness={0.15} />
            <Edges threshold={15} color={edgeFor("pump")} />
          </mesh>
          {/* Motor cylindrical housing */}
          <mesh position={[-0.08, 0, 0]} rotation={[0, 0, Math.PI / 2]} castShadow>
            <cylinderGeometry args={[0.2, 0.2, 0.46, 18]} />
            <meshStandardMaterial
              color={actuators.pump.isOn ? (isDark ? "#1E3A8A" : "#DBEAFE") : bodyNeutral}
              roughness={0.82}
              metalness={0.18}
            />
            <Edges threshold={20} color={edgeFor("pump")} />
          </mesh>
          {/* Active Blue Indicator Collar */}
          <mesh position={[0.16, 0, 0]} rotation={[0, Math.PI / 2, 0]}>
            <torusGeometry args={[0.205, 0.024, 10, 20]} />
            <meshStandardMaterial
              color={actuators.pump.isOn ? accentBlue : bodySecondary}
              emissive={actuators.pump.isOn ? accentBlue : "#000000"}
              emissiveIntensity={actuators.pump.isOn ? 1.2 : 0}
              roughness={0.45}
            />
          </mesh>
          {/* Volute pump head */}
          <mesh position={[0.24, 0, 0]} rotation={[0, 0, Math.PI / 2]} castShadow>
            <cylinderGeometry args={[0.15, 0.15, 0.16, 16]} />
            <meshStandardMaterial color={bodySecondary} roughness={0.84} metalness={0.2} />
            <Edges threshold={20} color={edgeFor("pump")} />
          </mesh>
        </group>

        {/* Main Irrigation Pipe Runs */}
        {/* Tank to pump */}
        <mesh position={[-1.85, 0.3, -0.48]} rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.045, 0.045, 0.45, 12]} />
          <meshStandardMaterial color={pipeColor} roughness={0.85} transparent opacity={0.72} />
        </mesh>
        {/* Pump elbow to riser */}
        <mesh position={[-1.12, 0.3, -0.65]} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.045, 0.045, 0.42, 12]} />
          <meshStandardMaterial color={pipeColor} roughness={0.85} transparent opacity={0.72} />
        </mesh>
        {/* Vertical riser */}
        <mesh position={[-1.02, 0.69, -0.82]}>
          <cylinderGeometry args={[0.048, 0.048, 0.84, 12]} />
          <meshStandardMaterial color={pipeColor} roughness={0.85} transparent opacity={0.72} />
          <Edges threshold={25} color={edgeFor("pump")} />
        </mesh>
        {/* Horizontal main distribution header across grow bed */}
        <mesh position={[0.65, 1.08, -0.82]} rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.048, 0.048, 3.4, 12]} />
          <meshStandardMaterial color={pipeColor} roughness={0.85} transparent opacity={0.68} />
          <Edges threshold={25} color={edgeFor("pump")} />
        </mesh>

        {/* Animated Water Flow Particles along Main Pipe */}
        {MAIN_FLOW_SLOTS.map((_, idx) => (
          <mesh
            key={`main-flow-${idx}`}
            ref={(el) => {
              mainFlowRefs.current[idx] = el;
            }}
            visible={actuators.pump.isOn}
          >
            <sphereGeometry args={[0.056, 10, 10]} />
            <meshStandardMaterial
              color="#3B82F6"
              emissive="#2563EB"
              emissiveIntensity={0.8}
              roughness={0.35}
            />
          </mesh>
        ))}

        {hovered === "pump" && (
          <DeviceTooltip
            device={actuators.pump}
            position={[-1.85, 1.85, -0.48]}
            isDark={isDark}
          />
        )}
      </group>

      {/* ================================================================
          2. VALVE NUTRISI (Tandon AB-Mix + Flanged Solenoid Valve + Tuas 90°)
         ================================================================ */}
      <group
        onPointerOver={handleOver("valve")}
        onPointerOut={handleOut("valve")}
        onClick={handleClick("valve")}
      >
        {/* AB-Mix Dosing Tank */}
        <group position={[-2.42, 0.5, 0.78]}>
          <mesh castShadow receiveShadow>
            <cylinderGeometry args={[0.32, 0.32, 0.98, 20]} />
            <meshStandardMaterial
              color={isDark ? "#1F2024" : "#F1F5F9"}
              roughness={0.86}
              metalness={0.08}
            />
            <Edges threshold={20} color={edgeFor("valve")} />
          </mesh>
          {/* Emerald nutrient identification collar */}
          <mesh position={[0, 0.28, 0]}>
            <cylinderGeometry args={[0.33, 0.33, 0.1, 20]} />
            <meshStandardMaterial
              color={actuators.valve.isOn ? emeraldColor : bodySecondary}
              roughness={0.75}
            />
          </mesh>
        </group>

        {/* Nutrient Branch Pipe */}
        <mesh position={[-1.65, 0.56, 0.78]} rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.04, 0.04, 1.28, 12]} />
          <meshStandardMaterial color={pipeColor} roughness={0.85} transparent opacity={0.7} />
        </mesh>
        <mesh position={[-1.02, 0.56, -0.02]} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.04, 0.04, 1.62, 12]} />
          <meshStandardMaterial color={pipeColor} roughness={0.85} transparent opacity={0.7} />
        </mesh>

        {/* Industrial Flanged Ball/Solenoid Valve Assembly */}
        <group position={[-1.55, 0.56, 0.78]}>
          {/* Valve body */}
          <mesh rotation={[0, 0, Math.PI / 2]} castShadow>
            <cylinderGeometry args={[0.13, 0.13, 0.32, 16]} />
            <meshStandardMaterial color={bodyNeutral} roughness={0.82} metalness={0.2} />
            <Edges threshold={20} color={edgeFor("valve")} />
          </mesh>
          {/* Left & Right Flanges */}
          <mesh position={[-0.17, 0, 0]} rotation={[0, 0, Math.PI / 2]} castShadow>
            <cylinderGeometry args={[0.18, 0.18, 0.05, 16]} />
            <meshStandardMaterial color={bodySecondary} roughness={0.84} metalness={0.22} />
            <Edges threshold={20} color={edgeFor("valve")} />
          </mesh>
          <mesh position={[0.17, 0, 0]} rotation={[0, 0, Math.PI / 2]} castShadow>
            <cylinderGeometry args={[0.18, 0.18, 0.05, 16]} />
            <meshStandardMaterial color={bodySecondary} roughness={0.84} metalness={0.22} />
            <Edges threshold={20} color={edgeFor("valve")} />
          </mesh>
          {/* Actuator bonnet stem */}
          <mesh position={[0, 0.18, 0]} castShadow>
            <cylinderGeometry args={[0.075, 0.09, 0.2, 14]} />
            <meshStandardMaterial color={bodySecondary} roughness={0.84} metalness={0.2} />
            <Edges threshold={20} color={edgeFor("valve")} />
          </mesh>
          {/* Emerald LED Status Ring */}
          <mesh position={[0, 0.26, 0]} rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[0.09, 0.02, 10, 20]} />
            <meshStandardMaterial
              color={actuators.valve.isOn ? emeraldColor : bodyNeutral}
              emissive={actuators.valve.isOn ? emeraldColor : "#000000"}
              emissiveIntensity={actuators.valve.isOn ? 1.3 : 0}
              roughness={0.4}
            />
          </mesh>

          {/* Rotating 90° Valve Lever Handle */}
          <group ref={valveLeverRef} position={[0, 0.31, 0]}>
            <mesh position={[0, 0, 0.14]} castShadow>
              <boxGeometry args={[0.055, 0.045, 0.38]} />
              <meshStandardMaterial
                color={actuators.valve.isOn ? emeraldColor : "#F59E0B"}
                roughness={0.72}
                metalness={0.12}
              />
              <Edges threshold={15} color={edgeFor("valve")} />
            </mesh>
          </group>
        </group>

        {/* Animated Nutrient Branch Flow Particles */}
        {BRANCH_FLOW_SLOTS.map((_, idx) => (
          <mesh
            key={`branch-flow-${idx}`}
            ref={(el) => {
              branchFlowRefs.current[idx] = el;
            }}
            visible={actuators.valve.isOn}
          >
            <sphereGeometry args={[0.048, 10, 10]} />
            <meshStandardMaterial
              color={emeraldColor}
              emissive={emeraldColor}
              emissiveIntensity={0.85}
              roughness={0.35}
            />
          </mesh>
        ))}

        {hovered === "valve" && (
          <DeviceTooltip
            device={actuators.valve}
            position={[-1.55, 1.35, 0.78]}
            isDark={isDark}
          />
        )}
      </group>

      {/* ================================================================
          3. KIPAS EXHAUST (Rangka Fan + 5 Bilah 3D + Garis Aliran Udara)
         ================================================================ */}
      <group
        onPointerOver={handleOver("exhaust")}
        onPointerOut={handleOut("exhaust")}
        onClick={handleClick("exhaust")}
      >
        <group position={[2.68, 1.72, 0]}>
          {/* Outer square industrial fan shroud */}
          <mesh position={[0, 0.46, 0]} castShadow>
            <boxGeometry args={[0.24, 0.08, 1.0]} />
            <meshStandardMaterial color={bodyNeutral} roughness={0.85} metalness={0.16} />
            <Edges threshold={15} color={edgeFor("exhaust")} />
          </mesh>
          <mesh position={[0, -0.46, 0]} castShadow>
            <boxGeometry args={[0.24, 0.08, 1.0]} />
            <meshStandardMaterial color={bodyNeutral} roughness={0.85} metalness={0.16} />
            <Edges threshold={15} color={edgeFor("exhaust")} />
          </mesh>
          <mesh position={[0, 0, -0.46]} castShadow>
            <boxGeometry args={[0.24, 0.84, 0.08]} />
            <meshStandardMaterial color={bodyNeutral} roughness={0.85} metalness={0.16} />
            <Edges threshold={15} color={edgeFor("exhaust")} />
          </mesh>
          <mesh position={[0, 0, 0.46]} castShadow>
            <boxGeometry args={[0.24, 0.84, 0.08]} />
            <meshStandardMaterial color={bodyNeutral} roughness={0.85} metalness={0.16} />
            <Edges threshold={15} color={edgeFor("exhaust")} />
          </mesh>

          {/* Circular inner shroud ring */}
          <mesh rotation={[0, Math.PI / 2, 0]}>
            <torusGeometry args={[0.41, 0.032, 10, 28]} />
            <meshStandardMaterial
              color={actuators.exhaust.isOn ? accentBlue : bodySecondary}
              emissive={actuators.exhaust.isOn ? accentBlue : "#000000"}
              emissiveIntensity={actuators.exhaust.isOn ? 0.55 : 0}
              roughness={0.65}
            />
          </mesh>

          {/* Spinning 5-blade Impeller */}
          <group ref={fanBladesRef}>
            <mesh rotation={[0, 0, Math.PI / 2]} castShadow>
              <cylinderGeometry args={[0.1, 0.1, 0.16, 16]} />
              <meshStandardMaterial color={bodySecondary} roughness={0.82} metalness={0.22} />
              <Edges threshold={20} color={edgeFor("exhaust")} />
            </mesh>
            {[0, 1, 2, 3, 4].map((bladeIdx) => {
              const angle = (bladeIdx / 5) * Math.PI * 2;
              return (
                <group key={`blade-${bladeIdx}`} rotation={[angle, 0, 0]}>
                  <mesh position={[0, 0.22, 0]} rotation={[0, 0.38, 0]} castShadow>
                    <boxGeometry args={[0.025, 0.3, 0.11]} />
                    <meshStandardMaterial
                      color={actuators.exhaust.isOn ? (isDark ? "#60A5FA" : "#3B82F6") : bodySecondary}
                      roughness={0.78}
                      metalness={0.12}
                    />
                    <Edges threshold={15} color={edgeFor("exhaust")} />
                  </mesh>
                </group>
              );
            })}
          </group>
        </group>

        {/* Subtle Airflow Streamlines exiting fan (+X) */}
        {AIRFLOW_STREAKS.map((zOff, idx) => (
          <mesh
            key={`air-${idx}`}
            ref={(el) => {
              airflowRefs.current[idx] = el;
            }}
            position={[3.0, 1.72 + (idx % 2 === 0 ? 0.12 : -0.12), zOff]}
            visible={actuators.exhaust.isOn}
          >
            <boxGeometry args={[0.38, 0.018, 0.018]} />
            <meshStandardMaterial
              color={isDark ? "#60A5FA" : "#2563EB"}
              transparent
              opacity={0.58}
              roughness={0.4}
            />
          </mesh>
        ))}

        {hovered === "exhaust" && (
          <DeviceTooltip
            device={actuators.exhaust}
            position={[2.75, 2.48, 0]}
            isDark={isDark}
          />
        )}
      </group>

      {/* ================================================================
          4. LAMPU GROWLIGHT (Bar LED Gantung + Soft Warm PointLight)
         ================================================================ */}
      <group
        onPointerOver={handleOver("growlight")}
        onPointerOut={handleOut("growlight")}
        onClick={handleClick("growlight")}
      >
        <group position={[1.15, 2.34, 0]}>
          {/* Suspension hanger rods from roof beam */}
          {([-0.78, 0.78] as const).map((xOff) => (
            <group key={`hanger-${xOff}`}>
              <mesh position={[xOff, 0.16, -0.32]}>
                <cylinderGeometry args={[0.014, 0.014, 0.3, 8]} />
                <meshStandardMaterial color={bodySecondary} roughness={0.8} metalness={0.3} />
              </mesh>
              <mesh position={[xOff, 0.16, 0.32]}>
                <cylinderGeometry args={[0.014, 0.014, 0.3, 8]} />
                <meshStandardMaterial color={bodySecondary} roughness={0.8} metalness={0.3} />
              </mesh>
            </group>
          ))}

          {/* Matte anodized aluminum LED bar housing */}
          <mesh castShadow>
            <boxGeometry args={[2.12, 0.08, 0.78]} />
            <meshStandardMaterial color={bodyNeutral} roughness={0.84} metalness={0.22} />
            <Edges threshold={15} color={edgeFor("growlight")} />
          </mesh>

          {/* Dual underside LED Diffuser Strips */}
          {([-0.22, 0.22] as const).map((zOff, idx) => (
            <mesh key={`led-strip-${idx}`} position={[0, -0.048, zOff]}>
              <boxGeometry args={[1.96, 0.024, 0.16]} />
              <meshStandardMaterial
                color={
                  actuators.growlight.isOn
                    ? "#FEF3C7"
                    : isDark
                    ? "#27272A"
                    : "#CBD5E1"
                }
                emissive={actuators.growlight.isOn ? "#FDE68A" : "#000000"}
                emissiveIntensity={actuators.growlight.isOn ? 1.55 : 0}
                roughness={0.4}
              />
            </mesh>
          ))}

          {/* Soft Warm PointLight illuminating grow beds below */}
          <pointLight
            ref={growlightPointRef}
            position={[0, -0.32, 0]}
            color="#FDE68A"
            intensity={actuators.growlight.isOn ? (isDark ? 3.8 : 2.6) : 0}
            distance={5.4}
            decay={1.8}
          />
        </group>

        {hovered === "growlight" && (
          <DeviceTooltip
            device={actuators.growlight}
            position={[1.15, 2.75, 0]}
            isDark={isDark}
          />
        )}
      </group>
    </group>
  );
}
