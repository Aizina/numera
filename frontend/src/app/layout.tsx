import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Numera | Computational Mathematics Lab",
  description:
    "An interactive platform for numerical optimization, " +
    "mathematical modeling and scientific computing.",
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
