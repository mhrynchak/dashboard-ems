import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Dashboard New | Plant Monitoring",
  description:
    "A rebuilt Next.js + MongoDB dashboard aligned with modbus-cpp-app plant monitoring and ready for future EMS modules.",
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
