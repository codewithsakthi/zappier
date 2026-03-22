import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Zappier — Workflow Automation Platform",
  description: "Automate your workflows by connecting apps, creating triggers, and chaining actions. Built for teams that move fast.",
  keywords: ["automation", "workflow", "zapier", "integrations", "webhooks"],
  openGraph: {
    title: "Zappier — Workflow Automation Platform",
    description: "Automate your workflows by connecting apps, creating triggers, and chaining actions.",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="antialiased">
        {children}
      </body>
    </html>
  );
}
