"use client";

import { useEffect, useRef, type ComponentRef } from "react";
import { OrbitControls } from "@react-three/drei";
import { useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import type { NodeId } from "../types";
import type { CameraPreset } from "./types";

interface CameraRigProps {
  preset: CameraPreset;
  activeNodeId: NodeId;
  resetToken: number;
  zoomStepSignal: { dir: -1 | 1; seq: number } | null;
  scrollZoomEnabled: boolean;
}

const CAMERA_TARGETS: Record<
  CameraPreset,
  Record<NodeId, { pos: [number, number, number]; target: [number, number, number] }>
> = {
  iso: {
    "NODE-01": { pos: [5.4, 4.1, 5.9], target: [0.15, 1.0, 0.0] },
    "NODE-02": { pos: [-5.1, 3.7, 5.3], target: [-1.35, 0.78, 0.1] },
  },
  top: {
    "NODE-01": { pos: [0.2, 8.2, 1.2], target: [0.2, 0.55, 0.0] },
    "NODE-02": { pos: [-1.1, 7.6, 1.2], target: [-1.1, 0.55, 0.0] },
  },
  pipe: {
    "NODE-01": { pos: [-4.2, 2.25, 3.55], target: [-1.55, 0.68, 0.08] },
    "NODE-02": { pos: [-4.0, 2.1, 3.3], target: [-1.65, 0.65, 0.15] },
  },
};

const MIN_DISTANCE = 4.2;
const MAX_DISTANCE = 11.8;

export function CameraRig({
  preset,
  activeNodeId,
  resetToken,
  zoomStepSignal,
  scrollZoomEnabled,
}: CameraRigProps) {
  const controlsRef = useRef<ComponentRef<typeof OrbitControls>>(null);
  const { camera } = useThree();

  const desiredPos = useRef(new THREE.Vector3(5.4, 4.1, 5.9));
  const desiredTarget = useRef(new THREE.Vector3(0.15, 1.0, 0.0));
  const isTransitioning = useRef(false);
  const tempOffset = useRef(new THREE.Vector3());

  // Trigger smooth camera transition on preset, reset, or node switch
  useEffect(() => {
    const cfg = CAMERA_TARGETS[preset][activeNodeId];
    desiredPos.current.set(...cfg.pos);
    desiredTarget.current.set(...cfg.target);
    isTransitioning.current = true;
  }, [preset, activeNodeId, resetToken]);

  // Trigger smooth step zoom when +/- overlay buttons are clicked
  useEffect(() => {
    if (!zoomStepSignal || !controlsRef.current) return;
    const controls = controlsRef.current;
    const offset = tempOffset.current
      .copy(camera.position)
      .sub(controls.target);
    const currentDist = offset.length();
    const factor = zoomStepSignal.dir > 0 ? 0.84 : 1.18;
    const nextDist = THREE.MathUtils.clamp(
      currentDist * factor,
      MIN_DISTANCE,
      MAX_DISTANCE
    );
    offset.setLength(nextDist);
    desiredTarget.current.copy(controls.target);
    desiredPos.current.copy(controls.target).add(offset);
    isTransitioning.current = true;
  }, [zoomStepSignal, camera]);

  useFrame((_, delta) => {
    const controls = controlsRef.current;
    if (!controls) return;

    if (isTransitioning.current) {
      const alpha = 1 - Math.exp(-5.5 * Math.min(delta, 0.05));
      camera.position.lerp(desiredPos.current, alpha);
      controls.target.lerp(desiredTarget.current, alpha);
      controls.update();

      if (
        camera.position.distanceTo(desiredPos.current) < 0.025 &&
        controls.target.distanceTo(desiredTarget.current) < 0.025
      ) {
        isTransitioning.current = false;
      }
    }
  });

  return (
    <OrbitControls
      ref={controlsRef}
      makeDefault
      enableDamping
      dampingFactor={0.08}
      enablePan={false}
      enableZoom={scrollZoomEnabled}
      zoomSpeed={0.5}
      rotateSpeed={0.65}
      minDistance={MIN_DISTANCE}
      maxDistance={MAX_DISTANCE}
      minPolarAngle={0.18}
      maxPolarAngle={Math.PI / 2 - 0.06}
      onStart={() => {
        isTransitioning.current = false;
      }}
    />
  );
}
