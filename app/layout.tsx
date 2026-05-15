import "@carbon/styles/css/styles.css";
import "./globals.css";

import type { Metadata } from "next";
import { Analytics } from "@carbon/icons-react";

import { AppShell } from "@/components/layout/AppShell";

export const metadata: Metadata = {
  title: "EV Battery SoH Dashboard",
  description: "Server-side ML dashboard for EV battery degradation and State of Health prediction.",
  icons: {
    icon: "/favicon.svg"
  }
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>
        <AppShell icon={<Analytics size={20} />}>{children}</AppShell>
      </body>
    </html>
  );
}
