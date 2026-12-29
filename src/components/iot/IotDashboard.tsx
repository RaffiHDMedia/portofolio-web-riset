"use client";

import { useState } from "react";
import { ActuatorControlPanel } from "./ActuatorControlPanel";
import { CycleHeatmapCard } from "./CycleHeatmapCard";
import { DemoFloatingBar } from "./DemoFloatingBar";
import { DigitalTwinCard } from "./DigitalTwinCard";
import { EventLogPanel } from "./EventLogPanel";
import { IotSidebar } from "./IotSidebar";
import { IotTopbar } from "./IotTopbar";
import { KpiMetricCards } from "./KpiMetricCards";
import { LiveTelemetryChart } from "./LiveTelemetryChart";
import { MoistureGaugeCard } from "./MoistureGaugeCard";
import { VerticalSensorBars } from "./VerticalSensorBars";
import { useIotSimulation } from "./use-iot-simulation";
import { useIotTheme } from "./use-iot-theme";

export function IotDashboard() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const { isDark, toggleTheme } = useIotTheme();

  const {
    state,
    activeNode,
    secondsSinceSync,
    selectNode,
    selectActuator,
    toggleActuator,
    triggerManualIrrigation,
    updateThreshold,
    updateActuatorTimer,
  } = useIotSimulation();

  return (
    <div
      className={`${
        isDark ? "dark" : ""
      } flex min-h-screen overflow-x-clip bg-[#F8FAFC] text-[#0F172A] transition-colors duration-150 dark:bg-[#09090B] dark:text-[#FAFAFA]`}
    >
      {/* Thin Left Sidebar (Neuroxy adaptation) */}
      <IotSidebar
        nodes={state.nodes}
        activeNodeId={state.activeNodeId}
        onSelectNode={selectNode}
        mobileOpen={mobileMenuOpen}
        onCloseMobile={() => setMobileMenuOpen(false)}
      />

      {/* Main Content Area */}
      <div className="flex min-w-0 flex-1 flex-col pb-24">
        {/* Top Bar with Node/Location Tab Switcher & Theme Toggle */}
        <IotTopbar
          nodes={state.nodes}
          activeNodeId={state.activeNodeId}
          secondsSinceSync={secondsSinceSync}
          isDark={isDark}
          onToggleTheme={toggleTheme}
          onSelectNode={selectNode}
          onOpenMobileMenu={() => setMobileMenuOpen(true)}
        />

        <main className="mx-auto w-full max-w-[1440px] space-y-5 px-4 py-5 sm:px-6">
          {/* 4 Big-Number KPI Metric Cards */}
          <KpiMetricCards node={activeNode} />

          {/* Interactive 3D Digital Twin CAD Showcase */}
          <DigitalTwinCard
            node={activeNode}
            activeNodeId={state.activeNodeId}
            isDark={isDark}
            onToggleActuator={toggleActuator}
          />

          {/* Asymmetric Telemetry Bento Grid (12 Columns) */}
          <div className="grid grid-cols-1 gap-5 xl:grid-cols-12">
            {/* Left 5 cols: Semi-Circular Gauge + Siram Manual + Alert Information */}
            <div className="xl:col-span-5">
              <MoistureGaugeCard
                node={activeNode}
                secondsSinceSync={secondsSinceSync}
                isDark={isDark}
                onTriggerManualIrrigation={triggerManualIrrigation}
              />
            </div>

            {/* Right 7 cols: Recharts Live Telemetry + Vertical Bars + Weekly Heatmap */}
            <div className="flex flex-col gap-5 xl:col-span-7">
              <LiveTelemetryChart node={activeNode} isDark={isDark} />

              <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
                <VerticalSensorBars node={activeNode} />
                <CycleHeatmapCard node={activeNode} isDark={isDark} />
              </div>
            </div>
          </div>

          {/* Control Panel (4 Actuators + Auto-Threshold + Timer) & Event Log */}
          <div className="grid grid-cols-1 gap-5 xl:grid-cols-12">
            <div className="xl:col-span-7">
              <ActuatorControlPanel
                node={activeNode}
                isDark={isDark}
                onSelectActuator={selectActuator}
                onToggleActuator={(key) => toggleActuator(key, "panel")}
                onUpdateThreshold={updateThreshold}
                onUpdateActuatorTimer={updateActuatorTimer}
              />
            </div>
            <div className="xl:col-span-5">
              <EventLogPanel
                logs={state.logs}
                activeNodeId={state.activeNodeId}
              />
            </div>
          </div>
        </main>
      </div>

      {/* Persistent Thin Floating Demo Bar */}
      <DemoFloatingBar />
    </div>
  );
}
