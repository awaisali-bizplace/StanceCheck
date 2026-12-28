import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "StanceCheck",
  description: "Two AI agents debate your opinion. A Judge AI gives the final verdict.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
