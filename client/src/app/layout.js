import { Barlow, Barlow_Condensed } from "next/font/google";
import "./globals.css";

const barlow = Barlow({
  variable: "--font-body", // Assign each font to custom css property
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700"],
  display: "swap", // Allows fallback text to display while the font loads
});

const barlowCondensed = Barlow_Condensed({
  variable: "--font-display",
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700"],
  display: "swap",
});

export const metadata = {
  title: "Celcius Monitoring",
  description: "Environment monitoring system that combines an ESP32 microcontroller, DHT22 sensor, cloudflare tunnel and NextJS webapp",
  manifest: "/site.webmanifest",
  icons: {
    icon: [
      {
        url: "/icons/light-theme-icons/favicon.ico",
        media: "(prefers-color-scheme: light)"
      },
      {
        url: "/icons/dark-theme-icons/favicon.ico",
        media: "(prefers-color-scheme: dark)"
      }
    ],
    apple: "/icons/apple-touch-icon.png"
  }
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" className={`${barlow.variable} ${barlowCondensed.variable} h-full antialiased`}>
      <body>{children}</body>
    </html>
  );
}
