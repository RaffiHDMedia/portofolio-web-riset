/**
 * Centralized configuration for the Smart Greenhouse IoT Interactive Demo.
 * Update WHATSAPP_PHONE here to change the CTA destination across the demo.
 */
export const IOT_DEMO_CONFIG = {
  whatsappPhone: "6281234567890",
  whatsappMessage:
    "Halo, saya tertarik konsultasi pembuatan sistem IoT / Real-Time Monitoring (ESP32) untuk skripsi/tesis setelah mencoba Interactive Demo Smart Greenhouse.",
  telemetryIntervalMs: 2500,
  timerIntervalMs: 1000,
  manualIrrigationDurationSec: 20,
  maxHistoryPoints: 16,
  maxEventLogs: 40,
} as const;

export function getWhatsappConsultationUrl(): string {
  const encodedMessage = encodeURIComponent(IOT_DEMO_CONFIG.whatsappMessage);
  return `https://wa.me/${IOT_DEMO_CONFIG.whatsappPhone}?text=${encodedMessage}`;
}
