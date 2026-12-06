/// <reference types="vite/client" />

export const patientMonitoringEnabled =
  import.meta.env.VITE_PATIENT_MONITORING_ENABLED === "true";

export function isMonitoringView(view: string): boolean {
  return view === "devices" || view === "camera";
}
