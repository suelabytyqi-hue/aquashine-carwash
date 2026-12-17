import type { Metadata, Viewport } from "next";
import "./globals.css";
import Header from "@/components/Header";

export const metadata: Metadata = {
  title: "AquaShine Car Wash",
  description: "Rezervo shërbimin profesional për larjen e veturës.",
  manifest: "/manifest.json",
  applicationName: "AquaShine",
  appleWebApp: {
    capable: true,
    statusBarStyle: "black-translucent",
    title: "AquaShine",
  },
  formatDetection: {
    telephone: false,
  },
};

export const viewport: Viewport = {
  themeColor: "#071b33",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="sq" data-scroll-behavior="smooth">
      <body>
        <Header />
        <main>{children}</main>
        <script dangerouslySetInnerHTML={{ __html: `if('serviceWorker' in navigator){window.addEventListener('load',()=>navigator.serviceWorker.register('/sw.js'))}` }} />
      </body>
    </html>
  );
}
