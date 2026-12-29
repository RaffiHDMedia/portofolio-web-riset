import type { Metadata } from "next";
import { IotDashboard } from "@/components/iot/IotDashboard";

export const metadata: Metadata = {
  title: "Smart Greenhouse & Irigasi ESP32 — Interactive IoT Demo",
  description:
    "Interactive Web Demo untuk Integrasi IoT & Real-Time Monitoring: Smart Greenhouse & Sistem Irigasi Pintar berbasis ESP32 dengan kontrol relai, auto-threshold, dan telemetri live.",
};

export default function IotDemoPage() {
  return <IotDashboard />;
}
