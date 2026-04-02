import type { Metadata, Viewport } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Sanando Juntos - Apoyo Emocional en Crisis",
  description: "Plataforma de contención emocional. Conectamos personas en crisis con voluntarios y profesionales de manera anónima y segura.",
  keywords: ["apoyo emocional", "salud mental", "crisis", "contención", "voluntarios", "psicólogos"],
  authors: [{ name: "Sanando Juntos" }],
  openGraph: {
    title: "Sanando Juntos",
    description: "Cuando necesites hablar, aquí estamos",
    type: "website",
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  themeColor: "#4A90A4",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="es">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600&family=Inter:wght@400;500;600&family=Nunito:wght@400;500;600;700;800&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="min-h-screen">
        {children}
      </body>
    </html>
  );
}
