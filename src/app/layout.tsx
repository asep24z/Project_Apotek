import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Apotek Kurnia - Ramah, Cepat, Terpercaya",
  description: "Apotek Online Paling Lengkap Se-Indonesia. Melayani tebus resep online dan konsultasi dokter cepat dan terpercaya.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link href="https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@300;400;500;600;700;800&display=swap" rel="stylesheet" />
      </head>
      <body suppressHydrationWarning>{children}</body>
    </html>
  );
}
