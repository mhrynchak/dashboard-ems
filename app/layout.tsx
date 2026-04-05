import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "EMS Dashboard",
  description:
    "Plant monitoring dashboard for production, equipment health, telemetry trends, and energy services readiness.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="uk">
      <body>{children}</body>
    </html>
  );
}
