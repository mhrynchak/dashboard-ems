import { clsx, type ClassValue } from "clsx";

export function cn(...inputs: ClassValue[]) {
  return clsx(inputs);
}

export function formatPower(watts: number | null | undefined): string {
  if (watts === null || watts === undefined) {
    return "N/A";
  }

  if (Math.abs(watts) >= 1000) {
    return `${(watts / 1000).toFixed(1)} kW`;
  }

  return `${watts.toFixed(0)} W`;
}

export function formatVoltage(volts: number | null | undefined): string {
  if (volts === null || volts === undefined) {
    return "N/A";
  }

  return `${volts.toFixed(1)} V`;
}

export function formatCurrent(amps: number | null | undefined): string {
  if (amps === null || amps === undefined) {
    return "N/A";
  }

  return `${amps.toFixed(1)} A`;
}

export function formatEnergy(kwh: number | null | undefined): string {
  if (kwh === null || kwh === undefined) {
    return "N/A";
  }

  return `${kwh.toFixed(2)} kWh`;
}

export function formatCurrency(amount: number | null | undefined): string {
  if (amount === null || amount === undefined) {
    return "N/A";
  }

  return new Intl.NumberFormat("uk-UA", {
    style: "currency",
    currency: "EUR",
    maximumFractionDigits: 2,
  }).format(amount);
}

export function formatMassKg(value: number | null | undefined): string {
  if (value === null || value === undefined) {
    return "N/A";
  }

  return `${value.toFixed(2)} kg`;
}

export function formatPercent(value: number | null | undefined): string {
  if (value === null || value === undefined) {
    return "N/A";
  }

  return `${value.toFixed(1)}%`;
}

export function formatTimestamp(value: string): string {
  return new Date(value).toLocaleString("uk-UA", {
    year: "numeric",
    month: "short",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
  });
}

export function formatShortTime(value: string): string {
  return new Date(value).toLocaleTimeString("uk-UA", {
    hour: "2-digit",
    minute: "2-digit",
  });
}
