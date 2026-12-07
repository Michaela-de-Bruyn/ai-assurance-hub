import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "AI Assurance Hub | CapeConnect",
  description:
    "A simulated governance, risk and assurance workspace for responsible AI adoption.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}